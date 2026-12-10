// Serves the static site (assets) and, on a schedule, pings the Supabase database
// so the free-tier project is never paused for inactivity.
export default {
  async fetch(request, env) { return env.ASSETS.fetch(request); },
  async scheduled(event, env, ctx) {
    ctx.waitUntil((async () => {
      const cfg = await (await env.ASSETS.fetch('https://assets.local/js/config.js')).text();
      const url = (cfg.match(/SUPABASE_URL:\s*"([^"]+)"/) || [])[1];
      const key = (cfg.match(/SUPABASE_ANON_KEY:\s*"([^"]+)"/) || [])[1];
      if (!url || !key) throw new Error('config.js not readable');
      const r = await fetch(url + '/rest/v1/rpc/keepalive', { method: 'POST', headers: { apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' }, body: '{}' });
      console.log('keepalive', r.status, await r.text());
    })());
  }
};
