(function(root){
const data=typeof module!=="undefined"?require("./knowledge.js"):{KB,ENTITIES,CAMPUS};
const INTENTS={
 faculty:"teach teaches teacher faculty professor sir madam instructor lecturer",
 schedule:"when time timing timings schedule timetable class lecture day",
 course:"course subject syllabus cover covered covers topics learn",
 department:"department dept ai artificial intelligence branch",
 greet:"hi hello hey namaste",
 thanks:"thanks thank bye"};
const STOP="ke baare bare mein me batao bataiye kya hai hain ki ka ko liye se hoti hota aur process requirement taught its there kitne khulta khulti khulti band tak kis structure opportunities opportunity a an the is are am was be of for in on at to me my our i we you do does can could would please tell about who whom what where which how it its this that and also give show know want need information info detail details rule open hour minimum".split(" ");
const SYN={baje:"timing","लाइब्रेरी":"library","कितने":"kitne","बजे":"timing","खुलती":"khulti","खुलता":"khulta","विभाग":"department","फीस":"fee","शुल्क":"fee","का":"ka","की":"ki",kaun:"who",kab:"when",kahan:"where",padhata:"teaches",padhate:"teaches",padhati:"teaches",samay:"timing",pustakalaya:"library","पुस्तकालय":"library","छात्रावास":"hostel","प्रवेश":"admission","परीक्षा":"exam","कब":"when","कौन":"who","है":"hai","के":"ke","बारे":"baare","में":"mein","बताओ":"batao","क्या":"kya"};
const words=s=>s.split(" ");
const VOCAB=new Set([...STOP,...Object.values(INTENTS).flatMap(words),...Object.values(data.ENTITIES).flatMap(e=>e.aliases.flatMap(words))]);
const oneEdit=(a,b)=>{if(Math.abs(a.length-b.length)>1)return false;let i=0;while(i<a.length&&a[i]===b[i])i++;
 return (a.length===b.length&&a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2))||a.slice(i+1)===b.slice(i+1)||a.slice(i+1)===b.slice(i)||a.slice(i)===b.slice(i+1)};
function normalize(text){
 return text.toLowerCase().replace(/[^\p{L}\p{M}\p{N} ]/gu," ").split(/\s+/).filter(Boolean).map(t=>{
  t=SYN[t]||t;
  if(VOCAB.has(t))return t;
  if(t.endsWith("s")&&VOCAB.has(t.slice(0,-1)))return t.slice(0,-1);
  return (t.length>=5&&[...VOCAB].find(v=>v.length>=5&&oneEdit(t,v)))||t;});
}
const HELP="I can help with faculty, class timings and courses for "+Object.values(data.ENTITIES).filter(x=>x.type==="subject").map(x=>x.name).join(", ")+", plus campus facilities, exams and attendance.";
const reply=(text,intent,entity)=>({text,intent,entity});
function core(input,ctx={}){
 const tokens=normalize(input||"");
 if(!tokens.length&&!(input||"").trim())return reply("Type a question to get started. "+HELP,"empty");
 if(!tokens.length||tokens.some(t=>!VOCAB.has(t)))return reply("I don't have verified information about that. Please check with the department office.\n"+HELP,"fallback");
 const text=" "+tokens.join(" ")+" ";
 const found=Object.keys(data.ENTITIES).filter(k=>data.ENTITIES[k].aliases.some(a=>text.includes(" "+a+" ")));
 const scores=Object.entries(INTENTS).map(([k,v])=>[k,tokens.filter(t=>words(v).includes(t)).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);
 let intent=scores.length?scores[0][0]:null;
 if(found.length>1&&found.includes("rule"))found.splice(found.indexOf("rule"),1);
 const subjects=found.filter(k=>data.ENTITIES[k].type==="subject");
 if(subjects.length>1)return reply("Let's take one subject at a time. Which one first?","clarify");
 if(subjects.length&&found.includes("lab"))return reply("I don't have verified lab timings or details for individual subjects. Please check with the department office.","fallback");
 const rank=k=>k==="fee"?0:k==="cse"?2:1;
 const campus=found.filter(k=>data.ENTITIES[k].type==="campus").sort((a,b)=>rank(a)-rank(b))[0];
 if(found.includes("cse"))ctx.dept="cse";
 const askDept=ctx.dept==="cse"&&!subjects.length&&!found.length&&["faculty","course","schedule"].includes(intent);
 if(askDept||(campus&&!subjects.length)){
  const key=askDept?"cse":campus;if(key==="cse")ctx.dept="cse";ctx.entity=key;
  const label=data.ENTITIES[key].name+(askDept?" "+intent:"");
  const info=!askDept&&data.CAMPUS[key];
  return info?reply(info,"info",key):{...reply(label,"unavailable",key),text:label};
 }
 let entity=subjects[0]||found[0];
 if(!entity){
  if(intent==="greet")return reply("Hello! "+HELP,intent);
  if(intent==="thanks")return reply("You're welcome. Ask again any time.",intent);
  if(intent==="department"){entity="department";intent="info";}
  else if(/ (it|its|that|this) /.test(text)||/^ (and|what about) /.test(text)||intent) entity=ctx.entity;
 }
 const type=data.ENTITIES[entity]?.type;
 if(type==="topic"||entity==="department")intent="info";
 else if(type==="subject"){
  if(!["faculty","schedule","course"].includes(intent))intent=ctx.intent&&ctx.intent!=="info"?ctx.intent:"course";
 }else if(["faculty","schedule","course"].includes(intent)){
  ctx.intent=intent;return reply("Which subject do you mean? For example Python, Java, DBMS or Operating Systems.","clarify");
 }
 const hit=data.KB.find(k=>k.entity===entity&&k.intent===intent);
 if(!hit)return reply("I'm not sure what you mean. "+HELP,"fallback");
 ctx.entity=entity;ctx.intent=intent;
 return reply(hit.answer+(hit.sample?"\n(Sample data, not yet verified)":""),intent,entity);
}
const SAY={en:t=>`Verified information about **${t}** has not been added yet. Please check with the college office.`,
 hinglish:t=>`**${t}** ki verified jaankari abhi add nahi hui hai. Kripya college office se confirm karein.`,
 hi:t=>`**${t}** की सत्यापित जानकारी अभी उपलब्ध नहीं है। कृपया कॉलेज कार्यालय से पता करें।`};
const language=s=>/[\u0900-\u097F]/.test(s)?"hi":/\b(kya|kaun|kab|kahan|hai|hain|ke|ki|ka|batao)\b/i.test(s)?"hinglish":"en";
function suggestions(entity,ctx){
 if(data.ENTITIES[entity]?.type==="subject"){const n=data.ENTITIES[entity].name;return [`Who teaches ${n}?`,`When is the ${n} class?`,`What is covered in ${n}?`];}
 if(ctx.dept==="cse")return ["Who is the HOD?","What about faculty?","Placement opportunities"];
 return ["Tell me about the AI department","Library timings","What is the attendance rule?"];
}
function answer(input,ctx={}){
 input=(input||"").replace(/\bwho taught\b/i,"who teaches");
 const lang=ctx.lang||language(input||""),parts=(input||"").split("?").filter(p=>p.trim());
 let all=(parts.length>1?parts:[input]).map(p=>core(p,ctx));
 const out=all.map(r=>{
  if(r.intent==="unavailable")return SAY[lang](r.text);
  if(r.entity==="department"){ctx.dept="ai";return "## AI department\n"+data.KB.filter(k=>["dept","lab","python-fac","ml-fac","dbms-fac"].includes(k.id)).map(k=>"- "+k.answer).join("\n")+"\n(Includes sample data, not yet verified)";}
  if(lang==="en"||!r.entity)return r.text;
  return (lang==="hi"?"उपलब्ध जानकारी (अंग्रेज़ी में):\n":"Ye jaankari mili hai:\n")+r.text;});
 const last=all[all.length-1];
 return {...last,text:out.join("\n\n"),suggest:suggestions(last.entity,ctx)};
}
const api={answer,normalize};
if(typeof module!=="undefined")module.exports=api;else root.CamEngine=api;
})(this);
