
// Repository-backed list. Add new entries here; change status to "Downloaded" or "Watched" when appropriate.
const entries = NexusPublicData.watchlist;
const icons = {
  tv: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/></svg>',
  movie: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 3v18M17 3v18M3 8h4m-4 8h4m10-8h4m-4 8h4"/></svg>'
};
for (const [type, label] of [["tv","TV Shows"],["movie","Movies"]]) {
  const items = entries.filter(entry => entry.type === type);
  const group = document.createElement("section"); group.className = "group";
  const heading = document.createElement("h2"); heading.textContent = label;
  const count = document.createElement("span"); count.className = "count"; count.textContent = items.length + (items.length === 1 ? " title" : " titles"); heading.append(count);
  const list = document.createElement("ul");
  for (const entry of items) {
    const item = document.createElement("li");
    const icon = document.createElement("span"); icon.className = "media-icon"; icon.setAttribute("aria-hidden","true"); icon.innerHTML = icons[type];
    const title = document.createElement("span"); title.className = "name"; title.textContent = entry.title;
    const status = document.createElement("span"); status.className = "status"; status.textContent = entry.status;
    item.append(icon,title,status); list.append(item);
  }
  group.append(heading,list); document.getElementById("watchlist").append(group);
}
