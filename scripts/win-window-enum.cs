using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;

/// <summary>
/// 轻量 Windows 顶层可见窗口枚举、边界查询与前置工具，避免每次调用启动 PowerShell 与 Add-Type。
/// </summary>
public static class WinWindowEnum
{
  [StructLayout(LayoutKind.Sequential)]
  private struct RECT
  {
    public int Left;
    public int Top;
    public int Right;
    public int Bottom;
  }

  [DllImport("user32.dll")]
  private static extern IntPtr GetTopWindow(IntPtr h);

  [DllImport("user32.dll")]
  private static extern IntPtr GetWindow(IntPtr h, uint command);

  [DllImport("user32.dll")]
  private static extern bool IsWindowVisible(IntPtr h);

  [DllImport("user32.dll")]
  private static extern bool IsIconic(IntPtr h);

  [DllImport("user32.dll")]
  private static extern bool GetWindowRect(IntPtr h, out RECT rect);

  [DllImport("user32.dll")]
  private static extern IntPtr SetThreadDpiAwarenessContext(IntPtr context);

  [DllImport("user32.dll")]
  private static extern bool ShowWindowAsync(IntPtr h, int command);

  [DllImport("user32.dll")]
  private static extern bool SetForegroundWindow(IntPtr h);

  [DllImport("dwmapi.dll")]
  private static extern int DwmGetWindowAttribute(IntPtr h, int attribute, out RECT rect, int size);

  [DllImport("dwmapi.dll")]
  private static extern int DwmGetWindowAttribute(IntPtr h, int attribute, out int value, int size);

  private static bool TryGetBounds(long id, out int x, out int y, out int width, out int height)
  {
    x = 0;
    y = 0;
    width = 0;
    height = 0;
    IntPtr h = new IntPtr(id);
    if (!IsWindowVisible(h) || IsIconic(h)) return false;
    int cloaked = 0;
    // 跳过虚拟桌面或挂起 UWP 窗口（DWMWA_CLOAKED=14），避免遮挡真实可见窗口。
    if (DwmGetWindowAttribute(h, 14, out cloaked, 4) == 0 && cloaked != 0) return false;
    RECT rect;
    if (DwmGetWindowAttribute(h, 9, out rect, Marshal.SizeOf(typeof(RECT))) != 0 &&
        !GetWindowRect(h, out rect))
    {
      return false;
    }
    if (rect.Right <= rect.Left || rect.Bottom <= rect.Top) return false;
    x = rect.Left;
    y = rect.Top;
    width = rect.Right - rect.Left;
    height = rect.Bottom - rect.Top;
    return true;
  }

  private static void AppendEntry(StringBuilder sb, long id, int x, int y, int width, int height)
  {
    sb.Append("{\"id\":").Append(id)
      .Append(",\"x\":").Append(x)
      .Append(",\"y\":").Append(y)
      .Append(",\"width\":").Append(width)
      .Append(",\"height\":").Append(height)
      .Append('}');
  }

  public static int Main(string[] args)
  {
    try
    {
      SetThreadDpiAwarenessContext(new IntPtr(-4));
    }
    catch
    {
      // 较旧 Windows 版本不支持 Per-Monitor v2 时继续使用默认 DPI 上下文。
    }

    string command = args.Length > 0 ? args[0] : "list";
    if (command == "list")
    {
      StringBuilder sb = new StringBuilder(1024);
      sb.Append('[');
      bool first = true;
      HashSet<long> seen = new HashSet<long>();
      for (IntPtr h = GetTopWindow(IntPtr.Zero); h != IntPtr.Zero; h = GetWindow(h, 2))
      {
        long id = h.ToInt64();
        if (!seen.Add(id)) break;
        int x, y, width, height;
        if (!TryGetBounds(id, out x, out y, out width, out height)) continue;
        if (!first) sb.Append(',');
        first = false;
        AppendEntry(sb, id, x, y, width, height);
      }
      sb.Append(']');
      Console.WriteLine(sb.ToString());
      return 0;
    }

    if (args.Length < 2)
    {
      Console.WriteLine("null");
      return 1;
    }

    long targetId;
    if (!long.TryParse(args[1], out targetId) || targetId <= 0)
    {
      Console.WriteLine(command == "front" ? "false" : "null");
      return 1;
    }

    if (command == "bounds")
    {
      int x, y, width, height;
      if (!TryGetBounds(targetId, out x, out y, out width, out height))
      {
        Console.WriteLine("null");
        return 0;
      }
      StringBuilder sb = new StringBuilder(96);
      AppendEntry(sb, targetId, x, y, width, height);
      Console.WriteLine(sb.ToString());
      return 0;
    }

    if (command == "front")
    {
      IntPtr h = new IntPtr(targetId);
      if (IsIconic(h)) ShowWindowAsync(h, 9);
      Console.WriteLine(SetForegroundWindow(h) ? "true" : "false");
      return 0;
    }

    Console.WriteLine("null");
    return 1;
  }
}
