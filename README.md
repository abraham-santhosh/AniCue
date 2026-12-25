# AniCue

**Anime-inspired captions for YouTube in desktop Chrome.** Pick a theme, adjust the font and colors, and see the result on the video as it plays.

AniCue 0.4.2 styles existing YouTube captions, including auto-generated ones. Everyday styling works entirely in Chrome. Ollama is optional and only used when you ask Theme studio to design a theme.

## Install in Chrome

1. Download the repository using **Code → Download ZIP** and extract it, or clone it with Git.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked**. Select the **[extension](extension/)** folder containing `manifest.json`. Keep that folder on your computer.
4. Pin **AniCue** from Chrome’s extensions menu. Refresh any open YouTube tabs.
5. Open a regular YouTube video with captions, turn on **CC**, then click AniCue.

**Updating?** Replace the files in the same extension folder, click **Reload** on the AniCue card, and refresh YouTube. Keep only one copy enabled.

## Customize captions

| Control | What it changes |
| --- | --- |
| Ink, Sakura, Arcade, Cinema, Impact, Frost | Apply a preset and preview it instantly. |
| Font | Choose from 16 font names. Chrome falls back to another font if the selected one is missing on your device. |
| Size | Set the reference size from 18 to 56 px. Captions scale with the player width. |
| Text | Change the main dialogue color. |
| Accent | Color emphasized words. Many ordinary captions have no highlight. |
| Theme studio | Name, save, export or import a theme. |

For example, to make a dark gothic theme, choose **Times New Roman**, set **Text** to ivory and **Accent** to crimson. Open **Theme studio**, enter a name and click **Save**. Your settings stay in Chrome’s local extension storage. Export a theme before uninstalling if you want to keep it.

The bilingual popup preview is sample text. Choose the actual caption language or Auto-translate in YouTube’s player. AniCue does not generate a transcript or translate dialogue in this release.

## Optional AI themes with Ollama

### Windows quick start

1. Install [Python 3](https://www.python.org/downloads/windows/) and [Ollama](https://ollama.com/download/windows). The helper uses the Python standard library, so there is no pip setup.
2. Open Ollama. In Command Prompt, run `ollama list` to check your installed models. If you already have a compatible local chat model, skip the download. Otherwise, one option is `ollama pull qwen2.5:3b`.
3. Double-click **[Start-AniCue.cmd](Start-AniCue.cmd)** in the repository root. Keep it beside [start.py](start.py). The launcher finds Python, checks Ollama, tries to start it if needed, and tests local models until one returns a valid theme.
4. Wait for **READY**. Leave the terminal open while generating themes.
5. In Chrome, open **AniCue → Theme studio**. Enter a prompt such as *Midnight sky with icy white dialogue and a bright cyan accent*. Click **Generate** and keep the popup open until the preview updates.
6. Adjust the result if needed, then click **Save**. Press **Ctrl+C** in the terminal to stop the helper. Saved themes continue to work.

From Command Prompt in the repository root, the same launcher can be started with:

```bat
Start-AniCue.cmd
```

On macOS or Linux, start Ollama and run `python3 start.py` from the repository root.

## AI theme generation limitations

Ollama generates four values per theme: a name, a font choice, a text color and an accent color.

- **Font choice.** The generator can select Arial, Georgia, Trebuchet MS, Impact, Courier New or Verdana. The manual dropdown offers 16 font names. Chrome may substitute a fallback if a font is missing on your device.
- **Visual effects.** Prompts such as “dark gothic” influence the font and colors. The generator cannot create new lettering, change outline thickness or shadows, or add glow, gradients or animation. Adjust size separately with the **Size** slider.
- **Accent visibility.** The preview highlights a sample word. Ordinary YouTube captions often use only the **Text** color. The generator does not analyze dialogue to pick keywords.
- **Speed and reliability.** Results vary by local model. CPU-only generation can be slow, and a model may return an invalid theme. If that happens, try a shorter prompt or choose the font and colors manually.

**Example:** For “Times New Roman, dark gothic,” generate the color palette first. Then select **Times New Roman** in the font dropdown and click **Save**. The generator cannot select that font directly.

## Share a theme

A theme JSON file is a four-item array containing the name, zero-based font index, text color and accent color. For example:

```json
["Moonlit Sakura", 2, "#FFF6FC", "#FF94CF"]
```

Save it as a JSON file and choose **Theme studio → Import theme JSON → Choose File**. Click **Save** to keep it in the theme grid. See [core.js](extension/core.js) for the font order.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Preview changes but captions do not | Refresh the watch page, enable CC, and check for duplicate copies of AniCue. Text embedded in the video cannot be restyled. |
| No subtitles | Check whether the video has a caption track. This release targets standard YouTube watch pages. |
| Helper cannot find Python | Try `py -3 -V` or `python -V` in a new terminal after installing Python. |
| Helper is not ready | Run `ollama list`, check for a local chat model, and close any older helper using port 8765. |
| Generation takes time | The first model load can be slow on CPU. Keep the popup and helper open, or use a manual theme. |

## Permissions and local processing

The extension reads caption elements on `www.youtube.com` and uses Chrome storage for preferences and saved themes. AI design sends the prompt to `127.0.0.1:8765/theme`. The helper calls local Ollama on port 11434. The theme request does not include video audio or transcripts. The helper accepts requests from Chrome extension origins, so run it only when needed.

## Future Scope

These ideas are under consideration for future releases. The priority is to keep everyday caption styling fast and usable without Ollama.

- **Font selection** — Let Theme studio use all 16 fonts and honor a font named in a prompt. Warn when a selected font is missing on the device.
- **Readability controls** — Add adjustable outlines, shadows, background opacity and line spacing, with a preview against light and dark scenes.
- **Caption placement** — Let viewers drag captions away from on-screen text and remember their preferred position in fullscreen.
- **Theme management** — Support renaming, duplicating and deleting saved themes. Let viewers preview an imported theme before applying it.
- **Local AI performance** — Let users choose an installed Ollama model, cancel a slow request and retry without losing their current theme.
- **Compatibility testing** — Add browser tests for YouTube layout changes, fullscreen playback and captions in scripts such as Malayalam and Japanese.

## Development

No build step is required. The extension uses Manifest V3, JavaScript, HTML and CSS. To check integration manually, pause a captioned video, change the text color and font, then reload the page and verify that both settings persist.
