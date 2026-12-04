# Ben's Arcade — Game Launcher HTML

A growing personal collection of browser games originally created with Perchance's AI game coder. This repository provides a single, shareable arcade website where friends can browse and play the games without installing anything.

**Play online:** https://ben0kay.github.io/Game-Launcher-HTML/

## Repository structure

| File | Purpose |
| --- | --- |
| `index.html` | Master arcade launcher: game cards, search, categories, favourites, direct play and optional embedded/fullscreen player. |
| `demonstar-offline.html` | **Ben's DemonStar** — arcade space shooter with missions, bosses, power-ups and permanent hangar upgrades. |
| `word-mojo-gold-offline.html` | **Ben's Word Mojo Gold** — crossword-style word puzzle inspired by Word Mojo Gold. |
| `nexus-command-offline.html` | **Nexus Command** — sci-fi real-time army auto-battler with campaign missions, unit unlocks and sandbox mode. |

Each game is a separate HTML file containing its own gameplay code, interface and assets as exported or adapted for offline use. The launcher links to these files; it does not contain the games themselves.

## Adding a game

1. Add the new game HTML file to the repository root.
2. Register it in the `GAMES` array inside `index.html` using a unique stable ID, title, category, description, relative filename and cover theme (or optional screenshot path).
3. Keep the filename and link consistent, and verify the game loads directly and from the launcher.
4. Commit to `main`. GitHub Pages publishes from the root of this branch automatically.

## Guidance for future AI contributors

- Keep the launcher modular and independent from individual games. New games should normally require only a new HTML file and catalogue entry.
- Preserve existing gameplay, artwork, controls and saved progress unless the owner explicitly requests changes. Do not rewrite games simply to integrate them.
- Prefer standalone HTML/CSS/JavaScript, relative paths and no unnecessary external dependencies or build process. Preserve offline functionality where supported by the game.
- Keep desktop and mobile usability in mind. Direct browser play is the default; embedded play is optional for compatibility.
- Keep catalogue IDs and existing game storage keys stable. New games should use distinct localStorage keys to avoid conflicts on the shared GitHub Pages origin.
- Verify actual HTML exports: a file can contain scripts and embedded assets but still be missing its interface. DemonStar previously had this issue; its canvas, HUD and menus were reconstructed while preserving the original game script.
- Verify filename case, JavaScript syntax, required DOM elements and browser runtime where possible. Do not claim live gameplay has been tested if only static checks were performed.
- Keep this README and the launcher catalogue up to date as the collection grows.

## Running and sharing

Open `index.html` locally with the game HTML files in the same folder, or use the GitHub Pages link above. Local browser restrictions may affect storage or embedding; direct play is available as a fallback. The public website is the preferred way to share the collection: the same URL continues to work as new games are added.

GitHub Pages configuration: **Deploy from a branch → main → / (root)**. Check the repository's Actions tab for deployment status.
