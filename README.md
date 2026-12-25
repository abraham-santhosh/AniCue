# AniCue 1.0.0

Style YouTube captions with a font you like and move them out of the way. [Privacy policy](PRIVACY.md) · [Report a problem](https://github.com/abraham-santhosh/AniCue/issues)

## Choose an edition

| Feature | Store build | GitHub edition |
| --- | --- | --- |
| Six presets, 16 system font choices, drag and theme editing | Yes | Yes |
| Local settings and JSON sharing | Yes | Yes |
| Ollama theme design | Absent | Included |
| Extension permission for local HTTP | None | Requested when you click Generate |

The Chrome Web Store build is a release candidate. No Store publication is implied.

## Install from GitHub

1. Download this branch using **Code → Download ZIP**, then extract it. Use the **release-v1** branch.
2. Open chrome://extensions in desktop Chrome. Enable Developer mode. Click **Load unpacked** and select the **extension** folder containing manifest.json.
3. Disable any older AniCue copy. Refresh YouTube, open a regular watch page, turn on CC and pin AniCue.
4. To keep existing unpacked extension storage, back up your old folder and replace its contents in place. Click Reload in Chrome and refresh YouTube. Separate installations have separate settings. Export important themes before changing installations.

## Make captions your own

- Select a preset for its font and colors. The preview shows sample dialogue. Text sets the main color. Accent highlights the last word of captions containing an exclamation mark.
- Typography controls weight, italics, underline, character and word spacing and line height. A font must be installed to appear. Some fonts do not have all weights. The size is scaled to the player width.
- Adjust outline color, thickness, shadow, background opacity and corners. Set opacity to zero for a transparent background.
- Drag a visible caption. Arrow keys move a focused caption. Position sliders offer another way to move it. Double-click or choose Reset position to recenter. The relative location is shared across videos and clamped to the player.
- Open Theme studio, enter a unique name and choose Save new. Select a saved theme, change it, then Update to overwrite or rename it. Save new under a different name to duplicate. Delete requires confirmation. Reset restores defaults without deleting saved themes.
- Import accepts AniCue theme JSON up to 32 KB including older four-field arrays. Save new after importing. Export includes the appearance and name. Position is stored separately.

## GitHub-only AI design

Install Python 3 and [Ollama](https://ollama.com/download). Run `ollama list` and install a compatible local chat model if needed. On Windows double-click **Start-AniCue.cmd** in the repository root, next to **start.py**. On macOS/Linux run `python3 start.py`. Wait for READY. The launcher checks installed models and runs a theme test. No pip dependencies are needed for the helper.

Open Theme studio, describe your theme, click Generate, allow local access and keep the popup open. Example: “Times New Roman with ivory dialogue and a crimson accent.” Save your theme when satisfied. Ctrl+C stops the helper. It accepts requests from extension origins, so close it after use.

The helper produces a name, font and two colors. It uses a six-font model prompt. An explicit supported font name in your request takes precedence in the GitHub interface. Adjust advanced effects manually. CPU inference may take time. If generation fails, confirm Ollama is running on port 11434 and that only one helper uses port 8765. Neither edition generates speech transcripts. Enable CC and choose a language through YouTube.

## Implementation and verification

Caption mutations trigger a frame-coalesced update. A ResizeObserver handles resizing. The overlay uses a shadow root, and native captions remain visible if the overlay cannot draw. There is no 80 ms polling loop. YouTube markup changes can affect detection. Burned-in subtitles, Shorts, embeds and picture-in-picture are outside scope.

For a live release check, load each build separately, enable CC on multiple videos, pause, seek, change languages, switch videos without refreshing, enter and exit fullscreen, resize the window, toggle CC, test multiline captions, watch an ad transition and reload after dragging. Check that the native player is usable, that captions never duplicate and that no extension errors appear. Test importing valid and malformed files, saving, editing and deleting, and verify the Store build never requests local access. Report reproducible issues without sharing private viewing history.

## Future scope

Additional script-specific font fallbacks, per-channel appearance preferences, contrast checks and automated regression tests against more player layouts.
