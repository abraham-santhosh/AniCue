# AniCue privacy policy

Effective December 25, 2026 · Version 1.0.0

AniCue's single purpose is to let you customize how existing YouTube captions appear in your browser.

## Chrome Web Store edition

**Page access.** AniCue runs on www.youtube.com so it can detect navigation to a regular video watch page. It checks the page path, player layout, caption elements and playback interface to display styled captions and handle dragging. It processes visible caption text in memory. It does not record audio, download video, save transcripts, build a viewing history or send page content to a server.

**Local settings.** Chrome extension storage holds theme names, font and appearance settings, saved themes, the selected preset or theme and caption coordinates. These settings apply across videos within your browser profile. This version does not use Chrome Sync, accounts, analytics, ads, tracking cookies or remote code. It does not sell user data, share it for advertising, or transmit it to the developer or third parties.

**Your files and choices.** Import reads only the theme file you select. Export creates a local JSON file containing the theme name and appearance values. Anyone you share the file with can see those values. Choose Delete and confirm to remove a saved theme. Reset restores the default appearance and position while keeping saved themes. Uninstalling the extension clears its Chrome local storage. Files you exported remain under your control. End the current page session by closing or refreshing YouTube.

**Limited use.** AniCue's use and transfer of information received from Google APIs adheres to the [Chrome Web Store User Data Policy](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq), including the Limited Use requirements.

## Separate GitHub edition

The GitHub edition adds a local theme designer. Only when you request AI generation, it requests permission for local HTTP access and sends the theme description to the helper on your computer at 127.0.0.1:8765. The helper asks Ollama at 127.0.0.1:11434 for a theme using an installed model. It does not include captions, video URLs or audio in that request. Run only trusted local models and avoid personal information in prompts. Ollama is separate software with its own settings and policies. Model downloads require internet access. Stop the helper with Ctrl+C and revoke the extension's local site permission in Chrome when no longer needed. The Store package does not include this feature or its permission.

## Contact and changes

For questions, open an [AniCue issue](https://github.com/abraham-santhosh/AniCue/issues). Issues are public. Do not post private viewing details, credentials or personal data. Changes to this policy will be dated on this page.
