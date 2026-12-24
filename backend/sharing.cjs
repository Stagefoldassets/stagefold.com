'use strict';
const fs = require('node:fs');
const path = require('node:path');

const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');
const escapeHTML = value => String(value).replace(/[&<>"']/g, c =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[c]);

// Use the public listing only. Never derive a shared URL from location.href,
// checkout data, a request header or a customer-supplied query string.
function createSharing(listings, domain, collectionFor, summaryFor) {
  const byId = new Map();
  const art = new Map();
  const links = [];
  for (const p of listings) {
    if (!p.active || !/^[a-z0-9-]+$/.test(p.id)) continue;
    const url = domain + '/' + collectionFor(p) + '?product=' + encodeURIComponent(p.id);
    const asset = '/social/' + p.id + '.jpg';
    const file = path.join(__dirname, '..', asset);
    // A newly listed item remains shareable even before its social artwork is ready.
    let image = /^\/preview\/[a-z0-9-]+\.(?:jpg|png|webp)$/.test(p.image) ? p.image : '';
    if (fs.existsSync(file)) {
      art.set(asset, fs.readFileSync(file));
      image = asset;
    }
    links.push([p.id, {url, image}]);
    const title = escapeHTML(p.name + ' | Digital Design Supply');
    const summary = summaryFor(p).replace(/\s+/g,' ').trim();
    const description = escapeHTML(summary.length > 180 ? summary.slice(0,177).replace(/\s+\S*$/, '') + '…' : summary);
    const tags = [
      '<title>' + title + '</title>',
      '<meta name="description" content="' + description + '">',
      '<link rel="canonical" href="' + url + '">',
      '<meta property="og:type" content="website">',
      '<meta property="og:url" content="' + url + '">',
      '<meta property="og:title" content="' + title + '">',
      '<meta property="og:description" content="' + description + '">',
      '<meta name="twitter:card" content="' + (image ? 'summary_large_image' : 'summary') + '">',
      '<meta name="twitter:title" content="' + title + '">',
      '<meta name="twitter:description" content="' + description + '">'
    ];
    if (image) {
      const alt = escapeHTML(p.name + ' digital download preview');
      tags.push('<meta property="og:image" content="' + domain + image + '">',
        '<meta property="og:image:alt" content="' + alt + '">',
        '<meta name="twitter:image" content="' + domain + image + '">',
        '<meta name="twitter:image:alt" content="' + alt + '">');
      if (art.has(asset)) tags.push('<meta property="og:image:type" content="image/jpeg">',
        '<meta property="og:image:width" content="1200">', '<meta property="og:image:height" content="630">');
    }
    byId.set(p.id, tags.join('\n'));
  }

  const style = '<style>' + read('share.css') + '</style>';
  const dialog = read('share.html') + '<script>\n(() => {\nconst shareLinks = new Map(' +
    JSON.stringify(links) + ');\n' + read('share.js') + '\n})();\n</script>';
  const button = '<button type="button" class="share-button" data-share="${esc(p.id)}" aria-label="Share ${esc(p.name)}" aria-haspopup="dialog">' +
    '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">' +
    '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.5 6.8-4m-6.8 7 6.8 4"/></svg>Share</button>';

  // Insert into the same templates as Details so search, filters and bag
  // updates render the right button without per-card event listeners.
  function decorate(html, id) {
    const tags = byId.get(id);
    if (tags) html = html.replace(/<title>[^<]*<\/title><meta name="description" content="[^"]*">/, () => tags);
    return html
      .replace('</head>', () => style + '</head>')
      .replace('<div class="tag">${esc(p.era)}</div>', tag => '<div class="share-row">' + tag + button + '</div>')
      .replace('<button class="mini" data-open="${esc(p.id)}">View bundle</button>', view =>
        '<div class="bundle-actions">' + view + button + '</div>')
      .replace('<div class="detail"><img', () => '<div class="detail">' + button + '<img')
      .replace('</body>', () => dialog + '</body>');
  }

  function serveArt(req, res, pathname) {
    const data = art.get(pathname);
    if (!data || !['GET','HEAD'].includes(req.method)) return false;
    res.writeHead(200, {'Content-Type':'image/jpeg', 'Content-Length':data.length,
      'X-Content-Type-Options':'nosniff', 'Cache-Control':'public, max-age=86400'});
    res.end(req.method === 'HEAD' ? undefined : data);
    return true;
  }
  return {decorate, serveArt};
}
module.exports = {createSharing};
