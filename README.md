# Grix AI Video Generator

A mobile-first AI text-to-video generator with only two user pages: **Generate Video** and **My Generations**. It is not a video editor.

## Live application

- Cloudflare Worker: `grix-ai-video-generator-api`
- Expected Workers.dev URL: https://grix-ai-video-generator-api.grix-code.workers.dev
- The Worker serves the two-page interface and the JSON API from the same origin.
- The app requires the project access key stored in the Worker secret `APP_ACCESS_TOKEN`. Do not commit or publish the key.

The Worker has been deployed with the full two-page application and generation API. The URL was not independently checked from this session, so confirm it in the Cloudflare Workers dashboard before sharing it publicly.

## Product flow

1. User writes a prompt and selects a short duration and aspect ratio.
2. Worker creates a job in D1.
3. Worker submits the job to the Hugging Face Gradio Space.
4. When the Space returns an MP4, the Worker copies it to R2.
5. My Generations shows status and provides preview/download.

The initial Wan2.1 1.3B GPU Space configuration supports 2- and 3-second clips at 480p-class dimensions. A 45–50 second episode would require multiple clips and is not supported as one generation in this initial version.

## Cloudflare resources

- D1 database: `grix-ai-video-generations`
- D1 database ID: `dc9d6ea1-5e15-4dd7-9f09-bd1adde18def`
- R2 bucket: `grix-ai-video-files`
- Worker: `grix-ai-video-generator-api`
- workers.dev subdomain: `grix-code`

The database schema is applied. The Worker has D1 and R2 bindings and the `APP_ACCESS_TOKEN` secret.

## Remaining GPU connection

The Worker setting `HF_SPACE_URL` is currently empty. Until a Hugging Face Space is created and connected, the application will open, but generation requests return a clear provider-not-configured error. There is no fake generation and no paid API fallback.

To connect the GPU:

1. In Hugging Face, create a new Gradio Space and select ZeroGPU hardware if it is available to your account.
2. Upload `gpu-space/app.py`, `gpu-space/requirements.txt`, and `gpu-space/README.md`.
3. Wait for the Space to build and download Wan2.1-T2V-1.3B.
4. Copy its HTTPS `.hf.space` URL.
5. Set the Cloudflare Worker text variable `HF_SPACE_URL` to that URL.
6. If the Space is private, set `HF_TOKEN` as a Worker secret.

ZeroGPU access is quota-limited and queued. Free GPU access is not unlimited or guaranteed. The model is open-weight, but generation still requires compute.

## API

- `GET /api/health` — API and GPU readiness.
- `GET /api/generations` — generation history (requires the project access key).
- `POST /api/generations` — submit a prompt.
- `GET /api/generations/:id` — refresh a generation status.
- `POST /api/generations/:id/retry` — retry a failed job.
- `GET /api/generations/:id/video` — stream a completed MP4.
- `DELETE /api/generations/:id` — delete a job and its stored video.

## Source files

- `frontend/` — standalone React/Vite mobile interface source.
- `worker/` — original modular Worker source, D1 migration and smoke tests.
- `gpu-space/` — Gradio ZeroGPU inference service.
- `worker.js.gz.b64` — compressed standalone Worker bundle used for the deployed two-page app. Restore it with `base64 -d worker.js.gz.b64 | gzip -dc > worker.js`.

## Local checks

From `worker/`:

```bash
npm run check
npm test
```

The smoke tests use mocked services. They validate job and storage logic, not real GPU generation.

## Delivery status

- [x] New dedicated GitHub repository created and source committed.
- [x] Cloudflare D1 database and schema provisioned.
- [x] Cloudflare R2 bucket provisioned.
- [x] Full two-page Worker application deployed.
- [x] Worker access-key secret configured.
- [x] Worker source package committed to GitHub.
- [ ] Hugging Face ZeroGPU Space created and connected.
- [ ] Live health endpoint independently verified from an external client.
- [ ] First real MP4 generation verified.
