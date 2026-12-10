'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {today,validDate,dateInfo,svg,createHandler}=require('../io.github.yowatanabe.flip-calendar.sdPlugin/bin/plugin.js');
test('local date and validation',()=>{
 assert.equal(today(new Date(2026,11,10,23,59)),'2026-12-10');
 assert.equal(validDate('2026-02-29'),false);
 assert.equal(validDate('2028-02-29'),true);
 assert.equal(validDate('<svg>'),false);
});
test('weekday, Saturday, Sunday and holiday priority',()=>{
 for(const [d,c] of [['2026-12-10','#000000'],['2026-12-12','#0055CC'],['2026-12-13','#DD0000'],['2026-01-01','#DD0000'],['2026-03-20','#DD0000']])assert.equal(dateInfo(d).color,c);
});
test('substitute, citizens holiday and special holidays',()=>{
 for(const d of ['2026-05-06','2026-09-22','2026-09-23','2027-03-22'])assert.equal(dateInfo(d).holiday,true,d);
 for(const d of ['2026-07-19','2026-10-13','2026-12-23'])assert.equal(dateInfo(d).holiday,false,d);
});
test('rendering',()=>{
 assert.match(svg('2026-12-10'),/12月/);
 assert.match(svg('2026-12-10'),/木曜日/);
 assert.match(svg('2026-12-12'),/#0055CC/);
});
test('only pressing updates, restore after restart, independent keys',()=>{
 let date='2026-12-08';const calls=[];
 const send=(event,context,payload)=>calls.push({event,context,payload});
 let handle=createHandler(send,()=>date);
 const appear=(context,settings={})=>handle({event:'willAppear',context,payload:{settings}});
 appear('a');assert.equal(calls[0].payload.date,date);
 date='2026-12-10';const count=calls.length;
 handle({event:'didReceiveSettings',context:'a',payload:{settings:{date}}});
 assert.equal(calls.length,count);
 appear('b');assert.equal(calls.at(-2).payload.date,date);
 handle({event:'keyUp',context:'a'});assert.equal(calls.at(-2).payload.date,date);
 handle({event:'willDisappear',context:'a'});
 date='2027-01-01';handle=createHandler(send,()=>date);
 appear('a',{date:'2026-12-10'});
 assert.equal(calls.at(-1).event,'setImage');
 assert.match(Buffer.from(calls.at(-1).payload.image.split(',')[1],'base64').toString(),/木曜日/);
 handle({event:'keyUp',context:'a'});assert.equal(calls.at(-2).payload.date,date);
});

test('same-day presses and skipped days',async()=>{
 let day='2026-12-09';const saves=[];
 const handle=createHandler((e,c,p)=>{if(e==='setSettings')saves.push(p.date)},()=>day);
 await handle({event:'willAppear',context:'a'});
 day='2026-12-11';
 assert.deepEqual(saves,['2026-12-09']);
 await handle({event:'keyUp',context:'a'});
 await handle({event:'keyUp',context:'a'});
 assert.deepEqual(saves,['2026-12-09','2026-12-11','2026-12-11']);
});
test('async holiday refresh cannot overwrite a newer date or restored display',async()=>{
 let day='2026-12-09',resolve;
 const pending=new Promise(r=>resolve=r),saves=[];
 const store={has:()=>false,refresh:()=>pending};
 const handle=createHandler((e,c,p)=>{if(e==='setSettings')saves.push(p.date)},()=>day,store);
 const first=handle({event:'willAppear',context:'a'});
 day='2026-12-11';const second=handle({event:'keyUp',context:'a'});
 resolve(true);await Promise.all([first,second]);
 assert.deepEqual(saves,['2026-12-09','2026-12-11']);
 handle({event:'willDisappear',context:'a'});
 day='2026-12-12';handle({event:'willAppear',context:'a',payload:{settings:{date:'2026-12-11',holiday:false}}});
 assert.equal(saves.at(-1),'2026-12-11');
});
