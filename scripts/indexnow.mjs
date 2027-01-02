// Tells Bing (and other IndexNow search engines) which pages changed. Runs from .github/workflows/indexnow.yml.
// The key is public on purpose: public/<key>.txt proves the site is ours.
const SITE = 'https://nicey.studio';
const KEY = '8e8b88aeabaa4ee6d7d936412ff5d875';

const sitemap = await (await fetch(`${SITE}/sitemap.xml`)).text();
// changed in the last two days; --all sends every page
const since = new Date(Date.now() - 2 * 864e5).toISOString().slice(0, 10);
const urlList = [...sitemap.matchAll(/<loc>(.*?)<\/loc><lastmod>(.*?)<\/lastmod>/g)]
  .filter(([, , lastmod]) => process.argv.includes('--all') || lastmod >= since)
  .map(([, loc]) => loc);

if (!urlList.length) {
  console.log('No changed pages');
} else if (process.argv.includes('--dry')) {
  console.log(urlList.join('\n'));
} else {
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList }),
  });
  console.log(`IndexNow ${res.status}: ${urlList.length} page(s)`);
  if (!res.ok) process.exit(1);
}
