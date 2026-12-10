'use strict';
const DAY=86400000;
const weekdays=['日曜日','月曜日','火曜日','水曜日','木曜日','金曜日','土曜日'];
const iso=t=>new Date(t).toISOString().slice(0,10);
const stamp=(y,m,d)=>Date.UTC(y,m-1,d);
const weekday=t=>new Date(t).getUTCDay();
function today(now=new Date()){
  return [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
}
function validDate(s){
  if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;
  const t=Date.parse(s+'T00:00:00Z');
  return Number.isFinite(t)&&iso(t)===s;
}
// Current Japanese holiday rules, supported for 2000–2099.
// Equinoxes use the standard approximation for this interval.
function holidays(y){
  const base=new Set(), add=(m,d)=>base.add(stamp(y,m,d));
  const monday=(m,n)=>add(m,1+(8-weekday(stamp(y,m,1)))%7+7*(n-1));
  if(y<2000||y>2099)return base;
  add(1,1);monday(1,2);add(2,11);
  if(y>=2020)add(2,23);
  add(3,Math.floor(20.8431+0.242194*(y-1980)-Math.floor((y-1980)/4)));
  add(4,29);add(5,3);add(5,4);add(5,5);
  if(y===2020){add(7,23);add(7,24);add(8,10);}
  else if(y===2021){add(7,22);add(7,23);add(8,8);}
  else {
    if(y>=2003)monday(7,3);else add(7,20);
    if(y>=2016)add(8,11);
    monday(10,2);
  }
  if(y>=2003)monday(9,3);else add(9,15);
  add(9,Math.floor(23.2488+0.242194*(y-1980)-Math.floor((y-1980)/4)));
  add(11,3);add(11,23);
  if(y<=2018)add(12,23);
  if(y===2019){add(4,30);add(5,1);add(5,2);add(10,22);}
  const result=new Set(base);
  for(const t of base)if(base.has(t+2*DAY)&&!base.has(t+DAY))result.add(t+DAY);
  for(const t of [...base].sort((a,b)=>a-b)){
    if(weekday(t)!==0)continue;
    let next=t+DAY;
    if(y>=2007){while(result.has(next))next+=DAY;result.add(next);}
    else if(!result.has(next))result.add(next);
  }
  return result;
}
function dateInfo(s){
  if(!validDate(s))throw Error('Invalid calendar date');
  const [year,month,day]=s.split('-').map(Number),t=Date.parse(s+'T00:00:00Z'),w=weekday(t);
  const holiday=holidays(year).has(t);
  return {year,month,day,week:weekdays[w],holiday,color:holiday||w===0?'#DD0000':w===6?'#0055CC':'#000000'};
}
function svg(s){
  const {month,day,week,color}=dateInfo(s);
  return '<svg xmlns="http://www.w3.org/2000/svg" width="144" height="144" viewBox="0 0 144 144"><rect width="144" height="144" rx="12" fill="#FFFFFF"/><text x="72" y="29" font-size="20" font-weight="bold" text-anchor="middle" fill="#000000" font-family="Hiragino Sans, Arial, sans-serif">'+month+'月</text><path d="M12 38H132" stroke="#000000" stroke-width="1.5"/><text x="72" y="101" font-size="68" font-weight="bold" text-anchor="middle" fill="'+color+'" font-family="Arial, sans-serif">'+day+'</text><text x="72" y="128" font-size="17" text-anchor="middle" fill="'+color+'" font-family="Hiragino Sans, Arial, sans-serif">'+week+'</text></svg>';
}
function image(s){return 'data:image/svg+xml;base64,'+Buffer.from(svg(s)).toString('base64');}
function createHandler(send,clock=today){
  const dates=new Map();
  function save(context,date){dates.set(context,date);send('setSettings',context,{date});}
  function draw(context){send('setImage',context,{image:image(dates.get(context)),target:0});}
  return m=>{
    const c=m.context;
    switch(m.event){
      case 'willAppear':{
        const saved=m.payload?.settings?.date;
        if(validDate(saved))dates.set(c,saved);else save(c,clock());
        draw(c);break;
      }
      case 'keyUp':if(dates.has(c)){save(c,clock());draw(c);}break;
      case 'willDisappear':dates.delete(c);break;
      // Settings acknowledgments cannot change the date or trigger a refresh.
    }
  };
}
function main(){
  const args=process.argv.slice(2),arg=k=>args[args.indexOf(k)+1];
  const ws=new WebSocket('ws://127.0.0.1:'+arg('-port'));
  const send=(event,context,payload)=>{if(ws.readyState===1)ws.send(JSON.stringify({event,context,payload}));};
  const handle=createHandler(send);
  ws.addEventListener('open',()=>ws.send(JSON.stringify({event:arg('-registerEvent'),uuid:arg('-pluginUUID')})));
  ws.addEventListener('message',e=>{try{handle(JSON.parse(e.data));}catch{console.error('Failed to process Stream Deck message.');}});
  ws.addEventListener('close',()=>process.exit(0));ws.addEventListener('error',()=>process.exit(1));
}
module.exports={today,validDate,holidays,dateInfo,svg,image,createHandler};
if(require.main===module)main();
