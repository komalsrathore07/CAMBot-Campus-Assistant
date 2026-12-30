// Replace SAMPLE entries with verified data, then set sample:false. Add a department by adding entries.
const E=(id,category,entity,intent,question,answer,sample=true)=>({id,department:"AI",category,topic:entity,entity,intent,question,answer,keywords:[entity,intent],sample});
const ENTITIES={
 python:{type:"subject",name:"Python",aliases:["python"]},
 ml:{type:"subject",name:"Machine Learning",aliases:["machine learning","ml"]},
 dbms:{type:"subject",name:"DBMS",aliases:["dbms","database","database management system"]},
 library:{type:"topic",name:"Library",aliases:["library"]},
 lab:{type:"topic",name:"AI Lab",aliases:["lab","laboratory","ai lab"]},
 exam:{type:"topic",name:"Exams",aliases:["exam","examination"]},
 placement:{type:"topic",name:"Placements",aliases:["placement"]},
 attendance:{type:"topic",name:"Attendance",aliases:["attendance"]}
};
const KB=[];
[["python","A","Monday 10:00, Room 101","programming basics, data structures and libraries"],
 ["ml","B","Tuesday 11:00, Room 102","supervised and unsupervised learning"],
 ["dbms","C","Wednesday 12:00, Room 103","data models, SQL and normalisation"]].forEach(([s,f,t,c])=>{
 const n=ENTITIES[s].name;
 KB.push(E(s+"-fac","Faculty",s,"faculty",`Who teaches ${n}?`,`${n} is taught by Sample Faculty ${f}.`),
  E(s+"-time","Academic",s,"schedule",`When is the ${n} class?`,`${n}: ${t}.`),
  E(s+"-course","Course",s,"course",`What is covered in ${n}?`,`${n} covers ${c}.`));
});
KB.push(E("library","Facilities","library","info","What are the library timings?","The library is open 9:00 to 17:00."),
 E("lab","Facilities","lab","info","Where is the AI lab?","The AI Lab is in Room 201."),
 E("exam","FAQ","exam","info","When are the exams?","Exam dates are announced on the department notice board."),
 E("attendance","FAQ","attendance","info","What is the attendance rule?","The minimum attendance is 75%."),
 E("placement","Academic","placement","info","Placement opportunities","Verified placement information has not been added yet. Please check with the department or placement office.",false),
 E("dept","Department","department","info","Tell me about the AI department","The Artificial Intelligence department's courses here include Python, Machine Learning and DBMS."));
// ADD VERIFIED INFORMATION HERE. An empty string means "not available yet".
const CAMPUS={fee:"",college:"",cse:"",hod:"",admission:"",syllabus:"",calendar:"",result:"",internship:"",scholarship:"",hostel:"",transport:"",sports:"",event:"",club:"",notice:"",rule:"",contact:""};
const TOPICS={college:["College overview","college"],cse:["CSE department","cse","computer science"],hod:["CSE Head of Department","hod"],fee:["Fee structure","fee","fees"],admission:["Admission and eligibility","admission","eligibility"],
 syllabus:["Syllabus","syllabus"],calendar:["Academic calendar","calendar"],result:["Results","result"],internship:["Internships","internship"],scholarship:["Scholarships","scholarship"],
 hostel:["Hostel","hostel"],transport:["Transport","transport","bus"],sports:["Sports","sport","sports"],event:["Events and workshops","event","seminar","workshop"],
 club:["Student clubs","club"],notice:["Notices","notice","announcement"],rule:["Campus rules","rule","regulation"],contact:["Contacts and offices","contact","office"]};
Object.entries(TOPICS).forEach(([key,[name,...aliases]])=>{ENTITIES[key]={type:"campus",name,aliases};});
// Add real notices only: {title,category,date,text,important}
const NOTICES=[];
if(typeof module!=="undefined")module.exports={KB,ENTITIES,CAMPUS};
