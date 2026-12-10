'use strict';
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const seed=require('./holiday-seed.json');
const URL='https://www8.cao.go.jp/chosei/shukujitsu/syukujitsu.csv';
const TTL=30*86400000;
function validDate(s){
 if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;
 const t=new Date(s+'T00:00:00Z');
 return Number.isFinite(+t)&&t.toISOString().slice(0,10)===s;
}
function parseCSV(bytes){
 let text;
 try{text=new TextDecoder('utf-8',{fatal:true}).decode(bytes);}
 catch{text=new TextDecoder('shift_jis',{fatal:true}).decode(bytes);}
 const lines=text.replace(/^\uFEFF/,'').trim().split(/\r?\n/);
 if(!/^"?国民の祝日・休日月日"?,/.test(lines.shift()||''))throw Error('Unexpected holiday CSV header');
 const dates=[];
 for(const line of lines){
   const m=/^"?(\d{4})\/(\d{1,2})\/(\d{1,2})"?,(.+)$/.exec(line);
   if(!m)throw Error('Invalid holiday CSV row');
   const d=m[1]+'-'+m[2].padStart(2,'0')+'-'+m[3].padStart(2,'0');
   if(!validDate(d))throw Error('Invalid holiday date');
   dates.push(d);
 }
 if(dates.length<900||new Set(dates).size!==dates.length)throw Error('Incomplete holiday CSV');
 return dates.sort();
}
function createStore({file=path.join(os.homedir(),'Library','Application Support','StreamDeckFlipCalendar','holidays.json'),fetcher=globalThis.fetch,now=Date.now,initial=seed}={}){
 let data={fetchedAt:0,dates:initial},pending;
 try{
   const cached=JSON.parse(fs.readFileSync(file,'utf8'));
   if(Number.isFinite(cached.fetchedAt)&&cached.fetchedAt>0&&Array.isArray(cached.dates)&&cached.dates.length>=900&&cached.dates.every(validDate))data=cached;
 }catch{}
 function has(date){return data.dates.includes(date);}
 function refresh(date){
   const age=now()-data.fetchedAt;
   const covered=data.dates.some(d=>d.slice(0,4)===date.slice(0,4));
   if(data.fetchedAt&&age>=0&&age<TTL&&covered)return Promise.resolve(false);
   if(pending)return pending;
   pending=(async()=>{
     try{
       const response=await fetcher(URL,{signal:AbortSignal.timeout(5000),redirect:'error'});
       if(!response.ok)throw Error('Holiday CSV HTTP error');
       const bytes=new Uint8Array(await response.arrayBuffer());
       if(bytes.length>1024*1024)throw Error('Holiday CSV too large');
       const dates=parseCSV(bytes);
       if(data.fetchedAt&&dates.at(-1)<data.dates.at(-1))throw Error('Holiday CSV coverage regressed');
       data={fetchedAt:now(),dates};
       try{
         fs.mkdirSync(path.dirname(file),{recursive:true});
         fs.writeFileSync(file+'.tmp',JSON.stringify(data),{mode:0o600});
         fs.renameSync(file+'.tmp',file);
       }catch{console.warn('Could not persist holiday cache');}
       return true;
     }catch{console.warn('Holiday CSV unavailable; using cached or bundled dates');return false;}
     finally{pending=undefined;}
   })();
   return pending;
 }
 return {has,refresh};
}
module.exports={URL,TTL,validDate,parseCSV,createStore,seed};
