(function(){
 var SUPA="https://myanlehtftniumeemlhr.supabase.co";
 var ANON="sb_publishable_j8B1tHtioL7o3Xrv3AYsdw_KFp3y8Qb";
 var vid=localStorage.getItem("mfm_chat_visitor");
 if(!vid){vid=(crypto.randomUUID?crypto.randomUUID():"v-"+Date.now()+"-"+Math.random().toString(36).slice(2));localStorage.setItem("mfm_chat_visitor",vid);}

 var modal=document.getElementById("videoModal");
 var modalVideo=document.getElementById("videoPlayer");
 var modalTitle=document.getElementById("videoTitle");
 var heroVideo=document.getElementById("heroVideoPlayer");
 var states=[];

 function makeState(video,bar,label){
   if(!video)return null;
   var state={video:video,bar:bar||null,label:label||null,id:null,percent:0,
     maxContiguous:0,completed:false,lastSent:0,seekGuard:false,baselineDone:false,resumeDone:false};
   states.push(state);
   return state;
 }
 var modalState=makeState(modalVideo,document.getElementById("videoProgressBar"),
   document.getElementById("videoProgressLabel"));
 var heroState=makeState(heroVideo,document.getElementById("heroVideoProgressBar"),
   document.getElementById("heroVideoProgressLabel"));
 if(heroState)heroState.id=heroVideo.getAttribute("data-inline-video-id")||"step-one";

 function render(state){
   if(!state)return;
   if(state.bar)state.bar.style.width=Math.min(100,state.percent)+"%";
   if(state.label)state.label.textContent=state.completed?("✓ Completed — "+state.percent+"% watched")
     :(state.percent>0?state.percent+"% watched — watch in full to complete"
       :(state===heroState?"Step One — watch in full; progress is tracked":"Watch in full — your progress is tracked"));
 }
 function applyResult(state,j){
   if(state&&j&&j.ok){
     state.percent=j.percent||0;
     state.maxContiguous=j.max_contiguous_seconds||0;
     state.completed=!!j.completed;
     render(state);
     // Keep the inline Step One and modal Step One displays in sync.
     states.forEach(function(other){
       if(other!==state&&other.id&&other.id===state.id){
         other.percent=state.percent;other.maxContiguous=state.maxContiguous;
         other.completed=state.completed;render(other);
       }
     });
   }
 }
 function post(state,action){
   if(!state||!state.id)return Promise.resolve(null);
   return fetch(SUPA+"/functions/v1/video-progress",{method:"POST",
     headers:{"Content-Type":"application/json",apikey:ANON,Authorization:"Bearer "+ANON},
     body:JSON.stringify({visitor_id:vid,video_id:state.id,action:action,
       duration:state.video.duration||0,position:state.video.currentTime||0})})
     .then(function(r){return r.json()}).then(function(j){applyResult(state,j);return j;})
     .catch(function(){return null});
 }
 function resume(state,j){
   if(!state||state.resumeDone||!j||!j.ok)return;
   state.resumeDone=true;
   if(j.max_contiguous_seconds>5&&!j.completed){
     try{state.video.currentTime=Math.max(0,j.max_contiguous_seconds-2)}catch(_){}
   }
 }
 function attach(state){
   if(!state)return;
   var v=state.video;
   v.addEventListener("play",function(){
     if(!state.baselineDone){
       state.baselineDone=true;
       post(state,"status").then(function(j){resume(state,j);post(state,"baseline");});
     }
   });
   // Anti-skip: seeking beyond watched contiguous + 5s buffer snaps back.
   v.addEventListener("seeking",function(){
     if(state.seekGuard||state.completed||!state.id)return;
     var limit=state.maxContiguous+5;
     if(v.currentTime>limit&&v.duration&&limit<v.duration-2){
       state.seekGuard=true;v.currentTime=Math.max(0,state.maxContiguous);
       if(state.label)state.label.textContent="Please watch in order — skipping ahead doesn't count toward completion.";
       setTimeout(function(){state.seekGuard=false},300);
     }
   });
   v.addEventListener("timeupdate",function(){
     if(v.currentTime>state.maxContiguous&&v.currentTime<=state.maxContiguous+6)
       state.maxContiguous=v.currentTime;
     var now=Date.now();
     if(now-state.lastSent>=5000){state.lastSent=now;post(state,"heartbeat");}
   });
   ["pause","ended"].forEach(function(ev){
     v.addEventListener(ev,function(){post(state,"heartbeat");});
   });
 }
 attach(modalState);
 attach(heroState);

 // Toggleable captions, shared preference across inline + modal players.
 var ccButtons=[document.getElementById("videoCC"),document.getElementById("heroVideoCC")]
   .filter(Boolean);
 function ccOff(){return localStorage.getItem("mfm_cc")==="off";}
 function applyCC(){
   states.forEach(function(state){
     try{if(state.video.textTracks[0])state.video.textTracks[0].mode=ccOff()?"hidden":"showing";}catch(_){}
   });
   ccButtons.forEach(function(btn){
     btn.textContent=ccOff()?"CC: Off":"CC: On";
     btn.setAttribute("aria-pressed",ccOff()?"false":"true");
   });
 }
 ccButtons.forEach(function(btn){
   btn.addEventListener("click",function(){
     localStorage.setItem("mfm_cc",ccOff()?"on":"off");
     applyCC();
   });
 });
 if(heroVideo){
   var heroTrack=heroVideo.querySelector("track");
   if(heroTrack)heroTrack.addEventListener("load",applyCC);
   setTimeout(applyCC,300);
   // Show existing Step One progress/resume point at the top without autoplay or scrolling.
   post(heroState,"status").then(function(j){
     if(heroVideo.readyState>=1)resume(heroState,j);
     else heroVideo.addEventListener("loadedmetadata",function(){resume(heroState,j);},{once:true});
   });
 }
 applyCC();

 // Modal triggers play in place over the current page; they never follow an
 // in-page anchor or scroll the visitor down to the two-step section.
 if(modal&&modalVideo&&modalState){
   document.querySelectorAll("[data-video]").forEach(function(a){
     a.addEventListener("click",function(e){
       e.preventDefault();
       if(heroVideo&&!heroVideo.paused){heroVideo.pause();post(heroState,"heartbeat");}
       modalState.id=a.getAttribute("data-video-id")||
         (a.getAttribute("data-title")==="Step Two"?"step-two":"step-one");
       modalState.percent=0;modalState.maxContiguous=0;modalState.completed=false;
       modalState.baselineDone=false;modalState.resumeDone=false;render(modalState);
       if(modalTitle)modalTitle.textContent=a.getAttribute("data-title")||"Watch";
       modalVideo.src=a.getAttribute("data-video");
       modal.style.display="flex";
       document.body.style.overflow="hidden";
       Array.prototype.slice.call(modalVideo.querySelectorAll("track"))
         .forEach(function(t){t.remove();});
       var cap=a.getAttribute("data-captions");
       if(cap){
         var tr=document.createElement("track");
         tr.kind="captions";tr.label="English";tr.srclang="en";tr.src=cap;tr.default=true;
         modalVideo.appendChild(tr);
         tr.addEventListener("load",applyCC);
         setTimeout(applyCC,300);
       }
       applyCC();
       post(modalState,"status").then(function(j){
         resume(modalState,j);
         modalState.baselineDone=true;
         post(modalState,"baseline");
         modalVideo.play().catch(function(){});
       });
     });
   });
   function close(){
     post(modalState,"heartbeat");
     modalVideo.pause();modalVideo.removeAttribute("src");modalVideo.load();
     modal.style.display="none";document.body.style.overflow="";
     modalState.id=null;modalState.baselineDone=false;modalState.resumeDone=false;
   }
   var closeBtn=document.getElementById("videoClose");
   if(closeBtn)closeBtn.addEventListener("click",close);
   modal.addEventListener("click",function(e){if(e.target===modal)close();});
   document.addEventListener("keydown",function(e){
     if(e.key==="Escape"&&modal.style.display==="flex")close();
   });
 }

 window.MFMVideoProgress={status:function(id){
   var state=states.filter(function(s){return s.id===id;})[0]||modalState||heroState;
   if(state&&id)state.id=id;
   return post(state,"status");
 }};
})();
