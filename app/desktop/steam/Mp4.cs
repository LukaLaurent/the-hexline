using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Imaging;
using System.IO;
using System.Runtime.InteropServices;

[ComImport, Guid("2cd2d921-c447-44a7-a13c-4adabfc247e3"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
public interface IMFAttributes
{
    void GetItem(); void GetItemType(); void CompareItem(); void Compare(); void GetUINT32(); void GetUINT64(); void GetDouble(); void GetGUID();
    void GetStringLength(); void GetString(); void GetAllocatedString(); void GetBlobSize(); void GetBlob(); void GetAllocatedBlob(); void GetUnknown();
    void SetItem(); void DeleteItem(); void DeleteAllItems();
    [PreserveSig] int SetUINT32([In, MarshalAs(UnmanagedType.LPStruct)] Guid key, int v);
    [PreserveSig] int SetUINT64([In, MarshalAs(UnmanagedType.LPStruct)] Guid key, long v);
    void SetDouble();
    [PreserveSig] int SetGUID([In, MarshalAs(UnmanagedType.LPStruct)] Guid key, [In, MarshalAs(UnmanagedType.LPStruct)] Guid v);
    void SetString(); void SetBlob(); void SetUnknown(); void LockStore(); void UnlockStore(); void GetCount(); void GetItemByIndex(); void CopyAllItems();
}

[ComImport, Guid("44ae0fa8-ea31-4109-8d2e-4cae4997c555"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
public interface IMFMediaType
{
    void GetItem(); void GetItemType(); void CompareItem(); void Compare(); void GetUINT32(); void GetUINT64(); void GetDouble(); void GetGUID();
    void GetStringLength(); void GetString(); void GetAllocatedString(); void GetBlobSize(); void GetBlob(); void GetAllocatedBlob(); void GetUnknown();
    void SetItem(); void DeleteItem(); void DeleteAllItems();
    [PreserveSig] int SetUINT32([In, MarshalAs(UnmanagedType.LPStruct)] Guid key, int v);
    [PreserveSig] int SetUINT64([In, MarshalAs(UnmanagedType.LPStruct)] Guid key, long v);
    void SetDouble();
    [PreserveSig] int SetGUID([In, MarshalAs(UnmanagedType.LPStruct)] Guid key, [In, MarshalAs(UnmanagedType.LPStruct)] Guid v);
    void SetString(); void SetBlob(); void SetUnknown(); void LockStore(); void UnlockStore(); void GetCount(); void GetItemByIndex(); void CopyAllItems();
    void GetMajorType(); void IsCompressedFormat(); void IsEqual(); void GetRepresentation(); void FreeRepresentation();
}

[ComImport, Guid("045FA593-8799-42b8-BC8D-8968C6453507"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
public interface IMFMediaBuffer
{
    [PreserveSig] int Lock(out IntPtr buf, out int max, out int cur);
    [PreserveSig] int Unlock();
    void GetCurrentLength();
    [PreserveSig] int SetCurrentLength(int len);
    void GetMaxLength();
}

[ComImport, Guid("c40a00f2-b93a-4d80-ae8c-5a1c634f58e4"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
public interface IMFSample
{
    void GetItem(); void GetItemType(); void CompareItem(); void Compare(); void GetUINT32(); void GetUINT64(); void GetDouble(); void GetGUID();
    void GetStringLength(); void GetString(); void GetAllocatedString(); void GetBlobSize(); void GetBlob(); void GetAllocatedBlob(); void GetUnknown();
    void SetItem(); void DeleteItem(); void DeleteAllItems(); void SetUINT32(); void SetUINT64(); void SetDouble(); void SetGUID();
    void SetString(); void SetBlob(); void SetUnknown(); void LockStore(); void UnlockStore(); void GetCount(); void GetItemByIndex(); void CopyAllItems();
    void GetSampleFlags(); void SetSampleFlags(); void GetSampleTime();
    [PreserveSig] int SetSampleTime(long t);
    void GetSampleDuration();
    [PreserveSig] int SetSampleDuration(long d);
    void GetBufferCount(); void GetBufferByIndex(); void ConvertToContiguousBuffer();
    [PreserveSig] int AddBuffer(IMFMediaBuffer b);
    void RemoveBufferByIndex(); void RemoveAllBuffers(); void GetTotalLength(); void CopyToBuffer();
}

[ComImport, Guid("3137f1cd-fe5e-4805-a5d8-fb477448cb3d"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
public interface IMFSinkWriter
{
    [PreserveSig] int AddStream(IMFMediaType t, out int idx);
    [PreserveSig] int SetInputMediaType(int idx, IMFMediaType t, IntPtr enc);
    [PreserveSig] int BeginWriting();
    [PreserveSig] int WriteSample(int idx, IMFSample s);
    void SendStreamTick(); void PlaceMarker(); void NotifyEndOfSegment(); void Flush();
    [PreserveSig] int Finalize_();
}

public class Mp4
{
    [DllImport("mfplat.dll")] static extern int MFStartup(int v, int f);
    [DllImport("mfplat.dll")] static extern int MFShutdown();
    [DllImport("mfreadwrite.dll")] static extern int MFCreateSinkWriterFromURL([MarshalAs(UnmanagedType.LPWStr)] string url, IntPtr bs, IntPtr attr, out IMFSinkWriter w);
    [DllImport("mfplat.dll")] static extern int MFCreateMediaType(out IMFMediaType t);
    [DllImport("mfplat.dll")] static extern int MFCreateSample(out IMFSample s);
    [DllImport("mfplat.dll")] static extern int MFCreateMemoryBuffer(int len, out IMFMediaBuffer b);

    static readonly Guid MAJOR = new Guid("48eba18e-f8c9-4687-bf11-0a74c9f96a8f");
    static readonly Guid SUB = new Guid("f7e34c9a-42e8-4714-b74b-cb29d72c35e5");
    static readonly Guid BITRATE = new Guid("20332624-fb0d-4d9e-bd0d-cbf6786c102e");
    static readonly Guid INTERLACE = new Guid("e2724bb8-e676-4806-b4b2-a8d6efb44ccd");
    static readonly Guid FSIZE = new Guid("1652c33d-d6b2-4012-b834-72030849a37d");
    static readonly Guid FRATE = new Guid("c459a2e8-3d2c-4e44-b132-fee5156c7bb0");
    static readonly Guid PAR = new Guid("c6376a1e-8d0a-4027-be45-6d9a0ad39bb6");
    static readonly Guid STRIDE = new Guid("644b4e48-1e02-4516-b0eb-c01ca9d49ac6");
    static readonly Guid PROFILE = new Guid("ad76a80b-2d5c-4e0b-b375-64e520137036");
    static readonly Guid VIDEO = new Guid("73646976-0000-0010-8000-00AA00389B71");
    static readonly Guid H264 = new Guid("34363248-0000-0010-8000-00AA00389B71");
    static readonly Guid RGB32 = new Guid("00000016-0000-0010-8000-00AA00389B71");
    static readonly Guid AUDIO = new Guid("73647561-0000-0010-8000-00AA00389B71");
    static readonly Guid AAC = new Guid("00001610-0000-0010-8000-00AA00389B71");
    static readonly Guid PCM = new Guid("00000001-0000-0010-8000-00AA00389B71");
    static readonly Guid CH = new Guid("37e48bf5-645e-4c5b-89de-ada9e29b696a");
    static readonly Guid SR = new Guid("5faeeae7-0290-4c31-9e8a-c534f68d9dba");
    static readonly Guid BPS = new Guid("f2deb57f-40fa-4764-aa33-ed4f2d1ff669");
    static readonly Guid ABPS = new Guid("1aab75c8-cfef-451c-ab95-ac034b8e1731");
    static readonly Guid ALIGN = new Guid("322de230-9eeb-43bd-ab7a-ff412251541d");

    static void Ck(int hr, string w) { if (hr < 0) throw new Exception(w + " 0x" + hr.ToString("X8")); }
    static long Pack(int a, int b) { return ((long)a << 32) | (uint)b; }

    IMFSinkWriter wr; int vs, aus = -1; int W, H, Fps; long frame; long audioPos;

    public Mp4(string file, int w, int h, int fps, int kbps, bool audio)
    {
        W = w; H = h; Fps = fps;
        Ck(MFStartup(0x00020070, 0), "startup");
        if (File.Exists(file)) File.Delete(file);
        Ck(MFCreateSinkWriterFromURL(file, IntPtr.Zero, IntPtr.Zero, out wr), "writer");
        IMFMediaType o; Ck(MFCreateMediaType(out o), "mt");
        o.SetGUID(MAJOR, VIDEO); o.SetGUID(SUB, H264); o.SetUINT32(BITRATE, kbps * 1000); o.SetUINT32(INTERLACE, 2);
        o.SetUINT64(FSIZE, Pack(w, h)); o.SetUINT64(FRATE, Pack(fps, 1)); o.SetUINT64(PAR, Pack(1, 1)); o.SetUINT32(PROFILE, 100);
        Ck(wr.AddStream(o, out vs), "addstream");
        IMFMediaType i; Ck(MFCreateMediaType(out i), "mt2");
        i.SetGUID(MAJOR, VIDEO); i.SetGUID(SUB, RGB32); i.SetUINT32(INTERLACE, 2);
        i.SetUINT64(FSIZE, Pack(w, h)); i.SetUINT64(FRATE, Pack(fps, 1)); i.SetUINT64(PAR, Pack(1, 1)); i.SetUINT32(STRIDE, w * 4);
        Ck(wr.SetInputMediaType(vs, i, IntPtr.Zero), "input");
        if (audio)
        {
            IMFMediaType ao; Ck(MFCreateMediaType(out ao), "amt");
            ao.SetGUID(MAJOR, AUDIO); ao.SetGUID(SUB, AAC); ao.SetUINT32(CH, 2); ao.SetUINT32(SR, 48000); ao.SetUINT32(BPS, 16); ao.SetUINT32(ABPS, 24000);
            Ck(wr.AddStream(ao, out aus), "aaddstream");
            IMFMediaType ai; Ck(MFCreateMediaType(out ai), "amt2");
            ai.SetGUID(MAJOR, AUDIO); ai.SetGUID(SUB, PCM); ai.SetUINT32(CH, 2); ai.SetUINT32(SR, 48000); ai.SetUINT32(BPS, 16); ai.SetUINT32(ALIGN, 4); ai.SetUINT32(ABPS, 192000);
            Ck(wr.SetInputMediaType(aus, ai, IntPtr.Zero), "ainput");
        }
        Ck(wr.BeginWriting(), "begin");
    }

    public void Frame(byte[] px)
    {
        int len = W * H * 4;
        IMFMediaBuffer buf; Ck(MFCreateMemoryBuffer(len, out buf), "buf");
        IntPtr p; int max, cur; Ck(buf.Lock(out p, out max, out cur), "lock");
        Marshal.Copy(px, 0, p, len);
        buf.Unlock(); buf.SetCurrentLength(len);
        IMFSample s; Ck(MFCreateSample(out s), "sample");
        s.AddBuffer(buf);
        long dur = 10000000L / Fps;
        s.SetSampleTime(frame * dur); s.SetSampleDuration(dur);
        Ck(wr.WriteSample(vs, s), "write");
        frame++;
        Marshal.ReleaseComObject(s); Marshal.ReleaseComObject(buf);
    }

    public void Audio(byte[] pcm, int off, int n)
    {
        if (n <= 0 || aus < 0) return;
        IMFMediaBuffer buf; Ck(MFCreateMemoryBuffer(n, out buf), "abuf");
        IntPtr p; int max, cur; Ck(buf.Lock(out p, out max, out cur), "alock");
        Marshal.Copy(pcm, off, p, n);
        buf.Unlock(); buf.SetCurrentLength(n);
        IMFSample s; Ck(MFCreateSample(out s), "asample");
        s.AddBuffer(buf);
        long t = audioPos * 10000000L / 48000, d = (long)(n / 4) * 10000000L / 48000;
        s.SetSampleTime(t); s.SetSampleDuration(d);
        Ck(wr.WriteSample(aus, s), "awrite");
        audioPos += n / 4;
        Marshal.ReleaseComObject(s); Marshal.ReleaseComObject(buf);
    }

    public long Frames { get { return frame; } }

    public void Close() { Ck(wr.Finalize_(), "finalize"); Marshal.ReleaseComObject(wr); MFShutdown(); }

    static byte[] Bytes(Bitmap src, int w, int h)
    {
        using (var b = new Bitmap(w, h, PixelFormat.Format32bppRgb))
        {
            using (var g = Graphics.FromImage(b))
            {
                if (src.Width == w && src.Height == h) g.DrawImageUnscaled(src, 0, 0);
                else { g.InterpolationMode = System.Drawing.Drawing2D.InterpolationMode.HighQualityBicubic; g.DrawImage(src, 0, 0, w, h); }
            }
            var d = b.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.ReadOnly, PixelFormat.Format32bppRgb);
            var px = new byte[w * h * 4];
            for (int y = 0; y < h; y++) Marshal.Copy(d.Scan0 + y * d.Stride, px, y * w * 4, w * 4);
            b.UnlockBits(d);
            return px;
        }
    }

    static byte[] Zoomed(Bitmap src, int w, int h, float z)
    {
        if (Math.Abs(z - 1) < 0.0001f) return Bytes(src, w, h);
        using (var b = new Bitmap(w, h, PixelFormat.Format32bppRgb))
        {
            using (var g = Graphics.FromImage(b))
            {
                g.InterpolationMode = System.Drawing.Drawing2D.InterpolationMode.HighQualityBilinear;
                float cw = src.Width / z, ch = src.Height / z;
                g.DrawImage(src, new RectangleF(0, 0, w, h), new RectangleF((src.Width - cw) / 2, (src.Height - ch) / 2, cw, ch), GraphicsUnit.Pixel);
            }
            return Bytes(b, w, h);
        }
    }

    static void Fade(byte[] px, float k)
    {
        if (k >= 1) return;
        if (k < 0) k = 0;
        int bb = 22, bg = 11, br = 7, m = (int)(k * 256);
        for (int i = 0; i < px.Length; i += 4)
        {
            px[i] = (byte)(bb + (((px[i] - bb) * m) >> 8));
            px[i + 1] = (byte)(bg + (((px[i + 1] - bg) * m) >> 8));
            px[i + 2] = (byte)(br + (((px[i + 2] - br) * m) >> 8));
        }
    }

    static float Env(int i, int n, int fi, int fo)
    {
        float k = 1; if (fi > 0 && i < fi) k = (i + 1f) / fi; if (fo > 0 && i >= n - fo) k = Math.Min(k, (n - i) / (float)fo);
        return k;
    }

    public static string Compose(string plan, string outFile, string pcmFile)
    {
        var inv = System.Globalization.CultureInfo.InvariantCulture;
        var lines = File.ReadAllLines(plan);
        var head = lines[0].Split('|');
        int w = int.Parse(head[0]), h = int.Parse(head[1]), fps = int.Parse(head[2]), kbps = int.Parse(head[3]);
        long total = 0;
        for (int li = 1; li < lines.Length; li++)
        {
            var p = lines[li].Split('|');
            if (p[0] == "img") total += int.Parse(p[2]);
            else if (p[0] == "seq") total += Directory.GetFiles(p[1], "*.jpg").Length;
        }
        bool audio = !string.IsNullOrEmpty(pcmFile) && File.Exists(pcmFile);
        byte[] pcm = null;
        long spf = 48000 / fps;
        if (audio)
        {
            var raw = File.ReadAllBytes(pcmFile);
            long samples = total * spf;
            pcm = new byte[samples * 4];
            Array.Copy(raw, pcm, Math.Min(raw.Length, pcm.Length));
            long fadeS = 48000 * 3, fadeIn = 24000;
            for (long s2 = 0; s2 < samples; s2++)
            {
                double g = 1; if (s2 < fadeIn) g = s2 / (double)fadeIn; if (s2 > samples - fadeS) g = Math.Min(g, (samples - s2) / (double)fadeS);
                if (g >= 1) continue;
                for (int c = 0; c < 2; c++) { int o = (int)(s2 * 4 + c * 2); short v = BitConverter.ToInt16(pcm, o); v = (short)(v * g); pcm[o] = (byte)(v & 255); pcm[o + 1] = (byte)((v >> 8) & 255); }
            }
        }
        var m = new Mp4(outFile, w, h, fps, kbps, audio);
        Action<byte[]> put = px =>
        {
            m.Frame(px);
            if (audio) { long f = m.Frames - 1; m.Audio(pcm, (int)(f * spf * 4), (int)(spf * 4)); }
        };
        for (int li = 1; li < lines.Length; li++)
        {
            var p = lines[li].Split('|');
            if (p.Length < 2) continue;
            if (p[0] == "img")
            {
                int n = int.Parse(p[2]), fi = int.Parse(p[3]), fo = int.Parse(p[4]);
                float z0 = float.Parse(p[5], inv), z1 = float.Parse(p[6], inv);
                using (var src = (Bitmap)Image.FromFile(p[1]))
                    for (int i = 0; i < n; i++)
                    {
                        var px = Zoomed(src, w, h, z0 + (z1 - z0) * i / Math.Max(1, n - 1));
                        Fade(px, Env(i, n, fi, fo));
                        put(px);
                    }
            }
            else if (p[0] == "seq")
            {
                var files = Directory.GetFiles(p[1], "*.jpg"); Array.Sort(files, StringComparer.Ordinal);
                int fi = int.Parse(p[2]), fo = int.Parse(p[3]), n = files.Length;
                for (int i = 0; i < n; i++)
                {
                    byte[] px;
                    using (var src = (Bitmap)Image.FromFile(files[i])) px = Bytes(src, w, h);
                    Fade(px, Env(i, n, fi, fo));
                    put(px);
                }
            }
        }
        long fr = m.Frames;
        m.Close();
        return fr + " frames, " + (fr / (double)fps).ToString("0.0", inv) + " s" + (audio ? ", with audio" : "");
    }
}
