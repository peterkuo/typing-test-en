// Diagnostic only. Use the same machine, browser and power mode for comparisons.
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {cpus,platform,arch} from 'node:os';
import assert from 'node:assert/strict';

const {chromium}=createRequire(import.meta.url)('playwright');
const channel=process.env.BROWSER_CHANNEL || 'msedge';
const browser=await chromium.launch({channel,headless:true});
const targetMs=1;

function summarize(name,samples,keysPerSample=1) {
  const sorted=samples.slice().sort((a,b)=>a-b);
  const percentile=p=>+sorted[Math.ceil(p*sorted.length)-1].toFixed(5);
  const mean=sorted.reduce((a,b)=>a+b,0)/sorted.length;
  const over=sorted.filter(n=>n>=targetMs).length;
  console.log(name,JSON.stringify({samples:sorted.length,keysPerSample,
    meanMs:+mean.toFixed(5),p50Ms:percentile(.5),p95Ms:percentile(.95),p99Ms:percentile(.99),
    maxMs:percentile(1),atOrAbove1ms:over}));
}

try {
  console.log(platform(),arch(),cpus()[0]?.model,channel,browser.version());
  const p=await browser.newPage({offline:true,viewport:{width:1366,height:820}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(resolve('index.html')).href);
  await p.waitForSelector('.ch.current');
  console.log(await p.textContent('#appVersion'),'offline, warm, 1366x820, synchronous work only');
  const engine=await p.evaluate(()=>{
    const e=TypingTest.engine;
    const text='practice typing '.repeat(17);
    const elapsed=[];
    for(let run=0;run<220;run++){
      const s=e.createSession({text});
      const before=performance.now();
      for(let i=0;i<256;i++) e.handleKeyInput(s,text[i],100+i*80);
      const delta=performance.now()-before;
      if(s.cursor!==256 || s.correctKeystrokes!==256) throw Error('Engine sample rejected');
      if(run>=20) elapsed.push(delta/256);
    }
    return elapsed;
  });
  summarize('engine (batch average per key)',engine,256);
  for(const [sound,repeats,burst,total,warmup] of [
    ['thocky',24,1,330,30], ['off',160,10,2200,200], ['thocky',160,10,2200,200]
  ]){
    await p.selectOption('#soundSelect',sound);
    await p.click('[data-mode="custom"]');
    await p.fill('#customTextarea','practice typing '.repeat(repeats));
    await p.click('#btnStartCustom');
    const samples=await p.evaluate(async({burst,total,warmup})=>{
      const input=document.getElementById('hiddenInput');
      const text=document.getElementById('typingStream').textContent;
      const values=[];
      // Yield to layout and painting between bursts. Exclude warmup and the requestAnimationFrame wait.
      for(let i=0;i<total;i++){
        if(i%burst===0) await new Promise(requestAnimationFrame);
        if(document.activeElement!==input) throw Error('Input lost focus');
        const event=new KeyboardEvent('keydown',{key:text[i],bubbles:true,cancelable:true});
        const start=performance.now();
        input.dispatchEvent(event);
        const duration=performance.now()-start;
        if(!event.defaultPrevented) throw Error('Keystroke ignored');
        if(i>=warmup) values.push(duration);
      }
      if(document.querySelectorAll('.ch.correct').length!==total) throw Error('Incorrect progress');
      return values;
    },{burst,total,warmup});
    assert.equal(samples.length,total-warmup);
    summarize('page dispatch, guide on, '+(repeats*16-1)+' characters, '+burst+' keys/frame, sound '+sound,samples);
  }
  assert.deepEqual(errors,[]);
} finally {
  await browser.close();
}
