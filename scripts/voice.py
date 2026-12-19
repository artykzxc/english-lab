"""Read one pronunciation request per line, writing base64 PCM WAV to stdout."""
import base64
import io
import json
from pathlib import Path
import sys
import wave

import onnxruntime as ort

ort.disable_telemetry_events()
from piper_tts import PiperVoice, SynthesisConfig
from piper_tts.config import PiperConfig


def open_voice():
    path = Path(__file__).resolve().parents[1] / ".english-lab" / "voice" / "alba.onnx"
    config = json.loads(path.with_suffix(".onnx.json").read_text("utf8"))
    options = ort.SessionOptions()
    options.intra_op_num_threads = 2
    options.inter_op_num_threads = 1
    options.add_session_config_entry("session.intra_op.allow_spinning", "0")
    return PiperVoice(
        config=PiperConfig.from_dict(config),
        session=ort.InferenceSession(str(path), sess_options=options, providers=["CPUExecutionProvider"]),
    )


def clip(voice, text, slow):
    buffer = io.BytesIO()
    config = SynthesisConfig(length_scale=1.43 if slow else 1.06, volume=0.92)
    with wave.open(buffer, "wb") as stream:
        voice.synthesize_wav(text, stream, syn_config=config)
    return base64.b64encode(buffer.getvalue()).decode("ascii")


if __name__ == "__main__":
    voice = open_voice()
    for line in sys.stdin:
        try:
            request = json.loads(line)
            print(clip(voice, request["text"], request["slow"]), flush=True)
        except Exception:
            print("", flush=True)
