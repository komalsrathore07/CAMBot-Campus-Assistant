const $=id=>document.getElementById(id),form=$("student");
const say=t=>$("status").textContent=t;
function write(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true;}catch{say("This browser can't save data.");return false;}}
// Big "Coming soon" message, shown for 2 seconds.
function popup(){const p=document.createElement("div");p.className="soonpop";p.textContent="⏳ Coming soon";(form.closest("dialog")||document.body).append(p);setTimeout(()=>p.remove(),2000);}
function list(){
 const row=(name,soon)=>{const li=document.createElement("li");li.append(name,soon?soonBadge():"Available");return li;};
 $("subjects").replaceChildren(...AVAILABLE.map(n=>row(n,false)),...requested().map(n=>row(n,true)));
}
form.onsubmit=e=>{e.preventDefault();if(write("cambot.student",Object.fromEntries(new FormData(form))))say("Details saved.");};
$("remove").onclick=()=>{try{localStorage.removeItem("cambot.student");}catch{}form.reset();say("Your details were deleted.");};
$("add").onsubmit=e=>{e.preventDefault();
 const name=$("subject").value.trim().replace(/\s+/g," ");if(!name)return say("Enter a subject name.");
 if([...AVAILABLE,...requested()].some(s=>s.toLowerCase()===name.toLowerCase()))return say("That subject is already listed.");
 if(saveSubjects([...requested(),name])){$("subject").value="";list();popup();say(name+" added as coming soon.");}
};
Object.entries(read("cambot.student",{})||{}).forEach(([k,v])=>{const field=form.elements.namedItem(k);if(field)field.value=v;});
document.documentElement.dataset.theme=(()=>{try{return localStorage.getItem("cambot.theme")||(new Date().getHours()>=6&&new Date().getHours()<19?"light":"dark");}catch{return "light";}})();
list();
