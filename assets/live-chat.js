(function(){
 if(window.__mfmChat)return; window.__mfmChat=true;
 var VERSION="4";
 var SUPA="https://myanlehtftniumeemlhr.supabase.co";
 var ANON="sb_publishable_j8B1tHtioL7o3Xrv3AYsdw_KFp3y8Qb";
 var vid=localStorage.getItem("mfm_chat_visitor");
 if(!vid){vid=(crypto.randomUUID?crypto.randomUUID():"v-"+Date.now()+"-"+Math.random().toString(36).slice(2));localStorage.setItem("mfm_chat_visitor",vid);}
 var fresh=localStorage.getItem("mfm_chat_v")!==VERSION;
 if(fresh){localStorage.removeItem("mfm_chat_hist");localStorage.removeItem("mfm_chat_btns");localStorage.setItem("mfm_chat_v",VERSION);}
 var css="#mfm-chat-btn{position:fixed;right:18px;bottom:18px;z-index:99999;background:#c49a2c;color:#1a1200;border:0;border-radius:999px;padding:14px 20px;font:800 15px system-ui;box-shadow:0 10px 30px rgba(0,0,0,.35);cursor:pointer}"
 +"#mfm-chat{position:fixed;right:18px;bottom:78px;z-index:99999;width:min(390px,calc(100vw - 20px));height:min(600px,calc(100dvh - 96px));background:#fff;color:#1a2332;border-radius:18px;box-shadow:0 20px 60px rgba(0,0,0,.4);display:none;flex-direction:column;overflow:hidden;font-family:system-ui}"
 +"@media(max-width:520px){#mfm-chat{right:10px;left:10px;width:auto;bottom:74px;height:min(78dvh,620px)}#mfm-chat-btn{right:12px;bottom:12px}}"
 +"#mfm-chat.open{display:flex}.mfm-h{background:#12233d;color:#fff;padding:13px 16px;display:flex;align-items:center;gap:10px}.mfm-av{width:36px;height:36px;border-radius:50%;background:#c49a2c;color:#1a1200;display:flex;align-items:center;justify-content:center;font-weight:900}.mfm-h b{display:block;font-size:15px}.mfm-h span{font-size:12px;color:#9fe8b1}.mfm-h button{margin-left:auto;background:none;border:0;color:#b9c7da;font-size:17px;cursor:pointer;padding:4px}"
 +"#mfm-msgs{flex:1;overflow:auto;padding:14px;background:#f7f5ef;scroll-behavior:smooth}.mfm-m{max-width:86%;padding:10px 13px;border-radius:16px;margin:0 0 8px;white-space:pre-wrap;line-height:1.45;font-size:14.5px;animation:mfmIn .25s ease}"
 +"@keyframes mfmIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}"
 +".mfm-bot{background:#fff;border:1px solid #e3ddcf;border-bottom-left-radius:5px}.mfm-me{background:#12233d;color:#fff;margin-left:auto;border-bottom-right-radius:5px}.mfm-m a{color:#8a6d1f;font-weight:700;word-break:break-all}.mfm-me a{color:#ffd970}"
 +".mfm-typing{display:inline-flex;gap:4px;padding:13px}.mfm-typing i{width:7px;height:7px;border-radius:50%;background:#b6a77e;animation:mfmB 1s infinite}.mfm-typing i:nth-child(2){animation-delay:.15s}.mfm-typing i:nth-child(3){animation-delay:.3s}@keyframes mfmB{0%,100%{transform:none;opacity:.5}50%{transform:translateY(-4px);opacity:1}}"
 +"#mfm-btns{padding:8px 12px 4px;display:flex;gap:7px;flex-wrap:wrap;background:#f7f5ef;max-height:132px;overflow:auto}"
 +"#mfm-btns button{border:1.5px solid #c49a2c;background:#fff;color:#7a5f14;border-radius:999px;padding:8px 13px;cursor:pointer;font:600 13.5px system-ui;transition:.15s}"
 +"#mfm-btns button:hover{background:#c49a2c;color:#1a1200}#mfm-btns button:disabled{opacity:.45;cursor:default}"
 +".mfm-f{display:flex;gap:8px;padding:10px;background:#fff;border-top:1px solid #e3ddcf}.mfm-f input{flex:1;padding:12px;border:1px solid #ccc;border-radius:999px;font:inherit;font-size:15px;min-width:0}.mfm-f button{background:#c49a2c;border:0;border-radius:999px;padding:0 18px;font-weight:800;cursor:pointer}.mfm-f button:disabled{opacity:.5}"
 +".mfm-priv{font-size:10.5px;color:#778;padding:0 14px 9px;background:#fff;text-align:center}"
+"#mfm-teaser{position:fixed;right:18px;bottom:78px;z-index:99998;background:#fff;color:#1a2332;border:1px solid #e3ddcf;border-radius:16px;border-bottom-right-radius:5px;box-shadow:0 14px 40px rgba(0,0,0,.28);padding:13px 34px 13px 15px;font:500 14.5px system-ui;cursor:pointer;display:none;max-width:min(300px,calc(100vw - 40px));animation:mfmIn .35s ease}"
+"#mfm-teaser.show{display:block}#mfm-teaser b{display:block;font-size:14.5px}#mfm-teaser span{color:#5a6a80;font-size:13px}"
+"#mfm-teaser-x{position:absolute;top:5px;right:8px;background:none;border:0;color:#98a2b3;font-size:15px;cursor:pointer;padding:3px}";
 var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
 var btn=document.createElement("button");btn.id="mfm-chat-btn";btn.textContent="💬 Live Chat";document.body.appendChild(btn);
 var teaser=document.createElement("div");teaser.id="mfm-teaser";teaser.setAttribute("role","button");teaser.setAttribute("aria-label","Open live chat");
 teaser.innerHTML='<button id="mfm-teaser-x" aria-label="Dismiss">✕</button><b>Hi, I\'m Ace, Larry\'s assistant 👋</b><span>Questions about getting started?</span>';
 document.body.appendChild(teaser);
 var box=document.createElement("div");box.id="mfm-chat";box.setAttribute("role","dialog");box.setAttribute("aria-label","Mortgage Free Movement live chat");
 box.innerHTML='<div class="mfm-h"><div class="mfm-av">A</div><div><b>Ace — Larry\'s assistant</b><span>● Online · replies right away</span></div><button id="mfm-restart" title="Restart chat" aria-label="Restart chat">↺</button><button id="mfm-close" aria-label="Close chat">✕</button></div>'
 +'<div id="mfm-msgs"></div><div id="mfm-btns"></div>'
 +'<form class="mfm-f"><input id="mfm-in" maxlength="500" placeholder="Type a message…" autocomplete="off"><input id="mfm-hp" tabindex="-1" autocomplete="off" style="display:none"><button type="submit" id="mfm-send">Send</button></form>'
 +'<div class="mfm-priv">Chat is logged to help you. Don’t share card details here. <a href="/privacy.html">Privacy</a> · Education only; no income guaranteed.</div>';
 document.body.appendChild(box);
 var msgs=box.querySelector("#mfm-msgs"),input=box.querySelector("#mfm-in"),btns=box.querySelector("#mfm-btns"),sendBtn=box.querySelector("#mfm-send");
 var busy=false,started=false;
 var hist=[];try{hist=JSON.parse(localStorage.getItem("mfm_chat_hist")||"[]")}catch(e){}
 function esc(t){return t.replace(/&/g,"&amp;").replace(/</g,"&lt;");}
 function add(text,me){var d=document.createElement("div");d.className="mfm-m "+(me?"mfm-me":"mfm-bot");
   d.innerHTML=esc(text).replace(/(https?:\/\/[^\s]+)/g,'<a href="$1" target="_blank" rel="noopener">$1</a>');
   msgs.appendChild(d);msgs.scrollTop=msgs.scrollHeight;return d;}
 function save(t,me){hist.push({t:t,me:me});hist=hist.slice(-60);localStorage.setItem("mfm_chat_hist",JSON.stringify(hist));}
 hist.forEach(function(h){add(h.t,h.me)});
 function setButtons(list){
   btns.innerHTML="";localStorage.setItem("mfm_chat_btns",JSON.stringify(list||[]));
   (list||[]).forEach(function(b){
     var el=document.createElement("button");el.type="button";el.textContent=b.label;
     el.onclick=function(){
       if(busy)return;
       if(b.action==="url"&&b.url){window.open(b.url,"_blank","noopener");return;}
       if(b.action==="scroll"){var t=document.getElementById(b.target||"inside");
         if(t){box.classList.remove("open");t.scrollIntoView({behavior:"smooth"});}
         else location.href="https://join.mortgagefreemovement.com/#inside";
         return;}
       send(b.value||b.label,b.label);
     };
     btns.appendChild(el);
   });
   msgs.scrollTop=msgs.scrollHeight;
 }
 try{setButtons(JSON.parse(localStorage.getItem("mfm_chat_btns")||"[]"))}catch(e){}
 function sleep(ms){return new Promise(function(r){setTimeout(r,ms)});}
 async function deliver(j){
   var replies=j.replies&&j.replies.length?j.replies:[j.reply||"Sorry — chat hit a snag. Email hello@mortgagefreemovement.com and we'll help."];
   for(var i=0;i<replies.length;i++){
     var t=add("",false);t.className+=" mfm-typing";t.innerHTML="<i></i><i></i><i></i>";msgs.scrollTop=msgs.scrollHeight;
     await sleep(Math.min(500+replies[i].length*7,1400));
     t.remove();add(replies[i],false);save(replies[i],false);
   }
   setButtons(j.buttons||[]);
 }
 async function post(payload){
   var r=await fetch(SUPA+"/functions/v1/chat",{method:"POST",headers:{"Content-Type":"application/json",apikey:ANON,Authorization:"Bearer "+ANON},
     body:JSON.stringify(Object.assign({visitor_id:vid,page:location.href,website:box.querySelector("#mfm-hp").value},payload))});
   return r.json();
 }
 async function send(text,label){
   text=(text||"").trim();if(!text||busy)return;busy=true;sendBtn.disabled=true;
   btns.querySelectorAll("button").forEach(function(b){b.disabled=true});
   add(label||text,true);save(label||text,true);input.value="";
   try{await deliver(await post({message:text}));}
   catch(e){add("Sorry — chat hit a snag. Email hello@mortgagefreemovement.com and we'll help.",false);}
   busy=false;sendBtn.disabled=false;input.focus();
 }
 async function start(reset){
   if(busy)return;busy=true;started=true;
   try{await deliver(await post({action:"start",reset:!!reset}));}
   catch(e){add("Hey 👋 I'm Ace, Larry's assistant. Have you watched Step One and Step Two in full?",false);
     setButtons([{label:"✅ Yes, watched both",value:"Yes, I watched both in full"},{label:"▶️ Not yet",value:"Not yet"},{label:"❓ I have questions",value:"I have questions"}]);}
   busy=false;
 }
 function openChat(){teaser.classList.remove("show");sessionStorage.setItem("mfm_teaser_done","1");box.classList.add("open");
   if(!started&&!hist.length){start(fresh);}
   else if(!started){started=true;}
   setTimeout(function(){input.focus()},60);}
 btn.onclick=function(){box.classList.contains("open")?box.classList.remove("open"):openChat();};
 box.querySelector("#mfm-close").onclick=function(){box.classList.remove("open");};
 box.querySelector("#mfm-restart").onclick=function(){if(busy)return;hist=[];localStorage.removeItem("mfm_chat_hist");msgs.innerHTML="";setButtons([]);start(true);};
 document.querySelectorAll("[data-mfm-chat-open]").forEach(function(el){el.addEventListener("click",function(e){e.preventDefault();
   var m=el.getAttribute("data-mfm-chat-message");
   if(!started&&!hist.length){box.classList.add("open");started=true;
     // Ready To Go from the page: greet briefly, then run the confirmation flow.
     busy=true;add(m||"Ready To Go",true);save(m||"Ready To Go",true);
     post({action:"start",reset:fresh}).then(function(){busy=false;return send(m||"Ready To Go");})
       .catch(function(){busy=false;send(m||"Ready To Go");});
   }else{openChat();if(m)setTimeout(function(){send(m);},300);}
 });});
 teaser.onclick=function(){sessionStorage.setItem("mfm_teaser_done","1");teaser.classList.remove("show");openChat();};
 teaser.querySelector("#mfm-teaser-x").onclick=function(e){e.stopPropagation();sessionStorage.setItem("mfm_teaser_done","1");teaser.classList.remove("show");};
 if(!sessionStorage.getItem("mfm_teaser_done")&&!hist.length){
   setTimeout(function(){if(!box.classList.contains("open")&&!sessionStorage.getItem("mfm_teaser_done"))teaser.classList.add("show");},6000);
   setTimeout(function(){teaser.classList.remove("show");},30000);
 }
 box.querySelector("form").onsubmit=function(e){e.preventDefault();send(input.value);};
})();
