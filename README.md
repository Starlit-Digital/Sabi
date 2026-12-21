# Sabi

Sabi is an installable progressive web app for speaking 60 practical beginner questions in Tagalog. It opens directly to five groups of twelve buttons, uses short English labels, and plays the full question when tapped.

**Live app:** https://sltd.ca/sabi/

## Run locally

With PHP installed, run from the repository root:

```sh
php -S 127.0.0.1:8731 -t public
```

Open http://127.0.0.1:8731/sabi/. Wait for “Ready to use offline” before disconnecting. All 60 questions and their audio are cached for offline use.

## Source

The deployable app is in `public/sabi/`. It uses PHP to render the question catalog and standard HTML, CSS and JavaScript for the interface and service worker. See the [app documentation](public/sabi/README.md) for the release workflow.

The included speech is synthetic preview audio, generated with the Filipino Blessica voice. The translations, pronunciation and recording rights require review before further distribution. The icon follows Starlight Digital's Community Central icon family.
