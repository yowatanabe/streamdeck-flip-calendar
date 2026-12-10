'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {parseCSV,createStore,TTL}=require('../io.github.yowatanabe.flip-calendar.sdPlugin/bin/holidays');
function fixture(){
 const rows=['国民の祝日・休日月日,国民の祝日・休日名称'];
 for(let y=1955;y<=2027;y++)for(let m=1;m<=12;m++)for(const d of [1,2])rows.push(y+'/'+m+'/'+d+',休日');
 return Buffer.from(rows.join('\r\n'));
}
test('CSV validation',()=>{
 assert.ok(parseCSV(fixture()).includes('2027-01-01'));
 assert.throws(()=>parseCSV(Buffer.from('<html>error</html>')));
 assert.throws(()=>parseCSV(Buffer.from('国民の祝日・休日月日,国民の祝日・休日名称\n2026/2/30,休日')));
});
test('cache, expiry, restart, network failure',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'flip-calendar-'));
 try{
  const file=path.join(dir,'cache.json');let clock=Date.UTC(2026,11,10),count=0;
  const fetcher=async()=>{count++;return {ok:true,arrayBuffer:async()=>fixture()}};
  const options={file,fetcher,now:()=>clock};
  let store=createStore(options);
  assert.equal(store.has('2026-09-22'),true);
  await store.refresh('2026-12-01');assert.equal(count,1);
  store=createStore(options);await store.refresh('2026-12-01');assert.equal(count,1);
  clock+=TTL;await store.refresh('2026-12-01');assert.equal(count,2);
  clock+=TTL;store=createStore({...options,fetcher:async()=>{throw Error('offline')}});
  assert.equal(await store.refresh('2026-12-01'),false);
  assert.equal(store.has('2026-12-01'),true);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
