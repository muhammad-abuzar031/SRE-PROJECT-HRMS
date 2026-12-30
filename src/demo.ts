export const roles = ['System Administrator', 'HR Manager', 'HR Officer', 'Employee', 'Line Manager', 'Payroll Officer', 'Recruiter', 'Job Applicant'] as const
export type Role = typeof roles[number]
export const departments = ['Engineering', 'Human Resources', 'Finance', 'Operations', 'Marketing', 'Sales']
export const stages = ['Applied', 'Shortlisted', 'Interview', 'Offered', 'Rejected']
export const leaveTypes = ['Annual', 'Sick', 'Casual']
export const entitlement = [20, 10, 8]
export const dateKey = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`
export const offsetDate = (offset: number) => { const d = new Date(); d.setDate(d.getDate()+offset); return dateKey(d) }
export const month = dateKey().slice(0,7)
export const days = (start: string, end: string) => Math.round((Date.parse(end)-Date.parse(start))/86400000)+1
export const shortDate = (d: string) => d ? new Date(d.length === 10 ? `${d}T12:00:00` : d).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}) : '—'
export const money = (n: number) => `PKR ${n.toLocaleString('en-PK',{maximumFractionDigits:0})}`
export const id = (prefix: string) => `${prefix}-${crypto.randomUUID().slice(0,8).toUpperCase()}`
export const names = ['Ayesha Khan','Ahmed Raza','Fatima Ali','Bilal Ahmed','Sara Malik','Hamza Tariq','Mahnoor Shah','Usman Iqbal','Hira Siddiqui','Omar Farooq','Zainab Abbas','Hassan Javed','Sana Qureshi','Ali Haider','Mariam Aslam','Danish Saeed','Noor Fatima','Fahad Mirza','Iqra Yousaf','Saad Nadeem','Rabia Akhtar','Asad Rehman','Amna Noor','Talha Junaid','Misha Sheikh']
export type Person = {id:string; name:string; department:string; title:string; email:string; phone:string; manager:string; status:string; joined:string; shift:string; history?:string}
export type Attendance = {id:string; person:string; date:string; start:string; end:string; status:string}
export type Request = {id:string; person:string; type:string; start:string; end:string; reason:string; status:string; comment:string}
export type Salary = {person:string; basic:number; allowance:number; overtime:number; deduction:number}
export type Payroll = {id:string; period:string; status:string; salaries:Salary[]}
export type Job = {id:string; title:string; department:string; deadline:string; description:string; status:string}
export type Candidate = {id:string; job:string; name:string; email:string; phone:string; education:string; experience:string; resume:string; stage:string; interview:string; interviewStatus?:string; draft?:string}
export type Goal = {id:string; person:string; title:string; deadline:string; status:string; assessment:string; rating:number; feedback:string}
export const gross = (s: Salary) => s.basic+s.allowance+s.overtime
export const net = (s: Salary) => gross(s)-s.deduction
const titles = ['Software Engineer','HR Specialist','Finance Analyst','Operations Associate','Marketing Executive','Sales Executive']
export function seed() {
  const people:Person[] = Array.from({length:50},(_,i)=>{
    const name = i < 25 ? names[i] : `${names[i-25].split(' ')[0]} ${names[(i-17)%25].split(' ')[1]}`
    return {id:`EMP-${String(i+1).padStart(3,'0')}`,name,department:departments[i%6],title:i===0?'HR Manager':titles[i%6],email:`${name.toLowerCase().replaceAll(' ','.')}@peopleops.pk`,phone:`+92 300 ${7654300+i}`,manager:i===0?'—':'Ayesha Khan',status:i>=47?'Inactive':'Active',joined:offsetDate(-30-i*15),shift:'General Shift',...(i===0?{department:'Human Resources'}:{})}
  })
  const attendance:Attendance[] = Array.from({length:100},(_,i)=>{
    const date=offsetDate(i<47?0:-1-Math.floor((i-47)/12)); const status=i===1||i===2||i===3?'On Leave':i===4||i===5?'Absent':'Present'
    const hour=i%9===0?'09:18':'09:00'
    return {id:`AT-${i+1}`,person:people[i%47].id,date,status,start:status==='Present'?`${date}T${hour}:00`:'',end:status==='Present'?`${date}T17:00:00`:''}
  })
  const leaves:Request[]=Array.from({length:20},(_,i)=>({id:`LV-${101+i}`,person:people[(i+1)%50].id,type:leaveTypes[i%3],start:offsetDate(i<6?i+1:-i-2),end:offsetDate(i<6?i+2:-i-1),reason:['Family commitments','Medical appointment','Personal commitments'][i%3],status:i<6?'Pending':i<17?'Approved':'Rejected',comment:i<6?'':'Reviewed by HR'}))
  const payroll:Payroll[]=Array.from({length:12},(_,i)=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-i);return {id:`PAY-${i+1}`,period:dateKey(d).slice(0,7),status:i===0?'Draft':i===1?'Submitted':'Approved',salaries:people.filter(p=>p.status==='Active').map((p,k)=>({person:p.id,basic:85000+(k%12)*7500,allowance:15000+(k%6)*1500,overtime:k%3*2500,deduction:4500+k%6*1200}))}})
  const jobs:Job[]=Array.from({length:10},(_,i)=>({id:`JOB-${i+1}`,title:[...titles,'Product Designer','Talent Acquisition Officer','Accounts Officer','Office Coordinator'][i],department:departments[i%6],deadline:offsetDate(14+i),description:'Join our Lahore team and help deliver high-quality work across a growing organization. This is a full-time hybrid position.',status:i<8?'Published':i===8?'Draft':'Closed'}))
  const candidates:Candidate[]=Array.from({length:30},(_,i)=>({id:`APP-${i+1}`,job:jobs[i%8].id,name:names[(i+7)%25],email:`candidate${i+1}@example.com`,phone:`0300 ${1234567+i}`,education:'Bachelor’s degree',experience:`${i%5+1} years`,resume:'Resume-demo.pdf',stage:stages[i%5],interview:'',interviewStatus:''}))
  const goals:Goal[]=Array.from({length:8},(_,i)=>({id:`GOAL-${i+1}`,person:people[i+3].id,title:['Improve onboarding documentation','Complete quarterly training','Reduce ticket response times','Deliver departmental scorecard'][i%4],deadline:offsetDate(25+i),status:i<2?'Completed':'Assigned',assessment:i<2?'All milestones were delivered on schedule.':'',rating:i<2?4:0,feedback:i<2?'Good progress and clear documentation.':''}))
  return {people,departments:[...departments],attendance,leaves,payroll,jobs,candidates,goals,
    corrections:[] as Request[],
    shifts:[{id:'SHIFT-1',name:'General Shift',start:'09:00',end:'17:00',days:'Mon–Fri'},{id:'SHIFT-2',name:'Evening Shift',start:'13:00',end:'21:00',days:'Mon–Fri'}],
    cycles:[{id:'CYCLE-1',title:'Quarterly Performance Review',end:offsetDate(30),status:'Active'}],
    announcements:[{id:'ANN-1',title:'Quarterly all-hands meeting',body:'Join us in the Lahore office for a review of quarterly milestones and what comes next.',audience:'Everyone',date:offsetDate(-1),status:'Published'},{id:'ANN-2',title:'Updated employee handbook',body:'The revised handbook is available in Employee Self-Service under My Documents.',audience:'Everyone',date:offsetDate(-3),status:'Published'}],
    notifications:[{id:'NT-1',title:'New leave request',body:'Ahmed Raza submitted an annual leave request.',date:new Date().toISOString(),read:false,view:'leave',audience:'HR Manager'},{id:'NT-2',title:'Payroll ready for review',body:'A payroll period was submitted for approval.',date:new Date().toISOString(),read:false,view:'payroll',audience:'HR Manager'},{id:'NT-3',title:'Welcome to PeopleOps',body:'Explore your HR workspace using the demo role switcher.',date:new Date().toISOString(),read:false,view:'dashboard',audience:'Everyone'}],
    tickets:[{id:'TK-1',person:'EMP-004',category:'Documents',description:'Requesting an employment verification letter.',status:'Open'}],
    accounts:roles.map((role,i)=>({id:`USR-${i+1}`,name:i===3?'Bilal Ahmed':names[i],role,email:['admin','hr.manager','hr.officer','employee','manager','payroll','recruiter','applicant'][i]+'@peopleops.pk',active:true})),
    audit:[] as {id:string;user:string;action:string;date:string;record:string;details:string}[],
    company:'PeopleOps Technologies',dark:false}
}
export type Demo = ReturnType<typeof seed>
const key = 'peopleops-workspace-v1'
export const demoService = {
  load():Demo { try {const raw=localStorage.getItem(key);return raw?JSON.parse(raw):seed()} catch {return seed()} },
  save(data:Demo) {try {localStorage.setItem(key,JSON.stringify(data))} catch {/* demo still works in memory */}},
}
export function saveFile(name:string,text:string,type='text/plain') {
  const url=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
}
export const csv = (rows:(string|number)[][]) => rows.map(r=>r.map(v=>`"${String(v).replaceAll('"','""')}"`).join(',')).join('\r\n')
