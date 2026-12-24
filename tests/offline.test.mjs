import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {buildOffline} from '../tools/offline.mjs';
import {versionOf} from '../tools/history.mjs';
const read = f => readFileSync(f,'utf8').replaceAll('\r\n','\n');
const names = JSON.parse(read('tools/directory-names.json'));

test('all interface dictionaries, menu options and installations agree', () => {
  const ctx = {window:{}};
  runInNewContext(read('js/i18n.js').replace('  let currentLang', '  window.dict = TRANSLATIONS;\n  let currentLang'),ctx);
  const dict = ctx.window.dict;
  assert.equal(Object.keys(dict).length,18);
  const html = read('index.html');
  const metadata=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  const languages=metadata['@graph'].find(item=>item['@type']==='WebApplication').inLanguage;
  assert.deepEqual(languages.slice().sort(),Object.keys(names).sort());
  for (const [lang,name] of Object.entries(names)) {
    assert.ok(Object.values(dict[lang]).every(s=>typeof s==='string' && s.trim()),lang);
    assert.match(dict[lang].examSubGovt,/SSC\/CPCT/,lang);
    assert.match(dict[lang].examTargetNote,/35|৩৫/,lang);
    assert.doesNotMatch(dict[lang].examTargetNote,/95|৯৫/,lang);
    assert.match(dict[lang].restartHint,/Tab.*(?:Enter|Intro|Entrée|Invio)/,lang);
    assert.deepEqual(Object.keys(dict[lang]).sort(),Object.keys(dict.en).sort(),lang);
    for (const m of html.matchAll(/data-i18n(?:-title|-placeholder)?="(\w+)"/g)) assert.ok(dict[lang][m[1]],lang+' '+m[1]);
    assert.ok(html.includes('option value="'+lang+'"'));
    const manifest = JSON.parse(read('manifest'+(lang==='en'?'':'-'+lang)+'.webmanifest'));
    assert.equal(manifest.description,dict[lang].about,lang);
    assert.deepEqual([manifest.name,manifest.short_name,manifest.lang],[name,name,lang]);
  }
});

test('first preference only, script takes priority, URL is temporary', () => {
  const ctx={window:{},navigator:{languages:['pl','pt'], language:'ja'},location:{search:''}};
  runInNewContext(read('js/i18n.js'),ctx);
  const api=ctx.window.TypingTest.i18n;
  ctx.URLSearchParams=URLSearchParams;
  assert.equal(api.resolve('auto'),'en');
  assert.equal(api.resolve('ja','?lang=zh-TW'),'zh-TW');
  assert.equal(api.resolve('ja','?lang=unknown'),'ja');
  assert.equal(api.resolve('ja'),'ja');
  for(const [tag,lang] of Object.entries({'zh-Hans-TW':'zh-CN','zh-Hant-CN':'zh-TW','zh-MO':'zh-TW','zh-HK':'zh-TW','pt-BR':'pt','ar-EG':'ar'})){
    ctx.navigator.languages=[tag];
    assert.equal(api.resolve('auto'),lang);
  }
});

test('standalone download is current, self contained and carries both notices', () => {
  const html=read('typing-test-en.html');
  assert.equal(html,buildOffline());
  assert.equal(versionOf(html),versionOf(read('index.html')));
  assert.ok(html.includes(read('LICENSE').trim()));
  assert.ok(html.includes(read('THIRD_PARTY.txt').trim()));
  assert.match(html,/default-src 'none'/);
  assert.equal((html.match(/<meta\b[^>]*name="robots"/gi) || []).length,1);
  assert.match(html,/<meta name="robots" content="noindex">/);
  assert.doesNotMatch(html,/goatcounter|<script[^>]+src=|navigator\.serviceWorker|__launch|check-and-update|history\/index.json/i);
  assert.match(read('sw.js'),/'\.\/typing-test-en\.html'/);
});

test('product names, original keyboard artwork and installation assets agree', () => {
  assert.equal(names.en,'English Typing Test');
  assert.equal(names['zh-TW'],'英文打字測速');
  const svg=read('favicon.svg').trim();
  assert.doesNotMatch(svg,/<(?:text|image|script)\b|href=|@import/i);
  const data='data:image/svg+xml;base64,'+Buffer.from(svg).toString('base64');
  for(const f of ['index.html','typing-test-en.html']){
    const html=read(f);
    assert.ok(html.includes(data),f);
    assert.ok(html.includes('<h1>'+names.en+'</h1>'));
    assert.doesNotMatch(html.replaceAll('keyflow_profile_v1',''),/keyflow|\bKF\b/i);
  }
  const dimensions = path => {
    const png=readFileSync(path);
    assert.equal(png.toString('ascii',1,4),'PNG');
    return [png.readUInt32BE(16),png.readUInt32BE(20)];
  };
  for(const size of [180,192,512]){
    const path='icons/icon-'+size+'.png';
    assert.deepEqual(dimensions(path),[size,size]);
    assert.ok(read('sw.js').includes('./'+path));
  }
  assert.ok(read('index.html').includes('rel="apple-touch-icon" sizes="180x180" href="icons/icon-180.png"'));
  assert.deepEqual(dimensions('icons/og-image.png'),[1200,630]);
  const lines=[...read('og-image.svg').matchAll(/<text\b[^>]*>([^<]+)<\/text>/g)].map(m=>m[1]);
  assert.equal(lines.slice(1,3).join(' '),names.en);
  for(const code of Object.keys(names)){
    const manifest=JSON.parse(read('manifest'+(code==='en'?'':'-'+code)+'.webmanifest'));
    assert.deepEqual(manifest.icons.map(icon=>icon.src),['favicon.svg','icons/icon-192.png','icons/icon-512.png']);
    assert.equal(manifest.start_url,'./index.html');
  }
});

test('a profile from the original address retains settings and results', () => {
  const key='keyflow_profile_v1';
  const saved=new Map([[key,JSON.stringify({settings:{lang:'ja'},stats:{bestWpm:87},completedStories:['story-flow']})]]);
  const window={};
  runInNewContext(read('js/storage.js'),{window,localStorage:{
    getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)
  }});
  const store=window.TypingTest.storage;
  assert.equal(store.getProfile().settings.lang,'ja');
  assert.equal(store.getProfile().stats.bestWpm,87);
  store.updateSettings({lang:'zh-TW'});
  assert.equal(saved.size,1);
  assert.equal(JSON.parse(saved.get(key)).settings.lang,'zh-TW');
  assert.equal(JSON.parse(store.exportJSON()).completedStories[0],'story-flow');
});
