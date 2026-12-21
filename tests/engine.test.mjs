import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

function practice(store = new Map()) {
  const context = {window: {}, localStorage: {
    getItem: key => store.get(key) ?? null,
    setItem: (key, value) => store.set(key, value)
  }};
  for (const name of ['words', 'passages', 'data', 'storage', 'engine']) {
    runInNewContext(readFileSync('js/' + name + '.js', 'utf8'), context);
  }
  // Reproducible draws for the unseeded coach, shuffle and business templates.
  runInNewContext('Math.random = window.TypingTest.engine.createRng(71431)', context);
  return context.window.TypingTest;
}

function type(engine, text, input, strictNoBackspace = false) {
  const session = engine.createSession({text, strictNoBackspace});
  [...input].forEach((key, i) => engine.handleKeyInput(session, key, 1000 + 100 * i));
  return session;
}

test('known clock: net and raw WPM, accuracy, KDPH, combo and correction history', () => {
  const {engine:e} = practice();
  const s = type(e, 'abcdefghij more', 'abcdefghiX');
  const at = () => {
    const m = e.calcMetrics(s, 13000);
    return [m.wpm,m.rawWpm,m.acc,m.kdph,m.correctChars,m.uncorrectedErrors,m.totalErrors,m.maxCombo];
  };
  assert.deepEqual(at(), [9,10,90,3000,9,1,1,9]);
  assert.equal(s.combo,0);
  e.handleKeyInput(s,'Backspace',2500);
  e.handleKeyInput(s,'j',2600);
  assert.deepEqual(at(), [10,11,91,3300,10,0,1,9]);
  assert.equal(s.keyStats.j.hits,2);
  assert.equal(s.bigramStats.ij.errors,1);
  assert.equal(s.bigramStats.ij.hits,2);
  e.sampleTimeline(s,13000);
  assert.equal(s.timeline[0].errors,1);
  e.sampleTimeline(s,14000);
  assert.equal(s.timeline[1].errors,0);
});

test('strict Backspace cannot change the cursor, error record or start time', () => {
  const {engine:e} = practice();
  const s = type(e,'abc','',true);
  for (const key of ['Backspace','Shift','Enter']) e.handleKeyInput(s,key,900);
  assert.equal(s.started,false);
  e.handleKeyInput(s,'x',1000);
  const snapshot=JSON.stringify(s);
  assert.equal(e.handleKeyInput(s,'Backspace',1100).type,'blocked');
  assert.equal(JSON.stringify(s),snapshot);
  e.handleKeyInput(s,'b',1200);
  assert.equal(e.handleKeyInput(s,'c',1300).completed,true);
  assert.equal(e.handleKeyInput(s,'d',1400).type,'ignored');
  assert.equal(s.cursor,3);
});

test('practice scoring: case, trailing punctuation, spelling and the 5% boundary', () => {
  const {engine:e} = practice();
  for (const [word,input,n,full,half,pct] of [
    ['Cat','cat',10,0,1,5], ['cat,','cat.',11,0,1,4.55],
    ['cat','cut',19,1,0,5.26], ['cat','cut',20,1,0,5], ['cat','cat',1,0,0,0]
  ]) {
    const tail=' dog'.repeat(n-1);
    const m=e.analyzeMistakes(type(e,word+tail,input+tail));
    assert.deepEqual([m.fullMistakes,m.halfMistakes,m.totalWordsTyped,m.officialErrorPct],
      [full,half,n,pct],input);
  }
});

test('known discrepancy: positional comparison uses expected prefix length, not typed word count', () => {
  const {engine:e} = practice();
  for (const [input,actual,counted,full] of [['red f x',3,2,1],['redxfox',1,2,2]]) {
    const m=e.analyzeMistakes(type(e,'red fox',input));
    assert.equal(input.split(' ').length,actual);
    assert.deepEqual([m.totalWordsTyped,m.fullMistakes],[counted,full]);
  }
  // Characterization only. Revisit alongside the denominator when exam rules are agreed.
  assert.equal(e.analyzeMistakes(type(e,'re-do','re.do')).halfMistakes,1);
});

test('weakness ranking and real-word coaching target slow keys and error-prone pairs', () => {
  const {engine:e,storage,words}=practice();
  const cold=e.generateSmartCoachText(25);
  assert.ok(cold.coldStart && cold.text.split(' ').every(w=>words.getPool('standard').includes(w)));
  const profile=storage.getProfile();
  const sample=(hits,errors,ms)=>({hits,errors,totalMs:hits*ms});
  profile.keyStats={z:sample(20,0,400),a:sample(20,0,50),q:sample(1,1,500)};
  profile.bigramStats={th:sample(12,6,100),in:sample(12,0,50),qu:sample(1,1,500)};
  const pool=new Set(words.getPool('extended'));
  const drill=e.generateSmartCoachText(200);
  assert.equal(drill.coldStart,false);
  assert.deepEqual([...drill.targets],['z','th']);
  const items=drill.text.split(' ');
  assert.equal(items.length,200);
  assert.ok(items.every(w=>pool.has(w)));
  assert.ok(items.filter(w=>/z|th/.test(w)).length>=130);
  assert.ok(items.some(w=>w.includes('th')) && items.some(w=>w.includes('z')));
});

test('ghost pace follows elapsed time and stops at the final character', () => {
  const {engine:e,storage}=practice();
  const s=type(e,'abcdefghij','');
  assert.equal(e.getGhostTargetWpm('off'),0);
  assert.equal(e.getGhostTargetWpm('pb',storage.getProfile()),45);
  assert.equal(e.getGhostIndex(s,60,5000),0);
  e.handleKeyInput(s,'a',1000);
  assert.equal(e.getGhostIndex(s,60,2000),5);
  assert.equal(e.getGhostIndex(s,60,9000),9);
  assert.equal(e.getGhostIndex(s,0,9000),0);
});

test('achievements, progress, settings and weakness history survive export, import and reload', () => {
  const db=new Map();
  const {storage:s}=practice(db);
  s.updateSettings({lang:'hi',sound:'off'});
  const run={mode:'story',storyId:'read-sample',wpm:80,rawWpm:80,acc:100,consistency:96,
    words:80,chars:400,durationSec:60,kdph:24000,maxCombo:50,beatGhost:true,
    keyStats:{t:{hits:8,errors:0,totalMs:400}},bigramStats:{th:{hits:4,errors:0,totalMs:300}}};
  const reward=s.recordRun(run);
  assert.equal(s.getAchievements().length,12);
  assert.deepEqual(reward.newlyUnlocked.map(a=>a.id).join(','),
    'first-run,perfect-acc,flow-50,speed-60,speed-80,ghost-slayer');
  assert.equal(s.recordRun(run).newlyUnlocked.length,0);
  assert.equal(s.getProfile().completedStories.length,1);
  const backup=s.exportJSON();
  s.resetAll();
  assert.equal(s.getProfile().stats.totalRuns,0);
  s.importJSON(backup);
  const restored=practice(db).storage;
  assert.deepEqual(JSON.parse(restored.exportJSON()),JSON.parse(backup));
  assert.throws(()=>restored.importJSON('{}'));
  assert.equal(restored.getProfile().stats.totalRuns,2);
});

test('seeded Flow variety and randomized exam and business content', () => {
  const {engine:e,passages:p}=practice();
  for(const tier of ['core','standard','extended','master']) {
    const samples=Array.from({length:32},(_,i)=>e.generateFlowText(100,{tier,seed:i+1}));
    assert.equal(new Set(samples).size,32);
    const avgUnique=samples.reduce((n,t)=>n+new Set(t.split(' ')).size,0)/samples.length;
    assert.ok(avgUnique>=(tier==='core'?75:90),tier+' mean distinct words: '+avgUnique);
  }
  for(const count of [3,8,14,20]) {
    const exam=e.buildShuffledGovtExam(count).text;
    assert.equal(p.GOVT_EXAMS.filter(row=>exam.includes(row.text)).length,count);
    assert.notEqual(e.buildShuffledGovtExam(count).text,exam);
  }
  for(const template of p.BIZ_TEMPLATES) {
    const samples=Array.from({length:12},()=>p.materializeBizPassage(template).text);
    assert.ok(new Set(samples).size>1,template.id);
    assert.ok(samples.every(t=>!/[{}]/.test(t)),template.id);
  }
});
