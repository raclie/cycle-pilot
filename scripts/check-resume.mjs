import fs from 'node:fs/promises';
import path from 'node:path';
import {realpathSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

// Compare the recorded position with local evidence. Never print file contents,
// file names chosen by the user, paths, or session identifiers.
class CheckError extends Error {}
const fail=code=>{throw new CheckError(code);};

async function entry(file,kind,optional=false){
 let stat;
 try{stat=await fs.lstat(file);}
 catch(error){
  if(optional&&error.code==='ENOENT')return;
  fail('unreadable');
 }
 if(stat.isSymbolicLink()||!stat[kind]())fail('unsafe_path');
 return stat;
}

async function missionDirectory(target){
 if(!target||path.isAbsolute(target)||/[:\x00-\x1f]/.test(target)||(path.sep==='/'&&target.includes('\\')))fail('invalid_target');
 // Windows accepts forward slashes as well as backslashes.
 const parts=target.split(/[\\/]/);
 if(parts.includes('..')||!parts.some(p=>p&&p!=='.'))fail('invalid_target');
 let dir=process.cwd();
 for(const part of parts){
  if(!part||part==='.')continue;
  if(/[. ]$/.test(part))fail('invalid_target');
  dir=path.join(dir,part);
  await entry(dir,'isDirectory');
 }
 return dir;
}

function position(text){
 // Only one current section may supply fields. Examples and nested history
 // cannot fill in missing data or override the current record.
 const sections=[];
 let section,history=0,fence;
 for(const line of text.split(/\r?\n/,50)){
  if(fence){
   if(line.trim().startsWith(fence)&&[...line.trim()].every(c=>c===fence[0]))fence=null;
   continue;
  }
  const opening=/^ {0,3}(`{3,}|~{3,})/.exec(line);
  if(opening){fence=opening[1];continue;}
  const heading=/^ {0,3}(#{1,6})[ \t]+(.*)/.exec(line);
  if(heading){
   section=null;
   const depth=heading[1].length;
   if(!history||depth<=history)history=/履歴|過去|アーカイブ|\bhistory\b|\barchive\b/i.test(heading[2])?depth:0;
   continue;
  }
  if(history)continue;
  const match=/^ {0,3}[-*]?[ \t]*(current_cycle|cycle_status|last_completed_step|next_step|circuit_status|mission_status)[ \t]*:[ \t]*(.*)$/.exec(line);
  if(!match)continue;
  if(!section){section=new Map();sections.push(section);}
  if(section.has(match[1]))fail('ambiguous_state');
  section.set(match[1],match[2].trim());
 }
 if(sections.length>1)fail('ambiguous_state');
 const state=Object.fromEntries(sections[0]??[]);
 const {current_cycle:cycle,cycle_status:status,last_completed_step:last,next_step:next}=state;
 if(!/^\d{4}$/.test(cycle)||!status||!/^[0-8]$/.test(last)||!/^[1-8]$/.test(next))fail('invalid_state');
 const result={current_cycle:cycle,last_completed_step:Number(last),next_step:Number(next)};
 const mode=state.circuit_status==='open'?'circuit_open'
  :state.circuit_status!==undefined&&state.circuit_status!=='closed'?'review_state'
  :state.mission_status==='awaiting_definition'&&status!=='not_started'?'review_state'
  :status==='completed'&&last==='8'&&next==='1'?'completed'
  :status==='not_started'&&last==='0'&&next==='1'?'not_started'
  :['active','in_progress'].includes(status)&&Number(last)+1===Number(next)?'in_progress':'review_state';
 return {...result,mode,awaiting_definition:state.mission_status==='awaiting_definition'};
}

async function latestEvidence(dir,state){
 const root=path.join(dir,'cycles');
 if(!await entry(root,'isDirectory',true))return;
 const cycles=(await fs.readdir(root)).filter(n=>/^\d{4}$/.test(n)&&n>=state.current_cycle).sort().reverse();
 for(const cycle of cycles){
  const current=cycle===state.current_cycle;
  if(current&&!['in_progress','not_started'].includes(state.mode))continue;
  const base=path.join(root,cycle);
  await entry(base,'isDirectory');
  for(const name of (await fs.readdir(base)).sort().reverse()){
   if(!/^0[1-8]-.+\.md$/.test(name)&&name!=='04-output')continue;
   const step=Number(name[1]);
   if(current&&step<state.next_step)continue;
   const file=path.join(base,name);
   let saved=false;
   if(name==='04-output'){
    // An artifact may have been written before the step README.
    await entry(file,'isDirectory');
    for(const item of await fs.readdir(file,{withFileTypes:true})){
     if(item.isDirectory())continue;
     const stat=await entry(path.join(file,item.name),'isFile');
     if(stat.size>0)saved=true;
    }
   }else saved=(await entry(file,'isFile')).size>0;
   if(saved){
    return {issue:current?'saved_step':'later_cycle',cycle,step};
   }
  }
 }
}

export async function checkResume(target){
 try{
  const dir=await missionDirectory(target);
  const file=path.join(dir,'STATE.md');
  if((await entry(file,'isFile')).size>1024*1024)fail('state_too_large');
  const bytes=await fs.readFile(file);
  let text;
  try{text=new TextDecoder('utf-8',{fatal:true}).decode(bytes);}catch{fail('invalid_state');}
  if(text.includes('\0'))fail('invalid_state');
  const state=position(text);
  const evidence=await latestEvidence(dir,state);
  const review=['circuit_open','review_state'].includes(state.mode)||Boolean(evidence);
  return {exitCode:review?1:0,...state,...(evidence?{evidence}:{})};
 }catch(error){
  return {exitCode:2,error:error instanceof CheckError?error.message:'unreadable'};
 }
}

const startedDirectly=()=>{try{return Boolean(process.argv[1])&&realpathSync(path.resolve(process.argv[1]))===realpathSync(fileURLToPath(import.meta.url));}catch{return false;}};
if(startedDirectly()){
 const result=process.argv.length===4&&process.argv[2]==='--target'
  ?await checkResume(process.argv[3]):{exitCode:2,error:'usage'};
 console.log(JSON.stringify(result));
 process.exitCode=result.exitCode;
}
