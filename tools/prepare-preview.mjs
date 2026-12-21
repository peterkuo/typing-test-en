// Prepare once per release. No Git writes, network, archives or publication.
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
import {versionOf} from './history.mjs';
import {buildOffline} from './offline.mjs';

const git = (...args) => execFileSync('git',args,{encoding:'utf8'}).trim();
const base = 'origin/main';
if (git('branch','--show-current') !== 'main' ||
    git('remote','get-url','origin') !== 'https://github.com/peterkuo/typing-test-en.git') {
  throw Error('Check project, tracking branch and remote first');
}
git('merge-base','--is-ancestor',base,'HEAD');
const prior = versionOf(git('show',base+':index.html'));
const next = 'v'+String(Number(prior.slice(1))+1).padStart(3,'0');
const page = readFileSync('index.html','utf8');
const current = versionOf(page);
if (![prior,next].includes(current)) throw Error('Unexpected preview version '+current);
if (current === prior) {
  if (!git('status','--porcelain') && git('rev-parse','HEAD') === git('rev-parse',base)) {
    throw Error('Nothing to preview. Use node tools/offline.mjs to rebuild this version.');
  }
  const updated = page.replace("const APP_VERSION = '"+prior+"'","const APP_VERSION = '"+next+"'");
  if (versionOf(updated)!==next) throw Error('Review the version declaration');
  writeFileSync('index.html',updated);
}
writeFileSync('typing-test-en.html',buildOffline());
console.log('Preview', next);
