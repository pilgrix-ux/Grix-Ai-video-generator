# Grix AI Video Generator

A mobile-first AI text-to-video generator with two user pages: **Generate Video** and **My Generations**. It is not a video editor.

## Product flow

1. A user writes a prompt and selects a short duration and aspect ratio.
2. The Cloudflare Worker creates a generation job in D1.
3. The Worker submits the job to the Hugging Face Gradio Space.
4. A completed MP4 is stored in R2 and can be previewed or downloaded from My Generations.

The project uses an open-weight Wan video model. The model weights are free to use under their published licence, but real inference still needs GPU time. Free ZeroGPU capacity is limited and queued; this is not unlimited free compute. There is deliberately no hidden paid-provider fallback.

## Cloudflare resources provisioned

- D1 database: `grix-ai-video-generations`
- D1 database ID: `dc9d6ea1-5e15-4dd7-9f09-bd1adde18def`
- R2 bucket: `grix-ai-video-files`
- Worker name: `grix-ai-video-generator-api`
- Account workers.dev subdomain: `grix-code`

The Worker name and its D1/R2 bindings are deployed in the connected Cloudflare account. The currently deployed Worker version is a **health-check bootstrap only**. It is not yet the full generation API and does not create videos. The complete application source is available in the V0.2 ZIP attached in the project chat.

## GPU Space setup still required

1. Create a Hugging Face Gradio Space from the files in `gpu-space/`.
2. Select ZeroGPU hardware, if available to the Hugging Face account.
3. Wait for dependencies and the model weights to finish installing.
4. Configure the deployed Worker variable `HF_SPACE_URL` with the Space's HTTPS `.hf.space` URL.
5. Configure `APP_ACCESS_TOKEN` as a Worker secret. Configure `HF_TOKEN` as a Worker secret if the Space is private.

Do not put access tokens in Git. A shared Hugging Face token consumes the token owner's limited GPU quota, so do not expose one to public users.

## Source layout

- `gpu-space/`: Wan2.1 text-to-video Gradio inference Space.
- `worker/`: Cloudflare Worker configuration, D1 migration and bootstrap currently deployed.
- The V0.2 application package also includes the mobile web UI, generation API, history, retry, download and mocked smoke tests.

## Local checks

From `worker/`:

```bash
npm run check
npm test
```

The smoke tests use a mocked provider. They verify backend request, job and storage workflows; they do **not** prove that a real GPU generated an MP4.

## Current delivery status

- [x] Mobile-first two-page application source created.
- [x] D1 schema created and applied.
- [x] R2 bucket created.
- [x] Worker bootstrap deployed with D1/R2 bindings.
- [x] Worker source smoke tests pass in the V0.2 package.
- [ ] Full generation API deployed and live health endpoint independently verified.
- [ ] Hugging Face ZeroGPU Space created and connected.
- [ ] First real MP4 generation verified.
