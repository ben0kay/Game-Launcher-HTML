# Soundtrack media

No audio files are bundled. Put authorized MP3s in the matching subfolder and add a unique stable ID, title, game-relative URL and playlist array to ../registry.js. Categories: menu, general, theme, seasonal, event. Named variants use e.g. theme:space or event:fireworks. Main menu uses menu only; gameplay uses event > seasonal > theme > general. Empty playlists fall back or remain silent. One file can belong to multiple playlists. Media streams on demand and is excluded from required offline precache; offline availability is not guaranteed.
