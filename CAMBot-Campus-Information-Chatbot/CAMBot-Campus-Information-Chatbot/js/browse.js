// Section pages, built from the same knowledge base the chatbot uses.
const PAGES={Chat:null,"Explore Campus":null,Departments:["Department"],Academics:["Course","Academic"],Admissions:null,Placements:null,"Campus Facilities":["Facilities"],"Events & Notices":null,FAQs:["FAQ"],
 Courses:["Course"],Faculty:["Faculty"],Timetable:["Academic"],Resources:["Facilities","FAQ","Department"],"Help & Support":null,Settings:null,About:null};
const ICONS=["💬","🧭","🏛","🎓","📝","💼","🏢","📣","❓","📚","👩‍🏫","🗓","🔗","🛟","⚙️","ℹ️"];
const EXPLORE=[["🏛","Departments","Programs and departments","Tell me about the AI department"],["📝","Admissions","Eligibility and process","Admission process"],["📚","Courses","Subjects and syllabus","What is covered in Python?"],
 ["👩‍🏫","Faculty","Who teaches what","Who teaches Python?"],["💼","Placements","Training and placement","Placement opportunities"],["📖","Library","Timings and resources","Library timings"],["🛏","Hostel","Accommodation","Hostel"],
 ["🚌","Transportation","Bus and routes","Transport"],["🔬","Laboratories","Labs and equipment","Where is the AI lab?"],["🏅","Sports","Games and activities","Sports"],["🎪","Events","Seminars and workshops","Events"],["💰","Scholarships","Financial help","Scholarship"]];
let page="Chat";
const make=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
function card(title,text,label,action,tag){const c=make("article");if(tag)c.append(make("em",tag));c.append(make("h3",title),make("p",text));
 if(label){const b=make("button",label);b.onclick=action;c.append(b);}return c;}
const ask=q=>()=>{show("Chat");send(q);};
function list(){
 const term=$("search").value.trim().toLowerCase(),match=s=>s.toLowerCase().includes(term);let cards=[];
 if(PAGES[page])cards=KB.filter(k=>PAGES[page].includes(k.category)&&match((ENTITIES[k.entity]?.name||"")+" "+k.question+" "+k.answer))
  .map(k=>card(ENTITIES[k.entity]?.name||"AI Department",k.answer,"Ask CAMBot",ask(k.question),k.sample?"Sample data, not verified":""));
 else if(page==="Explore Campus")cards=EXPLORE.filter(x=>match(x[1]+" "+x[2])).map(([i,t,d,q])=>card(i+" "+t,d,"View details",ask(q)));
 else if(page==="Admissions")cards=[card("Admission and eligibility",CAMPUS.admission||"Verified admission details have not been added yet.","Ask CAMBot",ask("Admission process"))];
 else if(page==="Placements")cards=[card("Placements",KB.find(k=>k.id==="placement").answer,"Ask CAMBot",ask("Placement opportunities"))];
 else if(page==="Events & Notices")cards=NOTICES.filter(n=>match(n.title+" "+n.text)).map(n=>card((n.important?"❗ ":"")+n.title,n.text,"",null,n.category+" · "+n.date));
 else if(page==="Help & Support")cards=[card("How to ask","Type a question in English or Hinglish. Press Enter to send, Shift+Enter for a new line.","Open chat",()=>show("Chat")),card("Contact",CAMPUS.contact||"College contact details have not been added yet.")];
 else if(page==="About")cards=[card("About CAMBot","A campus assistant prototype. It answers from its knowledge base, which currently includes sample data.")];
 else if(page==="Settings")cards=settings();
 if(page==="Explore Campus"){const sample=make("p","Details come from the knowledge base. Some are sample data or not yet added.");cards.push(sample);}
 $("items").replaceChildren(...cards);
 if(!cards.length)$("items").textContent=page==="Events & Notices"&&!term?"No verified notices have been published yet.":"Nothing matches your search.";
}
function settings(){
 let lang="";try{lang=localStorage.getItem("cambot.lang")||"";}catch{}
 const language=card("Language","Language of the replies.");const sel=make("select");sel.setAttribute("aria-label","Reply language");
 [["","Automatic"],["en","English"],["hinglish","Hinglish"],["hi","Hindi"]].forEach(([v,t])=>{const o=make("option",t);o.value=v;sel.append(o);});sel.value=lang;
 sel.onchange=()=>{try{localStorage.setItem("cambot.lang",sel.value);}catch{}toast("Language saved");};language.append(sel);
 const history=card("Chat history",keeping()?"Chats are kept after you close the page.":"Chats are cleared when you close or refresh the page.",keeping()?"Turn off saving":"Save my chats",()=>{
  try{localStorage.setItem("cambot.keep",keeping()?"0":"1");if(!keeping())localStorage.removeItem(KEY);}catch{}save();list();});
 const profile=read("cambot.student",{});
 const wipe=card("Privacy","Chats and profile details are stored in this browser. AI questions in the online demo are sent to Claude.","Delete all chats",null);
 const b=wipe.querySelector("button");b.onclick=()=>{if(b.dataset.sure){stop();chats=[];current=fresh();save();render();toast("All chats deleted");delete b.dataset.sure;b.textContent="Delete all chats";}else{b.dataset.sure=1;b.textContent="Press again to confirm";}};
 return [card("Profile",profile.name?profile.name+", "+profile.department+", semester "+profile.semester:"No details saved yet.","Edit profile",()=>$("cards").lastElementChild.click()),
  card("Theme","Switch between Light and Night.","Change theme",()=>$("theme").click()),language,history,wipe];
}
function show(name){
 page=name;const chat=name==="Chat";
 $("browse").hidden=chat;$("scroll").hidden=$("form").hidden=!chat;
 [...$("pages").children].forEach(b=>b.setAttribute("aria-current",b.dataset.page===name));
 if(!chat){$("btitle").textContent=name;$("search").value="";list();}closeMenu();
}
Object.keys(PAGES).forEach((n,i)=>{const b=document.createElement("button");b.textContent=ICONS[i]+" "+n;b.dataset.page=n;b.onclick=()=>show(n);$("pages").append(b);});
$("search").oninput=list;
$("new").addEventListener("click",()=>show("Chat"));
$("history").addEventListener("click",e=>{if(e.target.closest(".hrow button:first-child"))show("Chat");});
show("Chat");

// Home screen: Student Form block and requested subjects marked "Coming soon".
const formBlock=document.createElement("button");formBlock.type="button";formBlock.textContent="📝 Student Form";formBlock.onclick=()=>location.href="student.html";$("cards").append(formBlock);
const soonList=document.createElement("div");soonList.id="soonlist";$("cards").after(soonList);
function showSoon(){soonList.replaceChildren(...requested().map(n=>{const item=document.createElement("p");item.append(n+" ",soonBadge());return item;}));}
showSoon();window.addEventListener("pageshow",showSoon);

// Server mode: load information and notices saved by the administrator.
if(location.protocol.startsWith("http"))fetch("/api/content").then(res=>res.ok?res.json():[]).then(rows=>rows.forEach(x=>{
 if(x.kind==="info"&&x.key in CAMPUS)CAMPUS[x.key]=x.text;
 if(x.kind==="notice")NOTICES.push({title:x.title,text:x.text,category:"Notice",date:x.date});
})).catch(()=>toast("Couldn't load the latest college information"));
