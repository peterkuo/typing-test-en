import {readFileSync, writeFileSync} from 'node:fs';

// Keep the page self-contained. Regenerate only when labels or the base manifest change.
const source = readFileSync('js/i18n.js', 'utf8');
const names = JSON.parse(source.match(/const homeNames = (\{[^;]*\});/)[1]);
const controls = JSON.parse(source.match(/const controls = (\{[\s\S]*?\n  \});/)[1]);
const base = JSON.parse(readFileSync('manifest.webmanifest', 'utf8'));
base.icons = [
  {src:'favicon.svg',sizes:'any',type:'image/svg+xml',purpose:'any'},
  {src:'icons/icon-192.png',sizes:'192x192',type:'image/png',purpose:'any'},
  {src:'icons/icon-512.png',sizes:'512x512',type:'image/png',purpose:'any maskable'}
];
const languages = 'en zh-TW zh-CN ja ko es pt fr de it ru tr ar hi bn id vi th'.split(' ');
for (const lang of languages) {
  const name = names[lang];
  if (!name?.trim()) throw Error('Missing install name for ' + lang);
  const path = lang === 'en' ? 'manifest.webmanifest' : 'manifest-' + lang + '.webmanifest';
  const description = controls[lang]?.about;
  if (!description?.trim()) throw Error('Missing install description for ' + lang);
  const data = {...base, description, name, short_name:name, lang, dir:lang === 'ar' ? 'rtl' : 'ltr'};
  writeFileSync(path, JSON.stringify(data, null, 2) + '\n');
}
