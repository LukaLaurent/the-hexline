using System;
using System.Collections.Generic;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;

public static class ResEdit
{
    const uint LOAD_LIBRARY_AS_DATAFILE = 2;
    static readonly IntPtr RT_ICON = (IntPtr)3;
    static readonly IntPtr RT_GROUP_ICON = (IntPtr)14;
    static readonly IntPtr RT_VERSION = (IntPtr)16;

    delegate bool EnumNameProc(IntPtr h, IntPtr type, IntPtr name, IntPtr p);
    delegate bool EnumLangProc(IntPtr h, IntPtr type, IntPtr name, ushort lang, IntPtr p);

    [DllImport("kernel32.dll", SetLastError = true, CharSet = CharSet.Unicode)] static extern IntPtr LoadLibraryEx(string f, IntPtr h, uint flags);
    [DllImport("kernel32.dll")] static extern bool FreeLibrary(IntPtr h);
    [DllImport("kernel32.dll", CharSet = CharSet.Unicode)] static extern bool EnumResourceNames(IntPtr h, IntPtr type, EnumNameProc cb, IntPtr p);
    [DllImport("kernel32.dll", CharSet = CharSet.Unicode)] static extern bool EnumResourceLanguages(IntPtr h, IntPtr type, IntPtr name, EnumLangProc cb, IntPtr p);
    [DllImport("kernel32.dll", SetLastError = true, CharSet = CharSet.Unicode)] static extern IntPtr BeginUpdateResource(string f, bool del);
    [DllImport("kernel32.dll", SetLastError = true)] static extern bool UpdateResource(IntPtr h, IntPtr type, IntPtr name, ushort lang, byte[] data, uint size);
    [DllImport("kernel32.dll", SetLastError = true)] static extern bool EndUpdateResource(IntPtr h, bool discard);

    class Res { public IntPtr Type; public IntPtr Name; public string SName; public ushort Lang; }

    static List<Res> List(string exe, IntPtr type)
    {
        var all = new List<Res>();
        IntPtr m = LoadLibraryEx(exe, IntPtr.Zero, LOAD_LIBRARY_AS_DATAFILE);
        if (m == IntPtr.Zero) throw new Exception("load " + Marshal.GetLastWin32Error());
        var names = new List<object>();
        EnumResourceNames(m, type, (h, t, n, p) => { names.Add(((long)n >> 16) == 0 ? (object)(int)(long)n : Marshal.PtrToStringUni(n)); return true; }, IntPtr.Zero);
        foreach (var nm in names)
        {
            IntPtr np = nm is int ? (IntPtr)(int)nm : Marshal.StringToHGlobalUni((string)nm);
            EnumResourceLanguages(m, type, np, (h, t, n, l, p) => { all.Add(new Res { Type = type, Name = nm is int ? (IntPtr)(int)nm : IntPtr.Zero, SName = nm as string, Lang = l }); return true; }, IntPtr.Zero);
        }
        FreeLibrary(m);
        return all;
    }

    public static string Describe(string exe)
    {
        var sb = new StringBuilder();
        foreach (var t in new[] { RT_ICON, RT_GROUP_ICON, RT_VERSION })
            foreach (var r in List(exe, t)) sb.AppendLine((int)t + " " + (r.SName ?? ((int)r.Name).ToString()) + " " + r.Lang);
        return sb.ToString();
    }

    static byte[] Utf16z(string s) { return Encoding.Unicode.GetBytes(s + "\0"); }

    static void Pad(MemoryStream ms) { while (ms.Length % 4 != 0) ms.WriteByte(0); }

    static byte[] Block(string key, ushort type, byte[] value, ushort valueLen, List<byte[]> kids)
    {
        var ms = new MemoryStream();
        var w = new BinaryWriter(ms);
        w.Write((ushort)0); w.Write(valueLen); w.Write(type); w.Write(Utf16z(key));
        Pad(ms);
        if (value != null) w.Write(value);
        if (kids != null) foreach (var k in kids) { Pad(ms); w.Write(k); }
        var b = ms.ToArray();
        BitConverter.GetBytes((ushort)b.Length).CopyTo(b, 0);
        return b;
    }

    static byte[] Version(int[] v, Dictionary<string, string> strings)
    {
        var fixedInfo = new MemoryStream();
        var f = new BinaryWriter(fixedInfo);
        f.Write(0xFEEF04BD); f.Write(0x00010000u);
        f.Write((uint)((v[0] << 16) | v[1])); f.Write((uint)((v[2] << 16) | v[3]));
        f.Write((uint)((v[0] << 16) | v[1])); f.Write((uint)((v[2] << 16) | v[3]));
        f.Write(0x3Fu); f.Write(0u); f.Write(0x40004u); f.Write(1u); f.Write(0u); f.Write(0u); f.Write(0u);
        var strs = new List<byte[]>();
        foreach (var kv in strings) strs.Add(Block(kv.Key, 1, Utf16z(kv.Value), (ushort)(kv.Value.Length + 1), null));
        var table = Block("040904B0", 1, null, 0, strs);
        var sfi = Block("StringFileInfo", 1, null, 0, new List<byte[]> { table });
        var tr = new byte[] { 0x09, 0x04, 0xB0, 0x04 };
        var var = Block("Translation", 0, tr, 4, null);
        var vfi = Block("VarFileInfo", 1, null, 0, new List<byte[]> { var });
        return Block("VS_VERSION_INFO", 0, fixedInfo.ToArray(), 52, new List<byte[]> { sfi, vfi });
    }

    static void Check(bool ok, string what) { if (!ok) throw new Exception(what + " " + Marshal.GetLastWin32Error()); }

    public static void Apply(string exe, string[] pngs, int[] sizes, string version, string name, string company, string copyright, string fileName)
    {
        var icons = List(exe, RT_ICON);
        var groups = List(exe, RT_GROUP_ICON);
        var vers = List(exe, RT_VERSION);
        IntPtr h = BeginUpdateResource(exe, false);
        Check(h != IntPtr.Zero, "begin");
        var temp = new List<IntPtr>();
        Func<Res, IntPtr> nameOf = r => { if (r.SName == null) return r.Name; var p = Marshal.StringToHGlobalUni(r.SName); temp.Add(p); return p; };
        foreach (var r in icons) Check(UpdateResource(h, RT_ICON, nameOf(r), r.Lang, null, 0), "del icon");
        foreach (var r in groups) Check(UpdateResource(h, RT_GROUP_ICON, nameOf(r), r.Lang, null, 0), "del group");
        foreach (var r in vers) Check(UpdateResource(h, RT_VERSION, nameOf(r), r.Lang, null, 0), "del ver");

        ushort lang = groups.Count > 0 ? groups[0].Lang : (ushort)1033;
        IntPtr gname = groups.Count > 0 ? nameOf(groups[0]) : (IntPtr)1;
        var grp = new MemoryStream();
        var g = new BinaryWriter(grp);
        g.Write((ushort)0); g.Write((ushort)1); g.Write((ushort)pngs.Length);
        for (int i = 0; i < pngs.Length; i++)
        {
            var data = File.ReadAllBytes(pngs[i]);
            int s = sizes[i];
            Check(UpdateResource(h, RT_ICON, (IntPtr)(i + 1), lang, data, (uint)data.Length), "icon");
            g.Write((byte)(s >= 256 ? 0 : s)); g.Write((byte)(s >= 256 ? 0 : s)); g.Write((byte)0); g.Write((byte)0);
            g.Write((ushort)1); g.Write((ushort)32); g.Write((uint)data.Length); g.Write((ushort)(i + 1));
        }
        var gb = grp.ToArray();
        Check(UpdateResource(h, RT_GROUP_ICON, gname, lang, gb, (uint)gb.Length), "group");

        var parts = version.Split('.');
        var v = new int[4];
        for (int i = 0; i < 4; i++) v[i] = i < parts.Length ? int.Parse(parts[i]) : 0;
        var strings = new Dictionary<string, string> {
            { "CompanyName", company }, { "FileDescription", name }, { "FileVersion", version },
            { "InternalName", name }, { "LegalCopyright", copyright }, { "OriginalFilename", fileName },
            { "ProductName", name }, { "ProductVersion", version }
        };
        var vb = Version(v, strings);
        Check(UpdateResource(h, RT_VERSION, (IntPtr)1, 1033, vb, (uint)vb.Length), "version");
        Check(EndUpdateResource(h, false), "end");
        foreach (var p in temp) Marshal.FreeHGlobal(p);
    }

    public static void WriteIco(string ico, string[] pngs, int[] sizes)
    {
        var ms = new MemoryStream();
        var w = new BinaryWriter(ms);
        w.Write((ushort)0); w.Write((ushort)1); w.Write((ushort)pngs.Length);
        var datas = new List<byte[]>();
        foreach (var p in pngs) datas.Add(File.ReadAllBytes(p));
        uint off = (uint)(6 + 16 * pngs.Length);
        for (int i = 0; i < pngs.Length; i++)
        {
            int s = sizes[i];
            w.Write((byte)(s >= 256 ? 0 : s)); w.Write((byte)(s >= 256 ? 0 : s)); w.Write((byte)0); w.Write((byte)0);
            w.Write((ushort)1); w.Write((ushort)32); w.Write((uint)datas[i].Length); w.Write(off);
            off += (uint)datas[i].Length;
        }
        foreach (var d in datas) w.Write(d);
        File.WriteAllBytes(ico, ms.ToArray());
    }
}
