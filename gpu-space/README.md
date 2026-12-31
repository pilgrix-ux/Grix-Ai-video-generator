---
title: Grix AI Video Generator
emoji: 🎬
colorFrom: purple
colorTo: indigo
sdk: gradio
sdk_version: 5.44.0
python_version: "3.12"
app_file: app.py
pinned: false
---

# Grix AI Video Generator — GPU endpoint

This Space exposes a Gradio endpoint named `generate`. It accepts prompt, duration (2 or 3 seconds), and aspect ratio, and returns an MP4.

Select ZeroGPU hardware in the Space settings if your account has access. The model is loaded at startup and GPU inference is allocated only inside the `@spaces.GPU` function.

## Limits

- Text-to-video only in this prototype.
- 2- or 3-second outputs at 16 FPS and 480p-class dimensions.
- Free GPU quota is limited and queue-based. It is not guaranteed or unlimited.
- The first startup downloads large model weights.
- Do not share a Hugging Face access token with public users. Requests made using a shared token consume that account's quota.

Upload `app.py`, `requirements.txt`, and this README to a Hugging Face Gradio Space configured for ZeroGPU.
