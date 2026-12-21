import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Script} from 'node:vm';
import {readFileSync,readdirSync,statSync} from 'node:fs';

const read=f=>readFileSync(f,'utf8');
const page=read('index.html');
const app=read('js/app.js');
const portable=read('typing-test-en.html');
const scripts=readdirSync('js').filter(f=>f.endsWith('.js')).map(f=>'js/'+f);

test('classic scripts parse, application DOM bindings resolve, portable scripts stay inline',()=>{
  for(const file of [...scripts,'sw.js','versions.js']) new Script(read(file),{filename:file});
  for(const html of [page,portable]){
    assert.doesNotMatch(html,/<script\b[^>]*\btype=["']module["']/i);
    for(const [,attrs,body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){
      if(attrs.includes('application/ld+json')) JSON.parse(body);
      else if(/\bsrc=/.test(attrs)) {
        assert.equal(html===page,true);
        assert.match(attrs,/\bdefer\b/);
      } else new Script(body);
    }
    const ids=new Set([...html.matchAll(/\bid="([\w-]+)"/g)].map(m=>m[1]));
    for(const [,id] of app.matchAll(/\$\('([\w-]+)'\)/g)){
      assert.ok(ids.has(id)||app.includes('id="'+id+'"'),id);
    }
  }
  assert.doesNotMatch(portable,/<(?:script|link)\b[^>]*(?:src|href)=|<img\b[^>]*src="(?!data:)/i);
});

test('worker covers all shipped resources, static install icons and manifests',()=>{
  const worker=read('sw.js');
  const list=worker.match(/const files = \[([\s\S]*?)\];/)[1];
  const cached=new Set([...list.matchAll(/'\.\/([^']*)'/g)].map(m=>m[1]));
  const required=new Set(['index.html','typing-test-en.html','versions.js','styles.css',...scripts]);
  for(const [,url] of page.matchAll(/<(?:script|link|img)\b[^>]*(?:href|src)="([^"]+)"/gi)){
    if(!/^(?:data:|https:)/.test(url)) required.add(url.replace(/^\.\//,''));
  }
  const manifests=readdirSync('.').filter(f=>f.endsWith('.webmanifest'));
  assert.equal(manifests.length,18);
  for(const f of manifests){
    required.add(f);
    for(const icon of JSON.parse(read(f)).icons) required.add(icon.src.replace(/^\.\//,''));
  }
  for(const f of required) assert.ok(cached.has(f),'missing from worker: '+f);
  for(const f of cached) if(f) assert.ok(statSync(f).isFile(),f);
  assert.ok([...cached].every(f=>!f.startsWith('history/')));
});

test('production metadata remains attached to the correct project and offline copies stay private',()=>{
  const url='https://peterkuo.github.io/typing-test-en/';
  assert.ok(page.includes('rel="canonical" href="'+url+'"'));
  assert.ok(page.includes('property="og:url" content="'+url+'"'));
  assert.ok(page.includes('property="og:image" content="'+url+'icons/og-image.png"'));
  assert.ok(page.includes('name="google-site-verification" content="sS6SFQzbdphaP0U0rp6P0CCp102t5rl9diOV5Gc1uXQ"'));
  assert.ok(read('robots.txt').includes('Sitemap: '+url+'sitemap.xml'));
  assert.ok(read('sitemap.xml').includes('<loc>'+url+'</loc>'));
  const graph=JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1])['@graph'];
  assert.equal(graph.find(item=>item['@type']==='WebApplication').url,url);
  assert.ok(graph.find(item=>item['@type']==='FAQPage').mainEntity.length);
  assert.ok(page.includes('https://taione.goatcounter.com/count?'));
  assert.doesNotMatch(portable,/google-site-verification|goatcounter\.com|navigator\.serviceWorker/);
});
