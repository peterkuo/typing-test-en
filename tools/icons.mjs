// Build the installation and sharing artwork from the same original SVG.
// Development only. Run from the project root with sharp available to Node.
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const sharp = createRequire(import.meta.url)('sharp');
const icon = readFileSync('favicon.svg','utf8').trim();
// Data URL keeps local file exports independent of external files and canvas origins.
const page = readFileSync('index.html','utf8');
const embedded = 'data:image/svg+xml;base64,' + Buffer.from(icon).toString('base64');
const header = /(<img class="brand-logo" [^>]*src=")[^"]+"/;
if (!header.test(page)) throw Error('Header icon missing');
writeFileSync('index.html',page.replace(header,(_,prefix)=>prefix+embedded+'"'));

mkdirSync('icons',{recursive:true});
const square = icon.replace('rx="29"','rx="0"');
for (const size of [180,192,512]) {
  const output = 'icons/icon-'+size+'.png';
  const svg = size === 512 ? square.replace('<g stroke=', '<g transform="translate(11 11) scale(.828125)"><g stroke=').replace('</svg>', '</g></svg>') : square;
  await sharp(Buffer.from(svg),{density:576}).resize(size,size).png().toFile(output);
}

const artwork = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="night" x2="1" y2=".4">
      <stop stop-color="#0c1426"/><stop offset="1" stop-color="#182d49"/>
    </linearGradient>
    <pattern id="dots" width="32" height="32" patternUnits="userSpaceOnUse">
      <circle cx="4" cy="4" r="1.8" fill="#93d9fb" opacity=".18"/>
    </pattern>
  </defs>
  <rect width="1200" height="630" fill="url(#night)"/>
  <path fill="url(#dots)" d="M680 0H1200V630H680z"/>
  <g font-family="Segoe UI, Arial, sans-serif">
    <text x="80" y="136" font-size="27" fill="#6de3ec" font-weight="700" letter-spacing="4">18 LANGUAGES</text>
    <text x="75" y="270" font-size="108" fill="#fff" font-weight="800" letter-spacing="-3">English</text>
    <text x="75" y="390" font-size="108" fill="#ffca5c" font-weight="800" letter-spacing="-3">Typing Test</text>
    <text x="80" y="503" font-size="32" fill="#d1e1f6">Track your speed and accuracy offline.</text>
  </g>
  <g transform="translate(762 141) scale(2.72)">
    ${icon.slice(icon.indexOf('>')+1,icon.indexOf('</svg>')).trim()}
  </g>
</svg>
`;
writeFileSync('og-image.svg',artwork);
await sharp(Buffer.from(artwork)).png().toFile('icons/og-image.png');
