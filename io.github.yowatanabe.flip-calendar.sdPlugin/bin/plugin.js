'use strict';
const {validDate,createStore,seed}=require('./holidays');
const weekdays=['日曜日','月曜日','火曜日','水曜日','木曜日','金曜日','土曜日'];
const weekday=t=>new Date(t).getUTCDay();
function today(now=new Date()){
  return [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
}
function dateInfo(s,isHoliday=d=>seed.includes(d)){
  if(!validDate(s))throw Error('Invalid calendar date');
  const [year,month,day]=s.split('-').map(Number),t=Date.parse(s+'T00:00:00Z'),w=weekday(t);
  const holiday=isHoliday(s);
  return {year,month,day,week:weekdays[w],holiday,color:holiday||w===0?'#DD0000':w===6?'#0055CC':'#000000'};
}
function svg(s,isHoliday){
  const {month,day,week,color}=dateInfo(s,isHoliday);
  return '<svg xmlns="http://www.w3.org/2000/svg" width="144" height="144" viewBox="0 0 144 144"><rect width="144" height="144" rx="12" fill="#FFFFFF"/><text x="72" y="29" font-size="20" font-weight="bold" text-anchor="middle" fill="#000000" font-family="Hiragino Sans, Arial, sans-serif">'+month+'月</text><path d="M12 38H132" stroke="#000000" stroke-width="1.5"/><text x="72" y="101" font-size="68" font-weight="bold" text-anchor="middle" fill="'+color+'" font-family="Arial, sans-serif">'+day+'</text><text x="72" y="128" font-size="17" text-anchor="middle" fill="'+color+'" font-family="Hiragino Sans, Arial, sans-serif">'+week+'</text></svg>';
}
function image(s,isHoliday){return 'data:image/svg+xml;base64,'+Buffer.from(svg(s,isHoliday)).toString('base64');}
function createHandler(send,clock=today,store={has:d=>seed.includes(d),refresh:async()=>false}){
  const actions=new Map();
  function save(context,date,holiday){
    const state={date,holiday};
    actions.set(context,state);
    send('setSettings',context,state);
    return state;
  }
  function draw(context,state){send('setImage',context,{image:image(state.date,()=>state.holiday),target:0});}
  function update(context,date){
    const state=save(context,date,store.has(date));
    draw(context,state);
    // Refresh only on initialization or an explicit press; never advance date asynchronously.
    return store.refresh(date).then(changed=>{
      if(!changed||actions.get(context)!==state)return;
      const holiday=store.has(date);
      if(holiday!==state.holiday)draw(context,save(context,date,holiday));
    });
  }
  return m=>{
    const c=m.context;
    switch(m.event){
      case 'willAppear':{
        const saved=m.payload?.settings;
        if(validDate(saved?.date)){
          const state={date:saved.date,holiday:typeof saved.holiday==='boolean'?saved.holiday:store.has(saved.date)};
          actions.set(c,state);draw(c,state);
          return;
        }
        return update(c,clock());
      }
      case 'keyUp':if(actions.has(c))return update(c,clock());break;
      case 'willDisappear':actions.delete(c);break;
    }
  };
}
function main(){
  const args=process.argv.slice(2),arg=k=>args[args.indexOf(k)+1];
  const ws=new WebSocket('ws://127.0.0.1:'+arg('-port'));
  const send=(event,context,payload)=>{if(ws.readyState===1)ws.send(JSON.stringify({event,context,payload}));};
  const handle=createHandler(send,today,createStore());
  ws.addEventListener('open',()=>ws.send(JSON.stringify({event:arg('-registerEvent'),uuid:arg('-pluginUUID')})));
  ws.addEventListener('message',e=>{try{Promise.resolve(handle(JSON.parse(e.data))).catch(()=>console.error('Calendar update failed.'));}catch{console.error('Failed to process Stream Deck message.');}});
  ws.addEventListener('close',()=>process.exit(0));ws.addEventListener('error',()=>process.exit(1));
}
module.exports={today,validDate,dateInfo,svg,image,createHandler};
if(require.main===module)main();
