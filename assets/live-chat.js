
(function(){
 if(window.__mfmChat)return; window.__mfmChat=true;
 var SUPA="https://myanlehtftniumeemlhr.supabase.co";
 var ANON="sb_publishable_j8B1tHtioL7o3Xrv3AYsdw_KFp3y8Qb";
 var vid=localStorage.getItem("mfm_chat_visitor");
 if(!vid){vid=(crypto.randomUUID?crypto.randomUUID():"v-"+Date.now()+"-"+Math.random().toString(36).slice(2));localStorage.setItem("mfm_chat_visitor",vid);}
 var css="#mfm-chat-btn{position:fixed;right:18px;bottom:18px;z-index:99999;background:#c49a2c;color:#1a1200;border:0;border-radius:999px;padding:14px 20px;font:800 15px system-ui;box-shadow:0 10px 30px rgba(0,0,0,.35);cursor:pointer}"
 +"#mfm-chat{position:fixed;right:18px;bottom:78px;z-index:99999;width:min(380px,calc(100vw - 24px));height:min(560px,calc(100vh - 100px));background:#fff;color:#1a2332;border-radius:16px;box-shadow:0 20px 60px rgba(0,0,0,.4);display:none;flex-direction:column;overflow:hidden;font-family:system-ui}"
 +"#mfm-chat.open{display:flex}.mfm-h{background:#12233d;color:#fff;padding:14px 16px}.mfm-h b{display:block}.mfm-h span{font-size:12px;color:#b9c7da}"
 +"#mfm-msgs{flex:1;overflow:auto;padding:14px;background:#f7f5ef}.mfm-m{max-width:85%;padding:10px 12px;border-radius:14px;margin:0 0 10px;white-space:pre-wrap;line-height:1.45;font-size:14px}"
 +".mfm-bot{background:#fff;border:1px solid #e3ddcf}.mfm-me{background:#12233d;color:#fff;margin-left:auto}.mfm-m a{color:#8a6d1f;font-weight:700}.mfm-me a{color:#ffd970}"
 +".mfm-quick{padding:8px 12px;display:flex;gap:6px;flex-wrap:wrap;background:#fff}.mfm-quick button{border:1px solid #c49a2c;background:#fff8e6;border-radius:999px;padding:6px 10px;cursor:pointer;font-size:12px}"
 +".mfm-f{display:flex;gap:8px;padding:10px;background:#fff;border-top:1px solid #e3ddcf}.mfm-f input{flex:1;padding:11px;border:1px solid #ccc;border-radius:10px;font:inherit}.mfm-f button{background:#c49a2c;border:0;border-radius:10px;padding:0 16px;font-weight:800;cursor:pointer}"
 +".mfm-priv{font-size:11px;color:#667;padding:0 12px 10px;background:#fff}";
 var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
 var btn=document.createElement("button");btn.id="mfm-chat-btn";btn.textContent="💬 Live Chat";document.body.appendChild(btn);
 var box=document.createElement("div");box.id="mfm-chat";box.setAttribute("role","dialog");box.setAttribute("aria-label","Mortgage Free Movement live chat");
 box.innerHTML='<div class="mfm-h"><b>Mortgage Free Movement</b><span>Live chat — replies right away, Larry reviews flagged chats</span></div>'
 +'<div id="mfm-msgs"></div><div class="mfm-quick"><button data-q="Ready To Go">Ready To Go</button><button data-q="I have questions">I have questions</button><button data-q="Send me the checkout link">Checkout link</button></div>'
 +'<form class="mfm-f"><input id="mfm-in" maxlength="500" placeholder="Type your message…" autocomplete="off"><input id="mfm-hp" tabindex="-1" autocomplete="off" style="display:none"><button type="submit">Send</button></form>'
 +'<div class="mfm-priv">Chat is logged to help you and improve support. Don’t share card details here. See <a href="/privacy.html">Privacy Policy</a>. Education only; no income is guaranteed.</div>';
 document.body.appendChild(box);
 var msgs=box.querySelector("#mfm-msgs"),input=box.querySelector("#mfm-in");
 function add(text,me){var d=document.createElement("div");d.className="mfm-m "+(me?"mfm-me":"mfm-bot");
   d.innerHTML=text.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/(https?:\/\/[^\s]+)/g,'<a href="$1" target="_blank" rel="noopener">$1</a>');
   msgs.appendChild(d);msgs.scrollTop=msgs.scrollHeight;}
 var hist=[];try{hist=JSON.parse(localStorage.getItem("mfm_chat_hist")||"[]")}catch(e){}
 hist.forEach(function(h){add(h.t,h.me)});
 function save(t,me){hist.push({t:t,me:me});hist=hist.slice(-40);localStorage.setItem("mfm_chat_hist",JSON.stringify(hist));}
 function openChat(){box.classList.add("open");input.focus();
   if(!hist.length){var g="Hey, my name is Larry and I'm the owner. Thanks for checking us out. Have you watched Step One and Step Two in full? They're right here on this page. What's your name, what city are you in, and where did you find us — Craigslist Jobs/Sales, Gigs/computer, domestic, labor, or somewhere else?";add(g,false);save(g,false);}}
 btn.onclick=function(){box.classList.contains("open")?box.classList.remove("open"):openChat();};
 document.querySelectorAll("[data-mfm-chat-open]").forEach(function(el){el.addEventListener("click",function(e){e.preventDefault();openChat();var m=el.getAttribute("data-mfm-chat-message");if(m){setTimeout(function(){send(m);},350);}});});
 box.querySelectorAll("[data-q]").forEach(function(b){b.onclick=function(){send(b.dataset.q);};});
 async function send(text){
   text=(text||"").trim();if(!text)return;add(text,true);save(text,true);input.value="";
   add("…",false);var typing=msgs.lastChild;
   try{
     var r=await fetch(SUPA+"/functions/v1/chat",{method:"POST",headers:{"Content-Type":"application/json",apikey:ANON,Authorization:"Bearer "+ANON},
       body:JSON.stringify({visitor_id:vid,message:text,page:location.href,website:box.querySelector("#mfm-hp").value})});
     var j=await r.json();typing.remove();
     var reply=j.reply||"Sorry — chat hit a snag. Email hello@mortgagefreemovement.com and we'll help.";
     add(reply,false);save(reply,false);
   }catch(e){typing.remove();add("Sorry — chat hit a snag. Email hello@mortgagefreemovement.com and we'll help.",false);}
 }
 box.querySelector("form").onsubmit=function(e){e.preventDefault();send(input.value);};
})();
