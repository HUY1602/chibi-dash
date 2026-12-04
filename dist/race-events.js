"use strict";

const raceEffects = {
  mine:   {name:"Mìn", status:"Trúng mìn!", description:"Nổ tung, hất nhân vật lùi lại."},
  swamp:  {name:"Đầm lầy", status:"Sa lầy", description:"Chìm chân trong bùn và chạy chậm."},
  vine:   {name:"Dây leo", status:"Bị trói chân", description:"Dây leo trồi lên giữ chân tại chỗ."},
  rock:   {name:"Hòn đá", status:"Choáng!", description:"Vấp ngã, đầu quay cuồng trong chốc lát."},
  boulder:{name:"Đá trời rơi", status:"Bị đè bẹp!", description:"Một tảng đá lớn rơi xuống người dẫn đầu ngay sát đích."},
  portal: {name:"Cổng không gian",status:"Dịch chuyển!",description:"Cổng xuất hiện sát đích và đưa nhân vật về giữa đường đua."},
  poison: {name:"Lọ độc", status:"Trúng độc", description:"Quay người chạy ngược một đoạn."},
  speed:  {name:"Tăng tốc", status:"Tăng tốc!", description:"Chạy nhanh gấp đôi trong suốt thời gian trợ lực."},
  jump:   {name:"Bật nhảy", status:"Bật nhảy!", description:"Nhảy vọt lên trước rồi tiếp đất."}
};
const effectArt = type => "art/events/"+(type==="boulder"?"rock":type)+".webp";
const trapTypes = ["mine","swamp","vine","rock","poison"];

// Effects use their own random draws. Only the original race shuffle sets the finish order.
function randomEffectIndex(size){
  const bits=crypto.getRandomValues(new Uint32Array(1))[0];
  return Math.floor(bits/4294967296*size);
}
function shuffleEffects(items){
  const shuffled=items.slice();
  for(let i=shuffled.length-1;i>0;i--){
    const j=randomEffectIndex(i+1);
    [shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];
  }
  return shuffled;
}
// Multipliers apply for the entire visible effect. A normal stride always has multiplier 1.
const effectSpeeds={mine:-.42,swamp:.24,vine:0,rock:0,poison:-.78,speed:2,jump:2.25};
function makeEncounters(){
  const traps=Array.from({length:randomEffectIndex(5)},()=>trapTypes[randomEffectIndex(trapTypes.length)]);
  const boosts=shuffleEffects(["speed","jump"]).slice(0,randomEffectIndex(3));
  const types=shuffleEffects([...traps,...boosts]);
  const spacing=.78/Math.max(1,types.length);
  const points=types.map((_,i)=>.11+spacing*(i+randomEffectIndex(401)/1000));
  return types.map((type,i)=>{
    const from=points[i],multiplier=effectSpeeds[type];
    let duration=.043+.042*randomEffectIndex(4294967296)/4294967296;
    if(multiplier>1){
      const next=points[i+1] ?? .925;
      duration=Math.min(duration,(next-from-.014)/multiplier);
    }
    return {type,from,duration,multiplier};
  });
}
function mountEncounters(lane,events){
  for(const event of events){
    const marker=document.createElement("span");
    marker.className="track-item";marker.style.setProperty("--spot",event.from*100+"%");
    marker.hidden=true;
    if(event.type==="boulder")marker.classList.add("falling-stone");
    marker.title=raceEffects[event.type].name;
    if(event.type==="portal"){
      marker.classList.add("space-portal");
      marker.setAttribute("role","img");marker.setAttribute("aria-label",marker.title);
    }else{
      const art=new Image();art.src=effectArt(event.type);art.alt=marker.title;marker.append(art);
    }
    lane.course.prepend(marker);event.marker=marker;
  }
}
function drawEncounter(lane,plan,elapsed,reduced){
  const position=racePositionAt(plan,elapsed);
  let active="";
  let progress=0;
  for(const event of plan.events){
    if(elapsed<event.start){
      const distance=event.from-position;
      const timeToContact=event.start-elapsed;
      if(event.marker.hidden && distance<=.09 && timeToContact<=900){
        event.marker.hidden=false;
      }
      if(event.type==="boulder" && !event.marker.hidden && !reduced){
        const fall=1-Math.min(1,timeToContact/900);
        const drop=Math.min(100,lane.runner.offsetHeight*1.5);
        event.marker.style.setProperty("--stone-y",(-drop*(1-fall*fall)).toFixed(1)+"px");
      }
      break;
    }
    if(!event.marker.hidden)event.marker.hidden=true;
    if(elapsed>=event.end)continue;
    active=event.type;
    progress=(elapsed-event.start)/(event.end-event.start);
    break;
  }
  if(lane.runner.dataset.effect!==active){
    lane.runner.dataset.effect=active;
    lane.status.textContent=active ? raceEffects[active].status : "";
  }
  if(active==="jump" && !reduced){
    lane.runner.style.setProperty("--lift",(-lane.runner.offsetHeight*.28*Math.sin(Math.PI*progress)).toFixed(2)+"px");
  }
  return position;
}
