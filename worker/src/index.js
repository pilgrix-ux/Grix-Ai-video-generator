export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/health") {
      const db = await env.DB.prepare("SELECT 1 AS ok").first();
      return Response.json({
        ok: Boolean(db && db.ok),
        app: "Grix AI Video Generator",
        generationReady: false,
        note: "GPU Space and full generation API connection are not deployed yet."
      });
    }
    return new Response(
      "Grix AI Video Generator API bootstrap is deployed. GPU provider configuration is pending.",
      { headers: { "content-type": "text/plain; charset=utf-8" } }
    );
  }
};
