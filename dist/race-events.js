"use strict";

const raceEffects = {
  mine:   {comment:"vừa trúng mìn!", name:"Mìn", status:"Trúng mìn!", description:"Nổ tung, hất nhân vật lùi lại."},
  swamp:  {comment:"đang sa lầy!", name:"Đầm lầy", status:"Sa lầy", description:"Chìm chân trong bùn và chạy chậm."},
  vine:   {comment:"bị dây leo giữ chân!", name:"Dây leo", status:"Bị trói chân", description:"Dây leo trồi lên giữ chân tại chỗ."},
  rock:   {comment:"vấp đá và bị choáng!", name:"Hòn đá", status:"Choáng!", description:"Vấp ngã, đầu quay cuồng trong chốc lát."},
  boulder:{comment:"bị tảng đá đè bẹp ngay sát đích!", name:"Đá trời rơi", status:"Bị đè bẹp!", description:"Một tảng đá lớn rơi xuống người dẫn đầu ngay sát đích."},
  portal: {comment:"vừa bị cổng không gian đưa về giữa đường đua!", name:"Cổng không gian",status:"Dịch chuyển!",description:"Cổng xuất hiện sát đích và đưa nhân vật về giữa đường đua."},
  poison: {comment:"trúng độc và đang chạy ngược!", name:"Lọ độc", status:"Trúng độc", description:"Quay người chạy ngược một đoạn."},
  speed:  {comment:"vừa tăng tốc!", name:"Tăng tốc", status:"Tăng tốc!", description:"Chạy nhanh gấp đôi trong suốt thời gian trợ lực."},
  jump:   {comment:"vừa bật nhảy!", name:"Bật nhảy", status:"Bật nhảy!", description:"Nhảy vọt lên trước rồi tiếp đất."}
};
const themedTraps = {
  forest: {
    mine: {art:"pinecone", name:"Quả thông nổ", status:"Nổ tung!", description:"Quả thông nổ, hất người chạy lùi lại.", comment:"vừa bị quả thông nổ hất lùi!"},
    swamp: {art:"bog", name:"Vũng bùn rêu", status:"Lún bùn", description:"Bùn dưới lớp rêu làm chậm từng bước chân.", comment:"đang lội qua vũng bùn rêu!"},
    vine: {art:"roots", name:"Rễ cây gai", status:"Vướng rễ!", description:"Rễ gai trồi lên và ghì chân người chạy tại chỗ.", comment:"bị rễ gai giữ chân!"},
    rock: {art:"log", name:"Thân cây đổ", status:"Vấp cây!", description:"Vấp thân cây phủ rêu và choáng trong chốc lát.", comment:"vừa vấp thân cây đổ!"},
    poison: {art:"mushroom", name:"Nấm mê", status:"Lạc hướng!", description:"Bào tử tím khiến người chạy quay ngược một đoạn.", comment:"hít phải bào tử nấm và chạy ngược!"},
  },
  coast: {
    mine: {art:"wave", name:"Sóng bạc đầu", status:"Sóng đánh!", description:"Con sóng ập vào đường đua và đẩy người chạy lùi lại.", comment:"bị sóng bạc đầu đánh lùi!"},
    swamp: {art:"quicksand", name:"Cát lún", status:"Lún cát", description:"Chân lún sâu vào cát, khiến tốc độ giảm tạm thời.", comment:"đang chật vật vượt bãi cát lún!"},
    vine: {art:"kelp", name:"Rong biển", status:"Vướng rong!", description:"Dải rong cuốn lấy hai chân và giữ người chạy tại chỗ.", comment:"mắc chân vào rong biển!"},
    rock: {art:"coral", name:"Rạn san hô", status:"Vấp san hô!", description:"Va vào san hô nhô lên và choáng trong chốc lát.", comment:"vấp phải rạn san hô!"},
    poison: {art:"jellyfish", name:"Sứa tím", status:"Sứa chích!", description:"Cú chích của sứa khiến người chạy hoảng hốt chạy ngược lại.", comment:"bị sứa tím chích và chạy ngược!"},
  },
  snow: {
    mine: {art:"snowball", name:"Cầu tuyết", status:"Tuyết hất lùi!", description:"Cầu tuyết lăn tới và hất người chạy lùi lại.", comment:"bị cầu tuyết hất lùi!"},
    swamp: {art:"snowdrift", name:"Ụ tuyết sâu", status:"Lún tuyết", description:"Hai chân lún trong tuyết xốp khiến bước chạy chậm lại.", comment:"đang lội qua ụ tuyết sâu!"},
    vine: {art:"frost", name:"Tinh thể băng", status:"Đóng băng!", description:"Băng kết quanh chân, giữ người chạy tại chỗ.", comment:"bị tinh thể băng đóng cứng chân!"},
    rock: {art:"ice", name:"Mặt băng trơn", status:"Trượt ngã!", description:"Trượt chân trên mặt băng và choáng trong chốc lát.", comment:"vừa trượt ngã trên băng!"},
    poison: {art:"blizzard", name:"Lốc tuyết", status:"Lạc hướng!", description:"Lốc tuyết che khuất tầm nhìn khiến người chạy quay ngược lại.", comment:"lạc hướng trong lốc tuyết và chạy ngược!"},
  },
};
function effectsForBackdrop(scene){
  return {...raceEffects,...themedTraps[scene]};
}
function effectArt(type, details){
  return "art/events/"+(details.art || (type==="boulder" ? "rock" : type))+".webp";
}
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
function mountEncounters(lane,events,catalog){
  for(const event of events){
    const marker=document.createElement("span");
    marker.className="track-item";marker.style.setProperty("--spot",event.from*100+"%");
    marker.hidden=true;
    if(event.type==="boulder")marker.classList.add("falling-stone");
    marker.title=catalog[event.type].name;
    if(event.type==="portal"){
      marker.classList.add("space-portal");
      marker.setAttribute("role","img");marker.setAttribute("aria-label",marker.title);
    }else{
      const art=new Image();art.src=effectArt(event.type,catalog[event.type]);art.alt=marker.title;marker.append(art);
    }
    lane.course.prepend(marker);event.marker=marker;
  }
}
function drawEncounter(lane,plan,elapsed,reduced,catalog){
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
    lane.status.textContent=active ? catalog[active].status : "";
  }
  if(active==="jump" && !reduced){
    lane.runner.style.setProperty("--lift",(-lane.runner.offsetHeight*.28*Math.sin(Math.PI*progress)).toFixed(2)+"px");
  }
  return position;
}
