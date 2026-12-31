(function(){
const el=id=>document.getElementById(id),all=s=>[...document.querySelectorAll(s)];
const make=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
const store={get:k=>{try{return localStorage.getItem(k);}catch{return null;}},set:(k,v)=>{try{localStorage.setItem(k,v);}catch{}}};
const PAGES={Departments:["Department"],Courses:["Course"],Faculty:["Faculty"],Timetable:["Academic"],FAQs:["FAQ","Facilities"]};
const TOPICS=["admission","placement","library","lab","hostel","transport","sports","event","scholarship","contact"];
let chats=[];const http=location.protocol.startsWith("http");
// Chats live only while the page is open. Remove anything saved by earlier versions.
try{localStorage.removeItem("cambot.chats");localStorage.removeItem("cambot.keep");}catch{}
const fresh=()=>({id:Date.now(),title:"New chat",messages:[],ctx:{}});
let chat=fresh(),view="Chat",busy=false,timer;
function toast(t){el("toast").textContent=t;clearTimeout(timer);timer=setTimeout(()=>el("toast").textContent="",2000);}
function save(){if(!chats.includes(chat))chats.unshift(chat);}
function render(){
 const talking=chat.messages.length>0,isChat=view==="Chat";
 el("home").hidden=!isChat||talking;el("extra").hidden=!isChat||talking;el("log").hidden=!isChat;el("composer").hidden=!isChat;
 el("studentview").hidden=view!=="Student Form";el("panel").hidden=isChat||view==="Student Form";el("crumb").textContent=isChat?"AI Assistant":view;
 all("[data-view].rt").forEach(b=>b.setAttribute("aria-current",b.dataset.view===view));
 all(".mode").forEach(b=>b.classList.toggle("on",b.dataset.view===view));
 el("log").replaceChildren(...chat.messages.map((m,i)=>{
  const d=make("div",null,"msg "+m.role);if(m.role==="user"){d.textContent=m.text;return d;}
  format(d,m.text);const meta=make("div",null,"meta");
  const copy=make("button","Copy");copy.onclick=()=>navigator.clipboard.writeText(m.text).then(()=>toast("Copied"),()=>toast("Copy failed"));meta.append(copy);
  if(i===chat.messages.length-1)(m.suggest||[]).forEach(q=>{const b=make("button",q);b.onclick=()=>send(q);meta.append(b);});
  const tool=(label,fn)=>{const b=make("button",label);b.onclick=fn;meta.append(b);return b;};
  ["👍","👎"].forEach(v=>tool(v,()=>{m.fb=v;save();render();}).setAttribute("aria-pressed",m.fb===v));
  const web=make("a","Search Google");web.href="https://www.google.com/search?q="+encodeURIComponent(chat.messages[i-1].text);web.target="_blank";web.rel="noopener noreferrer";meta.append(web);
  if(window.speechSynthesis)tool("Listen",()=>{if(speechSynthesis.speaking)return speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(m.text.replace(/[*#]/g,""));u.lang=/[\u0900-\u097F]/.test(m.text)?"hi-IN":"en-IN";speechSynthesis.speak(u);});
  if(i===chat.messages.length-1)tool("Regenerate",()=>{if(busy)return;const q=chat.messages[i-1].text;chat.messages.splice(i-1);send(q);});
  d.append(meta);return d;}));
 const list=chats.slice(0,4).map(c=>{const li=make("li"),b=make("button",c.title);b.onclick=()=>{chat=c;show("Chat");};
  li.append(b,make("time",new Date(c.id).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})));return li;});
 el("recent").replaceChildren(...(list.length?list:[make("li","No conversations yet.")]));
}
function card(title,text,question,tag){const a=make("article");if(tag)a.append(make("em",tag));a.append(make("h3",title),make("p",text));
 if(question){const b=make("button","Ask CAMBot");b.onclick=()=>{show("Chat");send(question);};a.append(b);}return a;}
function download(c){const a=make("a");a.href=URL.createObjectURL(new Blob([c.messages.map(m=>(m.role==="user"?"You: ":"CAMBot: ")+m.text).join("\n\n")],{type:"text/plain"}));a.download="cambot-chat.txt";a.click();URL.revokeObjectURL(a.href);}
function history(term){
 const all_=make("article"),wipe=make("button","Clear all history");all_.append(make("h3","All conversations"),make("p",chats.length+" saved while this page is open"),wipe);
 wipe.onclick=()=>confirmPress(wipe,"Clear all history",()=>{if(busy)return toast("Wait for the reply first");chats=[];chat=fresh();panel();render();toast("History cleared");});
 return [...(chats.length?[all_]:[]),...chats.filter(c=>c.title.toLowerCase().includes(term)).map(c=>{
  const a=make("article"),title=make("h3",c.title);a.append(title,make("p",c.messages.length+" messages"));
  const act=(label,fn)=>{const b=make("button",label);b.onclick=()=>fn(b);a.append(b);};
  act("Open",()=>{chat=c;show("Chat");});
  act("Rename",()=>{const i=make("input");i.value=c.title;i.maxLength=40;i.setAttribute("aria-label","Chat title");title.replaceWith(i);i.focus();i.onkeydown=e=>{if(e.key==="Enter")i.blur();};i.onblur=()=>{c.title=i.value.trim()||c.title;panel();};});
  act("Export",()=>download(c));
  act("Delete",b=>{if(!b.dataset.sure){b.dataset.sure=1;b.textContent="Press again to delete";return;}chats=chats.filter(x=>x!==c);if(chat===c)chat=fresh();panel();});
  return a;})];}
// Deleting needs a second press, so one stray tap removes nothing.
function confirmPress(button,label,action){
 if(!button.dataset.sure){button.dataset.sure=1;button.textContent="Press again to delete";setTimeout(()=>{delete button.dataset.sure;button.textContent=label;},3000);return;}
 delete button.dataset.sure;button.textContent=label;action();}
function panel(){
 const term=el("search").value.trim().toLowerCase(),has=s=>s.toLowerCase().includes(term);let cards;
 const entries=cats=>KB.filter(k=>(!cats||cats.includes(k.category))&&has((ENTITIES[k.entity]?.name||"")+" "+k.question+" "+k.answer))
  .map(k=>card(ENTITIES[k.entity]?.name||"AI Department",k.answer,k.question,k.sample?"Sample data":""));
 if(view==="History")cards=history(term);
 else if(view==="Explore")cards=TOPICS.filter(t=>has(ENTITIES[t].name)).map(t=>card(ENTITIES[t].name,CAMPUS[t]||"View what CAMBot knows.",ENTITIES[t].name));
 else if(view==="Notices")cards=NOTICES.filter(n=>has(n.title+n.text)).map(n=>card(n.title,n.text,"",n.date));
 else cards=entries(PAGES[view]);
 el("panel").replaceChildren(...(cards.length?cards:[make("p",view==="History"&&!term?"No chats yet.":view==="Notices"&&!term?"No verified notices yet.":"Nothing matches your search.")]));
}
function show(v){view=v;render();if(v!=="Chat"&&v!=="Student Form")panel();window.scrollTo(0,0);}
async function send(q){
 q=q.trim();if(!q||busy)return;busy=true;const c=chat;
 if(!c.messages.length)c.title=q.slice(0,40);c.messages.push({role:"user",text:q});c.ctx.lang=el("lang").value;el("input").value="";save();render();
 el("log").append(make("div","CAMBot is typing…","msg"));
 let text,suggest;
 try{const r=CamEngine.answer(q,c.ctx);text=r.text;suggest=r.suggest;
  if(["fallback","unavailable"].includes(r.intent)){
   if(http){const res=await fetch("/api/ask",{method:"POST",body:JSON.stringify({question:q,history:c.messages.slice(-7,-1).map(m=>({role:m.role,text:m.text}))}),signal:AbortSignal.timeout(35000)});
    if(res.ok){const found=(await res.json()).answer;if(!found.startsWith("I couldn't find"))text=found;}}
   if(window.askAI&&el("ai").getAttribute("aria-pressed")==="true"){const ai=await window.askAI(c.messages);if(ai)text=(r.intent==="unavailable"?text+"\n\n":"")+ai;}
  }
 }catch(e){console.warn(e);text=text||"Something went wrong. Please ask again.";}
 c.messages.push({role:"bot",text,suggest});busy=false;save();render();window.scrollTo(0,document.body.scrollHeight);
}
all("[data-view]").forEach(b=>b.onclick=()=>{el("search").value="";show(b.dataset.view);});
el("composer").onsubmit=e=>{e.preventDefault();send(el("input").value);};
el("new").onclick=()=>{chat=fresh();show("Chat");};
el("clear").onclick=()=>{if(!chat.messages.length)return toast("This chat is already empty");
 confirmPress(el("clear"),"Clear conversation",()=>{if(busy)return toast("Wait for the reply first");chats=chats.filter(c=>c!==chat);chat=fresh();show("Chat");toast("Conversation cleared");});};
el("search").oninput=()=>{if(view==="Chat"||view==="Student Form"){view="Search";render();}panel();};
el("lang").value=store.get("cambot.lang")||"";el("lang").onchange=()=>store.set("cambot.lang",el("lang").value);
el("ai").hidden=!window.askAI;el("ai").onclick=()=>{const on=el("ai").getAttribute("aria-pressed")!=="true";el("ai").setAttribute("aria-pressed",on);el("ai").textContent=on?"AI answers on":"AI answers off";};
el("attach").hidden=!http;
const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
if(Speech){el("voice").hidden=false;el("voice").onclick=()=>{const r=new Speech();r.lang=el("lang").value==="hi"?"hi-IN":"en-IN";
 r.onresult=e=>{el("input").value=e.results[0][0].transcript;el("input").focus();};r.onerror=()=>toast("Microphone isn't available");try{r.start();toast("Listening…");}catch{toast("Microphone isn't available");}};}
if(http)fetch("/api/content").then(r=>r.ok?r.json():[]).then(rows=>rows.forEach(x=>{if(x.kind==="info"&&x.key in CAMPUS)CAMPUS[x.key]=x.text;if(x.kind==="notice")NOTICES.push(x);})).catch(()=>toast("Couldn't load college updates"));
document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();el("search").focus();}if(e.key==="Escape"){el("search").value="";show("Chat");}});
const bot=document.querySelector(".bot3d");document.addEventListener("pointermove",e=>{bot.style.transform=`rotateY(${(e.clientX/innerWidth-.5)*30}deg) rotateX(${(.5-e.clientY/innerHeight)*20}deg)`;});
if(typeof BOTPRESS_SCRIPTS!=="undefined")(function next(i){if(i>=BOTPRESS_SCRIPTS.length)return;const s=make("script");s.src=BOTPRESS_SCRIPTS[i];s.onload=()=>next(i+1);s.onerror=()=>toast("BotPress couldn't load");document.body.append(s);})(0);
render();
})();
