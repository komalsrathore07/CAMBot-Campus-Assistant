// Requested subjects, shared by the student form and the Courses page.
const AVAILABLE=["Python","Java","Data Structures","DBMS","Operating Systems","Computer Networks","Mathematics","Machine Learning","Deep Learning"];
// "Coming soon" subjects last only until the page is refreshed.
const SUBJECTS="cambot.subjects";
try{localStorage.removeItem(SUBJECTS);if(performance.getEntriesByType("navigation")[0]?.type==="reload")sessionStorage.removeItem(SUBJECTS);}catch{}
function saveSubjects(list){try{sessionStorage.setItem(SUBJECTS,JSON.stringify(list));return true;}catch{return false;}}
function read(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}}
function requested(){let list=[];try{list=JSON.parse(sessionStorage.getItem(SUBJECTS))||[];}catch{}return Array.isArray(list)?list.filter(s=>typeof s==="string"):[];}
function soonBadge(){const b=document.createElement("span");b.className="soon";b.textContent="⏳ Coming soon";return b;}
