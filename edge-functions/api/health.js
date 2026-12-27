// EdgeOne Makers Edge Function: /api/health
export async function onRequestGet(context) {
  const env = context.env || {};
  const configured = Boolean(env.AI_API_KEY);
  return new Response(
    JSON.stringify({
      ok: true,
      aiConfigured: configured,
      model: configured ? env.AI_MODEL || 'glm-4-flash-250414' : 'offline-smart-engine',
    }),
    {
      headers: { 'content-type': 'application/json; charset=utf-8' },
    }
  );
}
