'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {pipeline} = require('node:stream/promises');

// Only the public promo assets can be served by this route.
const assets = new Map();
for (const name of ['dds-promo-tall.jpg', 'dds-promo-wide.jpg',
                    'dds-promo-tall.mp4', 'dds-promo-wide.mp4', 'dds-reel.mp4']) {
  const file = path.join(__dirname, '..', 'promo', name);
  assets.set('/promo/' + name, {file, size: fs.statSync(file).size,
    type: name.endsWith('.mp4') ? 'video/mp4' : 'image/jpeg'});
}

async function serve(req, res, pathname, headers) {
  const asset = assets.get(pathname);
  if (!asset || !['GET', 'HEAD'].includes(req.method)) return false;
  const {file, size, type} = asset;
  const h = {...headers, 'Content-Type': type, 'Cache-Control': 'public, max-age=86400',
    'Accept-Ranges': 'bytes', 'Content-Length': size};
  let start = 0, end = size - 1, status = 200;
  const range = req.method === 'GET' && !req.headers['if-range'] &&
    /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
  if (range && (range[1] || range[2])) {
    if (range[1]) {
      start = Number(range[1]);
      if (range[2]) end = Math.min(end, Number(range[2]));
    } else {
      start = Math.max(0, size - Number(range[2]));
    }
    if (start > end) {
      res.writeHead(416, {...headers, 'Content-Range': 'bytes */' + size}).end();
      return true;
    }
    status = 206;
    h['Content-Length'] = end - start + 1;
    h['Content-Range'] = 'bytes ' + start + '-' + end + '/' + size;
  }
  res.writeHead(status, h);
  if (req.method === 'HEAD') res.end();
  else {
    try { await pipeline(fs.createReadStream(file, {start, end}), res); }
    catch (error) { if (!res.destroyed) throw error; }
  }
  return true;
}

const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');
const markup = read('promo.html'), css = read('promo.css'), script = read('promo.js');
function decorate(html) {
  return html
    .replace('</head>', () => '<style>' + css + '</style></head>')
    .replace('<div class="workflow"', () => markup + '<div class="workflow"')
    .replace('</body>', () => '<script>' + script + '</script></body>');
}
module.exports = {serve, decorate};
