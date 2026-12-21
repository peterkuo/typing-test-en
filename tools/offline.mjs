import {readFileSync,writeFileSync} from 'node:fs';
import {fixedPage,versionOf} from './history.mjs';
import {pathToFileURL} from 'node:url';

const source = file => readFileSync(new URL('../'+file,import.meta.url),'utf8').replaceAll('\r\n','\n');
export function buildOffline() {
  const html = fixedPage(source, source('LICENSE'), {portable:true});
  if (!html.includes(source('LICENSE').trim()) || !html.includes(source('THIRD_PARTY.txt').trim()) ||
      /<link\b|id="download"|navigator\.serviceWorker|goatcounter|\.\/versions\.js/i.test(html)) {
    throw Error('Review offline dependencies and notices');
  }
  return html;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const html = buildOffline();
  writeFileSync(new URL('../typing-test-en.html',import.meta.url),html);
  console.log('typing-test-en.html',versionOf(html));
}
