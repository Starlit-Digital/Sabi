# Audio licensing and self-hosting

## Current release

The original Sabi clips were generated using the Edge Read Aloud service through an unofficial client. Microsoft's published Azure Speech output rights expressly apply to paid-tier Speech customers, and the original workflow does not establish that entitlement. Therefore the original clips are superseded by locally generated recordings from VoxCPM2. The older Git revisions are historical previews and should not be used as an audio distribution source.

- [Microsoft Azure Product Terms, Text-to-Speech](https://www.microsoft.com/licensing/terms/productoffering/MicrosoftAzure/MCA)
- [Original VoxCPM2 project](https://github.com/OpenBMB/VoxCPM)
- [Original model card](https://huggingface.co/openbmb/VoxCPM2)
- [Apple Silicon 4-bit conversion](https://huggingface.co/mlx-community/VoxCPM2-4bit/tree/dc9e5c187858da5f4a13dc4c247e297339216381)
- [Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0)

The original model and the conversion publish Apache 2.0 licensing. VoxCPM2 supports Tagalog, and its model card describes commercial use. Sabi uses text-only voice design. No reference recording or real person's voice is supplied. The model files are downloaded by the optional generation script and are not part of the website or repository. The release WAV files are synthetic speech. See `public/sabi/audio/provenance.json` for the exact model revision, generator and file hashes.

As an open distribution of Sabi, the current generated clips may be copied, hosted and redistributed with Sabi, with credit to Starlight Digital and VoxCPM2. See the project audio permission statement. This grant applies to rights held by Starlight Digital. It does not change third-party model terms, imply endorsement by the model developers, or grant rights over previous Edge-generated files.

## Host your own copy

Clone or download this repository, then copy the `public/sabi/` directory into your web server. The app can be served from any directory. The static index.html can be used on hosts without PHP; index.php is the source renderer. Use HTTPS for offline installation on real devices. All current recordings are included, so no subscription or synthesis service is required by visitors.

The HTML/PHP, CSS, JavaScript, manifest and WAV files are all local. The service worker preloads the whole collection upon first use.

## Optional regeneration

On an Apple Silicon Mac, install Python 3.13 and create a virtual environment:

```sh
python3.13 -m venv .venv-audio
source .venv-audio/bin/activate
python -m pip install -r scripts/requirements-audio.txt
python scripts/generate_audio.py
```

The first generation downloads about 2.3 GB of model weights. Subsequent synthesis runs locally. The script reads each question's Tagalog text, generates 16-bit PCM WAV audio and validates a complete pack before copying it to the destination.

For a single sample without altering the bundled pack:

```sh
python scripts/generate_audio.py --sample 01 --output /tmp/sabi-audition
```

When releasing a regenerated pack, increment the service worker cache version, use a new versioned offline page and audio URLs, and verify every recording before deployment. This ensures installed copies get updated audio.

On a different operating system, the original VoxCPM project documents its Python/PyTorch inference environment, including CUDA. Alternatively a website owner can supply their own authorized mono PCM WAV recordings with the existing IDs.
