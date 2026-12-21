import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {createHash} from 'node:crypto';

const ctx={window:{}};
for (const name of ['words','passages','data','engine']) {
  runInNewContext(readFileSync('js/'+name+'.js','utf8'),ctx);
}
const {words,passages,engine}=ctx.window.TypingTest;
const {STORIES,GOVT_EXAMS,CODE_SNIPPETS,BIZ_TEMPLATES}=passages;

test('four frequency tiers, keyboard coverage and stable challenge vocabulary',()=>{
  assert.equal(new Set(words.ALL_WORDS).size,9300);
  assert.ok(words.ALL_WORDS.every(w=>/^[a-z]+$/.test(w)));
  for(const [tier,n] of Object.entries({core:250,standard:1500,extended:5000,master:9300})){
    assert.deepEqual(words.getPool(tier),words.ALL_WORDS.slice(0,n));
    const options={tier,seed:7765,punctuation:true,numbers:true};
    assert.equal(engine.generateFlowText(50,options),engine.generateFlowText(50,options));
  }
  const coach=words.getPool('extended').join(' ');
  for(const key of 'abcdefghijklmnopqrstuvwxyz')assert.ok(coach.includes(key),key);
  for(const pair of ['th','he','in','er','an','re','on','at','en','nd','qu'])assert.ok(coach.includes(pair),pair);
  const fingerprint=createHash('sha256').update(words.ALL_WORDS.join(' ')).digest('hex');
  // Bump the challenge list id whenever the ordering changes.
  assert.equal(words.corpus+':'+fingerprint,'books-1:84cb3bdb94ddbf57d17f215e2da01800b32ac1c516b53fc9346941f47ec71b43');
});

test('74 distinct exercises can be typed exactly, including punctuation',()=>{
  const exercises=[...STORIES,...GOVT_EXAMS,...CODE_SNIPPETS,...BIZ_TEMPLATES];
  assert.deepEqual([STORIES.length,GOVT_EXAMS.length,CODE_SNIPPETS.length,BIZ_TEMPLATES.length],[30,20,14,10]);
  assert.equal(new Set(exercises.map(r=>r.id)).size,74);
  assert.equal(new Set(exercises.map(r=>r.text||r.template)).size,74);
  assert.equal(STORIES.filter(r=>r.category==='Taiwan').length,8);
  assert.ok(STORIES.every(r=>r.takeaway && r.id.startsWith('read-')));
  for(const row of exercises){
    const text=row.text || passages.materializeBizPassage(row).text;
    assert.match(text,/^[ -~]+$/,row.title);
    assert.doesNotMatch(text,/\{\{/);
    const session=engine.createSession({text});
    assert.equal(session.text,text);
    for(const key of text)assert.equal(engine.handleKeyInput(session,key,100+session.cursor*75).type,'correct');
    assert.ok(session.finished);
    assert.equal(engine.calcMetrics(session).acc,100);
  }
  const full=engine.buildShuffledGovtExam(20).text;
  assert.ok(GOVT_EXAMS.every(r=>full.split(r.text).length===2));
  assert.ok(new Set(full.toLowerCase().match(/[a-z]+/g)).size>=1146);
});

test('distributed copy identifies the new source and includes the new exercises',()=>{
  const html=readFileSync('typing-test-en.html','utf8');
  assert.match(html,/david47k\/top-english-wordlists/);
  assert.match(html,/creativecommons\.org\/licenses\/by\/3\.0\//);
  assert.doesNotMatch(html,/LDC2006T13|google-10000-english|Google Trillion Word/i);
  for(const row of [...STORIES,...GOVT_EXAMS,...CODE_SNIPPETS,...BIZ_TEMPLATES])assert.ok(html.includes(row.id));
});
