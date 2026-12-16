'use strict';
// Curated public reference records. Nothing is executed. IDs stay stable.
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.TechDeskCommandCatalogue=api})(globalThis,function(){
 const groups=[
{
  "id": "files-folders",
  "name": "Files & folders",
  "icon": "files-folders"
},
  {
    "id": "network",
    "name": "Networking",
    "icon": "wifi"
  },
  {
    "id": "office",
    "name": "Microsoft Office",
    "icon": "microsoft-office"
  },
  {
    "id": "printers",
    "name": "Printers",
    "icon": "printers"
  },
  {
    "id": "services",
    "name": "Services & processes",
    "icon": "windows"
  },
  {
    "id": "storage",
    "name": "Storage & disks",
    "icon": "storage-devices"
  },
  {
    "id": "info",
    "name": "System information",
    "icon": "hardware"
  },
  {
    "id": "accounts",
    "name": "User accounts",
    "icon": "windows-accounts"
  },
  {
    "id": "repair",
    "name": "Windows repair",
    "icon": "windows-recovery"
  },
  {
    "id": "shortcuts",
    "name": "Windows shortcuts",
    "icon": "software"
  },
  {
    "id": "updates",
    "name": "Windows updates",
    "icon": "windows-updates"
  }
];
 const records=[
  {
    "id": "ipconfig",
    "group": "network",
    "title": "Show IP configuration",
    "code": "ipconfig",
    "shell": "both",
    "effect": "read",
    "admin": false,
    "description": "Show adapter addresses and default gateways.",
    "url": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ipconfig",
    "warning": ""
  },
  {
    "id": "ipconfig-all",
    "group": "network",
    "title": "Show full network configuration",
    "code": "ipconfig /all",
    "shell": "both",
    "effect": "read",
    "admin": false,
    "description": "Inspect IP addresses, DHCP, DNS servers and gateways.",
    "url": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ipconfig",
    "warning": ""
  },
  {
    "id": "dns-lookup",
    "group": "network",
    "title": "Test DNS resolution",
    "code": "nslookup www.google.com",
    "shell": "both",
    "effect": "read",
    "admin": false,
    "description": "Check name resolution; substitute the affected website.",
    "url": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/nslookup",
    "warning": ""
  },
  {
    "id": "https-test",
    "group": "network",
    "title": "Test HTTPS connectivity",
    "code": "Test-NetConnection www.google.com -Port 443",
    "shell": "ps",
    "effect": "read",
    "admin": false,
    "description": "Test whether TCP port 443 is reachable; this does not prove a webpage or TLS works.",
    "url": "https://learn.microsoft.com/en-us/powershell/module/nettcpip/test-netconnection",
    "warning": ""
  },
  {
    "id": "ping",
    "group": "network",
    "title": "Test basic connectivity",
    "code": "ping 1.1.1.1",
    "shell": "both",
    "effect": "read",
    "admin": false,
    "description": "Test ICMP reachability to an example public IP; some networks block ping.",
    "url": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ping",
    "warning": ""
  },
  {
    "id": "tracert",
    "group": "network",
    "title": "Trace a network route",
    "code": "tracert www.google.com",
    "shell": "both",
    "effect": "read",
    "admin": false,
    "description": "Show route hops; timeouts alone do not establish a fault.",
    "url": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/tracert",
    "warning": ""
  },
  {
    "id": "dns-cache",
    "group": "network",
    "title": "Inspect DNS cache",
    "code": "ipconfig /displaydns",
    "shell": "both",
    "effect": "read",
    "admin": false,
    "description": "View cached name records; output may reveal browsing-related hostnames.",
    "url": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ipconfig",
    "warning": ""
  },
  {
    "id": "net-config",
    "group": "network",
    "title": "Inspect network adapters",
    "code": "Get-NetIPConfiguration",
    "shell": "ps",
    "effect": "read",
    "admin": false,
    "description": "Show interface IP configuration and DNS.",
    "url": "https://learn.microsoft.com/en-us/powershell/module/nettcpip/get-netipconfiguration",
    "warning": ""
  },
  {
    "id": "dns-flush",
    "group": "network",
    "title": "Flush DNS cache",
    "code": "ipconfig /flushdns",
    "shell": "both",
    "effect": "change",
    "admin": true,
    "description": "Clear cached DNS records, not network settings.",
    "url": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ipconfig",
    "warning": "Requires elevation if access is denied; use after checking name resolution."
  },
  {
    "id": "dhcp-renew",
    "group": "network",
    "title": "Renew DHCP lease",
    "code": "ipconfig /renew",
    "shell": "both",
    "effect": "disconnect",
    "admin": true,
    "description": "Renew IP configuration on DHCP-enabled adapters.",
    "url": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ipconfig",
    "warning": "May change the IP address or interrupt remote access. Arrange reconnection first."
  },
  {
    "id": "dhcp-release",
    "group": "network",
    "title": "Release DHCP lease",
    "code": "ipconfig /release",
    "shell": "both",
    "effect": "disconnect",
    "admin": true,
    "description": "Release DHCP IPv4 configuration.",
    "url": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ipconfig",
    "warning": "Likely to disconnect the remote session. Do not run remotely without a recovery plan."
  },
  {
    "id": "winsock-reset",
    "group": "network",
    "title": "Reset Winsock",
    "code": "netsh winsock reset",
    "shell": "both",
    "effect": "disconnect",
    "admin": true,
    "description": "Reset Winsock catalog; restart may be needed.",
    "url": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/netsh-winsock",
    "warning": "Can disrupt networking or require a reboot. Use only after diagnostics and consent."
  },
  {
    "id": "proxy-check",
    "group": "network",
    "title": "Show WinHTTP proxy",
    "code": "netsh winhttp show proxy",
    "shell": "both",
    "effect": "read",
    "admin": false,
    "description": "Inspect WinHTTP proxy settings; browser proxy configuration can differ.",
    "url": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/netsh",
    "warning": ""
  },
  {
    "id": "printer-list",
    "group": "printers",
    "title": "List installed printers",
    "code": "Get-Printer",
    "shell": "ps",
    "effect": "read",
    "admin": false,
    "description": "Show installed printer names and properties.",
    "url": "https://learn.microsoft.com/en-us/powershell/module/printmanagement/get-printer",
    "warning": ""
  },
  {
    "id": "printer-spooler",
    "group": "printers",
    "title": "Check Print Spooler",
    "code": "Get-Service Spooler",
    "shell": "ps",
    "effect": "read",
    "admin": false,
    "description": "Check the print service status.",
    "url": "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-service",
    "warning": ""
  },
  {
    "id": "printer-restart",
    "group": "printers",
    "title": "Restart Print Spooler",
    "code": "Restart-Service Spooler",
    "shell": "ps",
    "effect": "change",
    "admin": true,
    "description": "Restart the printing service.",
    "url": "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/restart-service",
    "warning": "Can interrupt active printing; confirm no important jobs are in progress."
  },
  {
    "id": "printer-drivers",
    "group": "printers",
    "title": "List printer drivers",
    "code": "Get-PrinterDriver",
    "shell": "ps",
    "effect": "read",
    "admin": false,
    "description": "Inspect installed printer drivers.",
    "url": "https://learn.microsoft.com/en-us/powershell/module/printmanagement/get-printerdriver",
    "warning": ""
  },
  {
    "id": "print-settings",
    "group": "printers",
    "title": "Open printer settings",
    "code": "ms-settings:printers",
    "shell": "run",
    "effect": "open",
    "admin": false,
    "description": "Open Printers & scanners in Windows Settings.",
    "url": "https://learn.microsoft.com/en-us/windows/apps/develop/launch/launch-settings",
    "warning": ""
  },
  {
    "id": "office-apps",
    "group": "office",
    "title": "Open installed apps",
    "code": "ms-settings:appsfeatures",
    "shell": "run",
    "effect": "open",
    "admin": false,
    "description": "Find Microsoft 365 or Office to inspect installation and available repair options.",
    "url": "https://learn.microsoft.com/en-us/windows/apps/develop/launch/launch-settings",
    "warning": ""
  },
  {
    "id": "office-word",
    "group": "office",
    "title": "Open Word in Safe Mode",
    "code": "winword /safe",
    "shell": "run",
    "effect": "open",
    "admin": false,
    "description": "Launch installed desktop Word without usual add-ins for troubleshooting.",
    "url": "https://support.microsoft.com/en-us/office/lifecycle/open-office-apps-in-safe-mode-on-a-windows-pc",
    "warning": ""
  },
  {
    "id": "office-excel",
    "group": "office",
    "title": "Open Excel in Safe Mode",
    "code": "excel /safe",
    "shell": "run",
    "effect": "open",
    "admin": false,
    "description": "Launch installed desktop Excel in Safe Mode.",
    "url": "https://support.microsoft.com/en-us/office/lifecycle/open-office-apps-in-safe-mode-on-a-windows-pc",
    "warning": ""
  },
  {
    "id": "office-outlook",
    "group": "office",
    "title": "Open classic Outlook in Safe Mode",
    "code": "outlook /safe",
    "shell": "run",
    "effect": "open",
    "admin": false,
    "description": "Launch classic Outlook without usual add-ins; not new Outlook.",
    "url": "https://support.microsoft.com/en-us/office/lifecycle/open-office-apps-in-safe-mode-on-a-windows-pc",
    "warning": ""
  },
  {
    "id": "services",
    "group": "services",
    "title": "List running services",
    "code": "Get-Service | Where-Object Status -eq 'Running'",
    "shell": "ps",
    "effect": "read",
    "admin": false,
    "description": "Display currently running services.",
    "url": "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-service",
    "warning": ""
  },
  {
    "id": "processes",
    "group": "services",
    "title": "List processes",
    "code": "Get-Process",
    "shell": "ps",
    "effect": "read",
    "admin": false,
    "description": "Inspect running processes.",
    "url": "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-process",
    "warning": ""
  },
  {
    "id": "tasklist",
    "group": "services",
    "title": "List running tasks",
    "code": "tasklist",
    "shell": "both",
    "effect": "read",
    "admin": false,
    "description": "Display processes in a compact command-line list.",
    "url": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/tasklist",
    "warning": ""
  },
  {
    "id": "disk-volumes",
    "group": "storage",
    "title": "List disk volumes",
    "code": "Get-Volume",
    "shell": "ps",
    "effect": "read",
    "admin": false,
    "description": "Inspect volumes, health status and free space.",
    "url": "https://learn.microsoft.com/en-us/powershell/module/storage/get-volume",
    "warning": ""
  },
  {
    "id": "disk-list",
    "group": "storage",
    "title": "List disks",
    "code": "Get-Disk",
    "shell": "ps",
    "effect": "read",
    "admin": false,
    "description": "Inspect visible disks without changing partitions.",
    "url": "https://learn.microsoft.com/en-us/powershell/module/storage/get-disk",
    "warning": ""
  },
  {
    "id": "chkdsk-scan",
    "group": "storage",
    "title": "Scan the system volume",
    "code": "chkdsk C: /scan",
    "shell": "both",
    "effect": "read",
    "admin": true,
    "description": "Run an online NTFS filesystem scan on C:.",
    "url": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/chkdsk",
    "warning": "May be resource intensive; not a repair or formatting command."
  },
  {
    "id": "systeminfo",
    "group": "info",
    "title": "Show system information",
    "code": "systeminfo",
    "shell": "both",
    "effect": "read",
    "admin": false,
    "description": "Display operating system, hardware and configuration summary.",
    "url": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/systeminfo",
    "warning": ""
  },
  {
    "id": "msinfo",
    "group": "info",
    "title": "Open System Information",
    "code": "msinfo32",
    "shell": "run",
    "effect": "open",
    "admin": false,
    "description": "Open detailed system information.",
    "url": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/msinfo32",
    "warning": ""
  },
  {
    "id": "winver",
    "group": "info",
    "title": "Show Windows version",
    "code": "winver",
    "shell": "run",
    "effect": "open",
    "admin": false,
    "description": "Open the Windows version dialog.",
    "url": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/windows-commands",
    "warning": ""
  },
  {
    "id": "drivers",
    "group": "info",
    "title": "List installed drivers",
    "code": "driverquery",
    "shell": "both",
    "effect": "read",
    "admin": false,
    "description": "Show installed device drivers.",
    "url": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/driverquery",
    "warning": ""
  },
  {
    "id": "whoami",
    "group": "accounts",
    "title": "Show current user",
    "code": "whoami",
    "shell": "both",
    "effect": "read",
    "admin": false,
    "description": "Show current account identity.",
    "url": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/whoami",
    "warning": ""
  },
  {
    "id": "groups",
    "group": "accounts",
    "title": "Show current group memberships",
    "code": "whoami /groups",
    "shell": "both",
    "effect": "read",
    "admin": false,
    "description": "Inspect current user token group memberships.",
    "url": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/whoami",
    "warning": ""
  },
  {
    "id": "dism",
    "group": "repair",
    "title": "Repair Windows component store",
    "code": "DISM /Online /Cleanup-Image /RestoreHealth",
    "shell": "both",
    "effect": "change",
    "admin": true,
    "description": "Repair Windows component store; Microsoft recommends DISM before SFC when repairing system files.",
    "url": "https://support.microsoft.com/en-us/windows/experience/backup-recovery/using-system-file-checker-in-windows",
    "warning": "May take time and need Windows Update or a repair source. Do not interrupt."
  },
  {
    "id": "sfc",
    "group": "repair",
    "title": "Scan and repair system files",
    "code": "sfc /scannow",
    "shell": "both",
    "effect": "change",
    "admin": true,
    "description": "Scan protected system files and repair damaged files.",
    "url": "https://support.microsoft.com/en-us/windows/experience/backup-recovery/using-system-file-checker-in-windows",
    "warning": "Allow the scan to complete. Run after DISM when following the system-file repair procedure."
  },
  {
    "id": "device-manager",
    "group": "shortcuts",
    "title": "Open Device Manager",
    "code": "devmgmt.msc",
    "shell": "run",
    "effect": "open",
    "admin": false,
    "description": "Open hardware and driver management.",
    "url": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/windows-commands",
    "warning": ""
  },
  {
    "id": "network-connections",
    "group": "shortcuts",
    "title": "Open Network Connections",
    "code": "ncpa.cpl",
    "shell": "run",
    "effect": "open",
    "admin": false,
    "description": "Open network adapter settings.",
    "url": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/windows-commands",
    "warning": ""
  },
  {
    "id": "services-console",
    "group": "shortcuts",
    "title": "Open Services",
    "code": "services.msc",
    "shell": "run",
    "effect": "open",
    "admin": false,
    "description": "Open Windows Services management.",
    "url": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/windows-commands",
    "warning": ""
  },
  {
    "id": "event-viewer",
    "group": "shortcuts",
    "title": "Open Event Viewer",
    "code": "eventvwr.msc",
    "shell": "run",
    "effect": "open",
    "admin": false,
    "description": "Open Windows event logs.",
    "url": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/windows-commands",
    "warning": ""
  },
  {
    "id": "control-panel",
    "group": "shortcuts",
    "title": "Open Control Panel",
    "code": "control",
    "shell": "run",
    "effect": "open",
    "admin": false,
    "description": "Open classic Control Panel.",
    "url": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/windows-commands",
    "warning": ""
  },
  {
    "id": "update-history",
    "group": "updates",
    "title": "List installed hotfixes",
    "code": "Get-HotFix",
    "shell": "ps",
    "effect": "read",
    "admin": false,
    "description": "List supported installed hotfix records; not complete update history.",
    "url": "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-hotfix",
    "warning": ""
  },
  {
    "id": "update-settings",
    "group": "updates",
    "title": "Open Windows Update",
    "code": "ms-settings:windowsupdate",
    "shell": "run",
    "effect": "open",
    "admin": false,
    "description": "Open Windows Update settings.",
    "url": "https://learn.microsoft.com/en-us/windows/apps/develop/launch/launch-settings",
    "warning": ""
  },
  {
    "id": "update-services",
    "group": "updates",
    "title": "Check update services",
    "code": "Get-Service wuauserv,BITS,cryptsvc",
    "shell": "ps",
    "effect": "read",
    "admin": false,
    "description": "Inspect Windows Update, BITS and Cryptographic Services; stopped may be normal when idle.",
    "url": "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-service",
    "warning": ""
  }
,{
  "id": "files-lock-resmon",
  "group": "files-folders",
  "title": "Find a locking process in Resource Monitor",
  "code": "resmon.exe",
  "shell": "run",
  "effect": "open",
  "admin": false,
  "description": "Open Resource Monitor, select CPU, expand Associated Handles and search for a distinctive file or folder name. Close the identified application normally before retrying deletion.",
  "url": "https://learn.microsoft.com/en-gb/answers/questions/4080625/releasing-files-in-windows",
  "warning": "Check the process and PID; do not terminate an unknown or system process."
},
{
  "id": "files-lock-handle",
  "group": "files-folders",
  "title": "Find open file handles (Sysinternals)",
  "code": "handle.exe \"C:\\REPLACE_WITH_FOLDER_PATH\"",
  "shell": "both",
  "effect": "read",
  "admin": true,
  "description": "Requires Microsoft's Sysinternals Handle utility downloaded and available in PATH. Search for matching open file handles and identify the owning process and PID.",
  "url": "https://learn.microsoft.com/en-us/sysinternals/downloads/handle",
  "warning": "Replace the example path. Read-only search; do not force-close individual handles because this can destabilize applications."
},
{
  "id": "files-lock-locksmith",
  "group": "files-folders",
  "title": "Find locking apps (PowerToys File Locksmith)",
  "code": "PowerToys.FileLocksmith.CLI.exe \"C:\\REPLACE_WITH_FOLDER_PATH\"",
  "shell": "both",
  "effect": "read",
  "admin": true,
  "description": "Requires a recent PowerToys installation with the File Locksmith CLI available in PATH. Lists processes using the selected folder. The File Explorer context menu also offers Unlock with File Locksmith.",
  "url": "https://learn.microsoft.com/en-us/windows/powertoys/file-locksmith",
  "warning": "Replace the example path. Administrator elevation may be needed to see other users' processes. Do not use the bulk kill option."
},
{
  "id": "files-check-pid",
  "group": "files-folders",
  "title": "Verify the locking process",
  "code": "Get-Process -Id REPLACE_WITH_PID",
  "shell": "ps",
  "effect": "read",
  "admin": false,
  "description": "Confirm the name and identity of the process ID reported by Handle, File Locksmith or Resource Monitor.",
  "url": "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-process",
  "warning": "Replace REPLACE_WITH_PID with the current numeric PID; PIDs can be reused, so recheck immediately before stopping an app."
},
{
  "id": "files-stop-pid",
  "group": "files-folders",
  "title": "Stop a verified locking process (PowerShell)",
  "code": "Stop-Process -Id REPLACE_WITH_PID -Confirm",
  "shell": "ps",
  "effect": "change",
  "admin": true,
  "description": "After a normal application close has failed, terminate a single verified process with a confirmation prompt, then check whether the lock was released.",
  "url": "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/stop-process",
  "warning": "Replace REPLACE_WITH_PID with the verified locking application's current numeric PID. Ask the customer to save work and close the app normally first. Forced termination can lose unsaved data, destabilize Windows or disconnect remote support. Never stop critical Windows, security or remote-access processes."
},
{
  "id": "files-taskkill-pid",
  "group": "files-folders",
  "title": "Force-stop a verified locking process (CMD)",
  "code": "taskkill /PID REPLACE_WITH_PID /F",
  "shell": "cmd",
  "effect": "change",
  "admin": true,
  "description": "Last resort to terminate one verified unresponsive application. This does not delete the folder; verify that the lock is gone before deleting.",
  "url": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/taskkill",
  "warning": "Replace REPLACE_WITH_PID with the verified locking application's current numeric PID. Ask the customer to save work and close the app normally first. Forced termination can lose unsaved data, destabilize Windows or disconnect remote support. Never stop critical Windows, security or remote-access processes. This command does not ask for confirmation."
},
{
  "id": "files-list",
  "group": "files-folders",
  "title": "Inspect folder contents",
  "code": "Get-ChildItem -LiteralPath 'C:\\REPLACE_WITH_FOLDER_PATH' -Force",
  "shell": "ps",
  "effect": "read",
  "admin": false,
  "description": "List the immediate files and subfolders, including hidden items, before deletion.",
  "url": "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-childitem",
  "warning": "Replace the example path; inspect any subfolders separately before deleting."
},
{
  "id": "files-permissions",
  "group": "files-folders",
  "title": "Inspect folder permissions",
  "code": "icacls \"C:\\REPLACE_WITH_FOLDER_PATH\"",
  "shell": "both",
  "effect": "read",
  "admin": false,
  "description": "Display access permissions to help distinguish a permissions problem from an active file lock. Does not grant permissions or take ownership.",
  "url": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/icacls",
  "warning": "Replace the example path. Do not change protected Windows permissions as a deletion shortcut."
},
{
  "id": "files-delete-preview",
  "group": "files-folders",
  "title": "Preview recursive folder deletion (PowerShell)",
  "code": "Remove-Item -LiteralPath 'C:\\REPLACE_WITH_FOLDER_PATH' -Recurse -Force -WhatIf",
  "shell": "ps",
  "effect": "read",
  "admin": false,
  "description": "Preview the intended recursive removal without deleting anything. Does not guarantee that files are unlocked or that deletion permissions are available.",
  "url": "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/remove-item",
  "warning": "Replace the entire example path with the exact authorized folder. Check its contents, backup and sync status; never target Windows, Program Files, a drive root or an entire user profile."
},
{
  "id": "files-delete-force",
  "group": "files-folders",
  "title": "Force-delete an unlocked folder (PowerShell)",
  "code": "Remove-Item -LiteralPath 'C:\\REPLACE_WITH_FOLDER_PATH' -Recurse -Force -Confirm",
  "shell": "ps",
  "effect": "change",
  "admin": false,
  "description": "Delete the selected folder and its contents, including eligible hidden/read-only items. Force does not bypass an active file lock or access restrictions. Preview first and release locks before using.",
  "url": "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/remove-item",
  "warning": "PERMANENT DELETION, bypasses Recycle Bin. Replace the entire example path with the exact authorized folder. Check its contents, backup and sync status; never target Windows, Program Files, a drive root or an entire user profile. Confirm only the intended target. Administrator permissions may be needed; stop if access is denied."
},
{
  "id": "files-delete-cmd",
  "group": "files-folders",
  "title": "Delete a folder and its contents (CMD)",
  "code": "rmdir /s \"C:\\REPLACE_WITH_FOLDER_PATH\"",
  "shell": "cmd",
  "effect": "change",
  "admin": false,
  "description": "Remove an unlocked directory tree in Command Prompt, keeping its confirmation prompt. If the current directory is inside the target, change to another directory first. Does not bypass a lock.",
  "url": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/rmdir",
  "warning": "PERMANENT DELETION, bypasses Recycle Bin. Replace the entire example path with the exact authorized folder. Check its contents, backup and sync status; never target Windows, Program Files, a drive root or an entire user profile. Do not add /q to suppress the prompt. Inspect any hidden/read-only or permissions errors separately."
}
];
 return Object.freeze({groups:Object.freeze(groups.map(Object.freeze)),records:Object.freeze(records.map(Object.freeze))});
});
