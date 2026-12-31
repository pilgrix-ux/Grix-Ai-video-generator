# Deployment notes

## Resources already provisioned

- D1 database: `grix-ai-video-generations`
- D1 ID: `dc9d6ea1-5e15-4dd7-9f09-bd1adde18def`
- R2 bucket: `grix-ai-video-files`
- Worker name: `grix-ai-video-generator-api`

The currently deployed Worker is a health-check bootstrap only. Its D1 and R2 bindings are live, but the full generation API still needs to be deployed from the V0.2 source package.

## Create the Hugging Face Space

Upload the contents of `gpu-space/` to a new Gradio Space and select ZeroGPU hardware when available. Wait for the model to download, then copy the Space origin, such as `https://<space-name>.hf.space`.

## Worker settings

Configure `HF_SPACE_URL` to the Space origin. Configure `APP_ACCESS_TOKEN` as a Worker secret. If the Space is private, also configure `HF_TOKEN` as a Worker secret. Do not commit secrets to Git.

## Important

Free GPU quota and queue capacity are limited. A successful API deployment does not prove that a real MP4 can be generated. Verify one real generation before calling the service production-ready.
