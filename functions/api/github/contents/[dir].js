
/**
 * Trend - GitHub Contents API Proxy
 *
 * Route:
 *   GET /api/github/contents/cr
 *   GET /api/github/contents/ta
 *   GET /api/github/contents/ht
 *
 * GitHub token is stored in Cloudflare Pages Secret:
 *   GITHUB_TOKEN
 *
 * Only allows:
 *   digital-era/Trend
 *   branch: main
 *   directories: cr / ta / ht
 */

const GITHUB_OWNER = 'digital-era';
const GITHUB_REPO = 'Trend';
const GITHUB_BRANCH = 'main';

const ALLOWED_DIRS = new Set(['cr', 'ta', 'ht']);
const CACHE_TTL = 300; // 5 minutes

function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...extraHeaders
    }
  });
}

export async function onRequestGet(context) {
  const { request, env } = context;

  try {
    // 1. Validate directory
    const dir = String(context.params.dir || '').toLowerCase();

    if (!ALLOWED_DIRS.has(dir)) {
      return jsonResponse({
        message: 'Invalid directory',
        allowed: Array.from(ALLOWED_DIRS)
      }, 400);
    }

    // 2. Check GitHub token
    const token = env.GITHUB_TOKEN;

    if (!token) {
      return jsonResponse({
        message: 'Server configuration error: GITHUB_TOKEN is missing'
      }, 500);
    }

    // 3. Build fixed GitHub API URL
    const githubUrl =
      `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}` +
      `/contents/${dir}?ref=${GITHUB_BRANCH}`;

    // 4. Cloudflare edge cache
    const cache = caches.default;
    const cacheKey = new Request(
      new URL(`/api/github/contents/${dir}`, request.url).toString(),
      { method: 'GET' }
    );

    const cached = await cache.match(cacheKey);

    if (cached) {
      const headers = new Headers(cached.headers);
      headers.set('X-Proxy-Cache', 'HIT');

      return new Response(cached.body, {
        status: cached.status,
        headers
      });
    }

    // 5. Authenticated GitHub API request
    const upstream = await fetch(githubUrl, {
      method: 'GET',
      headers: {
        'Accept': 'application/vnd.github+json',
        'Authorization': `Bearer ${token}`,
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'Trend-Cloudflare-Pages-Function'
      }
    });

    // 6. Handle GitHub errors
    if (!upstream.ok) {
      const errorText = await upstream.text();

      return jsonResponse({
        message: 'GitHub API request failed',
        status: upstream.status,
        detail: errorText.slice(0, 1500),
        rateLimitRemaining:
          upstream.headers.get('x-ratelimit-remaining'),
        rateLimitReset:
          upstream.headers.get('x-ratelimit-reset')
      }, upstream.status);
    }

    // 7. Parse and validate GitHub response
    const data = await upstream.json();

    if (!Array.isArray(data)) {
      return jsonResponse({
        message: 'Unexpected GitHub API response format'
      }, 502);
    }

    // 8. Keep only HTML files
    const files = data.filter(item =>
      item &&
      item.type === 'file' &&
      typeof item.name === 'string' &&
      /\.html$/i.test(item.name)
    );

    // 9. Return GitHub-compatible array and cache it
    const response = new Response(JSON.stringify(files), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': `public, max-age=0, s-maxage=${CACHE_TTL}`,
        'X-Content-Type-Options': 'nosniff',
        'X-Proxy-Cache': 'MISS'
      }
    });

    // Cache write is best-effort; don't fail the API if caching fails.
    context.waitUntil(
      cache.put(cacheKey, response.clone()).catch(err => {
        console.error('Cloudflare cache write failed:', err);
      })
    );

    return response;

  } catch (error) {
    console.error('Trend GitHub API proxy error:', error);

    return jsonResponse({
      message: 'Internal API error',
      detail: String(error?.message || error)
    }, 500);
  }
}
