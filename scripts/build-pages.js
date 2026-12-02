// Builds the static GitHub Pages version of the site into docs/.
// It's the same front end as public/, but with no server: the letter is packed
// into the link, and the sender emails it from their own email account.
const fs = require('fs');
const path = require('path');
const { CATALOG } = require('../lib/bouquets');

const root = path.join(__dirname, '..');
const src = path.join(root, 'public');
const out = path.join(root, 'docs');

fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(src, out, {
  recursive: true,
  filter: (p) => !(p.includes(`${path.sep}flowers${path.sep}`) && p.endsWith('.png')), // bouquet PNGs are only for server emails
});

const OCCASIONS = require('../lib/occasions');
fs.writeFileSync(path.join(out, 'catalog.json'), JSON.stringify({
  occasions: OCCASIONS,
  flowers: CATALOG.map(({ id, name, meaning, blurb }) => ({
    id, name, meaning, blurb, image: `flowers/${id}.svg`,
  })),
}, null, 2));

const indexFile = path.join(out, 'index.html');
fs.writeFileSync(indexFile, fs.readFileSync(indexFile, 'utf8').replace(
  '<script src="app.js"></script>',
  '<script>window.BLOOM_STATIC = true;</script>\n  <script src="app.js"></script>'
));

fs.writeFileSync(path.join(out, '.nojekyll'), '');
console.log('Built static site in docs/');
