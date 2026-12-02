using System;
using System.Runtime.InteropServices;
public static class Matte
{
    public static void Run(string black, string white, string outPng)
    {
        var b = new System.Drawing.Bitmap(black);
        var w = new System.Drawing.Bitmap(white);
        var o = new System.Drawing.Bitmap(b.Width, b.Height, System.Drawing.Imaging.PixelFormat.Format32bppArgb);
        var r = new System.Drawing.Rectangle(0, 0, b.Width, b.Height);
        var bd = b.LockBits(r, System.Drawing.Imaging.ImageLockMode.ReadOnly, System.Drawing.Imaging.PixelFormat.Format32bppArgb);
        var wd = w.LockBits(r, System.Drawing.Imaging.ImageLockMode.ReadOnly, System.Drawing.Imaging.PixelFormat.Format32bppArgb);
        var od = o.LockBits(r, System.Drawing.Imaging.ImageLockMode.WriteOnly, System.Drawing.Imaging.PixelFormat.Format32bppArgb);
        int n = bd.Stride * b.Height;
        var B = new byte[n]; var W = new byte[n]; var O = new byte[n];
        Marshal.Copy(bd.Scan0, B, 0, n); Marshal.Copy(wd.Scan0, W, 0, n);
        for (int i = 0; i < n; i += 4)
        {
            int d = ((W[i] - B[i]) + (W[i + 1] - B[i + 1]) + (W[i + 2] - B[i + 2])) / 3;
            int a = Math.Max(0, Math.Min(255, 255 - d));
            O[i + 3] = (byte)a;
            for (int c = 0; c < 3; c++) O[i + c] = (byte)(a == 0 ? 0 : Math.Min(255, B[i + c] * 255 / a));
        }
        Marshal.Copy(O, 0, od.Scan0, n);
        b.UnlockBits(bd); w.UnlockBits(wd); o.UnlockBits(od);
        b.Dispose(); w.Dispose();
        o.Save(outPng, System.Drawing.Imaging.ImageFormat.Png);
        o.Dispose();
    }
}
