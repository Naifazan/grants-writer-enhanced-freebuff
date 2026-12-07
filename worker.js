const READ_LIMIT = 400000;
const READ_TIMEOUT_MS = 10000;

function json(body, status) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}

function isBlockedHost(hostname) {
  if (!hostname) return true;
  const host = hostname.toLowerCase();
  if (host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal') || host.startsWith('[')) return true;
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
    const [a, b] = host.split('.').map(Number);
    return a === 0 || a === 10 || a === 127
      || (a === 169 && b === 254)
      || (a === 172 && b >= 16 && b <= 31)
      || (a === 192 && b === 168)
      || (a === 100 && b >= 64 && b <= 127);
  }
  return false;
}

async function readWebsite(url) {
  const target = url.searchParams.get('url');
  let parsed;
  try {
    parsed = new URL(target);
  } catch {
    return json({ error: 'Enter a valid website address.' }, 400);
  }
  if (!/^https?:$/.test(parsed.protocol) || isBlockedHost(parsed.hostname)) {
    return json({ error: 'That address cannot be read.' }, 400);
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), READ_TIMEOUT_MS);
  try {
    const response = await fetch(parsed.toString(), {
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        accept: 'text/html,application/xhtml+xml;q=0.9,text/plain;q=0.8',
        'user-agent': 'GlobalNGO-GrantsWriter/1.0 (organization profile reader)',
      },
    });
    if (!response.ok) return json({ error: `The website returned ${response.status}.` }, 502);
    const type = response.headers.get('content-type') || '';
    if (!/text\/html|application\/xhtml|text\/plain/i.test(type)) {
      return json({ error: 'That link is not a web page.' }, 415);
    }
    const html = (await response.text()).slice(0, READ_LIMIT);
    return json({ url: response.url, html }, 200);
  } catch (error) {
    return json({ error: error?.name === 'AbortError' ? 'The website took too long to respond.' : 'The website could not be fetched.' }, 502);
  } finally {
    clearTimeout(timer);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/read-website') {
      if (request.method !== 'GET') return json({ error: 'Method not allowed.' }, 405);
      return readWebsite(url);
    }

    const response = await env.ASSETS.fetch(request);

    if (response.status !== 404) return response;

    // Fall back to the app shell for any extensionless path so client-side
    // routes and deep links never return a bare 404.
    if (!url.pathname.includes('.')) {
      return env.ASSETS.fetch(new Request(new URL('/index.html', url), request));
    }

    return response;
  },
};
