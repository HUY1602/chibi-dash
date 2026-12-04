"use strict";
const $ = id => document.getElementById(id);
const paths = {
  clipboard:'<path d="M9 5H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M8 12h8m-8 4h6"/>',
  share:'<path d="M13 5h6v6m0-6L9 15"/><path d="M10 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-4"/>',
  pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
  clock:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M10 2h4"/>',
  people:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2m1-15a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5"/>',
  tune:'<path d="M3 7h5m5 0h8M3 17h11m4 0h3"/><circle cx="10.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',remove:'<path d="m6 6 12 12M18 6 6 18"/>',
  play:'<path d="m7 4 13 8-13 8Z" fill="currentColor" stroke-linejoin="round"/>',
  trophy:'<path d="M7 4h10v5a5 5 0 0 1-10 0Zm0 2H3v2a4 4 0 0 0 5 4m9-6h4v2a4 4 0 0 1-5 4m-4 2v5m-4 1h8"/>'
};
const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+paths[name]+'</svg>';
document.querySelectorAll("[data-icon]").forEach(el=>el.innerHTML=icon(el.dataset.icon));
const maxPlayers = 30;
const backdrops=[
  {id:"cloud",name:"Thung lũng mây"},
  {id:"forest",name:"Rừng đom đóm"},
  {id:"coast",name:"Bờ biển hoàng hôn"},
  {id:"snow",name:"Đỉnh núi tuyết"}
];
let backdrop="cloud";
const heroes = [
  {id:"phap-su",name:"Pháp sư"}, {id:"kiem-si",name:"Kiếm sĩ"},
  {id:"kim-dien",name:"Kim Diện"}, {id:"ngoc-lam",name:"Ngọc Lâm"},
  {id:"tuyet-y",name:"Tuyết Y"}, {id:"tu-linh",name:"Tử Linh"},
  {id:"hai-lam",name:"Hải Lam"}, {id:"bach-hoa",name:"Bạch Hoa"}
];
const art = (hero,frame) => "art/"+heroes[hero].id+"-"+frame+".webp";
const photoSprites=heroes.map((_,h)=>[0,1,2,3].map(frame=>{
  const img=new Image();img.src=art(h,frame);return img;
}));
const initial = [{name:"Người chơi 1",hero:0},{name:"Người chơi 2",hero:1}];
let players=initial, duration=20, phase="ready", lanes=[], toastTimer;
try {
  const data=JSON.parse(localStorage.getItem("chibi-dash-settings"));
  if(data && Array.isArray(data.players) && data.players.length>=2 && data.players.length<=maxPlayers && data.players.every(p=>p && typeof p.name==="string" && p.name.length<=32 && Number.isInteger(p.hero) && p.hero>=0 && p.hero<heroes.length)) players=data.players;
  if(data && [10,20,30].includes(data.duration)) duration=data.duration;
  if(data && backdrops.some(scene=>scene.id===data.backdrop))backdrop=data.backdrop;
} catch {}
function save(){try{localStorage.setItem("chibi-dash-settings",JSON.stringify({players,duration,backdrop}))}catch{}}
function setBackdrop(id){
  backdrop=id;
  const arena=document.querySelector(".arena");
  arena.dataset.backdrop=id;
  const catalog=effectsForBackdrop(id);
  for(const type of trapTypes){
    if(catalog[type].art)arena.style.setProperty("--impact-"+type,'url("'+effectArt(type,catalog[type])+'")');
    else arena.style.removeProperty("--impact-"+type);
  }
  renderEffectGuide(catalog);
  $("backdrop").value=id;
  $("sceneName").textContent=backdrops.find(scene=>scene.id===id).name;
  save();
}
backdrops.forEach(scene=>$("backdrop").add(new Option(scene.name,scene.id)));
$("backdrop").onchange=()=>setBackdrop($("backdrop").value);
function label(player,index){return player.name.trim() || "Người chơi "+(index+1)}
function showNotice(text){$("notice").textContent=text;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("notice").textContent="",2700)}
function clock(ms){return "00:"+String(Math.floor(ms/1000)).padStart(2,"0")+"."+Math.floor(ms%1000/100)}
function resetTrack(){
  const arena=document.querySelector(".arena");
  arena.classList.toggle("compact-race",players.length>8);
  arena.style.setProperty("--lane-count",players.length);
  arena.style.setProperty("--split-rows",Math.ceil(players.length/2));
  $("commentaryBar").hidden=true;$("broadcast").textContent="";
  $("photoOverlay").hidden=true;$("finishPhoto").hidden=true;
  $("photoReplay").hidden=true;$("photoReplay").open=false;
  phase="ready";$("state").textContent="Chờ xuất phát";$("goText").textContent="Bắt đầu đua";$("timer").value=clock(0);
  lanes=players.map((p,i)=>{
    const el=document.createElement("div");el.className="lane";
    el.innerHTML='<span class="number"></span><div class="course"><div class="runner"><img alt=""><i class="impact" aria-hidden="true"></i><span class="runner-label"><span class="nametag"></span><small class="effect-status"></small></span></div></div>';
    el.querySelector(".number").textContent=String(i+1).padStart(2,"0");
    const img=el.querySelector("img"), tag=el.querySelector(".nametag"); img.src=art(p.hero,0);tag.textContent=label(p,i);tag.title=label(p,i);
    return {el,img,tag,status:el.querySelector(".effect-status"),course:el.querySelector(".course"),runner:el.querySelector(".runner"),frame:0};
  });$("lanes").replaceChildren(...lanes.map(l=>l.el));
}
function lock(locked){
  $("backdrop").disabled=locked;
  $("openBulk").disabled=locked;
  document.querySelectorAll("#players input,.pick-hero,.durations button").forEach(e=>e.disabled=locked);
  document.querySelectorAll(".remove").forEach(e=>e.disabled=locked || players.length<=2);
  $("add").disabled=locked || players.length>=maxPlayers;$("go").disabled=locked;
}
function openPicker(index,trigger){
  const player=players[index];
  $("pickerPlayer").textContent="Làn "+(index+1)+" · "+label(player,index);
  const options=heroes.map((hero,n)=>{
    const button=document.createElement("button"), portrait=new Image(), name=document.createElement("span");
    portrait.src=art(n,0);portrait.alt="";name.textContent=hero.name;
    button.type="button";button.setAttribute("aria-pressed",String(n===player.hero));
    button.append(portrait,name);
    button.onclick=()=>{
      player.hero=n;
      updateHeroButton(trigger,index);
      $("heroPicker").close();resetTrack();save();
    };
    return button;
  });
  $("heroGrid").replaceChildren(...options);$("heroPicker").showModal();options[player.hero].focus();
}
function updateHeroButton(button,index){
  const hero=players[index].hero;
  button.querySelector("img").src=art(hero,"face");
  button.querySelector("strong").textContent=heroes[hero].name;
  button.setAttribute("aria-label","Chọn nhân vật làn "+(index+1)+", hiện tại "+heroes[hero].name);
}
$("closePicker").onclick=()=>$("heroPicker").close();
function renderPlayers(){
  const rows=players.map((p,i)=>{
    const row=document.createElement("div");row.className="player";
    row.innerHTML='<input maxlength="32"><button class="pick-hero" type="button" aria-haspopup="dialog"><img class="avatar" alt=""><span><small>Chọn nhân vật</small><strong></strong></span></button><button class="remove" type="button">'+icon("remove")+'</button>';
    const input=row.querySelector("input"),pick=row.querySelector(".pick-hero"),remove=row.querySelector(".remove");
    input.value=p.name;input.placeholder="Người chơi "+(i+1);
    input.setAttribute("aria-label","Tên người chơi "+(i+1));updateHeroButton(pick,i);
    remove.setAttribute("aria-label","Xóa làn "+(i+1));
    input.oninput=()=>{p.name=input.value;if(phase==="done")resetTrack();lanes[i].tag.textContent=label(p,i);lanes[i].tag.title=label(p,i);save()};
    pick.onclick=()=>openPicker(i,pick);
    remove.onclick=()=>{if(players.length<=2)return;players.splice(i,1);renderPlayers();save()};
    return row;
  });$("players").replaceChildren(...rows);$("capacity").textContent=players.length+" / "+maxPlayers;resetTrack();lock(false);
}
function setDuration(value){
  duration=value;document.querySelectorAll("[data-duration]").forEach(b=>b.setAttribute("aria-pressed",String(Number(b.dataset.duration)===value)));save();
}
function bulkNames(){
  return $("bulkNames").value.split(/\r\n|[\r\n\u2028\u2029]/u).map(line=>line.trim().normalize("NFC")).filter(Boolean);
}
function validateBulk(names){
  const tooLong=names.findIndex(name=>name.length>32);
  let error="";
  if(names.length<2) error="Cần ít nhất 2 tên.";
  else if(names.length>maxPlayers) error="Vượt giới hạn "+maxPlayers+" người. Hãy bớt "+(names.length-maxPlayers)+" tên.";
  else if(tooLong!==-1) error="Tên thứ "+(tooLong+1)+" vượt quá 32 ký tự.";
  $("bulkStatus").textContent=names.length+" / "+maxPlayers+" người"+(error?" · "+error:"");
  $("bulkNames").setAttribute("aria-invalid",String(Boolean(error && names.length)));
  $("applyBulk").disabled=Boolean(error);
  return !error;
}
$("openBulk").onclick=()=>{
  $("bulkNames").value="";
  validateBulk([]);
  $("bulkDialog").showModal();
  $("bulkNames").focus();
};
$("cancelBulk").onclick=()=>$("bulkDialog").close();
$("bulkNames").oninput=()=>validateBulk(bulkNames());
$("applyBulk").onclick=()=>{
  const names=bulkNames();
  if(!validateBulk(names)) return;
  const previous=players.slice();
  players=names.map((name,index)=>{
    const match=previous.findIndex(player=>player.name.trim().normalize("NFC")===name);
    const hero=match>=0 ? previous.splice(match,1)[0].hero : index%heroes.length;
    return {name,hero};
  });
  $("bulkDialog").close();
  renderPlayers();
  save();
  $("lanes").scrollTop=0;
  $("players").scrollTop=0;
  showNotice("Đã đưa "+players.length+" người vào đường đua.");
};
$("add").onclick=()=>{if(players.length>=maxPlayers)return;players.push({name:"",hero:players.length%heroes.length});renderPlayers();$("players").lastElementChild.querySelector("input").focus();save()};
document.querySelectorAll("[data-duration]").forEach(b=>b.onclick=()=>setDuration(Number(b.dataset.duration)));
function randomOrder(){
  const order=players.map((_,i)=>i);
  for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
  return order;
}
const historyKey="chibi-dash-last-race";
function renderHistory(result){
  const stamp=new Date(result.finishedAt).toLocaleString("vi-VN");
  $("historyInfo").textContent=stamp+" · "+result.ranking.length+" người · "+result.duration+" giây";
  const list=result.ranking.map((entry,rank)=>{
    const li=document.createElement("li"),position=document.createElement("b"),face=new Image();
    position.textContent="#"+(rank+1);face.alt="";face.src=art(entry.hero,"face");
    const duplicate=result.ranking.some(other=>other!==entry && other.name===entry.name);
    const name=duplicate ? entry.name+" (làn "+entry.lane+")" : entry.name;
    li.append(position,face,document.createTextNode(name));return li;
  });
  $("ranking").replaceChildren(...list);
}
function restoreHistory(){
  try{
    const result=JSON.parse(localStorage.getItem(historyKey));
    if(!result || !Number.isFinite(new Date(result.finishedAt).getTime()) || ![10,20,30].includes(result.duration))return;
    const rows=result.ranking;
    if(!Array.isArray(rows) || rows.length<2 || rows.length>maxPlayers)return;
    if(!rows.every(p=>p && typeof p.name==="string" && p.name.length<=32 &&
      Number.isInteger(p.hero) && heroes[p.hero] && Number.isInteger(p.lane) && p.lane>=1 && p.lane<=rows.length))return;
    renderHistory(result);
  }catch{}
}
function finish(order){
  phase="done";lock(false);$("goText").textContent="Đua lại";
  const result={finishedAt:Date.now(),duration,
    ranking:order.map(i=>({name:label(players[i],i),hero:players[i].hero,lane:i+1}))
  };
  renderHistory(result);$("results").open=true;
  try{localStorage.setItem(historyKey,JSON.stringify(result))}
  catch{showNotice("Trình duyệt chỉ giữ kết quả trong lần mở trang này.")}
}
function start(){
  if(phase==="running" || phase==="countdown")return;
  resetTrack();lock(true);phase="countdown";$("state").textContent="Chuẩn bị";$("goText").textContent="Chuẩn bị…";
  document.querySelector(".arena").scrollIntoView({block:"start"});
  const order=randomOrder(),total=duration*1000, countdown=2100;
  const plans=makeSprintPlans(order,total);
  const names=players.map(label);
  const displayNames=names.map((name,i)=>names.indexOf(name)===names.lastIndexOf(name)?name:name+" (làn "+(i+1)+")");
  const catalog=effectsForBackdrop(backdrop);
  const comment=createCommentator(displayNames,catalog);
  const winnerAt=plans[order[0]].finishAt;
  const gap=plans[order[1]].finishAt-winnerAt;
  const closeFinish=gap<=180;
  let freezeStarted=null,pausedTime=0,photoTaken=false,winnerAnnounced=false;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  plans.forEach((plan,i)=>{
    mountEncounters(lanes[i],plan.events,catalog);
  });
  const begin=performance.now();$("countdown").hidden=false;
  function tick(now){
    if(freezeStarted!==null){
      if(now-freezeStarted<550){requestAnimationFrame(tick);return}
      pausedTime=now-begin-countdown-winnerAt;
      freezeStarted=null;$("photoOverlay").hidden=true;
    }
    let elapsed=now-begin-countdown-pausedTime;
    if(elapsed<0){$("countdown").textContent=String(Math.ceil(-elapsed/700));requestAnimationFrame(tick);return}
    if(phase==="countdown"){phase="running";$("countdown").hidden=true;$("state").textContent="Đang đua";$("goText").textContent="Đang đua…";$("commentaryBar").hidden=false;$("broadcast").textContent="Các tay đua đã xuất phát!"}
    const takePhoto=closeFinish && !photoTaken && elapsed>=winnerAt;
    if(takePhoto)elapsed=winnerAt;
    $("timer").value=clock(Math.min(total,elapsed));
    const positions=[],effects=[];
    plans.forEach((plan,i)=>{
      const lane=lanes[i], pos=drawEncounter(lane,plan,elapsed,reduced,catalog);
      lane.course.style.setProperty("--pos",(pos*100)+"%");lane.runner.classList.toggle("ahead",pos>.50);
      const effect=lane.runner.dataset.effect;
      positions.push(pos);effects.push(effect);
      const resting=reduced || elapsed>=plan.finishAt || effect==="vine" || effect==="rock" || effect==="mine" || effect==="jump" || effect==="boulder" || effect==="portal";
      const stride=100/Math.abs(effectSpeeds[effect] || 1);
      const frame=resting?0:(Math.floor(elapsed/stride+i)%4);
      if(frame!==lane.frame){lane.img.src=art(players[i].hero,frame);lane.frame=frame}
    });
    if(takePhoto){
      photoTaken=true;freezeStarted=now;captureFinish(order,plans,displayNames,reduced);
      $("state").textContent="Sát vạch đích";$("broadcast").textContent="Hai tay đua về sát nhau! Cùng xem ảnh tại vạch đích.";
    }else if(elapsed>=winnerAt){
      if(!winnerAnnounced){
        winnerAnnounced=true;$("state").textContent=displayNames[order[0]]+" về nhất!";
        $("broadcast").textContent=displayNames[order[0]]+" cán đích đầu tiên!";
      }
    }else comment(positions,effects,elapsed);
    if(elapsed<total){requestAnimationFrame(tick);return}
    finish(order);
    if(photoTaken){
      $("photoReplay").querySelector("summary").textContent="Xem lại ảnh về đích · Cách biệt "+(gap/1000).toLocaleString("vi-VN",{minimumFractionDigits:3,maximumFractionDigits:3})+" giây";
      $("photoReplay").append($("finishPhoto"));$("photoReplay").hidden=false;
    }
  }requestAnimationFrame(tick);
}
$("go").onclick=start;
function renderEffectGuide(catalog){
  $("effectGuide").replaceChildren();
  Object.entries(catalog).forEach(([type,details])=>{
    const row=document.createElement("li"), text=document.createElement("div");
    let art;
    if(type==="portal"){art=document.createElement("span");art.className="guide-portal space-portal"}
    else{art=new Image();art.src=effectArt(type,details);art.alt=""}
    const name=document.createElement("strong");
    name.textContent=details.name;
    text.append(name,document.createTextNode(details.description));row.append(art,text);$("effectGuide").append(row);
  });
}
const shareURL=location.href.split("#")[0].split("?")[0];
$("share").onclick=async()=>{
  if(navigator.share){try{await navigator.share({title:"Chibi Dash · Đường đua kỳ thú",url:shareURL});return}catch(e){if(e.name==="AbortError")return}}
  $("address").value=shareURL;$("sharebox").showModal();$("address").select();
};
$("copy").onclick=async()=>{try{await navigator.clipboard.writeText(shareURL);$("sharebox").close();showNotice("Đã sao chép liên kết")}catch{$("address").select();showNotice("Chọn Sao chép để lấy liên kết")}};
$("closeShare").onclick=()=>$("sharebox").close();
renderPlayers();setDuration(duration);setBackdrop(backdrop);restoreHistory();
if(window.parent!==window && document.referrer){
  const parentOrigin=new URL(document.referrer).origin;
  new ResizeObserver(()=>window.parent.postMessage({type:"chibi-dash-resize",height:document.body.offsetHeight+8},parentOrigin)).observe(document.body);
}
