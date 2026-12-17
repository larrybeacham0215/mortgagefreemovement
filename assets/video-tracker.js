(function(){
 var SUPA="https://myanlehtftniumeemlhr.supabase.co";
 var ANON="sb_publishable_j8B1tHtioL7o3Xrv3AYsdw_KFp3y8Qb";
 var vid=localStorage.getItem("mfm_chat_visitor");
 if(!vid){vid=(crypto.randomUUID?crypto.randomUUID():"v-"+Date.now()+"-"+Math.random().toString(36).slice(2));localStorage.setItem("mfm_chat_visitor",vid);}
 var m=document.getElementById("videoModal"),v=document.getElementById("videoPlayer"),ti=document.getElementById("videoTitle");
 if(!m||!v)return;
 var bar=document.getElementById("videoProgressBar"),label=document.getElementById("videoProgressLabel");
 var current=null,maxContiguous=0,percent=0,completed=false,lastSent=0,seekGuard=false;
 function post(action){
   if(!current)return Promise.resolve(null);
   return fetch(SUPA+"/functions/v1/video-progress",{method:"POST",
     headers:{"Content-Type":"application/json",apikey:ANON,Authorization:"Bearer "+ANON},
     body:JSON.stringify({visitor_id:vid,video_id:current,action:action,
       duration:v.duration||0,position:v.currentTime||0})})
     .then(function(r){return r.json()}).then(function(j){
       if(j&&j.ok){percent=j.percent;maxContiguous=j.max_contiguous_seconds;completed=j.completed;render();}
       return j;}).catch(function(){return null});
 }
 function render(){
   if(bar)bar.style.width=Math.min(100,percent)+"%";
   if(label)label.textContent=completed?("✓ Completed — "+percent+"% watched")
     :(percent>0?percent+"% watched — watch in full to complete":"Watch in full — your progress is tracked");
 }
 document.querySelectorAll("[data-video]").forEach(function(a){
   a.addEventListener("click",function(e){
     e.preventDefault();
     current=a.getAttribute("data-video-id")||(a.getAttribute("data-title")==="Step Two"?"step-two":"step-one");
     ti.textContent=a.getAttribute("data-title");
     percent=0;maxContiguous=0;completed=false;render();
     v.src=a.getAttribute("data-video");m.style.display="flex";
     // Toggleable captions (WebVTT sidecar, on by default, CC button / native controls to switch off)
     Array.prototype.slice.call(v.querySelectorAll("track")).forEach(function(t){t.remove();});
     var cap=a.getAttribute("data-captions");
     if(cap){var tr=document.createElement("track");tr.kind="captions";tr.label="English";tr.srclang="en";tr.src=cap;tr.default=true;v.appendChild(tr);
       var applyCC=function(){try{if(v.textTracks[0])v.textTracks[0].mode=(localStorage.getItem("mfm_cc")==="off"?"hidden":"showing");}catch(_){} updateCCBtn();};
       tr.addEventListener("load",applyCC); setTimeout(applyCC,300);}
     updateCCBtn();
     post("status").then(function(j){
       // Resume only within genuinely watched contiguous range.
       if(j&&j.max_contiguous_seconds>5&&!j.completed){try{v.currentTime=Math.max(0,j.max_contiguous_seconds-2)}catch(_){}}
       post("baseline");v.play().catch(function(){});
     });
   });
 });
 // Anti-skip: seeking beyond watched contiguous + 5s buffer snaps back.
 v.addEventListener("seeking",function(){
   if(seekGuard||completed)return;
   var limit=maxContiguous+5;
   if(v.currentTime>limit&&v.duration&&limit<v.duration-2){
     seekGuard=true;v.currentTime=Math.max(0,maxContiguous);
     if(label)label.textContent="Please watch in order — skipping ahead doesn't count toward completion.";
     setTimeout(function(){seekGuard=false},300);
   }
 });
 v.addEventListener("timeupdate",function(){
   // Local contiguous estimate between heartbeats (server is source of truth).
   if(v.currentTime>maxContiguous&&v.currentTime<=maxContiguous+6)maxContiguous=v.currentTime;
   var now=Date.now();
   if(now-lastSent>=5000){lastSent=now;post("heartbeat");}
 });
 ["pause","ended"].forEach(function(ev){v.addEventListener(ev,function(){post("heartbeat");});});
 var ccBtn=document.getElementById("videoCC");
 function updateCCBtn(){if(!ccBtn)return;var off=localStorage.getItem("mfm_cc")==="off";ccBtn.textContent=off?"CC: Off":"CC: On";ccBtn.setAttribute("aria-pressed",off?"false":"true");}
 if(ccBtn)ccBtn.addEventListener("click",function(){var off=localStorage.getItem("mfm_cc")==="off";localStorage.setItem("mfm_cc",off?"on":"off");try{if(v.textTracks[0])v.textTracks[0].mode=off?"showing":"hidden";}catch(_){}updateCCBtn();});
 updateCCBtn();
 function close(){post("heartbeat");v.pause();v.removeAttribute("src");v.load();m.style.display="none";current=null;}
 document.getElementById("videoClose").addEventListener("click",close);
 m.addEventListener("click",function(e){if(e.target===m)close();});
 document.addEventListener("keydown",function(e){if(e.key==="Escape"&&m.style.display==="flex")close();});
 window.MFMVideoProgress={status:function(id){current=id||current;return post("status");}};
})();
