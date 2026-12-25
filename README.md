# AniCue

**Custom subtitles for YouTube · Desktop Chrome · v1.1.0**

Give YouTube captions an anime-inspired look, move them out of the way of the action, and save a different font for each caption language. AniCue runs entirely inside Chrome. No account, background app or build step is required.

![AniCue's Sunflare preset on a sample sunset scene with the typography panel open](docs/preview.png)

*Preview with sample captions and original artwork.*

## Install in Chrome

1. [Download the latest ZIP](https://github.com/abraham-santhosh/AniCue/archive/refs/heads/main.zip) and extract it to a folder you plan to keep.
2. Open `chrome://extensions` and enable **Developer mode**.
3. Choose **Load unpacked** and select the **[extension](extension/)** folder inside the extracted project. It contains `manifest.json`.
4. Pin AniCue from Chrome’s extensions menu. Refresh any open YouTube tabs.
5. Play a video with captions on [YouTube](https://www.youtube.com/), turn on **CC**, then open AniCue. Try **Sunflare** for a warm gradient or **Noir** for high contrast.

**Upgrading from an older version?** Export any custom themes first. If you cloned the repository, pull the latest changes, click **Reload** on AniCue in `chrome://extensions` and refresh YouTube. If you install from a new folder, disable the previous copy first. Chrome may give the new folder separate settings. You can close any previous launcher.

## Make captions your own

| Control | What you can do |
| --- | --- |
| Presets | Scroll through 30 styles and see a live preview. |
| Font picker | Search 126 bundled families and 24 system choices, or import a TTF, OTF or WOFF2 file. |
| Typography | Adjust size, weight, italics, underline, letter spacing, word spacing and line height. |
| Color | Blend **Text** and **End** with Gradient. In solid mode, **Accent** colors the last word of captions containing an exclamation mark. The sample always shows an accent in solid mode. |
| Outline & background | Tune the outline, shadow, background color, opacity and rounded corners. |
| Position | Drag a caption or use the position sliders. Focus a caption to move it with the arrow keys. Double-click to reset its position. |
| Theme studio | Save, rename, update, delete or share custom themes as JSON. |

## Set a font for each language

For example, you can use Bangers for English and Manjari for Malayalam.

1. Open **Language fonts**, select **English**, click **Main font** and choose **Bangers**.
2. Repeat for **Malayalam** and select **Manjari**.
3. Switch caption tracks in YouTube’s **Settings → Subtitles/CC** menu. Try **Auto-translate** if available. AniCue remembers your font choices across videos and themes.
4. Choose **Use main font** to clear the selected language’s override.

AniCue supports font rules for English, Malayalam, Japanese, Korean, Hindi, Tamil, Arabic and Chinese. It uses available caption labels and script detection. Mixed-language captions and writing systems shared by multiple languages can match the wrong rule.

The [font catalog](FONTS.md) includes 120 Latin subsets and six subsets for Malayalam, Devanagari and Tamil. Use a compatible system or imported font for other scripts. Chrome may substitute missing characters or approximate a font weight. Each bundled font has a corresponding [license file](extension/fonts/).

## Save and share

- **Save a theme** — Give your style a name in **Theme studio** and choose **Save new**. To edit or rename it, select it in **My themes**, make your changes and choose **Update**.
- **Delete a theme** — Select a saved theme and choose **Theme studio → Delete → Confirm**. Presets stay available.
- **Share a theme** — Choose **Export JSON**. On another device, use **Import JSON**, then **Save new**. The file contains appearance settings. Position, language rules and font files stay on your device. For a custom font, import the same font file before importing the theme.
- **Manage fonts** — Choose **Import font** in the font picker. Each file can be up to 5 MiB, subject to available extension storage. Under **Mine**, removing an imported font resets affected styles to Arial and clears its language rules.
- **Reset** restores default styling and position and clears language overrides. Saved themes and imported fonts remain available.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Captions are missing | Enable CC on a regular desktop YouTube watch page and refresh after installation. AniCue styles existing captions, including automatic captions. It cannot transcribe audio, translate dialogue or edit subtitles baked into the video. |
| The main font has no effect | Check **Language fonts** for an active override. Try a font that covers the characters you’re viewing. |
| Captions overlap | Disable older copies and other subtitle overlays, then reload the video. |
| Styling stops after a YouTube change | Check `chrome://extensions` for errors and [report the issue](https://github.com/abraham-santhosh/AniCue/issues) with your Chrome version and reproduction steps. Remove personal information from screenshots. |

Shorts, embedded players and picture-in-picture are outside the current scope.

## Privacy and implementation

The Manifest V3 content script runs on `www.youtube.com`. It watches for caption changes, renders a styled overlay in the video player and adjusts placement when the player resizes. Chrome local storage keeps preferences, themes and imported fonts. AniCue processes visible captions in memory and does not send them to a server. See the [privacy policy](PRIVACY.md).

## Future scope

Ideas for future releases include per-channel themes, a contrast checker and broader script coverage.
