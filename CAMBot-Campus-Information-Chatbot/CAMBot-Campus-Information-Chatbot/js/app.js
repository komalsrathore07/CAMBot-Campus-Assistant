const $=id=>document.getElementById(id),KEY="cambot.chats";
const fresh=()=>({id:Date.now()+Math.random(),title:"New chat",messages:[],ctx:{}});
let chats=[],current,timer,toastTimer,canSave=true;
function toast(t){$("toast").textContent=t;$("toast").classList.add("on");clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").classList.remove("on"),1800);}
// Chats are kept after closing only if the user turns this on in Settings.
function keeping(){try{return localStorage.getItem("cambot.keep")==="1";}catch{return false;}}
function load(){if(!keeping()){try{localStorage.removeItem(KEY);}catch{}current=fresh();return;}try{const s=JSON.parse(localStorage.getItem(KEY)||"[]");
 chats=s.filter(c=>c&&Array.isArray(c.messages)&&c.ctx&&typeof c.title==="string");}catch{chats=[];}
 current=chats[0]||fresh();}
function save(){if(current.messages.length&&!chats.includes(current))chats.unshift(current);chats=chats.slice(0,20);
 try{if(keeping())localStorage.setItem(KEY,JSON.stringify(chats));}catch{if(canSave)toast("Chat history can't be saved in this browser");canSave=false;}}
function bubble(m){
 const d=document.createElement("div");d.className="msg "+m.role;
 if(m.role==="user")d.textContent=m.text;else format(d,m.text);
 const meta=document.createElement("div");meta.className="meta";
 meta.append(new Date(m.time).toLocaleString([],{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}));
 if(m.role==="bot"){const b=document.createElement("button");b.textContent="⧉ Copy";b.onclick=()=>copy(m.text);meta.append(b);
  if(m===current.messages.at(-1)&&current.messages.at(-2)?.role==="user"){const again=document.createElement("button");again.textContent="↻ Regenerate";
   again.onclick=()=>{if(timer)return;const q=current.messages.at(-2).text;current.messages.splice(-2);send(q);};meta.append(again);}
  ["👍","👎"].forEach(v=>{const f=document.createElement("button");f.textContent=v;f.setAttribute("aria-label",v==="👍"?"Helpful":"Not helpful");f.setAttribute("aria-pressed",m.fb===v);
   f.onclick=()=>{m.fb=v;save();render();toast("Feedback saved on this device");};meta.append(f);});}
 d.append(meta);
 if(m===current.messages.at(-1)&&m.suggest){const row=document.createElement("div");row.className="meta";
  m.suggest.forEach(q=>{const s=document.createElement("button");s.textContent=q;s.onclick=()=>send(q);row.append(s);});d.append(row);}$("log").append(d);
}
async function copy(text){
 try{await navigator.clipboard.writeText(text);toast("Response copied");}catch{toast("Copy failed. Select the text instead.");}
}
const bottom=()=>$("scroll").scrollTop=$("scroll").scrollHeight;
function render(){
 $("log").replaceChildren();current.messages.forEach(bubble);$("welcome").hidden=!!current.messages.length;
 history();
 if(current.messages.length)bottom();else $("scroll").scrollTop=0;
}
function history(){
 const term=$("hsearch").value.trim().toLowerCase(),list=chats.filter(c=>c.title.toLowerCase().includes(term));
 $("history").replaceChildren(...list.map(c=>{
  const row=document.createElement("div");row.className="hrow";
  const btn=(text,label,fn)=>{const b=document.createElement("button");b.textContent=text;b.title=label;b.onclick=fn;row.append(b);return b;};
  const open=btn(c.title,c.title,()=>{stop();current=c;render();closeMenu();});open.setAttribute("aria-current",c===current);
  const when=document.createElement("small");when.textContent=new Date(c.messages.at(-1)?.time||Date.now()).toLocaleDateString([],{day:"numeric",month:"short"});open.append(when);
  btn("✎","Rename chat",()=>{const i=document.createElement("input");i.value=c.title;i.maxLength=40;i.setAttribute("aria-label","Chat title");open.replaceWith(i);i.focus();
   i.onkeydown=e=>{if(e.key==="Enter")i.blur();};i.onblur=()=>{c.title=i.value.trim()||c.title;save();history();};});
  btn("✕","Delete chat",()=>{stop();current=c;render();$("clear").click();});
  return row;}));
 if(!list.length)$("history").textContent=chats.length?"No chats match.":"No saved chats yet.";
}
function post(chat,role,text,suggest){chat.messages.push({role,text,suggest,time:Date.now()});save();render();}
function stop(){ // switching chats while a reply is pending: finish it first
 if(timer){clearTimeout(timer.id);timer.run();}}
function send(q){
 q=q.trim();if(!q||timer)return;
 const chat=current;let lang;try{lang=localStorage.getItem("cambot.lang");}catch{}chat.ctx.lang=lang||"";if(!chat.messages.length)chat.title=q.slice(0,40);
 post(chat,"user",q);$("input").value="";resize();
 const wait=document.createElement("div");wait.className="msg typing";wait.textContent="CAMBot is typing…";$("log").append(wait);bottom();
 const run=async()=>{timer=null;wait.remove();let text,suggest;
  try{const r=CamEngine.answer(q,chat.ctx);text=r.text;suggest=r.suggest;
   if(["fallback","unavailable"].includes(r.intent)&&location.protocol.startsWith("http")){
    const res=await fetch("/api/ask",{method:"POST",body:JSON.stringify({question:q}),signal:AbortSignal.timeout(35000)});
    if(res.ok){const found=(await res.json()).answer;if(!found.startsWith("I couldn't find"))text=found;}}
   // AI for questions the college data can't answer (available in the online demo)
   if(["fallback","unavailable"].includes(r.intent)&&window.askAI){const ai=await window.askAI(chat.messages);if(ai)text=(r.intent==="unavailable"?text+"\n\n":"")+ai;}
  }catch(e){console.warn(e);text="Something went wrong. Please ask again.";}
  post(chat,"bot",text,suggest);resize();};
 timer={run,id:setTimeout(run,450)};resize();
}
function resize(){const i=$("input");i.style.height="auto";i.style.height=i.scrollHeight+"px";$("send").disabled=!i.value.trim()||!!timer;}
function closeMenu(){document.body.classList.remove("open");}
[["📚 Courses","What is covered in Python?"],["👩‍🏫 Faculty","Who teaches Python?"],["🏛 Department","Tell me about the AI department"],["🗓 Timetable","When is the Python class?"],
 ["💼 Placements","Placement opportunities"],["🔬 Facilities","Where is the AI lab?"],["📝 Academics","When are the exams?"],["❓ General","What is the attendance rule?"]].forEach(([label,q])=>{
 const b=document.createElement("button");b.textContent=label;b.onclick=()=>send(q);$("cards").append(b);});
$("form").onsubmit=e=>{e.preventDefault();send($("input").value);};
$("input").oninput=resize;$("hsearch").oninput=history;$("wipe").onclick=()=>{$("input").value="";resize();$("input").focus();};
$("input").onkeydown=e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();send($("input").value);}};
$("new").onclick=()=>{stop();current=fresh();render();closeMenu();$("input").focus();};
$("clear").onclick=()=>{if(!current.messages.length)return toast("This chat is already empty");$("confirm").returnValue="";$("confirm").showModal();};
$("confirm").onclose=()=>{if($("confirm").returnValue!=="yes")return;
 if(timer){clearTimeout(timer.id);timer=null;}
 chats=chats.filter(c=>c!==current);current=fresh();save();render();resize();closeMenu();toast("Conversation deleted");};
$("menu").onclick=()=>document.body.classList.toggle(matchMedia("(max-width:760px)").matches?"open":"collapsed");
$("shade").onclick=closeMenu;
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeMenu();});
function theme(t){const night=t==="dark";document.documentElement.dataset.theme=t;
 $("theme").textContent=night?"🌙 Night":"☀️ Light";$("greet").textContent=night?"Good night!":"Good morning!";}
let saved;try{saved=localStorage.getItem("cambot.theme");}catch{}
theme(saved||(new Date().getHours()>=6&&new Date().getHours()<19?"light":"dark"));
$("theme").onclick=()=>{const t=document.documentElement.dataset.theme==="dark"?"light":"dark";theme(t);try{localStorage.setItem("cambot.theme",t);}catch{}toast(t==="dark"?"Night mode on":"Light mode on");};
load();render();resize();
// Load BotPress webchat if configured; the local chat is hidden only after every script loads.
(function next(i){
 if(!BOTPRESS_SCRIPTS.length)return;
 if(i===BOTPRESS_SCRIPTS.length){document.body.classList.add("botpress");return;}
 const s=document.createElement("script");s.src=BOTPRESS_SCRIPTS[i];s.onload=()=>next(i+1);
 s.onerror=()=>toast("BotPress could not load. Using the local assistant.");document.body.append(s);
})(0);
