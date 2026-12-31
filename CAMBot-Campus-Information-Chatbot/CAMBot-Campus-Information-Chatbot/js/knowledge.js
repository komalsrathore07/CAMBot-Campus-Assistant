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
 E("dept","Department","department","info","Tell me about the AI department","The Artificial Intelligence department's courses here include Python, Java, Data Structures, DBMS, Operating Systems, Computer Networks, Mathematics, Machine Learning and Deep Learning."));
// ADD VERIFIED INFORMATION HERE. An empty string means "not available yet".
const CAMPUS={fee:"",college:"",cse:"",hod:"",admission:"",syllabus:"",calendar:"",result:"",internship:"",scholarship:"",hostel:"",transport:"",sports:"",event:"",club:"",notice:"",rule:"",contact:""};
const TOPICS={college:["College overview","college"],cse:["CSE department","cse","computer science"],hod:["CSE Head of Department","hod"],fee:["Fee structure","fee","fees"],admission:["Admission and eligibility","admission","eligibility"],
 syllabus:["Syllabus","syllabus"],calendar:["Academic calendar","calendar"],result:["Results","result"],internship:["Internships","internship"],scholarship:["Scholarships","scholarship"],
 hostel:["Hostel","hostel"],transport:["Transport","transport","bus"],sports:["Sports","sport","sports"],event:["Events and workshops","event","seminar","workshop"],
 club:["Student clubs","club"],notice:["Notices","notice","announcement"],rule:["Campus rules","rule","regulation"],contact:["Contacts and offices","contact","office"]};
Object.entries(TOPICS).forEach(([key,[name,...aliases]])=>{ENTITIES[key]={type:"campus",name,aliases};});
// Add real notices only: {title,category,date,text,important}
const NOTICES=[];
// More SAMPLE subjects and campus details. Replace with verified information.
[["java","Java",["java"],"D","Monday and Thursday 12:00, Room 104","object-oriented programming, classes, exceptions and collections"],
 ["dsa","Data Structures",["data structure","dsa"],"E","Tuesday and Friday 09:00, Room 105","arrays, linked lists, stacks, queues, trees, graphs and sorting"],
 ["os","Operating Systems",["operating system","os"],"F","Wednesday 09:00 and Friday 11:00, Room 106","processes, scheduling, deadlocks, memory and file systems"],
 ["cn","Computer Networks",["computer network","network","cn"],"G","Monday 14:00 and Thursday 10:00, Room 107","OSI and TCP/IP models, routing, switching and protocols"],
 ["dl","Deep Learning",["deep learning"],"H","Thursday 14:00, AI Lab 201","neural networks, CNNs, RNNs and training methods"],
 ["maths","Mathematics",["mathematics","maths","math"],"I","Friday 14:00, Room 108","linear algebra, probability, statistics and calculus"]].forEach(([s,name,aliases,f,t,c])=>{
 ENTITIES[s]={type:"subject",name,aliases};
 KB.push(E(s+"-fac","Faculty",s,"faculty",`Who teaches ${name}?`,`${name} is taught by Sample Faculty ${f}.`),
  E(s+"-time","Academic",s,"schedule",`When is the ${name} class?`,`${name}: ${t}.`),
  E(s+"-course","Course",s,"course",`What is covered in ${name}?`,`${name} covers ${c}.`));
});
const sample=t=>"Sample information, not verified: "+t;
Object.assign(CAMPUS,{hostel:sample("separate hostels with shared rooms, mess, Wi-Fi and a study area. Apply through the hostel office."),
 transport:sample("college buses cover main city routes, arriving before 09:30 and leaving after 16:30."),
 sports:sample("cricket, football, volleyball, badminton, chess and table tennis, with an annual sports meet."),
 event:sample("a yearly tech fest, monthly seminars and coding workshops."),
 club:sample("coding, AI, robotics, literary and cultural clubs, open to all students."),
 scholarship:sample("merit and need-based scholarships may be available. Ask the office about eligibility and dates."),
 internship:sample("students are encouraged to intern after the fourth semester, with help from the placement cell."),
 rule:sample("carry your ID card, keep 75% attendance, and keep phones silent in classes and the library."),
 syllabus:sample("Python, Java, Data Structures, DBMS, Operating Systems, Computer Networks, Mathematics, Machine Learning and Deep Learning.")});
if(typeof module!=="undefined")module.exports={KB,ENTITIES,CAMPUS};
