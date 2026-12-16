'use strict';
// Curated public reference records. Nothing is executed. IDs stay stable.
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.TechDeskCommandCatalogue=api})(globalThis,function(){
 const groups=[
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
];
 return Object.freeze({groups:Object.freeze(groups.map(Object.freeze)),records:Object.freeze(records.map(Object.freeze))});
});
