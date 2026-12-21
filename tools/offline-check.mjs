// Cold file:// checks. All profiles, overrides and example data are isolated from the user.
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {copyFileSync,mkdtempSync,readFileSync,unlinkSync,rmdirSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';
import {versionOf} from './history.mjs';

const {chromium}=createRequire(import.meta.url)('playwright');
const version=versionOf(readFileSync('index.html','utf8'));
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'msedge',headless:true});
const dir=mkdtempSync(join(tmpdir(),'typing-offline-'));
const single=join(dir,'practice.html');

async function check(file) {
  const ctx=await browser.newContext({offline:true,locale:'en-US',acceptDownloads:true});
  const errors=[],requests=[];
  ctx.on('request',r=>{
    // The browser's download shelf loads its own internal resources after JSON export.
    if(!/^(file:|data:|blob:|edge:|chrome:)/.test(r.url())) requests.push(r.url());
    if(file===single && r.url().startsWith('file:') && r.url()!==pathToFileURL(single).href) requests.push(r.url());
  });
  const p=await ctx.newPage();
  p.setDefaultTimeout(6000);
  p.on('console',m=>{if(m.type()==='error') errors.push(m.text())});
  p.on('pageerror',e=>errors.push(e.message));
  // Observe actual Web Audio scheduling without needing to record or change system audio.
  await p.addInitScript(()=>{
    window.tones=0;
    for(const Type of [OscillatorNode,AudioBufferSourceNode]){
      const start=Type.prototype.start;
      Type.prototype.start=function(...args){window.tones++;return start.apply(this,args)};
    }
  });
  try {
    await p.goto(pathToFileURL(file).href);
    await p.waitForSelector('.ch.current');
    assert.equal(await p.textContent('#appVersion'),version);
    assert.equal(await p.locator('#installManifest[href]').count(),0);
    await p.click('#appHelp');
    assert.equal(await p.isVisible('#update'),false);
    assert.equal(await p.locator('#versions').count(),0);
    await p.click('#closeGuide');
    await p.click('#typingViewport');
    await p.keyboard.type(await p.locator('.ch.current').textContent());
    assert.equal(await p.locator('.ch.correct').count(),1);
    await p.keyboard.press('Backspace');
    assert.equal(await p.locator('.ch.correct').count(),0);
    assert.ok(await p.evaluate(()=>window.tones>0));
    for(const name of ['creamy','clicky','typewriter','off']) {
      const before=await p.evaluate(()=>window.tones);
      await p.selectOption('#soundSelect',name);
      assert.equal(await p.evaluate(()=>window.tones)>before,name!=='off',name);
    }
    await p.click('[data-act="toggleBlind"]');
    assert.equal(await p.locator('#typingStream.blind-mode').count(),1);
    await p.keyboard.type('~');
    assert.equal(await p.locator('.ch.wrong').count(),1);
    assert.equal(await p.locator('.ch.wrong').evaluate(el=>getComputedStyle(el).textDecorationLine),'none');
    await p.click('[data-mode="smart"]');
    assert.ok((await p.textContent('#typingStream')).length>0);
    await p.click('[data-mode="story"]');
    assert.equal(await p.locator('#storyPicker option').count(),30);
    await p.click('[data-mode="exam"]');
    for(const duration of [60,300,600,900]) {
      await p.click('[data-act="examTime"][data-val="'+duration+'"]');
      assert.equal(await p.textContent('#hudPrimary'),duration/60+':00');
    }
    await p.click('[data-act="toggleStrict"]');
    await p.keyboard.type(await p.locator('.ch.current').textContent());
    await p.keyboard.press('Backspace');
    assert.equal(await p.locator('.ch.correct').count(),1);
    for(const mode of ['code','biz']){
      await p.click('[data-act="examSub"][data-val="'+mode+'"]');
      const sample=await p.textContent('#typingStream');
      assert.ok(sample.length>0 && !sample.includes('{{'));
    }
    await p.click('[data-mode="custom"]');
    await p.fill('#customTextarea','hello again');
    await p.click('#btnStartCustom');
    await p.keyboard.type('hello again');
    await p.waitForSelector('#resultsPanel');
    assert.equal(await p.textContent('#resAcc'),'100%');
    await p.click('#btnGrowth');
    const [download]=await Promise.all([p.waitForEvent('download'),p.click('#btnExportJson')]);
    const backup=await download.path();
    const profile=JSON.parse(readFileSync(backup,'utf8'));
    assert.equal(profile.stats.totalRuns,1);
    await p.evaluate(()=>TypingTest.storage.resetAll());
    assert.equal(await p.evaluate(()=>TypingTest.storage.getProfile().stats.totalRuns),0);
    await p.setInputFiles('#importFileInput',{name:'restore.json',mimeType:'application/json',buffer:readFileSync(backup)});
    await p.waitForFunction(()=>TypingTest.storage.getProfile().stats.totalRuns===1);
    assert.deepEqual(await p.evaluate(()=>TypingTest.storage.getProfile().history),profile.history);
    await p.reload();
    await p.waitForSelector('.ch.current');
    assert.equal(await p.evaluate(()=>TypingTest.storage.getProfile().stats.totalRuns),1);
    await reviewRacesAndExams(p);
    assert.deepEqual(errors,[]);
    assert.deepEqual(requests,[]);
    console.log(file===single?'Standalone':'Project index',version,'all modes, audio, restore, races, exam boundaries, no external requests or console errors');
  } finally {
    await ctx.close();
  }
}

// Supply exact elapsed times and short, synthetic prompts in this page only.
// Use the real listeners, finish path, engine and result UI.
async function reviewRacesAndExams(page) {
  const result=await page.evaluate(()=>{
    const $=s=>document.querySelector(s);
    const press=key=>$('#hiddenInput').dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true}));
    let now=1000;
    const e=TypingTest.engine, build=e.buildShuffledGovtExam;
    const timed=(text,ms)=>{
      const start=now;
      for(let i=0;i<text.length;i++){
        now=start+ms*i/(text.length-1);
        press(text[i]);
      }
      now+=100;
    };
    performance.now=()=>now;
    try {
      $('[data-mode="flow"]').click();
      const select=$('#ghostSelect');
      select.value='60';
      select.dispatchEvent(new Event('change'));
      $('#btnRestart').click();
      const first=$('#typingStream').textContent.slice(0,10);
      timed(first,1000);
      const progress=()=>[parseFloat($('#raceFill').style.width),parseFloat($('#raceGhost').style.left)];
      const ahead=progress();
      now+=2000;
      press($('#typingStream').textContent[10]);
      const behind=progress();
      const races=[[20000,0],[19000,0],[17000,10],[17000,11]].map(([duration,errors])=>{
        $('[data-mode="custom"]').click();
        $('#customTextarea').value='a'.repeat(100);
        $('#btnStartCustom').click();
        timed('x'.repeat(errors)+'a'.repeat(100-errors),duration);
        return !$('#resGhostBadge').classList.contains('hidden');
      });
      const exams=[[176,1],[176,2],[170,1]].map(([length,errors])=>{
        const text='abcdefgh '.repeat(18)+'a'.repeat(length-168)+' final';
        e.buildShuffledGovtExam=()=>({title:'Practice fixture',text});
        $('[data-mode="exam"]').click();
        $('[data-act="examSub"][data-val="govt"]').click();
        timed(text.replace(/^abcdefgh /,'xbcdefgh ').replace('abcdefgh ',errors===2?'ybcdefgh ':'abcdefgh '),60000);
        return [$('#resWpm').textContent,$('#examBreakdownBar span:last-child strong').textContent,
          $('#resExamBadge').classList.contains('badge-pass')];
      });
      return {ahead,behind,races,exams};
    } finally {
      delete performance.now;
      e.buildShuffledGovtExam=build;
    }
  });
  assert.deepEqual(result.ahead,[6.7,3.3]);
  assert.deepEqual(result.behind,[7.3,10.3]);
  assert.deepEqual(result.races,[false,true,true,false]);
  assert.deepEqual(result.exams,[['35','5%',true],['35','10%',false],['34','5%',false]]);
}

try {
  copyFileSync('typing-test-en.html',single);
  await check(resolve('index.html'));
  await check(single);
} finally {
  await browser.close();
  unlinkSync(single);
  rmdirSync(dir);
}
