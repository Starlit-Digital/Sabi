# Sabi

[Sabi](https://sltd.ca/sabi/) is a free, installable Tagalog phraseboard with 60 practical questions across five groups. Tap a short English label to hear the full question in Tagalog. The compact screen opens directly to the phrase buttons. Once the app has finished its initial download, it can work offline.

## Get Sabi

### 1. Download and host the website (easiest)

[Download the ready-to-upload ZIP](https://github.com/Starlit-Digital/Sabi/releases/latest/download/sabi-website.zip).

1. Extract the ZIP.
2. Upload the `sabi` folder to your website.
3. Visit the folder's URL over HTTPS.
4. Wait for **Ready to use offline**.

The ZIP includes the app, all 60 recordings, icons, offline functionality and licenses. No PHP, database, API key or speech subscription is required.

### Install Sabi on your device

- On iPhone or iPad, open Sabi in Safari, tap Share and choose Add to Home Screen.
- On Android or desktop Chromium browsers, use Install Sabi at the bottom when available, or the browser's Install app option.
- On macOS Safari, choose File, then Add to Dock.

The installation control is hidden in standalone mode. The app opens directly to the 60 buttons, and its offline download message disappears when ready.

### 2. Clone or download the source

```sh
git clone https://github.com/Starlit-Digital/Sabi.git
cd Sabi
```

Copy `public/sabi/` into your website, or edit its HTML, CSS, JavaScript and question catalog. The app can be served at any directory path on an HTTPS host.

To preview it on your computer using Python:

```sh
python3 -m http.server 8733 --directory public
```

Open http://localhost:8733/sabi/. PHP is optional and is used only to regenerate the HTML from the question catalog.

### 3. Generate your own recordings (optional)

The included audio was produced locally with the Apache 2.0 licensed VoxCPM2 model. You can use the existing recordings as supplied, replace them with your own, or generate an entirely new set on an Apple Silicon Mac.

```sh
python3.13 -m venv .venv-audio
source .venv-audio/bin/activate
python -m pip install -r scripts/requirements-audio.txt
python scripts/generate_audio.py
```

The first run downloads the speech model. After that, generation runs locally. See [audio licensing and regeneration](docs/AUDIO-LICENSING.md) for details, including other platforms and how to release updated recordings.

## License

- [MIT License](LICENSE) for the Sabi software.
- [Audio permission](AUDIO-PERMISSION.md) for the current synthetic recordings, including hosting and redistribution with Sabi on personal or commercial websites.
- [Audio provenance](public/sabi/audio/provenance.json) identifies the model and hashes of the included WAVs.

The speech uses an artificial voice from [VoxCPM2](https://github.com/OpenBMB/VoxCPM). No reference voice was used. Translation and pronunciation should receive fluent-speaker review.
