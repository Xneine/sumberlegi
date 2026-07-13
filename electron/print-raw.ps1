param(
    [Parameter(Mandatory = $true)][string]$FilePath,
    [string]$PrinterName
)

$ErrorActionPreference = 'Stop'

try {
    if ([string]::IsNullOrWhiteSpace($PrinterName)) {
        $default = Get-CimInstance -ClassName Win32_Printer -Filter "Default=TRUE" -ErrorAction Stop
        if (-not $default) { throw "Tidak ada printer default yang terpasang di Windows." }
        $PrinterName = $default.Name
    }

    # RawPrinterHelper: kirim byte mentah ke spooler via winspool.drv (datatype "RAW"),
    # supaya kode kontrol ESC/P tidak diproses ulang oleh driver printer.
    $source = @'
using System;
using System.Runtime.InteropServices;

public class RawPrinterHelper {
    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Ansi)]
    public class DOCINFOA {
        [MarshalAs(UnmanagedType.LPStr)] public string pDocName;
        [MarshalAs(UnmanagedType.LPStr)] public string pOutputFile;
        [MarshalAs(UnmanagedType.LPStr)] public string pDataType;
    }

    [DllImport("winspool.Drv", EntryPoint = "OpenPrinterA", SetLastError = true, CharSet = CharSet.Ansi, ExactSpelling = true, CallingConvention = CallingConvention.StdCall)]
    public static extern bool OpenPrinter(string szPrinter, out IntPtr hPrinter, IntPtr pd);

    [DllImport("winspool.Drv", EntryPoint = "ClosePrinter", SetLastError = true, ExactSpelling = true, CallingConvention = CallingConvention.StdCall)]
    public static extern bool ClosePrinter(IntPtr hPrinter);

    [DllImport("winspool.Drv", EntryPoint = "StartDocPrinterA", SetLastError = true, CharSet = CharSet.Ansi, ExactSpelling = true, CallingConvention = CallingConvention.StdCall)]
    public static extern bool StartDocPrinter(IntPtr hPrinter, Int32 level, [In, MarshalAs(UnmanagedType.LPStruct)] DOCINFOA di);

    [DllImport("winspool.Drv", EntryPoint = "EndDocPrinter", SetLastError = true, ExactSpelling = true, CallingConvention = CallingConvention.StdCall)]
    public static extern bool EndDocPrinter(IntPtr hPrinter);

    [DllImport("winspool.Drv", EntryPoint = "StartPagePrinter", SetLastError = true, ExactSpelling = true, CallingConvention = CallingConvention.StdCall)]
    public static extern bool StartPagePrinter(IntPtr hPrinter);

    [DllImport("winspool.Drv", EntryPoint = "EndPagePrinter", SetLastError = true, ExactSpelling = true, CallingConvention = CallingConvention.StdCall)]
    public static extern bool EndPagePrinter(IntPtr hPrinter);

    [DllImport("winspool.Drv", EntryPoint = "WritePrinter", SetLastError = true, ExactSpelling = true, CallingConvention = CallingConvention.StdCall)]
    public static extern bool WritePrinter(IntPtr hPrinter, IntPtr pBytes, Int32 dwCount, out Int32 dwWritten);

    public static bool SendBytesToPrinter(string printerName, byte[] bytes) {
        IntPtr hPrinter;
        DOCINFOA di = new DOCINFOA { pDocName = "Tagihan RAW", pDataType = "RAW" };
        IntPtr pBytes = Marshal.AllocCoTaskMem(bytes.Length);
        Marshal.Copy(bytes, 0, pBytes, bytes.Length);
        bool ok;
        try {
            if (!OpenPrinter(printerName, out hPrinter, IntPtr.Zero))
                throw new Exception("OpenPrinter gagal untuk '" + printerName + "'");
            try {
                if (!StartDocPrinter(hPrinter, 1, di))
                    throw new Exception("StartDocPrinter gagal");
                try {
                    if (!StartPagePrinter(hPrinter))
                        throw new Exception("StartPagePrinter gagal");
                    int written;
                    ok = WritePrinter(hPrinter, pBytes, bytes.Length, out written);
                    if (!ok) throw new Exception("WritePrinter gagal");
                    if (written != bytes.Length) throw new Exception("Data terkirim tidak lengkap: " + written + "/" + bytes.Length + " byte");
                    EndPagePrinter(hPrinter);
                } finally {
                    EndDocPrinter(hPrinter);
                }
            } finally {
                ClosePrinter(hPrinter);
            }
        } finally {
            Marshal.FreeCoTaskMem(pBytes);
        }
        return ok;
    }
}
'@

    Add-Type -TypeDefinition $source -Language CSharp

    $bytes = [System.IO.File]::ReadAllBytes($FilePath)
    [RawPrinterHelper]::SendBytesToPrinter($PrinterName, $bytes) | Out-Null

    Write-Output "OK"
    exit 0
} catch {
    [Console]::Error.WriteLine($_.Exception.Message)
    exit 1
}
