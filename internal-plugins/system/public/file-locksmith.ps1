$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Console]::InputEncoding = New-Object System.Text.UTF8Encoding($false)
[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false)

Add-Type -TypeDefinition @"
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Threading;

public static class TabDoRestartManager
{
    [StructLayout(LayoutKind.Sequential)]
    public struct RM_UNIQUE_PROCESS
    {
        public int dwProcessId;
        public System.Runtime.InteropServices.ComTypes.FILETIME ProcessStartTime;
    }

    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    public struct RM_PROCESS_INFO
    {
        public RM_UNIQUE_PROCESS Process;
        [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 256)]
        public string strAppName;
        [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 64)]
        public string strServiceShortName;
        public int ApplicationType;
        public uint AppStatus;
        public uint TSSessionId;
        [MarshalAs(UnmanagedType.Bool)]
        public bool bRestartable;
    }

    [DllImport("rstrtmgr.dll", CharSet = CharSet.Unicode)]
    public static extern int RmStartSession(out uint pSessionHandle, int dwSessionFlags, string strSessionKey);

    [DllImport("rstrtmgr.dll")]
    public static extern int RmEndSession(uint pSessionHandle);

    [DllImport("rstrtmgr.dll", CharSet = CharSet.Unicode)]
    public static extern int RmRegisterResources(
        uint pSessionHandle,
        uint nFiles,
        string[] rgsFilenames,
        uint nApplications,
        [In] RM_UNIQUE_PROCESS[] rgApplications,
        uint nServices,
        string[] rgsServiceNames);

    [DllImport("rstrtmgr.dll")]
    public static extern int RmGetList(
        uint dwSessionHandle,
        out uint pnProcInfoNeeded,
        ref uint pnProcInfo,
        [In, Out] RM_PROCESS_INFO[] rgAffectedApps,
        out uint lpdwRebootReasons);
}

public sealed class TabDoHandleMatch
{
    public int ProcessId;
    public string TargetPath;
}

public static class TabDoHandleScanner
{
    [StructLayout(LayoutKind.Sequential)]
    private struct SYSTEM_HANDLE_TABLE_ENTRY_INFO_EX
    {
        public IntPtr Object;
        public UIntPtr UniqueProcessId;
        public UIntPtr HandleValue;
        public uint GrantedAccess;
        public ushort CreatorBackTraceIndex;
        public ushort ObjectTypeIndex;
        public uint HandleAttributes;
        public uint Reserved;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct UNICODE_STRING
    {
        public ushort Length;
        public ushort MaximumLength;
        public IntPtr Buffer;
    }

    private sealed class HandleTarget
    {
        public string OriginalPath;
        public string NtPath;
        public bool MatchPrefix;
    }

    private sealed class QueryWorker
    {
        private readonly AutoResetEvent reqEvent = new AutoResetEvent(false);
        private readonly AutoResetEvent doneEvent = new AutoResetEvent(false);
        private readonly IntPtr nameBuffer = Marshal.AllocHGlobal(16384);
        private const int BufferBytes = 16384;
        private volatile bool stop;
        private IntPtr pendingHandle = IntPtr.Zero;
        private string pendingName;
        private IntPtr threadHandle = IntPtr.Zero;
        private readonly Thread thread;

        public QueryWorker()
        {
            var ready = new ManualResetEventSlim(false);
            this.thread = new Thread(() =>
            {
                try
                {
                    uint tid = GetCurrentThreadId();
                    this.threadHandle = OpenThread(0x001F03FF, false, tid);
                    ready.Set();
                    while (!this.stop)
                    {
                        this.reqEvent.WaitOne();
                        if (this.stop) break;
                        string resolved = null;
                        IntPtr handle = this.pendingHandle;
                        // Query name only on disk file handles; pipe handles can block synchronous I/O.
                        if (handle != IntPtr.Zero && GetFileType(handle) == 1)
                        {
                            resolved = GetNtObjectName(handle, this.nameBuffer, BufferBytes);
                        }
                        this.pendingName = resolved;
                        this.doneEvent.Set();
                    }
                }
                catch
                {
                    try { this.doneEvent.Set(); } catch { }
                }
                finally
                {
                    IntPtr th = Interlocked.Exchange(ref this.threadHandle, IntPtr.Zero);
                    if (th != IntPtr.Zero) CloseHandle(th);
                    Marshal.FreeHGlobal(this.nameBuffer);
                    this.reqEvent.Dispose();
                    this.doneEvent.Dispose();
                }
            });
            this.thread.IsBackground = true;
            this.thread.Start();
            ready.Wait();
            ready.Dispose();
        }

        public bool TryQueryName(IntPtr handle, out string name)
        {
            name = null;
            this.pendingName = null;
            this.pendingHandle = handle;
            this.doneEvent.Reset();
            this.reqEvent.Set();
            if (!this.doneEvent.WaitOne(15))
            {
                IntPtr th = this.threadHandle;
                if (th != IntPtr.Zero) CancelSynchronousIo(th);
                if (!this.doneEvent.WaitOne(40))
                {
                    return false;
                }
            }
            name = this.pendingName;
            return true;
        }

        public void Retire()
        {
            this.stop = true;
            try { this.reqEvent.Set(); } catch { }
        }
    }

    [DllImport("ntdll.dll")]
    private static extern int NtQuerySystemInformation(
        int SystemInformationClass,
        IntPtr SystemInformation,
        int SystemInformationLength,
        out int ReturnLength);

    [DllImport("ntdll.dll")]
    private static extern int NtQueryObject(
        IntPtr Handle,
        int ObjectInformationClass,
        IntPtr ObjectInformation,
        int ObjectInformationLength,
        out int ReturnLength);

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern IntPtr OpenProcess(uint dwDesiredAccess, bool bInheritHandle, int dwProcessId);

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern bool DuplicateHandle(
        IntPtr hSourceProcessHandle,
        IntPtr hSourceHandle,
        IntPtr hTargetProcessHandle,
        out IntPtr lpTargetHandle,
        uint dwDesiredAccess,
        bool bInheritHandle,
        uint dwOptions);

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern bool CloseHandle(IntPtr hObject);

    [DllImport("kernel32.dll")]
    private static extern IntPtr GetCurrentProcess();

    [DllImport("kernel32.dll")]
    private static extern int GetCurrentProcessId();

    [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    private static extern IntPtr CreateFileW(
        string lpFileName,
        uint dwDesiredAccess,
        uint dwShareMode,
        IntPtr lpSecurityAttributes,
        uint dwCreationDisposition,
        uint dwFlagsAndAttributes,
        IntPtr hTemplateFile);

    [DllImport("kernel32.dll")]
    private static extern uint GetFileType(IntPtr hFile);

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern IntPtr OpenThread(uint dwDesiredAccess, bool bInheritHandle, uint dwThreadId);

    [DllImport("kernel32.dll")]
    private static extern uint GetCurrentThreadId();

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern bool CancelSynchronousIo(IntPtr hThread);

    private static string GetNtObjectName(IntPtr handle, IntPtr nameBuffer, int bufferBytes)
    {
        int returnLength;
        if (NtQueryObject(handle, 1, nameBuffer, bufferBytes, out returnLength) != 0) return null;
        var name = Marshal.PtrToStructure<UNICODE_STRING>(nameBuffer);
        if (name.Length == 0 || name.Buffer == IntPtr.Zero) return null;
        return Marshal.PtrToStringUni(name.Buffer, name.Length / 2);
    }

    private static string NormalizeNtDevicePath(string targetPath, IntPtr nameBuffer, int bufferBytes)
    {
        // Use backup semantics so both directories and regular files can be opened for path resolution.
        IntPtr handle = CreateFileW(targetPath, 0, 7, IntPtr.Zero, 3, 0x02000000, IntPtr.Zero);
        if (handle == IntPtr.Zero || handle == new IntPtr(-1)) return null;
        try
        {
            string ntPath = GetNtObjectName(handle, nameBuffer, bufferBytes);
            return string.IsNullOrEmpty(ntPath) ? null : ntPath.TrimEnd('\\');
        }
        finally
        {
            CloseHandle(handle);
        }
    }

    private static IntPtr QuerySystemHandleTable()
    {
        int bufferSize = 4 * 1024 * 1024;
        IntPtr buffer = Marshal.AllocHGlobal(bufferSize);
        try
        {
            int returnLength;
            int status;
            while ((status = NtQuerySystemInformation(64, buffer, bufferSize, out returnLength)) == unchecked((int)0xC0000004))
            {
                Marshal.FreeHGlobal(buffer);
                buffer = IntPtr.Zero;
                bufferSize = Math.Max(bufferSize * 2, returnLength + 256 * 1024);
                buffer = Marshal.AllocHGlobal(bufferSize);
            }
            if (status != 0)
            {
                Marshal.FreeHGlobal(buffer);
                return IntPtr.Zero;
            }
            return buffer;
        }
        catch
        {
            if (buffer != IntPtr.Zero) Marshal.FreeHGlobal(buffer);
            return IntPtr.Zero;
        }
    }

    private static ushort GetFileObjectTypeIndex(IntPtr tableBuffer, IntPtr openFileHandle)
    {
        int myPid = GetCurrentProcessId();
        long count = Marshal.ReadIntPtr(tableBuffer).ToInt64();
        int headerSize = IntPtr.Size * 2;
        int entrySize = Marshal.SizeOf<SYSTEM_HANDLE_TABLE_ENTRY_INFO_EX>();
        ulong targetHandle = (ulong)openFileHandle.ToInt64();
        for (long i = 0; i < count; i++)
        {
            IntPtr entryPtr = new IntPtr(tableBuffer.ToInt64() + headerSize + i * entrySize);
            var entry = Marshal.PtrToStructure<SYSTEM_HANDLE_TABLE_ENTRY_INFO_EX>(entryPtr);
            if ((int)entry.UniqueProcessId.ToUInt64() == myPid && entry.HandleValue.ToUInt64() == targetHandle)
            {
                return entry.ObjectTypeIndex;
            }
        }
        return 0;
    }

    public static List<TabDoHandleMatch> FindHandleMatches(string[] paths, bool[] isDirectories)
    {
        var matches = new List<TabDoHandleMatch>();
        if (paths == null || isDirectories == null || paths.Length == 0 || paths.Length != isDirectories.Length)
        {
            return matches;
        }

        const int nameBufferBytes = 16384;
        IntPtr nameBuffer = Marshal.AllocHGlobal(nameBufferBytes);
        IntPtr tableBuffer = IntPtr.Zero;
        IntPtr probeHandle = IntPtr.Zero;
        try
        {
            var targets = new List<HandleTarget>();
            for (int i = 0; i < paths.Length; i++)
            {
                string ntPath = NormalizeNtDevicePath(paths[i], nameBuffer, nameBufferBytes);
                if (string.IsNullOrEmpty(ntPath)) continue;
                targets.Add(new HandleTarget
                {
                    OriginalPath = paths[i],
                    NtPath = ntPath,
                    MatchPrefix = isDirectories[i]
                });
            }
            if (targets.Count == 0) return matches;

            // Open a probe file handle before taking the snapshot so its ObjectTypeIndex appears in tableBuffer.
            probeHandle = CreateFileW("NUL", 0, 7, IntPtr.Zero, 3, 0, IntPtr.Zero);
            if (probeHandle == IntPtr.Zero || probeHandle == new IntPtr(-1))
            {
                probeHandle = IntPtr.Zero;
                return matches;
            }

            tableBuffer = QuerySystemHandleTable();
            if (tableBuffer == IntPtr.Zero) return matches;

            ushort fileTypeIndex = GetFileObjectTypeIndex(tableBuffer, probeHandle);
            CloseHandle(probeHandle);
            probeHandle = IntPtr.Zero;
            if (fileTypeIndex == 0) return matches;

            int myPid = GetCurrentProcessId();
            IntPtr currentProcess = GetCurrentProcess();
            long count = Marshal.ReadIntPtr(tableBuffer).ToInt64();
            int headerSize = IntPtr.Size * 2;
            int entrySize = Marshal.SizeOf<SYSTEM_HANDLE_TABLE_ENTRY_INFO_EX>();

            var handlesByPid = new Dictionary<int, List<IntPtr>>();
            for (long i = 0; i < count; i++)
            {
                IntPtr entryPtr = new IntPtr(tableBuffer.ToInt64() + headerSize + i * entrySize);
                var entry = Marshal.PtrToStructure<SYSTEM_HANDLE_TABLE_ENTRY_INFO_EX>(entryPtr);
                if (entry.ObjectTypeIndex != fileTypeIndex) continue;
                int pid = (int)entry.UniqueProcessId.ToUInt64();
                if (pid <= 4 || pid == myPid) continue;
                List<IntPtr> list;
                if (!handlesByPid.TryGetValue(pid, out list))
                {
                    list = new List<IntPtr>();
                    handlesByPid[pid] = list;
                }
                list.Add((IntPtr)(long)entry.HandleValue.ToUInt64());
            }

            QueryWorker worker = new QueryWorker();
            int retiredWorkers = 0;
            try
            {
                var seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
                foreach (var pair in handlesByPid)
                {
                    int pid = pair.Key;
                    IntPtr hProcess = OpenProcess(0x0040, false, pid);
                    if (hProcess == IntPtr.Zero) continue;
                    try
                    {
                        foreach (var sourceHandle in pair.Value)
                        {
                            IntPtr duplicated;
                            if (!DuplicateHandle(hProcess, sourceHandle, currentProcess, out duplicated, 0, false, 0))
                            {
                                continue;
                            }
                            try
                            {
                                string resolvedName;
                                if (!worker.TryQueryName(duplicated, out resolvedName))
                                {
                                    worker.Retire();
                                    retiredWorkers++;
                                    if (retiredWorkers >= 24)
                                    {
                                        worker = null;
                                        break;
                                    }
                                    worker = new QueryWorker();
                                    continue;
                                }
                                if (string.IsNullOrEmpty(resolvedName)) continue;
                                foreach (var target in targets)
                                {
                                    bool matched = target.MatchPrefix
                                        ? (resolvedName.Equals(target.NtPath, StringComparison.OrdinalIgnoreCase) ||
                                           resolvedName.StartsWith(target.NtPath + "\\", StringComparison.OrdinalIgnoreCase))
                                        : resolvedName.Equals(target.NtPath, StringComparison.OrdinalIgnoreCase);
                                    if (!matched) continue;
                                    string key = pid + "|" + target.OriginalPath;
                                    if (seen.Add(key))
                                    {
                                        matches.Add(new TabDoHandleMatch
                                        {
                                            ProcessId = pid,
                                            TargetPath = target.OriginalPath
                                        });
                                    }
                                }
                            }
                            finally
                            {
                                CloseHandle(duplicated);
                            }
                        }
                    }
                    finally
                    {
                        CloseHandle(hProcess);
                    }
                    if (retiredWorkers >= 24) break;
                }
            }
            finally
            {
                if (worker != null) worker.Retire();
            }
        }
        finally
        {
            if (probeHandle != IntPtr.Zero) CloseHandle(probeHandle);
            if (tableBuffer != IntPtr.Zero) Marshal.FreeHGlobal(tableBuffer);
            Marshal.FreeHGlobal(nameBuffer);
        }
        return matches;
    }
}
"@

$script:processCache = @{}
$script:maxErrors = 20
$script:maxDirectoryFiles = 20000
$script:batchSize = 1024

function Add-ScanError {
    param($Errors, [string]$Path, [string]$Message)

    if ($Errors.Count -ge $script:maxErrors) { return }
    [void]$Errors.Add(@{ path = $Path; message = $Message })
}

function Get-LockingProcessIds {
    param([string[]]$Files)

    $session = [uint32]0
    $key = [Guid]::NewGuid().ToString()
    $result = [TabDoRestartManager]::RmStartSession([ref]$session, 0, $key)
    if ($result -ne 0) { throw "RmStartSession failed: $result" }
    try {
        $result = [TabDoRestartManager]::RmRegisterResources($session, [uint32]$Files.Count, $Files, [uint32]0, $null, [uint32]0, $null)
        if ($result -ne 0) { throw "RmRegisterResources failed: $result" }

        while ($true) {
            $needed = [uint32]0
            $count = [uint32]0
            $reasons = [uint32]0
            $result = [TabDoRestartManager]::RmGetList($session, [ref]$needed, [ref]$count, $null, [ref]$reasons)
            if ($result -eq 0) { return @() }
            if ($result -ne 234) { throw "RmGetList failed: $result" }

            $count = $needed
            $apps = [Array]::CreateInstance([TabDoRestartManager+RM_PROCESS_INFO], [int]$count)
            $result = [TabDoRestartManager]::RmGetList($session, [ref]$needed, [ref]$count, $apps, [ref]$reasons)
            if ($result -eq 0) {
                return @($apps | Select-Object -First ([int]$count) | ForEach-Object { $_.Process.dwProcessId })
            }
            if ($result -ne 234) { throw "RmGetList failed: $result" }
        }
    } finally {
        [void][TabDoRestartManager]::RmEndSession($session)
    }
}

function Find-LockingProcessIds {
    param([string[]]$Files, $Errors)

    if ($Files.Count -eq 0) { return @() }
    try {
        return @(Get-LockingProcessIds -Files $Files)
    } catch {
        $message = $_.Exception.Message
        # Access denied usually comes from one protected item; split the batch to isolate it.
        if ($Files.Count -gt 1) {
            $middle = [int][Math]::Floor($Files.Count / 2)
            $left = @($Files[0..($middle - 1)])
            $right = @($Files[$middle..($Files.Count - 1)])
            $leftIds = @(Find-LockingProcessIds -Files $left -Errors $Errors)
            $rightIds = @(Find-LockingProcessIds -Files $right -Errors $Errors)
            return @($leftIds + $rightIds)
        }
        if ($message -match 'failed: 5') { $message = 'ACCESS_DENIED' }
        Add-ScanError -Errors $Errors -Path $Files[0] -Message $message
        return @()
    }
}

function Get-FilesRecursive {
    param([string]$Root, [int]$Remaining, $Errors)

    $files = New-Object System.Collections.Generic.List[string]
    $stack = New-Object System.Collections.Generic.Stack[string]
    $stack.Push($Root)
    $skipped = 0
    $truncated = $false
    while ($stack.Count -gt 0) {
        if ($files.Count -ge $Remaining) { $truncated = $true; break }
        $current = $stack.Pop()
        try {
            foreach ($file in [System.IO.Directory]::EnumerateFiles($current)) {
                $files.Add($file)
                if ($files.Count -ge $Remaining) { $truncated = $true; break }
            }
        } catch { $skipped++ }
        if ($files.Count -ge $Remaining) { break }
        try {
            foreach ($directory in [System.IO.Directory]::EnumerateDirectories($current)) {
                try {
                    $attributes = [System.IO.File]::GetAttributes($directory)
                    if (($attributes -band [System.IO.FileAttributes]::ReparsePoint) -ne 0) { continue }
                } catch { $skipped++; continue }
                $stack.Push($directory)
            }
        } catch { $skipped++ }
    }
    if ($skipped -gt 0) { Add-ScanError -Errors $Errors -Path $Root -Message "SKIPPED:$skipped" }
    if ($truncated) { Add-ScanError -Errors $Errors -Path $Root -Message "TRUNCATED:$Remaining" }
    return @{ Files = @($files.ToArray()); Truncated = $truncated; Skipped = $skipped }
}

function Get-ProcessDetails {
    param([int]$ProcessId)

    if ($script:processCache.ContainsKey($ProcessId)) { return $script:processCache[$ProcessId] }
    $details = [ordered]@{
        pid = $ProcessId
        name = ''
        user = ''
        path = ''
        startedAt = $null
    }
    try {
        $process = Get-Process -Id $ProcessId -ErrorAction Stop
        $details.name = $process.ProcessName
        try { $details.path = $process.Path } catch { }
        try { $details.startedAt = $process.StartTime.ToUniversalTime().ToString('o') } catch { }
    } catch { }
    try {
        $cim = Get-CimInstance Win32_Process -Filter "ProcessId=$ProcessId" -ErrorAction Stop
        if (-not $details.name -and $cim.Name) { $details.name = [IO.Path]::GetFileNameWithoutExtension($cim.Name) }
        if (-not $details.path -and $cim.ExecutablePath) { $details.path = $cim.ExecutablePath }
        $owner = Invoke-CimMethod -InputObject $cim -MethodName GetOwner -ErrorAction Stop
        if ($owner.User) { $details.user = if ($owner.Domain) { "$($owner.Domain)\$($owner.User)" } else { $owner.User } }
    } catch { }
    $script:processCache[$ProcessId] = $details
    return $details
}

function Add-LockMatch {
    param($LockMap, [int]$ProcessId, [string[]]$Labels)

    if ($ProcessId -le 0) { return }
    $key = [string]$ProcessId
    if (-not $LockMap.Contains($key)) {
        $LockMap[$key] = @{
            process = Get-ProcessDetails -ProcessId $ProcessId
            files = New-Object System.Collections.Generic.List[string]
        }
    }
    foreach ($label in $Labels) {
        if (-not $LockMap[$key].files.Contains($label)) { [void]$LockMap[$key].files.Add($label) }
    }
}

function Invoke-Scan {
    param([string[]]$Paths)

    $script:processCache = @{}
    $lockMap = [ordered]@{}
    $errors = New-Object System.Collections.ArrayList
    $files = New-Object System.Collections.ArrayList
    $directories = New-Object System.Collections.ArrayList
    $truncated = $false

    foreach ($path in $Paths) {
        try {
            $item = Get-Item -LiteralPath $path -Force -ErrorAction Stop
            if ($item.PSIsContainer) { [void]$directories.Add($path) }
            else { [void]$files.Add($path) }
        } catch {
            Add-ScanError -Errors $errors -Path $path -Message 'NOT_ACCESSIBLE'
        }
    }

    # Direct file selections are queried one by one so the result keeps precise file mapping.
    foreach ($file in $files) {
        $processIds = @(Find-LockingProcessIds -Files @($file) -Errors $errors)
        foreach ($processId in $processIds) { Add-LockMatch -LockMap $lockMap -ProcessId $processId -Labels @($file) }
    }

    # Directories are expanded once, then queried in bounded batches to avoid one session per file.
    $remaining = $script:maxDirectoryFiles
    foreach ($directory in $directories) {
        if ($remaining -le 0) {
            Add-ScanError -Errors $errors -Path $directory -Message "TRUNCATED:$($script:maxDirectoryFiles)"
            $truncated = $true
            continue
        }
        $scan = Get-FilesRecursive -Root $directory -Remaining $remaining -Errors $errors
        $directoryFiles = @($scan.Files)
        $remaining -= $directoryFiles.Count
        if ($scan.Truncated) { $truncated = $true }
        for ($index = 0; $index -lt $directoryFiles.Count; $index += $script:batchSize) {
            $end = [Math]::Min($index + $script:batchSize - 1, $directoryFiles.Count - 1)
            $batch = @($directoryFiles[$index..$end])
            $processIds = @(Find-LockingProcessIds -Files $batch -Errors $errors)
            foreach ($processId in $processIds) { Add-LockMatch -LockMap $lockMap -ProcessId $processId -Labels @($directory) }
        }
    }

    # Restart Manager rejects directory paths with ERROR_ACCESS_DENIED; scan kernel handles for directories and direct targets as well.
    $handlePaths = New-Object System.Collections.Generic.List[string]
    $handleIsDirs = New-Object System.Collections.Generic.List[bool]
    foreach ($directory in $directories) {
        $handlePaths.Add($directory)
        $handleIsDirs.Add($true)
    }
    foreach ($file in $files) {
        $handlePaths.Add($file)
        $handleIsDirs.Add($false)
    }
    if ($handlePaths.Count -gt 0) {
        try {
            $handleMatches = [TabDoHandleScanner]::FindHandleMatches($handlePaths.ToArray(), $handleIsDirs.ToArray())
            foreach ($match in $handleMatches) {
                Add-LockMatch -LockMap $lockMap -ProcessId $match.ProcessId -Labels @($match.TargetPath)
            }
        } catch {
            # Non-fatal fallback: Restart Manager results are still preserved if handle enumeration fails.
        }
    }

    $processes = @()
    foreach ($entry in $lockMap.Values) {
        $processes += @{
            pid = $entry.process.pid
            name = $entry.process.name
            user = $entry.process.user
            path = $entry.process.path
            startedAt = $entry.process.startedAt
            files = @($entry.files.ToArray())
        }
    }
    return @{
        processes = @($processes)
        errors = @($errors.ToArray())
        scannedFiles = $files.Count + ($script:maxDirectoryFiles - $remaining)
        truncated = $truncated
    }
}

function Invoke-Kill {
    param([int[]]$ProcessIds)

    $results = @()
    foreach ($processId in $ProcessIds) {
        if ($processId -le 4 -or $processId -eq $PID) {
            $results += @{ pid = $processId; success = $false; error = 'Protected process' }
            continue
        }
        try {
            Stop-Process -Id $processId -Force -ErrorAction Stop
            $results += @{ pid = $processId; success = $true; error = $null }
        } catch {
            $results += @{ pid = $processId; success = $false; error = $_.Exception.Message }
        }
    }
    return @{ results = @($results) }
}

while ($null -ne ($line = [Console]::ReadLine())) {
    $request = $null
    try {
        $request = $line | ConvertFrom-Json
        if ($request.action -eq 'scan') {
            $payload = Invoke-Scan -Paths @($request.paths)
            $response = @{
                id = $request.id
                ok = $true
                processes = $payload.processes
                errors = $payload.errors
                scannedFiles = $payload.scannedFiles
                truncated = $payload.truncated
            }
        } elseif ($request.action -eq 'kill') {
            $payload = Invoke-Kill -ProcessIds @($request.pids)
            $response = @{ id = $request.id; ok = $true; results = $payload.results }
        } else {
            throw "Unknown action"
        }
    } catch {
        $response = @{ id = $(if ($request) { $request.id } else { $null }); ok = $false; error = $_.Exception.Message }
    }
    $response | ConvertTo-Json -Depth 8 -Compress | ForEach-Object { [Console]::WriteLine($_) }
}
