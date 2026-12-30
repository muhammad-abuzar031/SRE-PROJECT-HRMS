import { type Demo, type Role, type Person, type Request, dateKey, days, id, leaveTypes, entitlement, roles } from './demo'
import { type DialogData, type Field } from './ui'
import { UsersRound, LayoutDashboard, CalendarCheck2, CalendarDays, Wallet, BriefcaseBusiness, Target, ContactRound, ChartNoAxesCombined, Bell, Settings, ShieldCheck } from 'lucide-react'

export const me='EMP-004'
export const navigation=[
  {key:'dashboard', label:'Dashboard',pid:'PID-03',icon:LayoutDashboard,group:'WORKSPACE',access:roles.filter(r=>r!=='Job Applicant')},
  {key:'employees',label:'Employees',pid:'PID-04',icon:UsersRound,group:'WORKSPACE',access:['HR Manager','HR Officer']},
  {key:'attendance',label:'Attendance',pid:'PID-07',icon:CalendarCheck2,group:'WORKSPACE',access:['HR Manager','HR Officer','Employee','Line Manager']},
  {key:'leave',label:'Leave Management',pid:'PID-10',icon:CalendarDays,group:'WORKSPACE',access:['HR Manager','HR Officer','Employee','Line Manager']},
  {key:'payroll',label:'Payroll',pid:'PID-11',icon:Wallet,group:'MANAGEMENT',access:['HR Manager','Payroll Officer','Employee']},
  {key:'recruitment',label:'Recruitment',pid:'PID-13',icon:BriefcaseBusiness,group:'MANAGEMENT',access:['HR Manager','HR Officer','Recruiter']},
  {key:'careers',label:'Career Portal',pid:'PID-21',icon:BriefcaseBusiness,group:'WORKSPACE',access:['Job Applicant']},
  {key:'performance',label:'Performance',pid:'PID-15',icon:Target,group:'MANAGEMENT',access:['HR Manager','Line Manager','Employee']},
  {key:'self',label:'Employee Self-Service',pid:'PID-16',icon:ContactRound,group:'MANAGEMENT',access:['Employee','HR Officer','HR Manager']},
  {key:'reports',label:'Reports & Analytics',pid:'PID-18',icon:ChartNoAxesCombined,group:'MANAGEMENT',access:['HR Manager','System Administrator']},
  {key:'notifications',label:'Notifications',pid:'PID-17',icon:Bell,group:'SYSTEM',access:roles.filter(r=>r!=='Job Applicant')},
  {key:'users',label:'User Management',pid:'PID-19',icon:ShieldCheck,group:'SYSTEM',access:['System Administrator']},
  {key:'settings',label:'Settings',pid:'PID-20',icon:Settings,group:'SYSTEM',access:roles.filter(r=>r!=='Job Applicant')},
]
export const extraPids=[['PID-01','Login'],['PID-02','Employee dashboard'],['PID-05','Employee registration'],['PID-06','Employee profile'],['PID-08','Attendance correction'],['PID-09','Leave application'],['PID-12','Employee payslip'],['PID-14','Candidate pipeline'],['PID-22','Forgot password'],['PID-23','Reset password'],['PID-24','Account activation'],['PID-25','Audit logs'],['PID-26','Department management'],['PID-27','Organization chart'],['PID-28','Employee exit'],['PID-29','Shifts'],['PID-30','Leave calendar'],['PID-31','Candidate application'],['PID-32','Interview scheduling'],['PID-33','Onboarding'],['PID-34','Employee assessment'],['PID-35','Announcements'],['PID-36','HR helpdesk'],['PID-37','Employee calendar']]
export const descriptions:Record<string,string>={employees:'Manage personnel records, teams, and employee profiles.',attendance:'Track working hours, shift schedules, and attendance corrections.',leave:'Manage time off, balances, and approval requests.',payroll:'Review salary components, payroll periods, and payslips.',recruitment:'Manage vacancies, applications, interviews, and onboarding.',careers:'Explore open roles at PeopleOps Technologies in Lahore, Pakistan.',performance:'Manage goals, review cycles, and employee evaluations.',self:'Access employee information, documents, and HR support.',reports:'Explore workforce metrics and export operational reports.',notifications:'Stay up to date with activity and company announcements.',users:'Manage demo accounts, assigned roles, and audit activity.',settings:'Manage workspace preferences and prototype documentation.'}
export type Workspace = {data:Demo;role:Role;edit:(dialog:DialogData)=>void;change:(mutate:(d:Demo)=>void,message:string,record?:string)=>void;go:(view:string)=>void;reset:()=>void}
export function inform(d:Demo,title:string,body:string,view:string,audience:string) {d.notifications.unshift({id:id('NT'),title,body,view,audience,date:new Date().toISOString(),read:false})}
export const f=(name:string,label:string,value?:string|number,type?:string,options?:string[]):Field=>({name,label,value,type,options})
export const opts=(name:string,label:string,options:string[],value?:string)=>f(name,label,value,undefined,options)
export const personName=(d:Demo,key:string)=>d.people.find(p=>p.id===key)?.name??key
export function employeeForm(w:Workspace,person?:Person,draft?:{name:string;email:string;phone:string;candidate:string}) {
  w.edit({title:person?'Edit employee':'Add employee',pid:'PID-05',subtitle:'Complete the employee’s contact and employment details.',submit:person?'Save employee':'Add employee', fields:[
    f('name','Full name',person?.name??draft?.name),f('email','Work email',person?.email??draft?.email,'email'),f('phone','Phone',person?.phone??draft?.phone,'tel'),opts('department','Department',w.data.departments,person?.department),f('title','Designation',person?.title),opts('manager','Reporting manager',['—',...w.data.people.filter(p=>p.id!==person?.id&&p.status==='Active').map(p=>p.name)],person?.manager??'Ayesha Khan'),opts('status','Employment status',['Active','Inactive'],person?.status),f('joined','Joining date',person?.joined??dateKey(),'date'),opts('shift','Shift',w.data.shifts.map(s=>s.name),person?.shift)
  ],onSave:v=>{if(!v.name.trim()||!v.title.trim())return 'Enter a name and designation.';if(w.data.people.some(p=>p.id!==person?.id&&p.email.toLowerCase()===v.email.toLowerCase()))return 'An employee with this email already exists.';const key=person?.id??id('EMP');w.change(d=>{const p:Person={...person,id:key,name:v.name.trim(),email:v.email.trim(),phone:v.phone,department:v.department,title:v.title,manager:v.manager,status:v.status,joined:v.joined,shift:v.shift};d.people=person?d.people.map(x=>x.id===person.id?p:x):[p,...d.people];if(draft)d.candidates=d.candidates.map(c=>c.id===draft.candidate?{...c,draft:`Registered · ${key}`}:c)},person?'Employee updated':'Employee added',key)}})
}
export function leaveForm(w:Workspace) {
  w.edit({title:'Apply for leave',pid:'PID-09',submit:'Submit request',fields:[opts('type','Leave type',leaveTypes),{...f('start','Start date',dateKey(),'date'),min:dateKey()},{...f('end','End date',dateKey(),'date'),min:dateKey()},f('reason','Reason','','textarea')],preview:v=>`Duration: ${Math.max(0,days(v.start,v.end))||0} day(s)`,onSave:v=>{
    const n=days(v.start,v.end);if(n<1)return 'End date must be on or after the start date.'
    if(w.data.leaves.some(l=>l.person===me&&l.status!=='Rejected'&&l.start<=v.end&&l.end>=v.start))return 'There is already a request covering these dates.'
    const used=w.data.leaves.filter(l=>l.person===me&&l.type===v.type&&l.status!=='Rejected').reduce((sum,l)=>sum+days(l.start,l.end),0)
    if(n+used>entitlement[leaveTypes.indexOf(v.type)])return 'This request exceeds your available balance.'
    const key=id('LV');w.change(d=>{d.leaves.unshift({id:key,person:me,type:v.type,start:v.start,end:v.end,reason:v.reason,status:'Pending',comment:''});for(const role of ['Line Manager','HR Manager','HR Officer'])inform(d,'New leave request',`${personName(d,me)} requested ${n} day(s) of ${v.type.toLowerCase()} leave.`,'leave',role)},'Leave request submitted',key)
  }})
}
export function review(w:Workspace,request:Request,collection:'leaves'|'corrections',status:'Approved'|'Rejected') {
  w.edit({title:`${status==='Approved'?'Approve':'Reject'} ${collection==='leaves'?'leave':'correction'} request`,subtitle:`${request.id} · ${personName(w.data,request.person)}`,submit:status==='Approved'?'Approve request':'Reject request',fields:[{...f('comment',status==='Rejected'?'Rejection reason':'Review comment','','textarea'),required:status==='Rejected'}],onSave:v=>{
    w.change(d=>{d[collection]=d[collection].map(r=>r.id===request.id?{...r,status,comment:[w.role,v.comment.trim()].filter(Boolean).join(' · ')}:r);if(collection==='corrections'&&status==='Approved'){const row=d.attendance.find(a=>a.person===request.person&&a.date===request.start);const update={id:row?.id??id('AT'),person:request.person,date:request.start,start:`${request.start}T${request.end.split('/')[0]}:00`,end:`${request.start}T${request.end.split('/')[1]}:00`,status:'Present'};d.attendance=row?d.attendance.map(a=>a.id===row.id?update:a):[update,...d.attendance]}if(request.person===me)inform(d,`${collection==='leaves'?'Leave':'Attendance correction'} ${status.toLowerCase()}`,`${request.id} was ${status.toLowerCase()}. ${v.comment}`,collection==='leaves'?'leave':'attendance','Employee')},`Request ${status.toLowerCase()}`,request.id)
  }})
}
