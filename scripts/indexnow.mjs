// After a deploy: tells IndexNow search engines (Bing and others, not Google) about every URL in the live sitemap.
// The key is public by design: it is the name and content of a text file at the site root.
const KEY = '0396289082e3771c6ce627c102325330', HOST = 'appraisalcanada.ca';
const xml = await (await fetch(`https://${HOST}/sitemap.xml`)).text();
const urlList = [...xml.matchAll(/<loc>([^<]*)/g)].map(m => m[1]);
const r = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList }),
});
console.log(`IndexNow: ${urlList.length} URLs, HTTP ${r.status} ${(await r.text()).slice(0, 300)}`);
