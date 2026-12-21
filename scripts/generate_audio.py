#!/usr/bin/env python3
"""Generate a complete Sabi audio pack with a local, licensed Tagalog model."""

import argparse
import hashlib
import importlib.metadata
import json
from pathlib import Path
import tempfile
import wave

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "public/sabi/questions.json"
MODEL = "mlx-community/VoxCPM2-4bit"
REVISION = "dc9e5c187858da5f4a13dc4c247e297339216381"
VOICE_DESCRIPTION = "A clear, friendly adult Filipino woman speaking natural Tagalog at a moderate pace"
SEED = 42
MAX_DURATION_SECONDS = 12


def validate_wav(path):
    with wave.open(str(path), "rb") as clip:
        if clip.getnframes() == 0 or clip.getnchannels() != 1 or clip.getsampwidth() != 2:
            raise ValueError(f"Invalid mono PCM audio: {path.name}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / "public/sabi/audio",
                        help="Destination for the completed WAV pack and provenance file")
    parser.add_argument("--sample", metavar="ID", help="Generate one clip for audition only")
    args = parser.parse_args()
    questions = json.loads(CATALOG.read_text(encoding="utf-8"))
    if args.sample:
        questions = [question for question in questions if question["id"] == args.sample]
        if not questions:
            parser.error("Unknown question ID")
        if args.output == ROOT / "public/sabi/audio":
            parser.error("Use --output with a separate directory for an audition")
    ids = [question["id"] for question in questions]
    if len(ids) != len(set(ids)) or any(not item.isdecimal() for item in ids):
        raise ValueError("Question IDs must be unique decimal strings")

    import mlx.core as mx
    import numpy as np
    import soundfile as sf
    from huggingface_hub import snapshot_download
    from mlx_audio.tts.utils import load_model
    from scipy.signal import resample_poly

    model_dir = snapshot_download(
        MODEL, revision=REVISION,
        allow_patterns=["*.json", "*.safetensors", "README.md"],
    )
    model = load_model(model_dir)
    with tempfile.TemporaryDirectory(prefix="sabi-audio-") as directory:
        staging = Path(directory)
        records = []
        for question in questions:
            path = staging / f"{question['id']}.wav"
            for seed in range(SEED, SEED + 5):
                mx.random.seed(seed)
                chunks = list(model.generate(
                    text=question["tagalog"], instruct=VOICE_DESCRIPTION,
                    cfg_value=2.0, inference_timesteps=10,
                ))
                if not chunks:
                    continue
                audio = np.concatenate([np.asarray(chunk.audio).reshape(-1) for chunk in chunks])
                rate = chunks[0].sample_rate
                if rate == 48000:
                    audio = resample_poly(audio, 1, 2)
                    rate = 24000
                duration = len(audio) / rate
                if (not np.isfinite(audio).all() or not np.any(np.abs(audio) > 0.001)
                        or not 0.6 <= duration <= MAX_DURATION_SECONDS):
                    print(f"Retrying {question['id']} (seed {seed}, {duration:.2f}s)", flush=True)
                    continue
                sf.write(path, audio, rate, subtype="PCM_16")
                validate_wav(path)
                break
            else:
                raise RuntimeError(f"No valid speech produced for {question['id']} after five attempts")
            records.append({
                "id": question["id"],
                "tagalog": question["tagalog"],
                "file": path.name,
                "seed": seed,
                "sha256": hashlib.sha256(path.read_bytes()).hexdigest(),
            })
            print(f"Generated {question['id']} ({len(records)}/{len(questions)})", flush=True)

        provenance = {
            "generator": "scripts/generate_audio.py",
            "model": MODEL,
            "model_revision": REVISION,
            "upstream_model": "openbmb/VoxCPM2",
            "model_license": "Apache-2.0",
            "engine": "mlx-audio",
            "engine_version": importlib.metadata.version("mlx-audio"),
            "synthetic_voice_description": VOICE_DESCRIPTION,
            "seed": SEED,
            "recordings": records,
        }
        (staging / "provenance.json").write_text(
            json.dumps(provenance, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )

        # Complete generation and validation before changing the destination.
        args.output.mkdir(parents=True, exist_ok=True)
        for file in staging.iterdir():
            temporary = args.output / ("." + file.name + ".tmp")
            temporary.write_bytes(file.read_bytes())
            temporary.replace(args.output / file.name)


if __name__ == "__main__":
    main()
