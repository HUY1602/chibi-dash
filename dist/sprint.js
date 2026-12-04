"use strict";

// Time is initially measured in the time a normal runner takes to cover one course.
function buildRun(events){
  let position=0,time=0;
  for(const event of events){
    event.start=time+(event.from-position);
    event.end=event.start+event.duration;
    event.to=event.destination ?? event.from+event.multiplier*event.duration;
    time=event.end;
    position=event.to;
  }
  return {events,finishAt:time+1-position};
}

function makeSprintPlans(order,total){
  const fallingStone=randomEffectIndex(100)<40;
  const spacePortal=randomEffectIndex(100)<40;
  const runs=order.map(()=>buildRun(makeEncounters()));
  runs.sort((a,b)=>a.finishAt-b.finishAt);
  if(fallingStone){
    // Beyond 94% everyone runs at the same pace. The fastest route reaches the stone first.
    const leader=runs[0];
    const lastTrap=leader.events.map(e=>trapTypes.includes(e.type)).lastIndexOf(true);
    if(lastTrap>=0)leader.events.splice(lastTrap,1);
    const clearFinish=buildRun(leader.events).finishAt;
    const lead=runs[1].finishAt-clearFinish;
    leader.events.push({type:"boulder",from:.945,duration:Math.max(.08,lead+.035),multiplier:0});
    runs[0]=buildRun(leader.events);
    runs.sort((a,b)=>a.finishAt-b.finishAt);
  }
  if(spacePortal){
    const target=runs[0];
    const lastTrap=target.events.map(e=>trapTypes.includes(e.type)).lastIndexOf(true);
    if(lastTrap>=0)target.events.splice(lastTrap,1);
    target.events.push({type:"portal",from:.965,destination:.5,duration:.06,multiplier:0});
    runs[0]=buildRun(target.events);
    runs.sort((a,b)=>a.finishAt-b.finishAt);
  }
  // One clock scale for the whole field preserves every physical gap and the chosen race length.
  const millisecondsPerCourse=total/runs[runs.length-1].finishAt;
  const plans=[];
  order.forEach((lane,rank)=>{
    const run=runs[rank];
    run.baseSpeed=1/millisecondsPerCourse;
    run.finishAt*=millisecondsPerCourse;
    for(const event of run.events){
      event.start*=millisecondsPerCourse;
      event.end*=millisecondsPerCourse;
    }
    plans[lane]=run;
  });
  return plans;
}

function racePositionAt(plan,elapsed){
  if(elapsed>=plan.finishAt)return 1;
  let time=0,position=0;
  for(const event of plan.events){
    if(elapsed<event.start)break;
    if(elapsed<event.end){
      if(event.destination!==undefined)return event.destination;
      return event.from+(elapsed-event.start)*plan.baseSpeed*event.multiplier;
    }
    time=event.end;
    position=event.to;
  }
  return position+(elapsed-time)*plan.baseSpeed;
}

const liveEffectWords={
  mine:"vừa trúng mìn!", swamp:"đang sa lầy!", vine:"bị dây leo giữ chân!",
  rock:"vấp đá và bị choáng!", poison:"trúng độc và đang chạy ngược!",
  speed:"vừa tăng tốc!", jump:"vừa bật nhảy!", boulder:"bị tảng đá đè bẹp ngay sát đích!",
  portal:"vừa bị cổng không gian đưa về giữa đường đua!"
};
function createCommentator(names){
  let lastLeader=-1, lastSpoken=-2000, sprintCalled=false;
  let before=[],effects=[];
  return (positions,currentEffects,elapsed)=>{
    const leader=positions.indexOf(Math.max(...positions));
    let line="";
    if(lastLeader>=0 && leader!==lastLeader && positions[leader]>positions[lastLeader] && before[lastLeader]>before[leader]){
      line=names[leader]+" vừa vượt "+names[lastLeader]+" để dẫn đầu!";
    }
    if(!sprintCalled && positions[leader]>=.80){
      sprintCalled=true;
      $("state").textContent="Nước rút";
      line=line || names[leader]+" dẫn đầu khi vào đoạn nước rút!";
    }
    const crushed=currentEffects.findIndex((effect,i)=>(effect==="boulder" || effect==="portal") && effects[i]!==effect);
    if(crushed!==-1)line=names[crushed]+" "+liveEffectWords[currentEffects[crushed]];
    if(crushed!==-1 || elapsed-lastSpoken>=1500){
      if(!line){
        const struck=currentEffects.findIndex((effect,i)=>effect && effects[i]!==effect);
        if(struck!==-1)line=names[struck]+" "+liveEffectWords[currentEffects[struck]];
      }
      if(line){$("broadcast").textContent=line;lastSpoken=elapsed}
    }
    before=positions.slice();effects=currentEffects.slice();lastLeader=leader;
  };
}

// Draw the two lanes at the winner's exact crossing time, including on slow frames.
function captureFinish(order,plans,names,reduced){
  const photo=$("finishPhoto"),canvas=$("finishCanvas"),ctx=canvas.getContext("2d");
  const crossing=plans[order[0]].finishAt;
  const w=760,h=220,lineX=634;
  canvas.width=w;canvas.height=h;
  ctx.fillStyle="#193c48";ctx.fillRect(0,0,w,h);
  const pair=order.slice(0,2).sort((a,b)=>a-b);
  pair.forEach((i,row)=>{
    const y=row*110;
    const position=racePositionAt(plans[i],crossing);
    const x=lineX-(1-position)*3500;
    ctx.fillStyle=getComputedStyle(lanes[i].el).backgroundColor;ctx.fillRect(0,y,w,108);
    for(let col=0;col<2;col++)for(let j=0;j<14;j++){
      ctx.fillStyle=(col+j)%2?"#f6f7df":"#344e45";ctx.fillRect(lineX-5+col*8,y+j*8,8,8);
    }
    ctx.fillStyle="#223f3a";ctx.font="600 17px system-ui";ctx.fillText("LÀN "+(i+1),16,y+31);
    ctx.font="bold 23px system-ui";ctx.fillText(names[i],16,y+70,340);
    // The finish stripe measures the same center anchor as the live lane.
    const frame=reduced || i===order[0]?0:Math.floor(crossing/100+i)%4;
    const sprite=photoSprites[players[i].hero][frame];
    if(sprite.complete && sprite.naturalWidth)ctx.drawImage(sprite,x-47,y+5,94,94);
    ctx.fillStyle="#31584c";ctx.beginPath();ctx.moveTo(x,y+99);ctx.lineTo(x-4,y+106);ctx.lineTo(x+4,y+106);ctx.fill();
  });
  $("photoTime").textContent=(crossing/1000).toLocaleString("vi-VN",{minimumFractionDigits:3,maximumFractionDigits:3})+" s";
  canvas.setAttribute("aria-label","Ảnh tại vạch đích của "+pair.map(i=>names[i]).join(" và "));
  $("photoOverlay").append(photo);photo.hidden=false;$("photoOverlay").hidden=false;
}
