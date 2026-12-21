import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {mkdtempSync,readFileSync,unlinkSync,rmdirSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,extname} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {versionOf} from './history.mjs';

const {chromium} = createRequire(import.meta.url)('playwright');
const names = JSON.parse(readFileSync('tools/directory-names.json','utf8'));
const version = versionOf(readFileSync('index.html','utf8'));
const server = createServer((req,res)=>{
  const file = new URL(req.url,'http://localhost').pathname.slice(1) || 'index.html';
  const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.webmanifest':'application/manifest+json','.json':'application/json','.svg':'image/svg+xml','.png':'image/png'};
  if (!/^(?:(js|history|icons)\/)?[\w-]+\.\w+$/.test(file) || !mime[extname(file)] || !existsSync(file)) {
    res.writeHead(404).end(); return;
  }
  res.setHeader('Content-Type',mime[extname(file)]+'; charset=utf-8');
  res.end(readFileSync(file));
});
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'msedge',headless:true});
const dir=mkdtempSync(join(tmpdir(),'typingEng-'));
const copy=join(dir,'blank.html');
const errors=[];
try {
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base='http://127.0.0.1:'+server.address().port+'/';
  const ctx=await browser.newContext({locale:'fr',acceptDownloads:true});
  const p=await ctx.newPage();
  const check=page=>{
    page.setDefaultTimeout(6000);
    page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
  };
  check(p);
  const open=async(page,url)=>{
    await page.goto(url,{waitUntil:'commit'});
    await page.waitForSelector('#typingStream .current');
  };
  const keys=await browser.newContext({locale:'en',viewport:{width:1366,height:820}});
  const practice=await keys.newPage();
  check(practice);
  await open(practice,base);
  await keyboardChecks(practice);
  await sustainedTyping(practice);
  await keys.close();
  const save=async(page,act)=>{
    const [d]=await Promise.all([page.waitForEvent('download'),act()]);
    assert.equal(d.suggestedFilename(),'typing-test-en-'+version+'.html');
    assert.equal(readFileSync(await d.path()).equals(readFileSync('typing-test-en.html')),true);
    return d;
  };
  await open(p,base);
  assert.equal(await p.title(),names.fr);
  await p.selectOption('#langSelect','ja');
  await p.evaluate(async()=>{await navigator.serviceWorker.ready;});
  await open(p,base+'?lang=zh-TW&seed=976513');
  assert.equal(await p.title(),names['zh-TW']);
  await p.evaluate(()=>{localStorage.setItem('private','NOT_IN_COPY');document.querySelector('#customTextarea').value='NOT_IN_COPY'});
  await save(p,()=>p.keyboard.press('Control+s'));
  await save(p,()=>p.keyboard.press('Meta+s'));
  await p.click('#appHelp');
  assert.match(await p.innerText('#updateStatus'),/瀏覽器/);
  assert.equal(await p.isVisible('#update'),false);
  const d=await save(p,()=>p.click('#download'));
  await d.saveAs(copy);
  assert.ok(!readFileSync(copy,'utf8').includes('NOT_IN_COPY'));
  console.log('Three identical blank downloads',version);
  await p.click('#versions summary');
  const available=JSON.parse(readFileSync('history/index.json','utf8'));
  if(!available.length){
    await p.waitForFunction(()=>document.querySelector('#versionNotice').textContent.includes('目前沒有可用的舊版'));
    assert.equal(await p.locator('#pastVersions a').count(),0);
    assert.equal(await p.isVisible('#allVersions'),false);
  } else {
    await p.waitForSelector('#pastVersions li');
    assert.equal(await p.locator('#pastVersions li').count(),Math.min(3,available.length));
    if(available.length>3) await p.click('#allVersions');
    assert.equal(await p.locator('#pastVersions li').count(),JSON.parse(readFileSync('history/index.json','utf8')).length);
    const link=p.locator('#pastVersions a').first();
    assert.match(await link.getAttribute('href'),/lang=zh-TW/);
    const [old]=await Promise.all([ctx.waitForEvent('page'),link.click()]);
    await old.waitForSelector('.ch.current');
    await old.selectOption('#langSelect','en');
    await old.close();
    const [past]=await Promise.all([p.waitForEvent('download'),p.locator('#pastVersions a').nth(1).click()]);
    assert.ok(readFileSync(await past.path()).equals(readFileSync('history/'+past.suggestedFilename().split('-').at(-1))));
  }
  for (let n=1;n<=7;n++) {
    assert.equal((await ctx.request.get(base+'history/v00'+n+'.html')).status(),404);
  }
  await p.click('#closeGuide');
  assert.match(await p.innerText('#contextBar'),/不同的字表/);
  assert.equal(await p.locator('#btnExitChallenge').count(),0);
  const challenge=base+'?wordSeed=246813&list=books-1&words=10&tier=extended&target=48';
  await open(p,challenge);
  await p.waitForSelector('#btnExitChallenge');
  const text=await p.textContent('#typingStream');
  await open(p,challenge);
  assert.equal(await p.textContent('#typingStream'),text);
  assert.equal(text.trim().split(/\s+/).length,10);
  await p.evaluate(()=>{
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async url=>{window.shared=url;}}});
  });
  await p.click('#typingStream');
  await p.keyboard.type(text);
  await p.click('#btnCopyRes');
  assert.ok((await p.evaluate(()=>window.shared)).startsWith(await p.title()));
  const [card]=await Promise.all([p.waitForEvent('download'),p.click('#btnDownloadCard')]);
  assert.match(card.suggestedFilename(),/^english-typing-test-.*png$/);
  const png=readFileSync(await card.path());
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1200,630]);
  await p.click('#btnChallengeFriend');
  const shared=await p.evaluate(()=>window.shared);
  assert.equal(new URL(shared).searchParams.get('list'),'books-1');
  assert.equal(new URL(shared).searchParams.has('seed'),false);
  await open(p,shared);
  assert.equal(await p.textContent('#typingStream'),text);
  console.log('Blocked history paths, legacy warning and shared challenge round trip');
  await open(p,base);
  assert.equal(await p.title(),names.ja);
  await p.selectOption('#langSelect','auto');
  assert.equal(await p.title(),names.fr);
  await open(p,base);
  assert.equal(await p.title(),names.fr);
  console.log('URL overrides saved choice, history, return to automatic');
  const all=async(page,mode)=>{
    for(const [code,title] of Object.entries(names)){
      await page.selectOption('#langSelect',code);
      assert.equal(await page.title(),title);
      assert.equal(await page.textContent('#brandHome h1'),title);
      assert.equal(await page.getAttribute('#brandHome','title'),title);
      assert.ok(await page.locator('#brandHome img').evaluate(img=>img.complete && img.naturalWidth>0));
      assert.equal(await page.getAttribute('html','dir'),code==='ar'?'rtl':'ltr');
      assert.equal(await page.getAttribute('meta[name=apple-mobile-web-app-title]','content'),title);
      if(mode!=='file')assert.equal(await page.getAttribute('#installManifest','href'),'./manifest'+(code==='en'?'':'-'+code)+'.webmanifest');
      assert.notEqual(await page.textContent('[data-i18n="about"]'), 'about');
      await page.click('#appHelp');
      assert.match(await page.textContent('#appGuide [data-i18n="typingHelp"]'),/Shift\+Tab/);
      assert.equal(await page.isVisible('#update'),mode==='installed');
      assert.equal(await page.isVisible('#download'),mode!=='file');
      const status = await page.innerText('#updateStatus');
      assert.ok(status.length>5);
      if (mode === 'installed') assert.ok(status.includes(await page.innerText('#update')),code+' '+status);
      if (mode === 'browser' || mode === 'noSW') assert.ok(!status.includes(await page.textContent('#update')));
      assert.ok((await page.innerText('#author')).includes('TaiOne'));
      assert.ok(await page.locator('#appGuide').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
      if(mode!=='file'){
        assert.ok(await page.locator('#download').evaluate(el=>el.nextElementSibling.textContent.length>10));
        assert.ok(await page.locator('#update').evaluate(el=>el.nextElementSibling.id==='updateStatus'));
      }
      await page.click('#closeGuide');
    }
    console.log(mode,'18 locales, title, Help, installation metadata');
  };
  // Simulate an older browser cache without publishing or loading retired material.
  await p.evaluate(async version=>{
    const name=(await caches.keys()).find(k=>k.endsWith(':browser'));
    const cache=await caches.open(name);
    const page=await (await cache.match('./index.html')).text();
    const older='v'+String(Number(version.slice(1))-1).padStart(3,'0');
    await cache.put('./index.html',new Response(page.replace("APP_VERSION = '"+version+"'","APP_VERSION = '"+older+"'")));
    await cache.put('./js/words.js',new Response('throw Error("stale preview");'));
  },version);
  await open(p,base);
  assert.equal(await p.evaluate(()=>TypingTest.words.corpus),'books-1');
  assert.equal(await p.textContent('#appVersion'),version);
  console.log('Old browser cache replaced');
  await all(p,'browser');
  await p.selectOption('#langSelect','zh-TW');
  await p.click('[data-mode="smart"]');
  await p.evaluate(()=>TypingTest.storage.getProfile().completedStories.push('story-flow'));
  await p.click('[data-mode="story"]');
  assert.equal(await p.innerText('#subControls .target-pill'),'0/30');
  assert.equal(await p.locator('#storyPicker option').count(),30);
  assert.match(await p.textContent('#typingStream'),/Tainan/);
  await p.click('[data-mode="exam"]');
  await p.click('[data-act="examSub"][data-val="code"]');
  assert.match(await p.textContent('#typingStream'),/readingMinutes/);
  await p.click('[data-act="examSub"][data-val="biz"]');
  assert.doesNotMatch(await p.textContent('#typingStream'),/\{\{/);
  await p.click('[data-mode="custom"]');
  await p.fill('#customTextarea','apple');
  await p.click('#btnStartCustom');
  await p.keyboard.type('app');
  await p.selectOption('#langSelect','ar');
  assert.equal(await p.locator('.ch.correct').count(),3);
  await p.click('#typingStream');
  await p.keyboard.type('le');
  await p.waitForSelector('#resultsPanel');
  await p.selectOption('#langSelect','de');
  assert.equal(await p.innerText('#resHeadline'),'Test beendet');
  await p.click('#btnGrowth');
  await p.waitForSelector('.ach-desc');
  const [backup]=await Promise.all([p.waitForEvent('download'),p.click('#btnExportJson')]);
  assert.match(backup.suggestedFilename(),/^english-typing-test-backup-.*json$/);
  assert.ok(JSON.parse(readFileSync(await backup.path(),'utf8')).stats);
  console.log('Result text, PNG card and backup export');
  console.log('All modes, language switch mid-run, result and achievements');
  await ctx.setOffline(true);
  await save(p,()=>p.keyboard.press('Control+s'));
  await ctx.close();
  for(const mode of ['installed','noSW','file']){
    const c=await browser.newContext({offline:mode==='file',viewport:{width:800,height:740}});
    if(mode!=='file')await c.addInitScript(noSW=>{
      Object.defineProperty(navigator,'standalone',{value:true});
      if(noSW)delete Navigator.prototype.serviceWorker;
    },mode==='noSW');
    const page=await c.newPage();
    check(page);
    const network=[];
    page.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
    await open(page,mode==='file'?pathToFileURL(copy).href:base);
    await all(page,mode);
    if(mode==='installed'){
      await page.click('#appHelp');
      await page.click('#update');
      await page.waitForSelector('#update:enabled');
      await page.click('#closeGuide');
    }
    if(mode==='file'){
      await page.reload();
      await page.waitForSelector('.ch.current');
      assert.equal(await page.title(),names.th);
      await page.click('#typingStream');
      await page.keyboard.type(await page.locator('.ch').first().textContent());
      assert.equal(await page.locator('.ch.correct').count(),1);
      await page.keyboard.press('Backspace');
      assert.equal(await page.locator('.ch.correct').count(),0);
      await page.click('[data-mode="story"]');
      assert.match(await page.textContent('#typingStream'),/Tainan/);
      assert.deepEqual(network,[]);
      console.log('Isolated file reload, typing, correction and no HTTP requests');
    }
    await c.close();
  }
  assert.deepEqual(errors,[]);
} finally {
  await browser.close();
  server.close();
  if(existsSync(copy))unlinkSync(copy);
  rmdirSync(dir);
}

// Run in a separate context so no test changes language, results or progress elsewhere.
async function keyboardChecks(page) {
  const focus = () => page.evaluate(() => document.activeElement.id);
  const marks = () => page.locator('.ch.correct, .ch.wrong').count();
  const key = k => page.keyboard.press(k);
  const type = s => page.keyboard.type(s);
  const opacity = selector => page.locator(selector).evaluate(el => Number(getComputedStyle(el).opacity));
  await page.mouse.move(0,0);
  assert.equal(await focus(),'hiddenInput');
  const first = await page.locator('.ch.current').textContent();
  await page.evaluate(k => {
    const input = document.activeElement;
    for (const props of [{key:k,isComposing:true},{key:k,keyCode:229}]) {
      input.dispatchEvent(new KeyboardEvent('keydown',{...props,bubbles:true,cancelable:true}));
    }
    input.dispatchEvent(new CompositionEvent('compositionstart',{bubbles:true}));
  },first);
  await type(first);
  await page.evaluate(()=>document.activeElement.dispatchEvent(new CompositionEvent('compositionend',{bubbles:true})));
  assert.equal(await marks(),0);
  assert.equal(await page.locator('body.typing-active').count(),0);
  const ime = await page.context().newCDPSession(page);
  await ime.send('Input.imeSetComposition',{text:'ㄧ',selectionStart:1,selectionEnd:1});
  await ime.send('Input.insertText',{text:'一'});
  await ime.detach();
  assert.equal(await page.inputValue('#hiddenInput'),'');
  assert.equal(await marks(),0);
  assert.equal(await page.locator('body.typing-active').count(),0);
  await type(first);
  await page.waitForFunction(()=>getComputedStyle(document.querySelector('.mode-bar')).opacity==='0.22');
  assert.equal(await opacity('#keyboardSection'),1);
  assert.equal(await opacity('.arena-footer'),0.8);
  await key('Tab');
  assert.equal(await focus(),'btnNewText');
  assert.equal(await opacity('.arena-footer'),1);
  await type('x');
  assert.equal(await marks(),1);
  await key('Shift+Tab');
  assert.equal(await focus(),'hiddenInput');
  await key('Backspace');
  assert.equal(await marks(),0);
  await type(first);
  await page.evaluate(()=>document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',isComposing:true,bubbles:true})));
  assert.equal(await marks(),1);
  await key('Escape');
  assert.equal(await marks(),0);
  await key('Shift+Tab');
  assert.equal(await focus(),'btnToggleKb');
  await key('Space');
  assert.equal(await marks(),0);
  await key('Space');
  await key('Tab');
  assert.equal(await focus(),'hiddenInput');
  await page.click('#btnSettings');
  await key('Tab');
  assert.ok(await page.evaluate(()=>document.activeElement.closest('#modalSettings')!==null));
  await key('Escape');
  assert.equal(await focus(),'btnSettings');
  await page.click('[data-mode="story"]');
  const story = await page.textContent('#typingStream');
  await key('Tab');
  assert.equal(await focus(),'btnNewText');
  await page.waitForTimeout(1100); // Beyond the former 900 ms shortcut window.
  await key('Enter');
  assert.equal(await focus(),'hiddenInput');
  assert.notEqual(await page.textContent('#typingStream'),story);
  await key('Tab');
  await key('Tab');
  assert.equal(await focus(),'btnRestart');
  await key('Enter');
  assert.equal(await focus(),'hiddenInput');
  console.log('Composition, focus, keyboard navigation, delayed Enter and guide contrast');
}

async function sustainedTyping(page) {
  await page.setViewportSize({width:768,height:820});
  await page.click('[data-mode="exam"]');
  for (const lang of ['ko','tr','ar']) {
    await page.selectOption('#langSelect',lang);
    await page.focus('#hiddenInput');
    await page.keyboard.press('Escape');
    const before = await page.locator('#typingViewport').boundingBox();
    await page.keyboard.type(await page.locator('.ch.current').textContent());
    assert.equal((await page.locator('#typingViewport').boundingBox()).y,before.y,lang);
  }
  await page.setViewportSize({width:1366,height:820});
  await page.click('[data-mode="custom"]');
  await page.fill('#customTextarea','practice typing '.repeat(80));
  await page.click('#btnStartCustom');
  await page.evaluate(async()=>{
    const input = document.activeElement;
    for (let i=0;i<1050;i++) {
      input.dispatchEvent(new KeyboardEvent('keydown',{key:'practice typing '[i%16],bubbles:true,cancelable:true}));
      if (i%50===49) await new Promise(requestAnimationFrame);
    }
  });
  const check = async () => {
    await page.waitForFunction(()=>{
      const c=document.querySelector('.ch.current').getBoundingClientRect();
      const view=document.querySelector('#typingViewport').getBoundingClientRect();
      return c.top>=view.top && c.bottom<=view.bottom;
    },null,{timeout:2000});
    assert.equal(await page.evaluate(()=>document.activeElement.id),'hiddenInput');
    assert.equal(await page.locator('.ch.correct').count(),1050);
  };
  await check();
  for (const width of [768,390,1366]) {
    await page.setViewportSize({width,height:820});
    await check();
  }
  await page.evaluate(()=>document.documentElement.requestFullscreen());
  await check();
  await page.evaluate(()=>document.exitFullscreen());
  await check();
  console.log('1050 keystrokes, cursor, resizing and full screen');
}
