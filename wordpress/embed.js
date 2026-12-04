"use strict";
window.addEventListener("message",event=>{
  if(event.data?.type!=="chibi-dash-resize" || !Number.isFinite(event.data.height))return;
  for(const frame of document.querySelectorAll("iframe.chibi-dash-game")){
    if(event.source===frame.contentWindow && event.origin===new URL(frame.src).origin){
      frame.style.height=Math.min(5000,Math.max(360,event.data.height))+"px";
    }
  }
});
