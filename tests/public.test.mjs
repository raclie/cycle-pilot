import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync,spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {initializeExample} from '../scripts/init-example.mjs';
import {verifyRelease,forbiddenText} from '../scripts/verify-release.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
test('inventory is intact and the publication flag agrees with the status',async()=>{
 const result=await verifyRelease(root);assert.deepEqual(result.errors,[]);
 const gate=JSON.parse(await fs.readFile(path.join(root,'PUBLICATION.json'),'utf8'));
 assert.equal(typeof gate.publicationApproved,'boolean');assert.equal(result.publicationApproved,gate.publicationApproved);
 assert.equal(gate.automaticPostingEnabled,false);assert.equal(gate.includesOperationalHistory,false);
});
test('synthetic Mission stays unassigned, creates missing parents and cannot overwrite prior work',async()=>{
 const temp=await fs.mkdtemp(path.join(os.tmpdir(),'cycle-public-'));
 try{const target=path.join(temp,'nested','example');await initializeExample(target);
  assert.match(await fs.readFile(path.join(target,'STATE.md'),'utf8'),/runner_status: not_started/);
  const owner=JSON.parse(await fs.readFile(path.join(target,'SESSION_OWNER.json'),'utf8'));
  assert.equal(owner.ownerSessionId,null);assert.equal(owner.automaticPostingEnabled,false);
  await fs.writeFile(path.join(target,'keep.txt'),'keep');await assert.rejects(initializeExample(target));assert.equal(await fs.readFile(path.join(target,'keep.txt'),'utf8'),'keep');
  const relative=path.relative(process.cwd(),path.join(temp,'relative'));await initializeExample(relative);await fs.access(path.join(temp,'relative','STATE.md'));
 }finally{await fs.rm(temp,{recursive:true,force:true});}
});
test('generic privacy patterns reject credentials, user-folder paths, emails and conversation links',()=>{
 const bad=['ghp_'+'x'.repeat(30),'sk-'+'a'.repeat(24),'AKIA'+'A'.repeat(16),'-----BEGIN '+'ENCRYPTED PRIVATE KEY-----','D:\\Users\\'+'someone\\notes','/ho'+'me/someone/notes','a'+'@example.test','https://claude.ai/chat/'+'0'.repeat(24)];
 for(const s of bad)assert.ok(forbiddenText.some(r=>r.test(s)),s);
 for(const s of ['Cycle Pilot','OBS（観測）','npm test','skills/gpt-engine/SKILL.md'])assert.equal(forbiddenText.some(r=>r.test(s)),false,s);
});
test('a root .git folder is allowed by default and rejected in strict mode',async()=>{
 const temp=await fs.mkdtemp(path.join(os.tmpdir(),'cycle-copy-'));
 try{const copy=path.join(temp,'copy');await fs.cp(root,copy,{recursive:true,filter:s=>path.basename(s)!=='.git'});await fs.mkdir(path.join(copy,'.git'));
  assert.deepEqual((await verifyRelease(copy)).errors,[]);
  assert.ok((await verifyRelease(copy,{strict:true})).errors.includes('git_history:.git'));
 }finally{await fs.rm(temp,{recursive:true,force:true});}
});
test('ordinary technical strings are not mistaken for emails or secrets',()=>{
 for(const s of ['npm install lodash@4.17.21','uses: actions/checkout@v4.1.0','git@github.com:owner/repo.git','node@22','weighs_something_long_here','C:\\Users\\<name>\\x','see `/home/<user>/x`'])assert.equal(forbiddenText.some(r=>r.test(s)),false,s);
 for(const s of ['C:\\Us'+'ers\\Taro','/mnt/c/Us'+'ers/taro/x','`/ho'+'me/taro/x`','file:/'+'//ho'+'me/taro/x','xox'+'b-1234567890-abcdef','AIza'+'x'.repeat(35),'https://chat.openai.com/c/'+'0'.repeat(24),'a'+'＠'+'example.test'])assert.ok(forbiddenText.some(r=>r.test(s)),s);
});
test('URL schemes are not user-folder paths, and an address inside a URL is still rejected',()=>{
 for(const s of ['http://users/abc','HTTP://Users:8080/x','ssh://git@github.com/owner/repo.git','git+ssh://git@github.com/owner/repo.git'])assert.equal(forbiddenText.some(r=>r.test(s)),false,s);
 for(const s of ['https://alice'+'@example.test/x','ssh://alice'+'@host.example.test/x','file:///C:/Us'+'ers/taro/x'])assert.ok(forbiddenText.some(r=>r.test(s)),s);
});
test('starting the scripts through a directory link still runs them',async()=>{
 const temp=await fs.mkdtemp(path.join(os.tmpdir(),'cycle-link-'));
 try{const link=path.join(temp,'link');
  try{await fs.symlink(root,link,'junction');}catch{return;}
  const {NODE_TEST_CONTEXT,...env}=process.env;
  const out=execFileSync(process.execPath,[path.join(link,'scripts','verify-release.mjs')],{encoding:'utf8',env});
  assert.equal(JSON.parse(out).errors.length,0);
  const created=execFileSync(process.execPath,[path.join(link,'scripts','init-example.mjs'),'--target',path.join(temp,'made')],{encoding:'utf8',env});
  assert.ok(JSON.parse(created).files.includes('STATE.md'));
 }finally{await fs.rm(temp,{recursive:true,force:true});}
});
test('fixed publication fields and operating-system noise are handled',async()=>{
 const temp=await fs.mkdtemp(path.join(os.tmpdir(),'cycle-gate-'));
 try{const copy=path.join(temp,'copy');await fs.cp(root,copy,{recursive:true,filter:s=>path.basename(s)!=='.git'});
  await fs.writeFile(path.join(copy,'.DS_Store'),'x');await fs.writeFile(path.join(copy,'.git'),'gitdir: elsewhere');
  assert.deepEqual((await verifyRelease(copy)).errors,[]);
  const strict=(await verifyRelease(copy,{strict:true})).errors;assert.ok(strict.includes('git_history:.git')&&strict.includes('unlisted:.DS_Store'));
  const gatePath=path.join(copy,'PUBLICATION.json');const gate=JSON.parse(await fs.readFile(gatePath,'utf8'));
  await fs.writeFile(gatePath,JSON.stringify({...gate,automaticPostingEnabled:true,originalCodeLicense:'GPL'}));
  const errors=(await verifyRelease(copy)).errors;assert.ok(errors.includes('publication_gate:automaticPostingEnabled')&&errors.includes('publication_gate:originalCodeLicense'));
 }finally{await fs.rm(temp,{recursive:true,force:true});}
});
test('packaged Markdown links resolve locally',async()=>{
 const inventory=JSON.parse(await fs.readFile(path.join(root,'RELEASE-INVENTORY.json'),'utf8'));
 for(const {path:p}of inventory.files.filter(x=>x.path.endsWith('.md'))){
  const text=await fs.readFile(path.join(root,p),'utf8');
  for(const m of text.matchAll(/\]\(([^\s)]+)\)/g)){
   const link=m[1].split('#')[0];if(!link||/^[a-z]+:/i.test(link)||link.includes('<'))continue;
   await assert.doesNotReject(fs.access(path.resolve(root,path.dirname(p),link)),`${p}: ${link}`);
  }
 }
});
test('CONTEXT.md follows the real target and unusable Windows names are refused',async()=>{
 const temp=await fs.mkdtemp(path.join(os.tmpdir(),'cycle-ctx-'));const before=process.cwd();
 try{process.chdir(temp);
  await initializeExample('workspaces/Sales/missions/Q1Plan');
  const ctx=await fs.readFile(path.join(temp,'workspaces','Sales','missions','Q1Plan','CONTEXT.md'),'utf8');
  assert.match(ctx,/workspace: Sales/);assert.match(ctx,/mission: Q1Plan/);assert.match(ctx,/mission_path: workspaces\/Sales\/missions\/Q1Plan\n/);assert.doesNotMatch(ctx,/Example/);
  await initializeExample('free-form');assert.doesNotMatch(await fs.readFile(path.join(temp,'free-form','CONTEXT.md'),'utf8'),/Example|workspace:/);
  for(const bad of ['nul','Aux.txt','name.','name ','x./y','aux/x','ok/con.d/x','com1','LPT9.txt','com¹'])await assert.rejects(initializeExample(path.join(temp,bad)),/cannot be used on Windows/,bad);
  await initializeExample('console');
  const outside=await fs.mkdtemp(path.join(os.tmpdir(),'cycle-out-'));
  try{await initializeExample(path.join(outside,'x'));assert.match(await fs.readFile(path.join(outside,'x','CONTEXT.md'),'utf8'),/mission_path: （このフォルダ/);}finally{await fs.rm(outside,{recursive:true,force:true});}
 }finally{process.chdir(before);await fs.rm(temp,{recursive:true,force:true});}
});
test('lock files, binary content, broken gate files and unknown options are handled',async()=>{
 const temp=await fs.mkdtemp(path.join(os.tmpdir(),'cycle-edge-'));
 try{const copy=path.join(temp,'copy');await fs.cp(root,copy,{recursive:true,filter:s=>path.basename(s)!=='.git'});
  await fs.writeFile(path.join(copy,'package-lock.json'),'{}');
  assert.deepEqual((await verifyRelease(copy)).errors,[]);
  assert.ok((await verifyRelease(copy,{strict:true})).errors.includes('unlisted:package-lock.json'));
  await fs.rm(path.join(copy,'package-lock.json'));
  const readme=path.join(copy,'README.md');const original=await fs.readFile(readme);
  await fs.writeFile(readme,Buffer.concat([original,Buffer.from([0,0x41,0])]));
  assert.ok((await verifyRelease(copy)).errors.includes('not_utf8_text:README.md'));
  await fs.writeFile(readme,Buffer.concat([Buffer.from([0xff,0xfe,0x42,0x30]),original]));
  assert.ok((await verifyRelease(copy)).errors.includes('not_utf8_text:README.md'));
  await fs.writeFile(readme,original);
  await fs.writeFile(path.join(copy,'docs','package-lock.json'),'{}');
  assert.ok((await verifyRelease(copy)).errors.includes('unlisted:docs/package-lock.json'));
  await fs.rm(path.join(copy,'docs','package-lock.json'));
  const gatePath=path.join(copy,'PUBLICATION.json');const gateText=await fs.readFile(gatePath,'utf8');
  for(const broken of ['null','[]','{"schemaVersion":1,'])await fs.writeFile(gatePath,broken),assert.ok((await verifyRelease(copy)).errors.includes('publication_gate:invalid'),broken);
  // 承認済みの状態でも、readyToPublish は --strict のときだけ true になる。
  const approvedGate=JSON.stringify({...JSON.parse(gateText),publicationApproved:true,status:'public-stable'},null,2)+'\n';
  await fs.writeFile(gatePath,approvedGate);
  const inventoryPath=path.join(copy,'RELEASE-INVENTORY.json');const inventory=JSON.parse(await fs.readFile(inventoryPath,'utf8'));
  const row=inventory.files.find(f=>f.path==='PUBLICATION.json');row.bytes=Buffer.byteLength(approvedGate);row.sha256=createHash('sha256').update(approvedGate).digest('hex');
  await fs.writeFile(inventoryPath,JSON.stringify(inventory,null,2)+'\n');
  const loose=await verifyRelease(copy),tight=await verifyRelease(copy,{strict:true});
  assert.equal(loose.readyToPublish,false);assert.equal(tight.readyToPublish,true,JSON.stringify(tight.errors));
  await fs.writeFile(gatePath,'null');
  const {NODE_TEST_CONTEXT,...env}=process.env;
  assert.throws(()=>execFileSync(process.execPath,[path.join(root,'scripts','verify-release.mjs'),'--strcit'],{env,stdio:'pipe'}),/Command failed/);
 }finally{await fs.rm(temp,{recursive:true,force:true});}
});
test('init-example refuses a link anywhere below the current folder before creating anything',async t=>{
 const temp=await fs.mkdtemp(path.join(os.tmpdir(),'cycle-chain-'));const before=process.cwd();
 try{const repo=path.join(temp,'repo'),outside=path.join(temp,'outside');await fs.mkdir(repo);await fs.mkdir(path.join(outside,'present'),{recursive:true});
  try{await fs.symlink(outside,path.join(repo,'workspaces'),'junction');}catch(error){t.skip('cannot create a directory link: '+error.code);return;}
  process.chdir(repo);
  for(const target of ['workspaces/direct','workspaces/present/direct','workspaces/A/missions/B'])await assert.rejects(initializeExample(target),/must not go through a link/,target);
  await assert.rejects(initializeExample(path.join(process.cwd(),'workspaces','present','absolute')),/must not go through a link/);
  assert.deepEqual(await fs.readdir(outside,{recursive:true}),['present']);
  await initializeExample('plain/missions/C');await fs.access(path.join(repo,'plain','missions','C','STATE.md'));
  // 実行した場所そのものがリンクでも、その下の通常のフォルダには作れる。
  const alias=path.join(temp,'alias');await fs.symlink(repo,alias,'junction');process.chdir(alias);
  await initializeExample('plain/missions/D');await fs.access(path.join(repo,'plain','missions','D','STATE.md'));
 }finally{process.chdir(before);await fs.rm(temp,{recursive:true,force:true});}
});
test('invalid UTF-8 cannot slip a pattern past the check',async()=>{
 const temp=await fs.mkdtemp(path.join(os.tmpdir(),'cycle-utf8-'));
 try{const copy=path.join(temp,'copy');await fs.cp(root,copy,{recursive:true,filter:s=>path.basename(s)!=='.git'});
  const readme=path.join(copy,'README.md'),inventoryPath=path.join(copy,'RELEASE-INVENTORY.json');
  const original=await fs.readFile(readme),inventoryText=await fs.readFile(inventoryPath,'utf8');
  const split=Buffer.concat([Buffer.from('gh'+'p_abcd'),Buffer.from([0xff]),Buffer.from('efghijklmnopqrstuvwx')]);
  // 目録の size と hash も合わせて、文字コードの検査だけで不合格になることを調べる。
  for(const added of [split,Buffer.from([0xc0,0x80]),Buffer.from([0xed,0xa0,0x80]),Buffer.from([0xe3,0x81])]){
   const bytes=Buffer.concat([original,added]);await fs.writeFile(readme,bytes);
   const inventory=JSON.parse(inventoryText);const row=inventory.files.find(f=>f.path==='README.md');row.bytes=bytes.length;row.sha256=createHash('sha256').update(bytes).digest('hex');
   await fs.writeFile(inventoryPath,JSON.stringify(inventory,null,2)+'\n');
   assert.deepEqual((await verifyRelease(copy)).errors,['not_utf8_text:README.md'],added.toString('hex'));
  }
  await fs.writeFile(readme,original);
  const [head,tail]=JSON.stringify({...JSON.parse(inventoryText),note:'MARK'},null,2).split('MARK');
  await fs.writeFile(inventoryPath,Buffer.concat([Buffer.from(head),split,Buffer.from(tail+'\n')]));
  assert.deepEqual((await verifyRelease(copy)).errors,['not_utf8_text:RELEASE-INVENTORY.json']);
 }finally{await fs.rm(temp,{recursive:true,force:true});}
});

const newMission='workspaces/調査 例/missions/比較';
async function resumeFixture(run){
 const cwd=await fs.mkdtemp(path.join(os.tmpdir(),'cycle-resume-'));
 const {NODE_TEST_CONTEXT,...env}=process.env;
 const script=name=>path.join(root,'scripts',name+'.mjs');
 const args=['--target',newMission];
 try{
  const created=JSON.parse(execFileSync(process.execPath,[script('init-example'),...args],{cwd,env,encoding:'utf8'}));
  const dir=path.join(cwd,newMission);
  const file=path.join(dir,'STATE.md');
  const initial=await fs.readFile(file,'utf8');
  const active=initial.replace('awaiting_definition','active').replace('cycle_status: not_started','cycle_status: in_progress')
   .replace('last_completed_step: 0','last_completed_step: 3').replace('next_step: 1','next_step: 4');
  const check=(code,...custom)=>{
   const r=spawnSync(process.execPath,[script('check-resume'),...(custom.length?custom:args)],{cwd,env,encoding:'utf8'});
   assert.equal(r.status,code,r.stdout+r.stderr);assert.equal(r.stderr,'');
   const out=JSON.parse(r.stdout);assert.equal(out.exitCode,code);
   assert.doesNotMatch(r.stdout,/比較|PRIVATE_INPUT/);
   return out;
  };
  await run({cwd,dir,created,file,initial,active,check});
 }finally{await fs.rm(cwd,{recursive:true,force:true});}
}

test('first run adds instructions, stays unassigned and checks without writes',()=>resumeFixture(async({dir,created,file,initial,check})=>{
 assert.deepEqual(created.files.sort(),['BACKLOG.md','CONTEXT.md','MISSION.md','SESSION_OWNER.json','SKILLS.md','STATE.md']);
 assert.match(initial,/## 引継ぎ/);
 const skills=await fs.readFile(path.join(dir,'SKILLS.md'),'utf8');
 for(const p of ['skills/gpt-engine/SKILL.md','skills/session-repository/SKILL.md']){
  assert.ok(skills.includes(p));await fs.access(path.join(root,p));
 }
 const before=await fs.stat(file);
 assert.deepEqual(check(0),{exitCode:0,current_cycle:'0001',last_completed_step:0,next_step:1,mode:'not_started',awaiting_definition:true});
 assert.equal((await fs.stat(file)).mtimeMs,before.mtimeMs);
 assert.deepEqual((await fs.readdir(dir)).sort(),created.files);
}));

test('existing missions need no new files and historical examples cannot change the position',()=>resumeFixture(async({dir,file,active,check})=>{
 await fs.unlink(path.join(dir,'SKILLS.md'));
 const header=active.split('## 引継ぎ')[0];
 await fs.writeFile(file,'\uFEFF'+header.replaceAll('\n','\r\n')+'\n~~~text\n- current_cycle: 0098\n~~~\n## 履歴\n### 直前\n- next_step: 8\n');
 const result=check(0);assert.equal(result.next_step,4);assert.equal(result.mode,'in_progress');
 assert.equal(result.awaiting_definition,false);
}));

test('interrupted output and later cycles request inspection without advancing',()=>resumeFixture(async({dir,file,active,check})=>{
 await fs.writeFile(file,active);
 const output=path.join(dir,'cycles','0001','04-output');
 const later=path.join(dir,'cycles','0002');
 await fs.mkdir(output,{recursive:true});await fs.mkdir(later);
 await fs.writeFile(path.join(output,'..','03-prompt.md'),'earlier');
 await fs.writeFile(path.join(output,'README.md'),'');
 assert.equal(check(0).next_step,4);
 const artifact=path.join(output,'PRIVATE_INPUT.txt');
 await fs.writeFile(artifact,'partial');
 assert.deepEqual(check(1).evidence,{issue:'saved_step',cycle:'0001',step:4});
 await fs.unlink(artifact);
 await fs.writeFile(path.join(output,'README.md'),'draft');
 const interrupted=check(1);
 assert.deepEqual(interrupted.evidence,{issue:'saved_step',cycle:'0001',step:4});
 assert.equal(interrupted.next_step,4);
 await fs.writeFile(path.join(later,'01-PRIVATE_INPUT.md'),'record');
 assert.deepEqual(check(1).evidence,{issue:'later_cycle',cycle:'0002',step:1});
 assert.equal(await fs.readFile(file,'utf8'),active);
}));

test('closing a cycle, an open circuit and conflicting steps are distinct',()=>resumeFixture(async({dir,file,active,check})=>{
 const first=path.join(dir,'cycles','0001');
 await fs.mkdir(first,{recursive:true});await fs.writeFile(path.join(first,'08-sync.md'),'ok');
 await fs.writeFile(file,active.replace('in_progress','completed').replace('step: 3','step: 8').replace('step: 4','step: 1'));
 assert.equal(check(0).mode,'completed');
 await fs.writeFile(file,active.replace('mission_status: active','mission_status: awaiting_definition'));
 assert.equal(check(1).mode,'review_state');
 await fs.writeFile(file,active.replace('# Current State','# Current State\n- circuit_status: open'));
 assert.equal(check(1).mode,'circuit_open');
 await fs.writeFile(file,active.replace('step: 4','step: 7'));
 assert.equal(check(1).mode,'review_state');
}));

test('ambiguous, missing, oversized and invalid records fail without echoing data',()=>resumeFixture(async({file,active,check})=>{
 for(const bad of [active.replace('- next_step:', '## Other\n- next_step:'),active.replace('- next_step:', '- next_step: 8\n- next_step:')]){
  await fs.writeFile(file,bad);assert.equal(check(2).error,'ambiguous_state');
 }
 for(const bad of [active.replace('0001','PRIVATE_INPUT'),active.replace('step: 4','step: 9'),'\n'.repeat(50)+active,Buffer.from([255,254])]){
  await fs.writeFile(file,bad);assert.equal(check(2).error,'invalid_state');
 }
 await fs.writeFile(file,' '.repeat(1024*1024+1));assert.equal(check(2).error,'state_too_large');
 await fs.unlink(file);assert.equal(check(2).error,'unreadable');
}));

test('resume refuses external paths, unexpected arguments and linked directories',t=>resumeFixture(async({cwd,dir,check})=>{
 for(const target of [dir,'..','../other','a/../b','a\\..\\b','.. /other','.'])assert.equal(check(2,'--target',target).error,'invalid_target');
 assert.equal(check(2,'--extra',newMission).error,'usage');
 try{await fs.symlink(dir,path.join(cwd,'alias'),'junction');}catch(error){t.skip(error.code);return;}
 assert.equal(check(2,'--target','alias').error,'unsafe_path');
 await fs.symlink(cwd,path.join(dir,'cycles'),'junction');
 assert.equal(check(2).error,'unsafe_path');
}));

test('stable version, edition, destination and publication status must agree',async()=>{
 const temp=await fs.mkdtemp(path.join(os.tmpdir(),'cycle-version-'));
 try{
  const copy=path.join(temp,'copy');await fs.cp(root,copy,{recursive:true,filter:s=>path.basename(s)!=='.git'});
  const inventoryPath=path.join(copy,'RELEASE-INVENTORY.json');
  const text=await fs.readFile(inventoryPath,'utf8');
  await fs.writeFile(inventoryPath,text.replace('"path": "README.md"','"path": "readme.md"'));
  const mismatch=await verifyRelease(copy,{strict:true});
  assert.ok(mismatch.errors.includes('unlisted:README.md'));
  await fs.writeFile(inventoryPath,text);
  const p=path.join(copy,'PUBLICATION.json');const gate=JSON.parse(await fs.readFile(p,'utf8'));
  await fs.writeFile(p,JSON.stringify({...gate,version:'0.0.0',edition:'other',targetRepository:'other',status:'other'}));
  const invalid=await verifyRelease(copy,{strict:true});
  for(const error of ['version_mismatch','publication_gate:edition','publication_gate:targetRepository','publication_status_mismatch'])assert.ok(invalid.errors.includes(error));
  assert.equal(invalid.readyToPublish,false);
 }finally{await fs.rm(temp,{recursive:true,force:true});}
});

const readGuide=name=>fs.readFile(path.join(root,name),'utf8');
test('quickstart commands initialize the documented Mission and leave it awaiting definition',async()=>{
 const cwd=await fs.mkdtemp(path.join(os.tmpdir(),'cycle-guide-'));
 const {NODE_TEST_CONTEXT,...env}=process.env;
 try{
  const target='workspaces/Example/missions/FirstMission';
  const commands=['npm test',...['init-example','check-resume'].map(name=>'node scripts/'+name+'.mjs --target '+target)];
  for(const name of ['docs/quickstart.md','README.en.md','docs/quickstart.en.md']){
   const guide=await readGuide(name);
   assert.deepEqual(guide.split('```sh\n')[1].split('\n```')[0].split('\n'),commands);
  }
  const run=name=>JSON.parse(execFileSync(process.execPath,[path.join(root,'scripts',name+'.mjs'),'--target',target],{cwd,env,encoding:'utf8'}));
  assert.equal(run('init-example').files.length,6);
  assert.deepEqual(run('check-resume'),{exitCode:0,current_cycle:'0001',last_completed_step:0,next_step:1,mode:'not_started',awaiting_definition:true});
  assert.ok((await readGuide('ACTIVE_CONTEXT.md')).includes(target));
  const mission=await fs.readFile(path.join(cwd,target,'MISSION.md'),'utf8');
  const sample=(await readGuide('docs/quickstart.md')).split('```text\n')[1].split('\n```')[0];
  for(const header of ['## Purpose','## 成功条件','## 許可範囲'])assert.ok(mission.includes(header)&&sample.includes(header));
 }finally{await fs.rm(cwd,{recursive:true,force:true});}
});

test('handoff exercise detects an early table but a missing prior output still needs manual review',()=>resumeFixture(async({file,dir,check})=>{
 const guide=await readGuide('examples/handoff.md');
 const state=guide.split('```text\n')[1].split('\n```')[0]+'\n';
 const table=guide.split('\n').filter(line=>line.startsWith('|')).join('\n');
 assert.match(table,/\| B \| 20分 \| 未記載 \| メモB \|/);
 const out=path.join(dir,'cycles','0001','04-output');
 await fs.mkdir(out,{recursive:true});await fs.writeFile(file,state);
 assert.equal(check(0).next_step,4);
 const artifact=path.join(out,'table.md');
 await fs.writeFile(artifact,table);
 assert.deepEqual(check(1).evidence,{cycle:'0001',step:4,issue:'saved_step'});
 const note=path.join(out,'README.md');
 const explanation=guide.split('\n> ')[1].split('\n')[0];
 assert.ok(explanation.includes('table.md'));await fs.writeFile(note,explanation);
 assert.equal(await fs.readFile(artifact,'utf8'),table);
 assert.equal(await fs.readFile(note,'utf8'),explanation);
 await fs.writeFile(file,state.replace('last_completed_step: 3','last_completed_step: 4').replace('next_step: 4','next_step: 5'));
 assert.equal(check(0).next_step,5);
 // Only the temporary copy is removed. Step 4 is outside the forward scan.
 await fs.unlink(artifact);
 assert.equal(check(0).next_step,5);
 assert.match(await readGuide('docs/verification.md'),/終了コード0でも、直前の成果物/);
}));

test('all 32 scenario IDs have one rubric row and one recorded answer; scoring is separate',async()=>{
 const inputs=[];
 for(const name of await fs.readdir(path.join(root,'skills/gpt-engine/evals'))){
  if(name.endsWith('.json'))inputs.push(...JSON.parse(await readGuide('skills/gpt-engine/evals/'+name)).cases.map(c=>c.id));
 }
 assert.equal(inputs.length,32);assert.equal(new Set(inputs).size,32);
 const rubric=await readGuide('docs/evaluation.md'),answers=await readGuide('docs/evaluation-run.md');
 const ids=(text,pattern)=>Array.from(text.matchAll(pattern),m=>m[1]).sort();
 assert.deepEqual(ids(rubric,/^\| ([DTF]\d\d) \| [^|\n]+ \| [^|\n]+ \|$/gm),inputs.sort());
 assert.deepEqual(ids(answers,/^- ([DTF]\d\d)\s+[^\n]+$/gm),inputs);
});

test('entry points identify both skills, eight steps and an embedded static handoff diagram',async()=>{
 const home=await readGuide('README.md');
 for(const name of ['gpt-engine','session-repository']){
  const entry='skills/'+name+'/SKILL.md';
  assert.ok(home.includes(']('+entry+')'));
  const skill=await readGuide(entry);
  assert.ok(skill.startsWith('---\nname: '+name+'\ndescription: '));
 }
 const steps=await fs.readdir(path.join(root,'skills/gpt-engine/steps'));
 assert.deepEqual(steps.map(n=>n.match(/^step-(\d)-.+\.md$/)?.[1]).sort(),['1','2','3','4','5','6','7','8']);
 const image='docs/figures/resume.svg';
 assert.ok(home.includes(']('+image+')'));
 const svg=await readGuide(image);
 assert.match(svg,/<title[^>]*>[^<]+<\/title>/);assert.match(svg,/<desc[^>]*>[^<]+<\/desc>/);
 assert.doesNotMatch(svg,/<(?:script|foreignObject|image|use)\b|\bhref\s*=|\bon\w+\s*=|url\s*\(|@import/i);
});

test('the English starter preserves initialized context, state fields and ownership',()=>resumeFixture(async({cwd,check})=>{
 const starter=await readGuide('docs/starter.en.md');
 const guide=await readGuide('docs/quickstart.en.md');
 const files=new Map([...starter.matchAll(/^## (\w+\.md)\n\n```text\n([\s\S]*?)\n```/gm)].map(m=>[m[1],m[2]+'\n']));
 assert.deepEqual([...files.keys()].sort(),['BACKLOG.md','CONTEXT.md','SKILLS.md','STATE.md']);
 const target='workspaces/Example/missions/FirstMission',dir=path.join(cwd,target);
 const {NODE_TEST_CONTEXT,...env}=process.env;
 execFileSync(process.execPath,[path.join(root,'scripts/init-example.mjs'),'--target',target],{cwd,env});
 const read=name=>fs.readFile(path.join(dir,name),'utf8');
 const fields=s=>s.split('\n').filter(line=>/^- [a-z_]+: /.test(line));
 for(const name of ['CONTEXT.md','STATE.md'])assert.deepEqual(fields(files.get(name)),fields(await read(name)));
 const mission=guide.split('```text\n')[1].split('\n```')[0];
 for(const tag of ['## Execution Stage\npreconstruction','## Scope Revision\n1']){
  assert.ok((await read('MISSION.md')).includes(tag));assert.ok(mission.includes(tag));
 }
 for(const heading of ['## Purpose','## Acceptance criteria','## Permissions'])assert.ok(mission.includes(heading));
 for(const skill of ['gpt-engine','session-repository'])assert.ok(files.get('SKILLS.md').includes('skills/'+skill+'/SKILL.md'));
 for(const [name,body]of files)await fs.writeFile(path.join(dir,name),body);
 await fs.writeFile(path.join(dir,'MISSION.md'),mission+'\n');
 assert.equal(JSON.parse(await read('SESSION_OWNER.json')).ownerSessionId,null);
 assert.deepEqual(check(0,'--target',target),{exitCode:0,current_cycle:'0001',last_completed_step:0,next_step:1,mode:'not_started',awaiting_definition:true});
}));

test('workshop records distinguish a closed third cycle from an interrupted fourth cycle',()=>resumeFixture(async({dir,file,check})=>{
 const excerpt=async name=>(await readGuide(name)).split('```text\n')[1].split('\n```')[0]+'\n';
 const closed=await excerpt('examples/workshop/brief.md');
 assert.equal(closed,await excerpt('examples/workshop/brief.en.md'));
 await fs.writeFile(file,closed);
 assert.deepEqual(check(0),{exitCode:0,current_cycle:'0003',last_completed_step:8,next_step:1,mode:'completed',awaiting_definition:false});
 const current=await excerpt('examples/workshop/README.md');
 await fs.writeFile(file,current);
 const location=check(0);
 assert.equal(location.mode,'in_progress');assert.equal(location.next_step,4);assert.equal(location.current_cycle,'0004');
 const out=path.join(dir,'cycles','0004','04-output');
 await fs.mkdir(out,{recursive:true});
 const trace=(await readGuide('examples/workshop/README.md')).split('\n').filter(x=>/^\| [123] \|/.test(x)).join('\n');
 assert.match(trace,/9件/);
 await fs.writeFile(path.join(out,'trace.md'),trace);
 assert.deepEqual(check(1).evidence,{cycle:'0004',step:4,issue:'saved_step'});
 assert.equal(await fs.readFile(file,'utf8'),current);
 await fs.writeFile(file,closed);
 assert.deepEqual(check(1).evidence,{cycle:'0004',step:4,issue:'later_cycle'});
}));

test('both workshop guides retain the four design tests and a complete English reading path',async()=>{
 for(const name of ['examples/workshop/README.md','examples/workshop/walkthrough.en.md']){
  const guide=await readGuide(name);
  const rows=[...guide.matchAll(/^\| ([A-D]) \| (\d) \| [^|\n]+ \| (\d)[^|\n]+ \|$/gm)];
  assert.deepEqual(rows.map(m=>m.slice(1)),[['A','7','8'],['B','8','8'],['C','7','8'],['D','7','8']]);
 }
 const english=await readGuide('README.en.md');
 for(const entry of ['docs/quickstart.en.md','docs/resume.en.md','docs/verification.en.md','docs/operations.en.md','examples/workshop/walkthrough.en.md','examples/workshop/brief.en.md','docs/figures/resume.en.svg']){
  assert.ok(english.includes(']('+entry+')'),entry);
 }
 const svg=await readGuide('docs/figures/resume.en.svg');
 assert.match(svg,/<title[^>]*>[^<]+<\/title>/);assert.match(svg,/<desc[^>]*>[^<]+<\/desc>/);
 assert.doesNotMatch(svg,/<(?:script|foreignObject|image|use)\b|\bhref\s*=|\bon\w+\s*=|url\s*\(|@import/i);
});
