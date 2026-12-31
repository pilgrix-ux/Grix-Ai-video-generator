import os
import tempfile
from pathlib import Path

import gradio as gr
import spaces
import torch
from diffusers import DiffusionPipeline
from diffusers.utils import export_to_video

MODEL_ID = os.getenv("MODEL_ID", "Wan-AI/Wan2.1-T2V-1.3B")
FPS = 16
INFERENCE_STEPS = int(os.getenv("INFERENCE_STEPS", "20"))
GUIDANCE_SCALE = 6.0

# ZeroGPU emulates CUDA during startup; inference runs inside @spaces.GPU.
pipe = DiffusionPipeline.from_pretrained(MODEL_ID, torch_dtype=torch.bfloat16)
pipe.to("cuda")


@spaces.GPU(duration=240)
def generate(prompt: str, duration_seconds: int, aspect_ratio: str):
    prompt = (prompt or "").strip()
    if len(prompt) < 8 or len(prompt) > 1200:
        raise gr.Error("Prompt must be between 8 and 1,200 characters.")
    if duration_seconds not in (2, 3):
        raise gr.Error("Choose a 2- or 3-second clip.")
    if aspect_ratio not in ("9:16", "16:9"):
        raise gr.Error("Unsupported aspect ratio.")

    width, height = (480, 832) if aspect_ratio == "9:16" else (832, 480)
    num_frames = duration_seconds * FPS + 1
    try:
        with torch.inference_mode():
            result = pipe(
                prompt=prompt,
                height=height,
                width=width,
                num_frames=num_frames,
                num_inference_steps=INFERENCE_STEPS,
                guidance_scale=GUIDANCE_SCALE,
            )
        output_path = Path(tempfile.mkstemp(prefix="grix-", suffix=".mp4")[1])
        export_to_video(result.frames[0], str(output_path), fps=FPS)
        return str(output_path)
    except Exception as error:
        raise gr.Error("Video generation failed: " + error.__class__.__name__) from error


with gr.Blocks(title="Grix AI Video Generator") as demo:
    gr.Markdown("# Grix AI Video Generator\nText-to-video inference endpoint.")
    prompt = gr.Textbox(label="Prompt", lines=4, max_lines=8)
    duration = gr.Radio([2, 3], value=2, label="Duration (seconds)")
    ratio = gr.Radio(["9:16", "16:9"], value="9:16", label="Aspect ratio")
    output = gr.Video(label="Generated MP4")
    button = gr.Button("Generate", variant="primary")
    button.click(generate, inputs=[prompt, duration, ratio], outputs=output, api_name="generate")

if __name__ == "__main__":
    demo.queue(default_concurrency_limit=1).launch()
