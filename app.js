/* VR Tech Solutions enterprise portal. Supabase RLS/server-side workflows are the security boundary. */
const SUPABASE_URL="https://ugpqkphnwivnecmjnljo.supabase.co";
const SUPABASE_ANON_KEY="sb_publishable_F9ecHqri0HHV5CmUA6jZpQ_FCWjTQo0";
let sb=null,currentUser=null,currentRole="staff",activeUserId=null,activationTask=null;
const $=id=>document.getElementById(id),esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money=v=>"₹"+Number(v||0).toLocaleString("en-IN",{maximumFractionDigits:2});
const tables={customers:"customers",enquiries:"enquiries",projects:"projects",finance:"transactions",staff:"staff",invoices:"invoices",tickets:"support_tickets",approvals:"approval_requests",audit:"audit_logs"};
const info={workManagement:["Work Management","Create workers and assign tasks with owner-controlled access"],myTasks:["My Assigned Work","View and update only the work assigned to your account"],dashboard:["Executive Dashboard","Company performance and operational health"],portfolio:["Projects & System Health","Company websites, apps, source links and health reports"],crm:["CRM Overview","Customer relationships, leads, and conversion funnel"],customers:["Customers","Manage customer accounts"],enquiries:["Enquiries","Track leads and follow-ups"],projects:["Projects","Manage projects and delivery"],pipeline:["Project Pipeline","Track delivery stages"],finance:["Finance","Track company income and expenses"],staff:["Employee Management","Manage employee records"],invoices:["Invoices","Track payments and balances"],sales:["Sales Reports","Revenue and invoice performance"],reports:["Business Reports","Export company performance reports"],approvals:["Approval Workflow","Submit and review company requests"],audit:["Audit Logs","Review administrative events"],access:["Roles & Access","Review account permissions"],tickets:["Support Center","Customer service tickets and priorities"],team:["Team Performance","Team operational overview"],compliance:["Compliance Center","Review policy and control records"],development:["Development Tracker","Track project progress, milestones and next development actions"],alerts:["Error & Alert Center","Review confirmed service issues and operational alerts"],securityCenter:["Security Center","Review sign-in context, roles and available audit evidence"]};
const rolePages={super_admin:Object.keys(info),admin:Object.keys(info).filter(p=>p!=="access"),manager:["dashboard","portfolio","alerts","crm","customers","enquiries","projects","pipeline","staff","team","workManagement","myTasks","development","reports","sales","approvals","tickets"],finance:["dashboard","alerts","finance","invoices","reports","sales","approvals"],staff:["dashboard","portfolio","alerts","crm","customers","enquiries","projects","pipeline","reports","sales","tickets"],worker:["myTasks"]};
function installStyle(){const s=document.createElement("style");s.textContent=`.board{display:grid;grid-template-columns:repeat(4,minmax(205px,1fr));gap:12px;overflow:auto}.board-column{min-height:180px;padding:12px;background:#111827;border:1px solid #293248;border-radius:10px}.board-column h3{margin:0 0 10px;color:#cbd2e0;font-size:12px}.board-count{float:right;color:#929bb0}.board-card{margin:8px 0;padding:12px;border:1px solid #303a50;border-radius:9px;background:#1a2333;cursor:grab}.board-card strong,.board-card small{display:block}.board-card strong{color:#e7eaf3;font-size:11px}.board-card small{margin-top:6px;color:#98a3b8;font-size:9px}.board-column.drag-over{border-color:#8b83ff;background:#1b1b38}.chart-svg{width:100%;height:auto;min-height:190px}.chart-line{stroke-dasharray:1200;stroke-dashoffset:1200;animation:drawLine 1.4s ease forwards}.chart-point{animation:popIn .35s ease both}.chart-bar{transform-box:fill-box;transform-origin:bottom;animation:growBar .65s ease both}.notice-list{display:grid;gap:8px}.notice-row{padding:11px;border:1px solid #303a50;border-radius:8px;background:#182132;color:#cbd2e0;font-size:11px}.notice-row strong{color:#f3c86a}.metric-row{display:flex;flex-wrap:wrap;gap:10px}.metric-row .stat{flex:1 1 160px}.toolbar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:12px}.toolbar input,.toolbar select{min-height:37px;padding:8px 10px;border:1px solid #303a50;border-radius:7px;background:#101827;color:#e7eaf3}.btn.tiny{min-height:30px;padding:0 9px;margin:2px;font-size:9px}.ticket-priority{color:#f4bf57}.theme-light #appView{filter:brightness(1.25) saturate(.72)}.theme-light #appView .stat,.theme-light #appView .section{background:#263146}.theme-light #appView .sidebar,.theme-light #appView .topbar{background:#1b2638}.notification-panel{position:fixed;z-index:30;right:24px;top:68px;width:min(360px,calc(100vw - 30px));max-height:70vh;overflow:auto;padding:16px;border:1px solid #354057;border-radius:12px;background:#151c2b;box-shadow:0 18px 50px #0008}.notification-panel h3{margin:0 0 12px;color:#f2f4fa}.notification-panel .empty{padding:8px}.support-meta{color:#929bb0;font-size:10px}.status-select{min-height:32px;padding:5px 8px;border:1px solid #3b4962;border-radius:7px;background:#101827;color:#e7eaf3;font:inherit;cursor:pointer}.status-select:disabled{opacity:.6;cursor:wait}@keyframes drawLine{to{stroke-dashoffset:0}}@keyframes popIn{from{opacity:0;transform:scale(.3)}to{opacity:1;transform:scale(1)}}@keyframes growBar{from{transform:scaleY(0)}to{transform:scaleY(1)}}@media(max-width:760px){.board{grid-template-columns:repeat(4,minmax(190px,1fr))}}`;document.head.appendChild(s)}
function stat(label,value="—",hint=""){return `<div class="stat"><div class="label">${esc(label)}</div><div class="value">${esc(value)}</div><div class="hint">${esc(hint)}</div></div>`}
function addNav(){const nav=$("nav");[["workManagement","♙","Work Management"],["myTasks","✓","My Assigned Work"],["crm","◎","CRM Overview"],["pipeline","▤","Project Pipeline"],["team","◫","Team Performance"],["tickets","✉","Support Center"],["approvals","✓","Approval Workflow"],["audit","≡","Audit Logs"],["compliance","⎈","Compliance Center"],["access","⚿","Roles & Access"],["sales","↗","Sales Reports"],["development","⌘","Development Tracker"],["alerts","!","Error & Alert Center"],["securityCenter","⚿","Security Center"]].forEach(([p,i,l])=>{if(nav&&!nav.querySelector(`[data-page="${p}"]`))nav.insertAdjacentHTML("beforeend",`<button data-page="${p}"><span class="nav-icon">${i}</span>${l}</button>`)})}
function showLogin(message=""){ $("loginView").classList.remove("hidden");$("appView").classList.add("hidden");$("resetView").classList.add("hidden");if(message)$("loginMessage").textContent=message }
function showApp(){ $("loginView").classList.add("hidden");$("resetView").classList.add("hidden");$("appView").classList.remove("hidden");renderPage(accessible("dashboard")?"dashboard":(rolePages[currentRole]?.[0]||"dashboard")) }
async function activateSession(user){
 if(!user?.id||!sb)return false;
 if(activeUserId===user.id){currentUser=user;return true}
 if(activationTask){const pending=activationTask;await pending;if(activeUserId===user.id){currentUser=user;return true}}
 activationTask=(async()=>{
  const {data,error}=await sb.from("user_roles").select("role").eq("user_id",user.id).maybeSingle();
  if(error){
   console.error("Admin role lookup failed",error);
   showLogin("Your login succeeded, but role verification failed: "+error.message);
   return false;
  }
  if(!data?.role){
   currentUser=null;currentRole="staff";activeUserId=null;
   showLogin("Login succeeded, but this account has no Admin Portal role. Contact the portal administrator.");
   return false;
  }
  const role=String(data.role).toLowerCase();
  currentUser=user;currentRole=Object.hasOwn(rolePages,role)?role:"staff";activeUserId=user.id;
  document.querySelectorAll("#nav [data-page]").forEach(b=>b.hidden=!accessible(b.dataset.page));
  try{
   showApp();
   startLiveHealthMonitor();
   console.info("Admin portal session activated", {role});
   return true;
  }catch(error){
   console.error("Dashboard activation failed",error);
   showLogin("Login verified, but the Dashboard could not open: "+(error?.message||"Unknown page error"));
   return false;
  }
 })();
 try{return await activationTask}finally{activationTask=null}
}
async function signOut(){if(sb)await sb.auth.signOut();currentUser=null;currentRole="staff";activeUserId=null;showLogin("You have signed out.")}
async function signIn(email,password){
 if(!sb){$("loginMessage").textContent="Supabase did not initialize.";return}
 const {data,error}=await sb.auth.signInWithPassword({email,password});
 if(error){$("loginMessage").textContent=error.message;return}
 if(!data?.user){$("loginMessage").textContent="Supabase returned no user after sign-in. Please retry.";return}
 $("loginMessage").textContent="Login verified. Opening your dashboard…";
 const ok=await activateSession(data.user);
 if(!ok&&$("loginMessage").textContent==="Login verified. Opening your dashboard…")$("loginMessage").textContent="Login verified, but portal activation did not complete. Please refresh once.";
}
async function forgotPassword(){const email=$("email").value.trim();if(!email){$("loginMessage").textContent="Enter your email first.";return}const {error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:"https://admin.vrtechsolutions24.in"});$("loginMessage").textContent=error?error.message:"Password reset email sent."}
function dashboardHTML(){return `<div class="section"><div class="toolbar"><strong>Company command center</strong><button class="btn secondary" data-go="portfolio">Live System Health</button><button class="btn secondary" data-go="alerts">Alerts</button><button class="btn secondary" data-go="securityCenter">Security Center</button><button class="btn secondary" data-go="workManagement">Team & Tasks</button><button class="btn secondary" data-go="reports">Business Reports</button></div><p>Live company KPIs and operational shortcuts. Figures below are loaded from saved business records.</p></div><div class="grid">${stat("Total Customers")}${stat("Open Enquiries")}${stat("Active Projects")}${stat("Pending Payments")}${stat("Total Income")}${stat("Total Expenses")}${stat("Net Profit")}${stat("Team Members")}</div><div class="section"><h2>Revenue performance · recent months</h2><div id="dashboardChart" class="empty">Loading real transaction data…</div></div><div class="section"><h2>Quick Actions</h2><div class="quick"><button data-go="crm"><strong>◎ CRM overview</strong><span>Review customer and lead funnel</span></button><button data-go="pipeline"><strong>▤ Project pipeline</strong><span>Track delivery stages</span></button><button data-go="tickets"><strong>✉ Support center</strong><span>Manage customer issues</span></button><button data-go="approvals"><strong>✓ Approval inbox</strong><span>Review company requests</span></button><button data-go="sales"><strong>↗ Sales reports</strong><span>Download data and charts</span></button><button data-go="audit"><strong>≡ Audit activity</strong><span>Review protected audit events</span></button></div></div><div class="section"><h2>Recent transactions</h2><div id="recentActivity" class="empty">Loading…</div></div><div class="section"><h2>Action center</h2><div id="dashboardAlerts" class="notice-list">Loading alerts…</div></div>`}
function simpleForm(page){
 const fields={
  customers:[["Customer name","name"],["Phone","phone"],["Email","email"],["Address","address"]],
  enquiries:[["Customer name","customer_name"],["Phone","phone"],["Service","service"],["Message","message","textarea"]],
  projects:[
   ["Project name","project_name"],["Project code","project_code"],["Category","category"],
   ["Platform","platform"],["Technology","technology","textarea"],["Languages","languages"],
   ["Tagline","tagline"],["Description","description","textarea"],
   ["Status","status","select",["Planning","In Development","In Progress","Review","Completed"]],
   ["Priority","priority","select",["Normal","High","Low"]],
   ["Progress % (leave blank if not measured)","progress","number"],
   ["Tasks (JSON array)","tasks","textarea"],["Milestones (JSON array)","milestones","textarea"],
   ["Updates (JSON array)","updates","textarea"],
   ["Public website listing","is_public","select",["false","true"]],
   ["Customer ID","customer_id","number"],["Price ₹","price","number"],
   ["Start date","start_date","date"],["Deadline","deadline","date"]
  ],
  finance:[["Transaction type","transaction_type","select",["Income","Expense"]],["Category","category"],["Amount ₹","amount","number"],["Description","description"],["Date","transaction_date","date"]],
  staff:[["Employee name","name"],["Phone","phone"],["Monthly salary ₹","monthly_salary","number"],["Email","email","email"],["Job title","job_title"],["Department","department"]],
  invoices:[["Invoice number","invoice_number"],["Customer ID","customer_id","number"],["Total amount ₹","total_amount","number"],["Paid amount ₹","paid_amount","number"],["Invoice date","invoice_date","date"],["Due date","due_date","date"]]
 };
 const input=f=>{
  const [label,name,type="text",opts=[]]=f;
  let c=type==="textarea"?`<textarea name="${name}" rows="${["tasks","milestones","updates"].includes(name)?4:3}" ${["tasks","milestones","updates"].includes(name)?'placeholder="Enter a valid JSON array, for example: []"':""}></textarea>`:type==="select"?`<select name="${name}">${opts.map(o=>`<option value="${o}">${o}</option>`).join("")}</select>`:`<input name="${name}" type="${type}" ${type==="number"?'min="0" step="0.01"':""}>`;
  return `<div><label>${esc(label)}</label>${c}</div>`;
 };
 const editId=page==="projects"?'<input type="hidden" name="recordId" id="projectRecordId" value="">':"";
 return `<div class="section"><h2>${esc(info[page][0])} · Add / Edit</h2><form id="recordForm">${editId}<div class="formrow">${(fields[page]||[]).map(input).join("")}</div><button class="btn" type="submit">Save record</button> <button class="btn secondary" type="reset" id="resetProjectForm">Clear form</button> <span id="formMessage" class="message" role="status"></span></form></div><div class="section"><div class="toolbar"><h2 style="margin:0 auto 0 0">${esc(info[page][0])} list</h2><button class="btn" data-export="tableData">Export CSV</button></div><div id="tableData" class="tablewrap"><div class="empty">Loading…</div></div></div>`;
}
function salesHTML(){return `<div class="section"><h2>Reporting period</h2><div class="formrow"><div><label>From</label><input id="salesFrom" type="date"></div><div><label>To</label><input id="salesTo" type="date"></div></div><button id="runSalesReport" class="btn">Apply range</button> <button class="btn" data-export="salesTable">Export CSV</button><p id="salesMessage" class="message" role="status"></p></div><div id="salesMetrics" class="grid">${stat("Sales revenue")}${stat("Expenses")}${stat("Net sales")}${stat("Invoice balance")}</div><div class="section"><h2>Monthly revenue</h2><div id="salesChart" class="empty">Loading…</div></div><div class="section"><h2>Income transactions</h2><div id="salesTable" class="tablewrap empty">Loading…</div></div>`}
function crmHTML(){return `<div class="grid">${stat("Customers")}${stat("Leads")}${stat("Income")}${stat("Lead conversion")}</div><div class="section"><h2>Lead conversion funnel</h2><div id="crmFunnel" class="empty">Loading…</div></div><div class="section"><div class="toolbar"><h2 style="margin:0 auto 0 0">Follow-up automation queue</h2><button class="btn secondary" id="refreshCrmFollowups">Refresh</button></div><p>Highlights open enquiries for follow-up using saved status and creation date. It does not send messages or change enquiry records automatically.</p><div id="crmFollowups" class="tablewrap empty">Loading…</div></div><div class="section"><h2>Recent leads</h2><div id="crmLeads" class="empty">Loading…</div></div>`}
function pipelineHTML(){return `<div class="section"><div class="toolbar"><h2 style="margin:0 auto 0 0">Delivery board</h2><span class="support-meta">Drag a project card to update its stage</span></div><div id="pipelineBoard" class="empty">Loading…</div></div>`}
function ticketHTML(){return `<div class="section"><h2>Create a support ticket</h2><form id="ticketForm"><div class="formrow"><div><label>Customer name</label><input name="customer_name" required></div><div><label>Subject</label><input name="subject" required maxlength="140"></div><div><label>Priority</label><select name="priority"><option>Normal</option><option>High</option><option>Urgent</option><option>Low</option></select></div><div><label>Details</label><textarea name="description" rows="3" required></textarea></div></div><button class="btn">Create ticket</button> <span id="ticketMessage" class="message" role="status"></span></form></div><div class="section"><div class="toolbar"><h2 style="margin:0 auto 0 0">Support queue</h2><button class="btn" data-export="ticketList">Export CSV</button></div><div id="ticketList" class="tablewrap empty">Loading…</div></div>`}
function alertsHTML(){return `<div class="section"><div class="toolbar"><h2 style="margin:0 auto 0 0">Operational alerts</h2><button class="btn secondary" id="refreshAlertCenter">Refresh alerts</button><button class="btn" data-go="portfolio">Open system health</button></div><p>Alerts are derived from current browser health checks and saved business records. CORS/network failures remain unverified, not confirmed outages.</p><div id="alertCenterSummary" class="grid">${stat("Confirmed service issues","—")}${stat("Unverified checks","—")}${stat("Overdue invoices","—")}${stat("Pending approvals","—")}</div><div class="section"><h2>Service health events</h2><div id="alertHealthList" class="notice-list">Loading…</div></div><div class="section"><h2>Business alerts</h2><div id="alertBusinessList" class="notice-list">Loading…</div></div></div>`}
function securityCenterHTML(){return `<div class="section"><div class="toolbar"><h2 style="margin:0 auto 0 0">Security overview</h2><button class="btn secondary" id="refreshSecurityCenter">Refresh security data</button><button class="btn" data-go="audit">Open audit logs</button><button class="btn secondary" data-go="access">Roles & Access</button></div><p>Read-only security visibility. This page does not change roles, passwords, authentication settings or database policies.</p><div class="grid" id="securityMetrics">${stat("Signed-in account","—")}${stat("Assigned role","—")}${stat("Audit events","—")}${stat("Role records","—")}</div><div class="section"><h2>Current session</h2><div id="securitySession" class="notice">Loading…</div></div><div class="section"><h2>Role assignments</h2><div id="securityRoles" class="tablewrap empty">Loading…</div></div><div class="section"><h2>Recent audit evidence</h2><div id="securityAudit" class="tablewrap empty">Loading…</div></div><div class="section"><p><strong>Security note:</strong> UI role restrictions are not a substitute for Supabase Row Level Security. Verify RLS policies and server-side audit logging separately.</p></div></div>`}
function pageHTML(p){if(p==="alerts")return alertsHTML();if(p==="securityCenter")return securityCenterHTML();if(p==="development")return developmentTrackerHTML();if(p==="workManagement")return workManagementHTML();if(p==="myTasks")return myTasksHTML();if(p==="portfolio")return projectPortfolioHTML();if(p==="dashboard")return dashboardHTML();if(p==="sales")return salesHTML();if(p==="crm")return crmHTML();if(p==="pipeline")return pipelineHTML();if(p==="tickets")return ticketHTML();if(p==="team")return `<div class="grid">${stat("Employees")}${stat("Monthly payroll")}${stat("Active projects")}${stat("Active staff rate")}</div><div class="section"><h2>Team directory</h2><div id="teamList" class="empty">Loading…</div></div>`;if(p==="approvals")return `<div class="section"><h2>Submit a request</h2><form id="approvalForm"><div class="formrow"><div><label>Request title</label><input id="approvalTitle" required maxlength="120"></div><div><label>Amount ₹ (optional)</label><input id="approvalAmount" type="number" min="0" step="0.01"></div><div><label>Reason</label><textarea id="approvalDetails" rows="3" required></textarea></div></div><button class="btn">Submit for approval</button> <span id="approvalMessage" class="message" role="status"></span></form></div><div class="section"><h2>Approval inbox</h2><div id="approvalList" class="empty">Loading…</div></div>`;if(p==="audit")return `<div class="section"><div class="toolbar"><h2 style="margin:0 auto 0 0">Audit history</h2><button class="btn" data-export="auditList">Export CSV</button></div><div id="auditList" class="empty">Loading…</div></div>`;if(p==="compliance")return `<div class="section"><h2>Compliance status</h2><p>Live evidence is sourced from audit records. Configure formal company controls and review cadence before treating this as a compliance certification.</p><div id="complianceList" class="empty">Loading…</div></div>`;if(p==="access")return `<div class="section"><h2>Role and access overview</h2><p id="roleDetails">Checking role assignment…</p><div id="accessStatus" class="notice">Supabase RLS—not navigation visibility—must enforce every permission.</div></div>`;if(p==="reports")return businessReportsHTML();if(tables[p])return simpleForm(p);return ""}
function accessible(p){return(rolePages[currentRole]||rolePages.staff).includes(p)}
async function renderPage(p){if(!info[p])p="dashboard";if(!accessible(p))p=accessible("dashboard")?"dashboard":(rolePages[currentRole]?.[0]||"dashboard");document.querySelectorAll("#nav button[data-page]").forEach(b=>b.classList.toggle("active",b.dataset.page===p));$("pageTitle").textContent=info[p][0];$("pageSubtitle").textContent=info[p][1];$("pageContent").innerHTML=pageHTML(p);document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>renderPage(b.dataset.go));document.querySelectorAll("[data-export]").forEach(b=>b.onclick=()=>exportCSV(b.dataset.export));const form=$("recordForm");if(form)form.onsubmit=e=>saveRecord(e,p);if(p==="workManagement")await loadWorkManagement();else if(p==="myTasks")await loadMyTasks();else if(p==="portfolio")await loadProjectPortfolio();else if(p==="dashboard")await loadDashboard();else if(p==="crm")await loadCRM();else if(p==="pipeline")await loadPipeline();else if(p==="sales"){const d=new Date();$("salesFrom").value=dateInput(new Date(d.getFullYear(),d.getMonth(),1));$("salesTo").value=dateInput(d);$("runSalesReport").onclick=loadSalesReport;await loadSalesReport()}else if(p==="tickets"){$("ticketForm").onsubmit=submitTicket;await loadTickets()}else if(p==="approvals"){$("approvalForm").onsubmit=submitApproval;await loadApprovals()}else if(p==="audit")await loadAudit();else if(p==="compliance")await loadCompliance();else if(p==="access")await loadRoleInfo();else if(p==="team")await loadTeam();else if(p==="development")await loadDevelopmentTracker();else if(p==="alerts")await loadAlertCenter();else if(p==="securityCenter")await loadSecurityCenter();else if(p==="reports")await loadBusinessReports();else if(tables[p])await loadRecords(p)}


function businessReportsHTML(){return `
 <div class="section"><div class="toolbar"><h2 style="margin:0 auto 0 0">Business performance reports</h2><button class="btn secondary" id="refreshBusinessReports">Refresh reports</button><button class="btn" data-export="businessReportTable">Export summary CSV</button><button class="btn" data-go="sales">Detailed sales report</button></div>
 <div class="formrow"><div><label>From date</label><input id="businessReportFrom" type="date"></div><div><label>To date</label><input id="businessReportTo" type="date"></div></div><p id="businessReportMessage" class="message" role="status">Reports use saved Supabase records. Missing or inaccessible tables are shown as unavailable, not estimated.</p><button class="btn" id="applyBusinessReport">Apply date range</button></div>
 <div class="grid" id="businessReportMetrics">${stat("Income","—")}${stat("Expenses","—")}${stat("Net result","—")}${stat("Outstanding invoices","—")}${stat("Projects","—")}${stat("Customers","—")}${stat("Enquiries","—")}${stat("Team members","—")}</div>
 <div class="section"><h2>Financial summary</h2><div id="businessReportFinance" class="tablewrap empty">Loading…</div></div>
 <div class="section"><h2>Project portfolio</h2><div id="businessReportProjects" class="tablewrap empty">Loading…</div></div>
 <div class="section"><h2>Customer & enquiry activity</h2><div id="businessReportCustomers" class="tablewrap empty">Loading…</div></div>
 <div class="section"><h2>Operational report</h2><div id="businessReportOperations" class="tablewrap empty">Loading…</div></div>
 <div class="section"><h2>Exportable KPI summary</h2><div id="businessReportTable" class="tablewrap empty">Loading…</div></div>`}
}

async function loadAlertCenter(){
 const refresh=$("refreshAlertCenter");if(refresh)refresh.onclick=loadAlertCenter;
 const health=managedProjects.map(p=>({name:p.name,state:projectChecks[p.id]?.state||"unknown",label:projectChecks[p.id]?.label||"Not checked",time:projectChecks[p.id]?.checkedAt||"—"}));
 const problems=health.filter(x=>x.state==="problem"),unknown=health.filter(x=>x.state==="unknown"||x.state==="planned");
 const [inv,approvals]=await Promise.all([sb.from("invoices").select("total_amount,paid_amount,due_date").limit(2000),sb.from("approval_requests").select("title,status,created_at").limit(1000)]);
 const overdue=inv.error?null:(inv.data||[]).filter(x=>x.due_date&&x.due_date<dateInput(new Date())&&Number(x.total_amount||0)>Number(x.paid_amount||0));
 const pending=approvals.error?null:(approvals.data||[]).filter(x=>/pending/i.test(x.status||""));
 $("alertCenterSummary").querySelectorAll(".stat .value").forEach((e,i)=>e.textContent=[problems.length,unknown.length,overdue===null?"Unavailable":overdue.length,pending===null?"Unavailable":pending.length][i]);
 $("alertHealthList").innerHTML=health.map(x=>'<div class="notice-row"><strong>'+esc(x.name)+'</strong> · '+esc(x.label)+'<br><small>'+esc(x.time)+'</small></div>').join("")||'<div class="empty">No monitored services configured.</div>';
 const business=[];if(overdue===null)business.push("Invoice records unavailable: "+inv.error.message);else if(overdue.length)business.push(overdue.length+" overdue invoice(s) require review.");if(pending===null)business.push("Approval records unavailable: "+approvals.error.message);else if(pending.length)business.push(pending.length+" pending approval(s) require review.");$("alertBusinessList").innerHTML=business.map(x=>'<div class="notice-row">'+esc(x)+'</div>').join("")||'<div class="notice-row">No pending business alerts found in available records.</div>';
}
async function loadSecurityCenter(){
 const refresh=$("refreshSecurityCenter");if(refresh)refresh.onclick=loadSecurityCenter;
 const [roles,auditRows]=await Promise.all([sb.from("user_roles").select("user_id,role").limit(1000),sb.from("audit_logs").select("actor_id,action,created_at").order("created_at",{ascending:false}).limit(100)]);
 const roleList=roles.error?[]:roles.data||[],logs=auditRows.error?[]:auditRows.data||[];
 $("securityMetrics").querySelectorAll(".stat .value").forEach((e,i)=>e.textContent=[currentUser?.email||"—",currentRole, auditRows.error?"Unavailable":logs.length,roles.error?"Unavailable":roleList.length][i]);
 $("securitySession").textContent="Authenticated account: "+(currentUser?.email||"Unknown")+" · Current role: "+currentRole+". No credentials are displayed.";
 $("securityRoles").innerHTML=roles.error?'<div class="empty">Role data unavailable: '+esc(roles.error.message)+'</div>':tableHTML(roleList,["user_id","role"]);
 $("securityAudit").innerHTML=auditRows.error?'<div class="empty">Audit evidence unavailable: '+esc(auditRows.error.message)+'</div>':tableHTML(logs,["actor_id","action","created_at"]);
}

async function loadBusinessReports(){
 const fromEl=$("businessReportFrom"),toEl=$("businessReportTo"),msg=$("businessReportMessage");if(!fromEl||!toEl)return;
 const today=new Date(),first=new Date(today.getFullYear(),today.getMonth(),1);
 if(!fromEl.value)fromEl.value=dateInput(first);if(!toEl.value)toEl.value=dateInput(today);
 $("applyBusinessReport").onclick=loadBusinessReports;$("refreshBusinessReports").onclick=loadBusinessReports;
 const from=fromEl.value,to=toEl.value;if(from&&to&&from>to){msg.textContent="From date must be before To date.";return}
 msg.textContent="Loading saved business records…";
 const specs=[["transactions","transaction_type,amount,transaction_date,description,created_at","transaction_date"],["invoices","total_amount,paid_amount,invoice_date,due_date,created_at","invoice_date"],["projects","project_name,status,progress,deadline,updated_at","updated_at"],["customers","name,created_at","created_at"],["enquiries","customer_name,service,status,created_at","created_at"],["staff","name,department,job_title,active,created_at","created_at"],["support_tickets","subject,status,priority,created_at","created_at"],["approval_requests","title,status,amount,created_at","created_at"]];
 const results=await Promise.all(specs.map(async ([table,fields])=>{const r=await sb.from(table).select(fields).limit(2000);return {table,data:r.data||[],error:r.error?.message||null}}));
 const by=Object.fromEntries(results.map(r=>[r.table,r]));
 const inRange=(r,key)=>{const d=String(r[key]||"").slice(0,10);return(!from||d>=from)&&(!to||d<=to)};
 const pick=(table,key)=>by[table].error?[]:by[table].data.filter(r=>inRange(r,key));
 const tx=pick("transactions","transaction_date"),inc=sumType(tx,"income"),exp=sumType(tx,"expense"),invoices=pick("invoices","invoice_date"),due=invoices.reduce((n,r)=>n+Math.max(0,Number(r.total_amount||0)-Number(r.paid_amount||0)),0);
 const projects=pick("projects","updated_at"),customers=pick("customers","created_at"),enquiries=pick("enquiries","created_at"),staff=pick("staff","created_at"),tickets=pick("support_tickets","created_at"),approvals=pick("approval_requests","created_at");
 const values=[by.transactions.error?"Unavailable":money(inc),by.transactions.error?"Unavailable":money(exp),by.transactions.error?"Unavailable":money(inc-exp),by.invoices.error?"Unavailable":money(due),by.projects.error?"Unavailable":projects.length,by.customers.error?"Unavailable":customers.length,by.enquiries.error?"Unavailable":enquiries.length,by.staff.error?"Unavailable":staff.length];
 $("businessReportMetrics").querySelectorAll(".stat .value").forEach((el,i)=>el.textContent=values[i]);
 const unavailable=results.filter(r=>r.error).map(r=>r.table);
 $("businessReportFinance").innerHTML=by.transactions.error?'<div class="empty">Transactions unavailable: '+esc(by.transactions.error)+'</div>':tableHTML([{metric:"Income",amount:money(inc)},{metric:"Expenses",amount:money(exp)},{metric:"Net result",amount:money(inc-exp)},{metric:"Transaction records",amount:tx.length},{metric:"Outstanding invoice balance",amount:by.invoices.error?"Unavailable":money(due)}],["metric","amount"]);
 $("businessReportProjects").innerHTML=by.projects.error?'<div class="empty">Projects unavailable: '+esc(by.projects.error)+'</div>':tableHTML(projects,["project_name","status","progress","deadline","updated_at"]);
 $("businessReportCustomers").innerHTML=by.customers.error||by.enquiries.error?'<div class="empty">Customer/enquiry data partially unavailable.</div>':tableHTML(enquiries.slice(0,100),["customer_name","service","status","created_at"]);
 $("businessReportOperations").innerHTML=tableHTML([{area:"Support tickets",records:by.support_tickets.error?"Unavailable":tickets.length,detail:by.support_tickets.error||"Saved ticket records"},{area:"Approval requests",records:by.approval_requests.error?"Unavailable":approvals.length,detail:by.approval_requests.error||"Saved approval records"},{area:"Team members",records:by.staff.error?"Unavailable":staff.length,detail:by.staff.error||"Saved staff records"}],["area","records","detail"]);
 const summary=[{metric:"Report period",value:(from||"Any")+" to "+(to||"Any")},{metric:"Income",value:by.transactions.error?"Unavailable":money(inc)},{metric:"Expenses",value:by.transactions.error?"Unavailable":money(exp)},{metric:"Net result",value:by.transactions.error?"Unavailable":money(inc-exp)},{metric:"Outstanding invoices",value:by.invoices.error?"Unavailable":money(due)},{metric:"Projects",value:by.projects.error?"Unavailable":projects.length},{metric:"Customers",value:by.customers.error?"Unavailable":customers.length},{metric:"Enquiries",value:by.enquiries.error?"Unavailable":enquiries.length},{metric:"Team members",value:by.staff.error?"Unavailable":staff.length}];
 $("businessReportTable").innerHTML=tableHTML(summary,["metric","value"]);
 msg.textContent="Updated from saved records"+(unavailable.length?". Unavailable tables: "+unavailable.join(", "):". All report sources responded.");
}

function developmentTrackerHTML(){return `
 <div class="grid" id="developmentMetrics">${stat("Projects tracked","—","From the Projects database")}${stat("In development","—")}${stat("Completed","—")}${stat("Progress recorded","—","Only saved progress values")}</div>
 <div class="section"><div class="toolbar"><h2 style="margin:0 auto 0 0">Development overview</h2><button class="btn secondary" id="refreshDevelopment">Refresh tracker</button><button class="btn" data-go="projects">Manage project records</button></div><p>This tracker reads existing project records only. It does not invent progress or change project data. Add milestones, tasks, updates and progress in Projects to make the tracker more useful.</p><div id="developmentTrackerList" class="tablewrap empty">Loading project development data…</div></div>
 <div class="section"><h2>Development guidance</h2><div id="developmentNextActions" class="notice-list"><div class="notice-row">Record a project status, owner, next milestone and progress in the Projects section. Missing fields will remain marked as not recorded.</div></div></div>`}
async function loadDevelopmentTracker(){
 const host=$("developmentTrackerList");if(!host)return;
 host.textContent="Loading project development data…";
 $("refreshDevelopment").onclick=loadDevelopmentTracker;
 try{
  const {data,error}=await sb.from("projects").select("*").order("updated_at",{ascending:false}).limit(300);
  if(error)throw error;
  const list=data||[];
  const norm=s=>String(s||"").trim().toLowerCase();
  const completed=list.filter(p=>["completed","complete","done"].includes(norm(p.status))).length;
  const active=list.filter(p=>["in development","in progress","development","active","review","testing"].includes(norm(p.status))).length;
  const withProgress=list.filter(p=>Number.isFinite(Number(p.progress))&&p.progress!==null&&p.progress!=="").length;
  const metrics=$("developmentMetrics");
  if(metrics)metrics.querySelectorAll(".stat .value").forEach((el,i)=>el.textContent=[list.length,active,completed,withProgress][i]);
  if(!list.length){host.innerHTML='<div class="empty">No project records found in the Projects database. Add a project in Projects to start tracking development.</div>';return}
  const rows=list.map(p=>{
   const title=p.project_name||p.name||p.title||"Untitled project";
   const status=p.status||"Not recorded";
   const progress=Number.isFinite(Number(p.progress))&&p.progress!==null&&p.progress!==""?Math.max(0,Math.min(100,Number(p.progress))):null;
   const milestone=Array.isArray(p.milestones)?p.milestones.map(x=>typeof x==="string"?x:(x.title||x.name||"")).filter(Boolean).slice(0,2).join(" · "):"";
   const tasks=Array.isArray(p.tasks)?p.tasks.length:null;
   const next=Array.isArray(p.updates)&&p.updates.length?(typeof p.updates[0]==="string"?p.updates[0]:(p.updates[0].text||p.updates[0].title||"Update recorded")):"Not recorded";
   return '<tr><td><b>'+esc(title)+'</b><br><small>'+esc(p.project_code||p.category||"")+'</small></td><td>'+esc(status)+'</td><td>'+(progress===null?"Not recorded":'<span>'+progress+'%</span><div style="height:6px;min-width:90px;margin-top:5px;border-radius:8px;background:#e5eaf1;overflow:hidden"><div style="height:6px;width:'+progress+'%;background:#2477d4;border-radius:8px"></div></div>')+'</td><td>'+esc(milestone||"Not recorded")+'</td><td>'+esc(tasks===null?"Not recorded":String(tasks))+'</td><td>'+esc(next)+'</td><td>'+esc(p.deadline||"Not set")+'</td></tr>';
  }).join("");
  host.classList.remove("empty");
  host.innerHTML='<table><thead><tr><th>Project</th><th>Status</th><th>Progress</th><th>Milestones</th><th>Tasks</th><th>Latest update</th><th>Deadline</th></tr></thead><tbody>'+rows+'</tbody></table>';
  const actions=$("developmentNextActions");
  if(actions){const missing=list.filter(p=>!p.status||p.progress===null||p.progress===""||!p.deadline);actions.innerHTML=missing.length?missing.slice(0,8).map(p=>'<div class="notice-row"><strong>'+esc(p.project_name||p.name||p.title||"Untitled project")+'</strong><br>Review missing development fields: '+esc([!p.status?"status":null,(p.progress===null||p.progress==="")?"progress":null,!p.deadline?"deadline":null].filter(Boolean).join(", "))+'. <button class="btn tiny secondary" data-go="projects">Open Projects</button></div>').join(""):'<div class="notice-row">All listed projects have status, progress and deadline fields recorded.</div>';actions.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>renderPage("projects"));}
 }catch(e){host.textContent="Development tracker unavailable: "+e.message+". Check the Projects table and your account permissions."}
}

const managedProjects=[
{id:"vr",name:"VR TECH SOLUTIONS",url:"https://vrtechsolutions24.in",repo:"https://github.com/rahulgowdadr1432-cyber/vrtechsolutions-website"},
{id:"portal",name:"VR TECH SOLUTIONS Admin Portal",url:"https://admin.vrtechsolutions24.in",repo:"https://github.com/rahulgowdadr1432-cyber/vr-tech-admin-portal"},
{id:"aivora",name:"AIVORA",url:"https://aivora.vrtechsolutions24.in",app:"https://aivora.vrtechsolutions24.in",release:"https://github.com/rahulgowdajio1432-arch/AIVORA-NEW-ANDROID/actions/runs/48244436296",releaseLabel:"Signed Release APK · Build #116 · 09 Dec 2026",repo:"https://github.com/rahulgowdajio1432-arch/AIVORA-NEW-ANDROID",webRepo:"https://github.com/rahulgowdajio1432-arch/AIVORA-OFFICIAL-WEBSITE",note:"Direct APK / Play Store URL not registered"},
{id:"lifora",name:"LIFORA",url:"https://lifora.vrtechsolutions24.in",app:"https://lifora.vrtechsolutions24.in",repo:"https://github.com/rahulgowdajio1432-arch/lifora-new-android",webRepo:"https://github.com/rahulgowdajio1432-arch/lifora-website",note:"Direct APK / Play Store URL not registered"},
{id:"cloud",name:"VR AI CLOUD API",url:"https://api.vrtechsolutions24.in",health:"https://api.vrtechsolutions24.in/health",repo:"https://github.com/rahulgowdajio1432-arch/VR-AI-CLOUD-API"},{id:"apiAdmin",name:"VR AI CLOUD API Admin",url:"https://admin-api.vrtechsolutions24.in/admin"},

];
let projectChecks=JSON.parse(localStorage.getItem("vr-project-checks")||"{}");
let healthMonitorTimer=null;
let healthNotifications=JSON.parse(localStorage.getItem("vr-health-notifications")||"[]");
let previousHealthStates=JSON.parse(localStorage.getItem("vr-health-last-states")||"{}");
// Retire the discontinued MIRA project from this browser health monitor and its cached alerts.
delete projectChecks.mira;localStorage.setItem("vr-project-checks",JSON.stringify(projectChecks));
delete previousHealthStates.mira;localStorage.setItem("vr-health-last-states",JSON.stringify(previousHealthStates));
healthNotifications=healthNotifications.filter(n=>n.id!=="mira"&&!String(n.id||"").startsWith("mira-")&&String(n.name||"").toLowerCase()!=="mira");localStorage.setItem("vr-health-notifications",JSON.stringify(healthNotifications));
async function callGsc(action){
 const {data:{session}}=await sb.auth.getSession();
 if(!session?.access_token)throw new Error("Please sign in again.");
 const response=await fetch(SUPABASE_URL+"/functions/v1/gsc-oauth",{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+session.access_token,"apikey":SUPABASE_ANON_KEY},body:JSON.stringify({action})});
 const result=await response.json().catch(()=>({error:"Invalid server response"}));
 if(!response.ok)throw new Error(result.error||"Search Console request failed.");
 return result;
}
async function loadGscPanel(){
 const status=$("gscConnectionStatus"),button=$("connectGoogleSearchConsole");
 if(!status||!button)return;
 status.textContent="Checking secure connection…";button.disabled=true;
 try{
  const result=await callGsc("status");
  if(result.connected){status.textContent="Connected · "+(result.connected_at?new Date(result.connected_at).toLocaleString():"connection active");button.textContent="Reconnect Google Search Console";}
  else{status.textContent="Not connected yet.";button.textContent="Connect Google Search Console";}
 }catch(e){status.textContent="Status unavailable: "+e.message}
 finally{button.disabled=false}
 button.onclick=async()=>{
  button.disabled=true;button.textContent="Opening Google…";status.textContent="Preparing secure Google authorization…";
  try{const result=await callGsc("start");if(!result.authorization_url)throw new Error("Google authorization link was not returned.");window.location.assign(result.authorization_url)}
  catch(e){status.textContent="Could not connect: "+e.message;button.disabled=false;button.textContent="Connect Google Search Console"}
 };
}

function projectPortfolioHTML(){return `<div class="section"><div class="toolbar"><h2 style="margin:0 auto 0 0">Google Search Console</h2><span class="pill">Secure OAuth</span></div><p>Connect the verified VR Tech Solutions Search Console property. Google access tokens stay on the Supabase server.</p><div class="toolbar"><button class="btn" id="connectGoogleSearchConsole">Connect Google Search Console</button><span id="gscConnectionStatus" class="support-meta">Checking connection…</span></div></div><div class="section"><div class="toolbar"><h2 style="margin:0 auto 0 0">Live UptimeRobot Status</h2><span class="pill">6 monitors</span><a class="btn secondary" href="https://stats.uptimerobot.com/Qzz8PXscUU" target="_blank" rel="noopener noreferrer">Open full status page ↗</a></div><p>Live service availability and uptime history, refreshed by UptimeRobot.</p><div style="display:flex;align-items:center;justify-content:center;gap:14px;flex-wrap:wrap;min-height:110px;padding:24px;border:1px solid #dfe6ef;border-radius:12px;background:#fff"><iframe src="https://badge.uptimerobot.com/psp/22369810470bdb4d2fed324774385862?style=logo&amp;theme=light" title="VR Tech Solutions – System Status" width="181" height="20" loading="lazy" style="border:0;color-scheme:light"></iframe><span style="color:#64748b;font-size:13px">Live overall status from UptimeRobot</span></div><p class="support-meta">For individual monitor details and uptime history, open the full public status page.</p></div><div class="toolbar"><button class="btn" id="checkAllProjects">Check all projects</button><button class="btn secondary" id="openAllProjects">Open all websites</button><span id="projectCheckTime" class="support-meta">Not checked yet</span></div><div id="projectSummary" class="grid">${stat("Projects tracked",managedProjects.length)}${stat("Online","—")}${stat("Confirmed problems","—")}${stat("Needs verification","—")}</div><div class="section"><h2>All projects</h2><p>Website, app/download page and source links. Direct APK and Play Store links are not assumed if not registered.</p><div id="projectDirectory" class="tablewrap"></div></div><div class="section"><h2>Health report</h2><p>Browser checks may be blocked by CORS. Such results are marked unable to verify, not as confirmed downtime.</p><div id="projectHealthReport" class="empty">Press Check all projects.</div></div><div class="section"><div class="toolbar"><h2 style="margin:0 auto 0 0">SSL Certificate Monitoring</h2><button class="btn" id="checkSSL">Check SSL certificates</button><span id="sslCheckTime" class="support-meta">Not checked yet</span></div><p>Checks HTTPS certificate validity, issuer and expiry date for your public websites. Free external checker; on-demand checks only.</p><div id="sslCertificateTable" class="tablewrap empty">Press Check SSL certificates to inspect all six domains.</div></div><div class="section"><h2>Problems &amp; action items</h2><div id="projectIssueList" class="notice-list">No check has been run yet.</div></div>`}
function projectAnchor(url,label){return url?'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>':'<span class="support-meta">Not registered</span>'}
function drawProjectDirectory(){const h=$("projectDirectory");if(!h)return;let body=managedProjects.map(p=>{const c=projectChecks[p.id];return '<tr><td><b>'+esc(p.name)+'</b>'+(p.note?'<br><small>'+esc(p.note)+'</small>':'')+'</td><td>'+projectAnchor(p.url,"Open website")+(p.health?'<br>'+projectAnchor(p.health,"API health"):'')+'</td><td>'+projectAnchor(p.app,"Open app page")+'</td><td>'+projectAnchor(p.release,p.release?"Open signed APK build":"No signed release registered")+(p.release?'<br><small>'+esc(p.releaseLabel)+'</small>':'')+'</td><td>'+projectAnchor(p.repo,"App/source")+(p.webRepo?'<br>'+projectAnchor(p.webRepo,"Website source"):'')+'</td><td>'+(c?esc(c.label):'Not checked')+'</td></tr>'}).join("");h.innerHTML='<table><thead><tr><th>Project</th><th>Website</th><th>App / download</th><th>Release APK</th><th>GitHub</th><th>Status</th></tr></thead><tbody>'+body+'</tbody></table>'}
async function projectProbe(url){const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),10000);try{const r=await fetch(url,{method:"HEAD",mode:"cors",cache:"no-store",signal:ac.signal});const problem=r.status===404||r.status>=500;return {state:problem?"problem":"online",label:problem?"HTTP "+r.status+" · server problem":"Reachable · HTTP "+r.status,status:r.status}}catch(e){return {state:"unknown",label:e.name==="AbortError"?"Timeout · unable to confirm":"CORS/network blocked · unable to verify"}}finally{clearTimeout(tm)}}
async function runProjectChecks(){
 const b=$("checkAllProjects");if(b){b.disabled=true;b.textContent="Checking…"}
 const now=new Date().toLocaleString();
 await Promise.all(managedProjects.map(async p=>{if(!p.url){projectChecks[p.id]={state:"planned",label:"Planned · no public link",checkedAt:now};return}const urls=[p.url];if(p.health)urls.push(p.health);const results=await Promise.all(urls.map(projectProbe));const bad=results.some(x=>x.state==="problem"),unknown=results.some(x=>x.state==="unknown");projectChecks[p.id]={state:bad?"problem":unknown?"unknown":"online",label:bad?"Confirmed HTTP error":unknown?"Unable to verify all endpoints":"All checked endpoints reachable",results,checkedAt:now}}));
 localStorage.setItem("vr-project-checks",JSON.stringify(projectChecks));recordHealthTransitions();drawProjectDirectory();
 const all=Object.values(projectChecks),on=all.filter(x=>x.state==="online").length,bad=all.filter(x=>x.state==="problem").length,unknown=all.length-on-bad;
 const summary=$("projectSummary");if(summary)summary.querySelectorAll(".stat .value").forEach((x,i)=>x.textContent=[managedProjects.length,on,bad,unknown][i]);
 const report=$("projectHealthReport");if(report)report.innerHTML=managedProjects.map(p=>"<p><b>"+esc(p.name)+"</b> — "+esc(projectChecks[p.id]?.label||"Not checked")+"</p>").join("");
 const issues=$("projectIssueList");if(issues)issues.innerHTML=managedProjects.filter(p=>projectChecks[p.id]?.state!=="online").map(p=>"<div class=\"notice-row\"><b>"+esc(projectChecks[p.id]?.label||"Not checked")+" · "+esc(p.name)+"</b><br>"+esc(p.note||"Inspect hosting, DNS and server logs.")+"</div>").join("")||"No confirmed website/API problems found.";
 const time=$("projectCheckTime");if(time)time.textContent="Last checked: "+now;if(b){b.disabled=false;b.textContent="Check all projects"}
}
const sslMonitoredHosts=[{name:"VR Tech Solutions",host:"vrtechsolutions24.in"},{name:"Main Admin Portal",host:"admin.vrtechsolutions24.in"},{name:"AIVORA",host:"aivora.vrtechsolutions24.in"},{name:"LIFORA",host:"lifora.vrtechsolutions24.in"},{name:"VR AI CLOUD API",host:"api.vrtechsolutions24.in"},{name:"API Admin Portal",host:"admin-api.vrtechsolutions24.in"}];
async function runSSLChecks(){
 const b=$("checkSSL"),out=$("sslCertificateTable"),time=$("sslCheckTime");
 if(b){b.disabled=true;b.textContent="Checking SSL…"}
 if(out)out.innerHTML='<div class="empty">Checking certificate details…</div>';
 const escHtml=v=>esc(String(v??"—"));
 const results=await Promise.all(sslMonitoredHosts.map(async item=>{
  const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),15000);
  try{
   const response=await fetch("https://api.domainee.dev/v1/tools/ssl-check?host="+encodeURIComponent(item.host),{method:"GET",cache:"no-store",signal:ac.signal,headers:{Accept:"application/json"}});
   const payload=await response.json();
   if(!response.ok||payload?.ok!==true||!payload.data)throw new Error(payload?.error?.message||("HTTP "+response.status));
   const d=payload.data,days=Number(d.daysUntilExpiry),dateExpired=d.expired===true||days<=0,chainValid=d.authorized===true;
   const state=dateExpired?"problem":(!chainValid?"warning":(days<=14?"warning":"valid"));
   return {...item,state,days,expires:d.validTo,issuer:d.issuer?.O||d.issuer?.CN||"Certificate Authority",protocol:d.protocol||"—",authorized:chainValid,authorizationError:d.authorizationError||"",subjectCN:d.subject?.CN||"—",altNames:Array.isArray(d.altNames)?d.altNames:[]};
  }catch(e){return {...item,state:"unknown",error:e.name==="AbortError"?"Timed out":e.message||"Unable to verify"}}
  finally{clearTimeout(tm)}
 }));
 if(out){
  const rows=results.map(r=>{
   const label=r.state==="valid"?"Valid":r.state==="warning"?(r.authorized===false?"Chain validation warning":"Expiring soon"):r.state==="problem"?"Expired":"Unable to verify";
   const color=r.state==="valid"?"#15803d":r.state==="warning"?"#b45309":r.state==="problem"?"#b91c1c":"#64748b";
   const detail=r.state==="unknown"?r.error:(r.state==="problem"?"Certificate expiry date has passed":(r.authorized===false?(r.authorizationError||"Certificate chain could not be validated"):(r.days+" days remaining")));
   return '<tr><td><b>'+escHtml(r.name)+'</b><br><small>'+escHtml(r.host)+'</small></td><td><b style="color:'+color+'">'+label+'</b><br><small>'+escHtml(detail)+'</small></td><td>'+escHtml(r.expires?new Date(r.expires).toLocaleString():"—")+'</td><td>'+escHtml(r.issuer)+'</td><td>'+escHtml(r.protocol)+'</td></tr>';
  }).join("");
  out.classList.remove("empty");
  out.innerHTML='<table><thead><tr><th>Website</th><th>SSL Status</th><th>Certificate Expiry</th><th>Issuer</th><th>TLS</th></tr></thead><tbody>'+rows+'</tbody></table>';
 }
 if(time)time.textContent="Last checked: "+new Date().toLocaleString();
 if(b){b.disabled=false;b.textContent="Check SSL certificates"}
}
async function loadProjectPortfolio(){
 drawProjectDirectory();
 await loadGscPanel();
 const check=$("checkAllProjects"),open=$("openAllProjects");
 if(check)check.onclick=()=>runProjectChecks().catch(e=>console.error("Project health check failed",e));
 if(open)open.onclick=()=>managedProjects.filter(p=>p.url).forEach(p=>window.open(p.url,"_blank","noopener"));
 const sslButton=$("checkSSL");if(sslButton)sslButton.onclick=()=>runSSLChecks().catch(e=>console.error("SSL check failed",e));
 // SSL checks are user-triggered to respect the free API's daily rate limit.
 await runProjectChecks().catch(e=>{
  console.error("Automatic project health check failed",e);
  const report=$("projectHealthReport");
  if(report)report.textContent="Health check could not run. Please press Check all projects.";
 });
}

function recordHealthTransitions(){const now=new Date().toISOString();for(const p of managedProjects){const current=projectChecks[p.id]?.state;if(!current||current==="planned"||current==="unknown")continue;const previous=previousHealthStates[p.id];if(current==="problem"&&previous!=="problem")healthNotifications.unshift({id:p.id+"-"+now,type:"problem",name:p.name,message:projectChecks[p.id].label,time:now,read:false});else if(current==="online"&&previous==="problem")healthNotifications.unshift({id:p.id+"-recovered-"+now,type:"recovered",name:p.name,message:"Service is reachable again.",time:now,read:false});previousHealthStates[p.id]=current;}healthNotifications=healthNotifications.slice(0,40);localStorage.setItem("vr-health-notifications",JSON.stringify(healthNotifications));localStorage.setItem("vr-health-last-states",JSON.stringify(previousHealthStates));updateHealthNotificationBadge();}
function updateHealthNotificationBadge(){const b=document.querySelector(".notification");if(!b)return;const active=healthNotifications.some(n=>n.type==="problem"&&!n.read);b.classList.toggle("has-health-alert",active);b.style.boxShadow=active?"0 0 0 2px #dc5555":"none";b.setAttribute("aria-label",active?"Notifications · service issue detected":"Notifications");}
function startLiveHealthMonitor(){if(healthMonitorTimer)clearInterval(healthMonitorTimer);runProjectChecks().catch(e=>console.warn("Health check failed",e));healthMonitorTimer=setInterval(()=>{if(currentUser)runProjectChecks().catch(e=>console.warn("Health check failed",e))},60000);}
function dateInput(d){return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`}
async function rows(table,select="*"){const {data,error}=await sb.from(table).select(select).limit(1000);if(error)throw error;return data||[]}
function sumType(list,type){return list.filter(r=>String(r.transaction_type).toLowerCase()===type).reduce((s,r)=>s+Number(r.amount||0),0)}
function tableHTML(list,keys){if(!list.length)return'<div class="empty">No records found.</div>';const cols=keys||Object.keys(list[0]).slice(0,8);return`<table><thead><tr>${cols.map(k=>`<th>${esc(k.replaceAll("_"," "))}</th>`).join("")}</tr></thead><tbody>${list.map(r=>`<tr>${cols.map(k=>`<td>${esc(typeof r[k]==="object"?JSON.stringify(r[k]):r[k]??"—")}</td>`).join("")}</tr>`).join("")}</tbody></table>`}
function enquiriesTableHTML(list){if(!list.length)return'<div class="empty">No enquiries found.</div>';const statuses=["New","Contacted","Completed"];return`<table><thead><tr><th>Customer</th><th>Phone</th><th>Service</th><th>Message</th><th>Status</th><th>Created</th></tr></thead><tbody>${list.map(r=>`<tr><td>${esc(r.customer_name)}</td><td>${esc(r.phone)}</td><td>${esc(r.service)}</td><td>${esc(r.message||"—")}</td><td><select class="status-select" aria-label="Update enquiry status" data-enquiry-id="${esc(r.id)}" data-old-status="${esc(r.status||"New")}" onchange="updateEnquiryStatus(this)">${statuses.map(v=>`<option value="${v}" ${(r.status||"New")===v?"selected":""}>${v}</option>`).join("")}</select></td><td>${esc(r.created_at||"—")}</td></tr>`).join("")}</tbody></table>`}
async function updateEnquiryStatus(control){const id=control.dataset.enquiryId,next=control.value,previous=control.dataset.oldStatus||"New";control.disabled=true;try{const {error}=await sb.from("enquiries").update({status:next}).eq("id",id);if(error)throw error;control.dataset.oldStatus=next;const note=document.createElement("span");note.className="message";note.textContent="Saved";control.parentElement.appendChild(note);setTimeout(()=>note.remove(),1800);await audit("enquiry.status_updated",{enquiry_id:id,status:next})}catch(e){control.value=previous;alert("Status save failed: "+e.message)}finally{control.disabled=false}}
function projectRowsHTML(list){
 if(!list.length)return '<div class="empty">No projects found.</div>';
 const canEdit=["super_admin","admin"].includes(currentRole);
 const dateLabel=value=>value?new Date(value).toLocaleDateString("en-IN"):"—";
 return `<table><thead><tr><th>Project</th><th>Code</th><th>Category</th><th>Status</th><th>Priority</th><th>Progress</th><th>Tasks</th><th>Milestones</th><th>Updates</th><th>Public</th><th>Created</th><th>Updated</th><th>Action</th></tr></thead><tbody>${list.map(r=>`<tr><td><strong>${esc(r.project_name||"Project")}</strong><br><small>${esc(r.platform||"")}</small></td><td>${esc(r.project_code||"—")}</td><td>${esc(r.category||"—")}</td><td>${esc(r.status||"—")}</td><td>${esc(r.priority||"—")}</td><td>${r.progress==null?"Not measured":esc(r.progress)+"%"}</td><td>${Array.isArray(r.tasks)?r.tasks.length:0}</td><td>${Array.isArray(r.milestones)?r.milestones.length:0}</td><td>${Array.isArray(r.updates)?r.updates.length:0}</td><td>${r.is_public?"Yes":"No"}</td><td>${esc(dateLabel(r.created_at))}</td><td>${esc(dateLabel(r.updated_at))}</td><td><button class="btn tiny" type="button" data-view-project="${esc(r.id)}">View Project</button> ${canEdit?`<button class="btn tiny" type="button" data-edit-project="${esc(r.id)}">Edit</button>`:""}</td></tr>`).join("")}</tbody></table>`;
}
async function viewProject(id){
 const {data,error}=await sb.from("projects").select("*").eq("id",id).single();
 if(error){alert("Could not load project: "+error.message);return}
 const fields=Object.entries(data).filter(([k,v])=>v!==null&&v!==""&&!["id"].includes(k));
 const rows=fields.map(([key,value])=>{
  const label=key.replaceAll("_"," ").replace(/\\b\\w/g,c=>c.toUpperCase());
  const shown=Array.isArray(value)||typeof value==="object"?JSON.stringify(value,null,2):String(value);
  return `<div style="padding:10px 0;border-bottom:1px solid #303a50"><strong style="color:#e7eaf3">${esc(label)}</strong><div style="color:#cbd2e0;white-space:pre-wrap;overflow-wrap:anywhere;margin-top:4px">${esc(shown)}</div></div>`;
 }).join("");
 const modal=document.createElement("div");
 modal.id="projectViewModal";
 modal.style.cssText="position:fixed;inset:0;z-index:1000;background:#000b;display:flex;align-items:center;justify-content:center;padding:18px";
 modal.innerHTML=`<section style="width:min(760px,100%);max-height:85vh;overflow:auto;background:#151c2b;border:1px solid #354057;border-radius:14px;padding:20px;color:#e7eaf3"><div style="display:flex;align-items:center;gap:12px;justify-content:space-between"><h2 style="margin:0">${esc(data.project_name||"Project details")}</h2><button class="btn secondary" type="button" id="closeProjectView">Close</button></div><div style="margin-top:12px">${rows}</div></section>`;
 document.body.appendChild(modal);
 const close=()=>modal.remove();
 modal.querySelector("#closeProjectView").onclick=close;
 modal.addEventListener("click",e=>{if(e.target===modal)close()});
}
async function editProject(id){
 const form=$("recordForm"),message=$("formMessage");
 if(!form)return;
 message.textContent="Loading project…";
 const {data,error}=await sb.from("projects").select("*").eq("id",id).single();
 if(error){message.textContent="Could not load project: "+error.message;return}
 for(const [key,value] of Object.entries(data)){
  const field=form.elements.namedItem(key);
  if(!field)continue;
  field.value=["tasks","milestones","updates"].includes(key)?JSON.stringify(value??[],null,2):value??"";
 }
 message.textContent="Editing "+(data.project_name||"project")+". Save to update this record.";
 form.scrollIntoView({behavior:"smooth",block:"start"});
}
async function loadRecords(p){
 const h=$("tableData");
 try{
  const {data,error}=await sb.from(tables[p]).select("*").order("created_at",{ascending:false}).limit(100);
  if(error)throw error;
  if(p==="projects"){
   h.innerHTML=projectRowsHTML(data||[]);
   h.querySelectorAll("[data-view-project]").forEach(b=>b.addEventListener("click",()=>viewProject(b.dataset.viewProject)));
   h.querySelectorAll("[data-edit-project]").forEach(b=>b.addEventListener("click",()=>editProject(b.dataset.editProject)));
  }else h.innerHTML=p==="enquiries"?enquiriesTableHTML(data||[]):tableHTML(data||[]);
 }catch(e){h.innerHTML=`<div class="empty">${esc(e.message)}. Confirm table schema and RLS.</div>`}
}
async function saveRecord(e,p){
 e.preventDefault();
 const m=$("formMessage"),o=Object.fromEntries(new FormData(e.currentTarget));
 const recordId=o.recordId||null;delete o.recordId;
 Object.keys(o).forEach(k=>{if(o[k]==="")delete o[k]});
 ["customer_id","price","amount","monthly_salary","total_amount","paid_amount","progress"].forEach(k=>{if(o[k]!==undefined)o[k]=Number(o[k])});
 if(p==="enquiries"&&!o.status)o.status="New";
 if(p==="projects"){
  if(o.progress===undefined)o.progress=null;
  if(!o.status)o.status="Planning";
  if(!o.priority)o.priority="Normal";
  for(const key of ["tasks","milestones","updates"]){
   try{o[key]=o[key]?JSON.parse(o[key]):[]}catch(err){m.textContent=key+" must be valid JSON. Example: []";return}
   if(!Array.isArray(o[key])){m.textContent=key+" must be a JSON array.";return}
  }
  o.is_public=String(o.is_public)==="true";
  o.updated_at=new Date().toISOString();
 }
 if(p==="staff")o.active=true;
 const result=recordId?await sb.from(tables[p]).update(o).eq("id",recordId).select("id").maybeSingle():await sb.from(tables[p]).insert(o).select("id").single();
 if(result.error){m.textContent=result.error.message;return}
 if(recordId&&!result.data){m.textContent="No record was updated. Check your admin permission and RLS policy.";return}
 m.textContent=recordId?"Updated successfully.":"Saved.";
 e.currentTarget.reset();
 if(p==="projects")$("projectRecordId").value="";
 await loadRecords(p);
 await audit(recordId?"project.updated":"record.created",{table:tables[p],id:result.data?.id||recordId});
}
async function loadDashboard(){const countTables=["customers","enquiries","projects","staff"];const cs=await Promise.all(countTables.map(t=>sb.from(t).select("*",{count:"exact",head:true})));const [tx,inv,recent]=await Promise.all([sb.from("transactions").select("transaction_type,amount,transaction_date,description,created_at").limit(2000),sb.from("invoices").select("total_amount,paid_amount").limit(1000),sb.from("transactions").select("transaction_type,amount,transaction_date,description,created_at").order("created_at",{ascending:false}).limit(6)]);const list=tx.error?[]:tx.data||[],income=sumType(list,"income"),expense=sumType(list,"expense"),due=inv.error?null:(inv.data||[]).reduce((s,r)=>s+Math.max(0,Number(r.total_amount||0)-Number(r.paid_amount||0)),0);const vals=[cs[0].error?"—":cs[0].count,cs[1].error?"—":cs[1].count,cs[2].error?"—":cs[2].count,due===null?"—":money(due),tx.error?"—":money(income),tx.error?"—":money(expense),tx.error?"—":money(income-expense),cs[3].error?"—":cs[3].count];document.querySelectorAll("#pageContent .stat .value").forEach((el,i)=>el.textContent=vals[i]??"—");renderChart(list.filter(r=>String(r.transaction_type).toLowerCase()==="income"),$("dashboardChart"));$("recentActivity").innerHTML=recent.error?`<div class="empty">${esc(recent.error.message)}</div>`:tableHTML(recent.data||[],["transaction_type","description","transaction_date","amount"]);const alerts=[];if(!inv.error){const unpaid=(inv.data||[]).filter(r=>Number(r.total_amount||0)>Number(r.paid_amount||0)).length;if(unpaid)alerts.push(`<div class="notice-row"><strong>${unpaid} unpaid invoice(s)</strong> · check collections.</div>`)}try{const ar=await rows("approval_requests","status");const pending=ar.filter(a=>/pending/i.test(a.status||"")).length;if(pending)alerts.push(`<div class="notice-row"><strong>${pending} approval(s) need review.</strong></div>`)}catch{}$("dashboardAlerts").innerHTML=alerts.join("")||'<div class="notice-row">No outstanding alerts found from available data.</div>';const report=$("dashboardReport");if(report)report.innerHTML=`<div data-csv="dashboardReport">Customers,${vals[0]}\nEnquiries,${vals[1]}\nProjects,${vals[2]}\nIncome,${tx.error?"Unavailable":income}\nExpenses,${tx.error?"Unavailable":expense}\nNet profit,${tx.error?"Unavailable":income-expense}</div>`}
function renderChart(list,holder){if(!holder)return;const m=new Map();list.forEach(r=>{const d=String(r.transaction_date||r.created_at||"");if(d.length>=7)m.set(d.slice(0,7),(m.get(d.slice(0,7))||0)+Number(r.amount||0))});const data=[...m.entries()].sort(([a],[b])=>a.localeCompare(b)).slice(-8);if(!data.length){holder.innerHTML='<div class="empty">No dated income data available. Add transactions to see the chart.</div>';return}const max=Math.max(...data.map(x=>x[1]),1),x=i=>40+i*(620/Math.max(data.length-1,1)),y=v=>145-v/max*110,pts=data.map((d,i)=>`${x(i)},${y(d[1])}`).join(" "),area=`M ${x(0)},160 L ${data.map((d,i)=>`${x(i)},${y(d[1])}`).join(" L ")} L ${x(data.length-1)},160 Z`;holder.innerHTML=`<svg class="chart-svg" viewBox="0 0 700 195" role="img" aria-label="Revenue by month"><defs><linearGradient id="fillRev" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#8b83ff" stop-opacity=".36"/><stop offset="1" stop-color="#8b83ff" stop-opacity="0"/></linearGradient></defs><path d="${area}" fill="url(#fillRev)"/><polyline class="chart-line" points="${pts}" fill="none" stroke="#9b93ff" stroke-width="3" stroke-linecap="round"/>${data.map((d,i)=>`<circle class="chart-point" style="animation-delay:${i*60}ms" cx="${x(i)}" cy="${y(d[1])}" r="4" fill="#d1ceff"><title>${esc(d[0])}: ${money(d[1])}</title></circle><text x="${x(i)}" y="181" text-anchor="middle" fill="#929bb0" font-size="10">${esc(d[0].slice(2))}</text>`).join("")}</svg>`}
async function loadCRM(){try{const [c,l,p,t]=await Promise.all([rows("customers"),rows("enquiries"),rows("projects"),rows("transactions","transaction_type,amount")]);const won=p.filter(x=>/complete|won|delivered/i.test(x.status||"")).length;document.querySelectorAll("#pageContent .stat .value").forEach((e,i)=>e.textContent=[c.length,l.length,money(sumType(t,"income")),l.length?`${Math.round(won/l.length*100)}%`:"—"][i]);$("crmFunnel").innerHTML=`<div class="grid">${stat("New leads",l.filter(x=>/new|open|pending/i.test(x.status||"new")).length)}${stat("In progress",l.filter(x=>/contact|qualif|progress/i.test(x.status||"")).length)}${stat("Projects won",won)}</div>`;$("crmLeads").innerHTML=tableHTML(l.slice(0,20),["customer_name","service","status","created_at"]);const follow=()=>{const open=l.filter(x=>!/completed|closed|converted|won/i.test(x.status||""));$("crmFollowups").innerHTML=tableHTML(open.slice(0,100).map(x=>({...x,follow_up_signal:/new|open|pending/i.test(x.status||"")?"Follow up needed":"In progress"})),["customer_name","service","status","follow_up_signal","created_at"])};follow();$("refreshCrmFollowups").onclick=async()=>{try{const fresh=await rows("enquiries");$("crmFollowups").innerHTML=tableHTML(fresh.filter(x=>!/completed|closed|converted|won/i.test(x.status||"")).slice(0,100).map(x=>({...x,follow_up_signal:/new|open|pending/i.test(x.status||"")?"Follow up needed":"In progress"})),["customer_name","service","status","follow_up_signal","created_at"])}catch(e){$("crmFollowups").textContent=e.message}}}catch(e){$("crmFunnel").textContent=`CRM data unavailable: ${e.message}`}}
async function loadPipeline(){const holder=$("pipelineBoard"),stages=["Planning","In Progress","Review","Completed"];try{const projects=await rows("projects");holder.innerHTML=`<div class="board">${stages.map(stage=>{const list=projects.filter(p=>stageMatch(p.status,stage));return`<section class="board-column" data-stage="${stage}"><h3>${stage}<span class="board-count">${list.length}</span></h3>${list.map(p=>`<article class="board-card" draggable="true" data-id="${esc(p.id)}"><strong>${esc(p.project_name||p.name||"Project")}</strong><small>${esc(p.status||stage)} · ${p.deadline?`Due ${esc(p.deadline)}`:"No deadline"}</small><small>${p.price?`Value ${money(p.price)}`:"Value not set"}</small></article>`).join("")||'<div class="empty">No projects</div>'}</section>`}).join("")}</div>`;wireBoard()}catch(e){holder.textContent=`Project pipeline unavailable: ${e.message}`}}
function stageMatch(status,stage){const s=String(status||"Planning").toLowerCase();return stage==="Planning"?/new|planning|pending|backlog/.test(s):stage==="In Progress"?/progress|development|active|started/.test(s):stage==="Review"?/review|hold|approval/.test(s):/complete|done|delivered|closed/.test(s)}
function wireBoard(){let dragged=null;document.querySelectorAll(".board-card").forEach(card=>{card.ondragstart=()=>{dragged=card;card.style.opacity=".45"};card.ondragend=()=>{card.style.opacity="1"}});document.querySelectorAll(".board-column").forEach(col=>{col.ondragover=e=>{e.preventDefault();col.classList.add("drag-over")};col.ondragleave=()=>col.classList.remove("drag-over");col.ondrop=async e=>{e.preventDefault();col.classList.remove("drag-over");if(!dragged)return;const id=dragged.dataset.id,stage=col.dataset.stage;if(!id||id==="undefined"){alert("This project has no ID; status was not changed.");return}const {error}=await sb.from("projects").update({status:stage,updated_at:new Date().toISOString()}).eq("id",id);if(error){alert(`Update denied: ${error.message}`);return}await audit("project.stage_changed",{id,stage});await loadPipeline()}})}
async function loadTeam(){try{const [s,p]=await Promise.all([rows("staff"),rows("projects")]);const pay=s.reduce((a,x)=>a+Number(x.monthly_salary||0),0),active=s.filter(x=>x.active!==false).length;document.querySelectorAll("#pageContent .stat .value").forEach((e,i)=>e.textContent=[s.length,money(pay),p.filter(x=>/progress|active|planning/i.test(x.status||"")).length,s.length?`${Math.round(active/s.length*100)}%`:"—"][i]);$("teamList").innerHTML=tableHTML(s,["name","job_title","department","phone","active"])}catch(e){$("teamList").textContent=`Team table unavailable: ${e.message}`}}
async function loadSalesReport(){const msg=$("salesMessage"),from=$("salesFrom").value,to=$("salesTo").value;if(from&&to&&from>to){msg.textContent="Start date must be before end date.";return}msg.textContent="Loading…";const [tx,inv]=await Promise.all([sb.from("transactions").select("transaction_type,amount,transaction_date,description,created_at").limit(2000),sb.from("invoices").select("total_amount,paid_amount,invoice_date,created_at").limit(2000)]);if(tx.error){msg.textContent=tx.error.message;return}const inRange=(r,k)=>{const d=String(r[k]||r.created_at||"").slice(0,10);return(!from||d>=from)&&(!to||d<=to)},all=(tx.data||[]).filter(r=>inRange(r,"transaction_date")),inc=all.filter(r=>String(r.transaction_type).toLowerCase()==="income"),exp=sumType(all,"expense"),rev=sumType(inc,"income"),invs=(inv.data||[]).filter(r=>inRange(r,"invoice_date")),balance=invs.reduce((s,r)=>s+Math.max(0,Number(r.total_amount||0)-Number(r.paid_amount||0)),0);document.querySelectorAll("#salesMetrics .stat .value").forEach((e,i)=>e.textContent=[money(rev),money(exp),money(rev-exp),inv.error?"—":money(balance)][i]);renderChart(inc,$("salesChart"));$("salesTable").innerHTML=tableHTML(inc,["transaction_date","description","amount"]);msg.textContent=`${inc.length} income records${inv.error?" · invoice data unavailable":""}`}
async function submitTicket(e){e.preventDefault();const o=Object.fromEntries(new FormData(e.currentTarget));o.status="Open";o.created_by=currentUser?.id;const {error}=await sb.from("support_tickets").insert(o);if(error){$("ticketMessage").textContent=`Ticket table/RLS required: ${error.message}`;return}$("ticketMessage").textContent="Ticket created.";e.currentTarget.reset();await audit("support_ticket.created",{subject:o.subject});await loadTickets()}
async function loadTickets(){try{const data=await rows("support_tickets");$("ticketList").innerHTML=tableHTML(data,["customer_name","subject","priority","status","created_at"])}catch(e){$("ticketList").textContent=`Configure support_tickets with RLS: ${e.message}`}}
async function submitApproval(e){e.preventDefault();const o={title:$("approvalTitle").value.trim(),details:$("approvalDetails").value.trim(),amount:$("approvalAmount").value?Number($("approvalAmount").value):null,status:"pending",requested_by:currentUser?.id};const {error}=await sb.from("approval_requests").insert(o);if(error){$("approvalMessage").textContent=error.message;return}$("approvalMessage").textContent="Submitted for approval.";e.currentTarget.reset();await audit("approval.submitted",{title:o.title});await loadApprovals()}
async function loadApprovals(){try{const data=await rows("approval_requests");const h=$("approvalList");h.innerHTML=data.length?`<table><thead><tr><th>Request</th><th>Amount</th><th>Status</th><th>Action</th></tr></thead><tbody>${data.map(r=>`<tr><td>${esc(r.title||r.details||"Request")}</td><td>${r.amount==null?"—":money(r.amount)}</td><td>${esc(r.status||"pending")}</td><td>${/pending/i.test(r.status||"")&&["admin","super_admin","manager"].includes(currentRole)?`<button class="btn tiny" data-approval="approved" data-id="${esc(r.id)}">Approve</button><button class="btn tiny" data-approval="rejected" data-id="${esc(r.id)}">Reject</button>`:"—"}</td></tr>`).join("")}</tbody></table>`:'<div class="empty">No requests.</div>';h.querySelectorAll("[data-approval]").forEach(b=>b.onclick=()=>decideApproval(b.dataset.id,b.dataset.approval))}catch(e){$("approvalList").textContent=`Configure approval_requests and RLS: ${e.message}`}}
async function decideApproval(id,status){if(!confirm(`${status} this request?`))return;const {error}=await sb.from("approval_requests").update({status,reviewed_by:currentUser?.id}).eq("id",id);if(error){alert(`Action denied: ${error.message}`);return}await audit("approval.reviewed",{id,status});await loadApprovals()}
async function loadAudit(){try{const d=await rows("audit_logs");$("auditList").innerHTML=tableHTML(d.slice(0,200))}catch(e){$("auditList").textContent=`Audit log unavailable: ${e.message}`}}
async function loadCompliance(){try{const d=await rows("audit_logs","action,created_at");$("complianceList").innerHTML=`${stat("Available audit events",d.length,"From audit_logs table")}${tableHTML(d.slice(0,20),["action","created_at"])}`}catch(e){$("complianceList").textContent=`Compliance evidence unavailable: ${e.message}`}}
async function audit(action,metadata={}){if(!sb||!currentUser)return;const {error}=await sb.from("audit_logs").insert({actor_id:currentUser.id,action,metadata});if(error)console.info("Audit insert unavailable; configure a protected server-side audit trail.",error.message)}
async function loadRoleInfo(){const p=$("roleDetails");try{const {data,error}=await sb.from("user_roles").select("role").eq("user_id",currentUser.id).maybeSingle();if(error)throw error;currentRole=Object.hasOwn(rolePages,String(data?.role||"staff").toLowerCase())?String(data?.role||"staff").toLowerCase():"staff";p.textContent=`Signed in: ${currentUser.email||"account"}. Role: ${currentRole}. Navigation restrictions are convenience only; RLS must enforce data permissions.`;$("accessStatus").textContent="Never grant roles in this browser. Use trusted server-side role administration and Supabase RLS.";document.querySelectorAll("#nav [data-page]").forEach(b=>b.hidden=!accessible(b.dataset.page))}catch(e){currentRole="staff";p.textContent=`Role lookup unavailable; defaulting to staff UI: ${e.message}`;document.querySelectorAll("#nav [data-page]").forEach(b=>b.hidden=!accessible(b.dataset.page))}}
function exportCSV(id){const el=$(id);if(!el){alert("No report data available yet.");return}let rowsOut=[];const table=el.querySelector("table");if(table)rowsOut=[...table.querySelectorAll("tr")].map(tr=>[...tr.querySelectorAll("th,td")].map(td=>td.innerText));else{const csv=el.querySelector("[data-csv]")?.textContent;if(csv)rowsOut=csv.split("\n").map(line=>line.split(","));else{alert("No tabular data available to export.");return}}const csv=rowsOut.map(row=>row.map(v=>`"${String(v??"").replaceAll('"','""')}"`).join(",")).join("\r\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"}));a.download=`vr-tech-${id}-${dateInput(new Date())}.csv`;a.click();URL.revokeObjectURL(a.href)}
function setupNotifications(){const b=document.querySelector(".notification");if(!b)return;b.title="Open notifications";b.onclick=async()=>{let panel=$("notificationPanel");if(panel){panel.remove();return}panel=document.createElement("aside");panel.id="notificationPanel";panel.className="notification-panel";panel.innerHTML="<h3>Notifications</h3><div class='empty'>Loading current alerts…</div>";document.body.appendChild(panel);const notes=[];const health=healthNotifications.filter(n=>!n.read);if(health.length)notes.push("<div class=\"notice-row\"><strong>Live service alerts</strong><br>"+health.slice(0,8).map(n=>esc(n.name)+": "+esc(n.message)+" · "+(n.type==="problem"?"ISSUE":"RECOVERED")).join("<br>")+"</div>");try{const inv=await rows("invoices","total_amount,paid_amount,due_date");const overdue=inv.filter(x=>x.due_date&&x.due_date<dateInput(new Date())&&Number(x.total_amount)>Number(x.paid_amount));if(overdue.length)notes.push(`<div class="notice-row"><strong>${overdue.length} overdue invoice(s)</strong><br>Review outstanding balances.</div>`)}catch{}try{const ar=await rows("approval_requests","title,status");const pending=ar.filter(x=>/pending/i.test(x.status||""));if(pending.length)notes.push(`<div class="notice-row"><strong>${pending.length} pending approvals</strong><br>${pending.slice(0,3).map(x=>esc(x.title)).join(" · ")}</div>`)}catch{}panel.innerHTML=`<h3>Notifications</h3>${notes.join("")||'<div class="empty">No alerts in available data.</div>'}`}}
function setupTheme(){const top=document.querySelector(".top-right");if(!top||$("themeToggle"))return;const b=document.createElement("button");b.id="themeToggle";b.type="button";b.className="icon-button";b.title="Toggle display theme";b.setAttribute("aria-label","Toggle theme");b.textContent="◐";top.insertBefore(b,top.querySelector(".profile"));if(localStorage.getItem("vr-theme")==="light")document.body.classList.add("theme-light");b.onclick=()=>{document.body.classList.toggle("theme-light");localStorage.setItem("vr-theme",document.body.classList.contains("theme-light")?"light":"dark")}}
function bind(){ $("loginForm").addEventListener("submit",e=>{e.preventDefault();const button=$("signInBtn");if(button)button.disabled=true;const message=$("loginMessage");if(message)message.textContent="Signing in…";signIn($("email").value.trim(),$("password").value).catch(error=>{if(message)message.textContent=error?.message||"Sign-in failed. Please try again.";}).finally(()=>{if(button)button.disabled=false;});});$("forgotBtn").addEventListener("click",forgotPassword);$("logoutBtn").addEventListener("click",signOut);$("refreshBtn").addEventListener("click",()=>renderPage(document.querySelector("#nav .active")?.dataset.page||"dashboard"));$("nav").addEventListener("click",e=>{const b=e.target.closest("[data-page]");if(b&&!b.hidden)renderPage(b.dataset.page)});$("resetForm")?.addEventListener("submit",async e=>{e.preventDefault();if($("newPassword").value!==$("confirmPassword").value){$("resetMessage").textContent="Passwords do not match.";return}const {error}=await sb.auth.updateUser({password:$("newPassword").value});$("resetMessage").textContent=error?error.message:"Password updated.";if(!error)setTimeout(showApp,900)});$("backToLoginBtn")?.addEventListener("click",()=>{history.replaceState({},document.title,location.pathname);showLogin()});document.querySelector(".search input")?.addEventListener("input",e=>document.querySelectorAll("#pageContent tbody tr").forEach(r=>r.hidden=!r.textContent.toLowerCase().includes(e.target.value.toLowerCase())));document.querySelector(".menu-toggle")?.addEventListener("click",()=>$("nav").classList.toggle("nav-open"))}

try{installStyle();}catch(error){console.error("Style setup failed",error);}
try{addNav();}catch(error){console.error("Navigation setup failed",error);}
try{setupTheme();}catch(error){console.warn("Theme setup skipped",error);}
try{setupNotifications();}catch(error){console.warn("Notification setup skipped",error);}
try{bind();}catch(error){console.error("Event binding failed",error);const message=$("loginMessage");if(message)message.textContent="Portal initialization error: "+(error?.message||"Please refresh the page.");}
if(SUPABASE_URL.startsWith("https://")&&window.supabase)sb=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
if(!sb)showLogin("Supabase unavailable. Check the CDN connection and configuration.");else{
 if(location.hash.includes("type=recovery")){$("loginView").classList.add("hidden");$("resetView").classList.remove("hidden")}
 sb.auth.getSession().then(({data,error})=>{
  if(error){showLogin(error.message);return}
  const user=data.session?.user;
  if(user&&!location.hash.includes("type=recovery"))activateSession(user);
  else if(!location.hash.includes("type=recovery"))showLogin()
 }).catch(e=>showLogin(e.message));
 sb.auth.onAuthStateChange((event,session)=>{
  if(event==="SIGNED_IN"&&session?.user)setTimeout(()=>activateSession(session.user),0);
  else if(event==="TOKEN_REFRESHED"&&session?.user)currentUser=session.user;
  else if(event==="SIGNED_OUT"){currentUser=null;currentRole="staff";activeUserId=null;showLogin()}
  else if(event==="PASSWORD_RECOVERY"){$("loginView").classList.add("hidden");$("resetView").classList.remove("hidden")}
 })
}

/* Owner-controlled worker accounts and assigned work. Privileged actions run server-side. */
async function callWorkAdmin(payload){
 const {data:{session}}=await sb.auth.getSession();if(!session?.access_token)throw new Error("Please sign in again.");
 const response=await fetch(SUPABASE_URL+"/functions/v1/portal-work-admin",{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+session.access_token,"apikey":SUPABASE_ANON_KEY},body:JSON.stringify(payload)});
 const result=await response.json().catch(()=>({error:"Invalid server response"}));if(!response.ok)throw new Error(result.error||"Request failed.");return result;
}
function workManagementHTML(){return `
 <div class="section"><h2>Create a worker account</h2><p>Create a worker login directly. The worker can access only tasks you assign.</p><form id="workerForm"><div class="formrow"><div><label>Worker name</label><input name="display_name" maxlength="100" required></div><div><label>Work email</label><input name="email" type="email" autocomplete="off" required></div><div><label>Set temporary password</label><input name="password" type="password" minlength="8" autocomplete="new-password" required></div></div><p>Neenu set maaduva password na worker login-ge use maadabahudu. Worker-ge secure-aagi share maadi.</p><button class="btn" type="submit">Create worker account</button> <span id="workerMessage" class="message" role="status"></span></form></div>
 <div class="section"><h2>Assign work</h2><form id="assignWorkForm"><div class="formrow"><div><label>Task title</label><input name="title" maxlength="180" required></div><div><label>Assign to worker</label><select name="assigned_to" id="workerSelect" required><option value="">Loading workers…</option></select></div><div><label>Due date</label><input name="due_date" type="date"></div><div><label>Work details</label><textarea name="description" rows="3" placeholder="Explain what the worker needs to do"></textarea></div></div><button class="btn" type="submit">Assign work</button> <span id="assignMessage" class="message" role="status"></span></form></div>
 <div class="section"><div class="toolbar"><h2 style="margin:0 auto 0 0">Worker accounts</h2><button class="btn secondary" id="refreshWorkers">Refresh</button></div><div id="workerList" class="tablewrap empty">Loading workers…</div></div>
 <div class="section"><h2>All assigned work</h2><div id="ownerTaskList" class="tablewrap empty">Loading tasks…</div></div>`}
function myTasksHTML(){return `<div class="section"><h2>My assigned work</h2><p>You can view and update only tasks assigned to your account. Other company data and administration controls are not available to worker accounts.</p><div id="myTaskList" class="tablewrap empty">Loading your tasks…</div></div>`}
async function loadWorkManagement(){
 const workerForm=$("workerForm"),assignForm=$("assignWorkForm");
 workerForm.onsubmit=async e=>{e.preventDefault();const data=Object.fromEntries(new FormData(workerForm)),msg=$("workerMessage");msg.textContent="Creating worker account…";try{const r=await callWorkAdmin({action:"create_worker",email:data.email,password:data.password,display_name:data.display_name});msg.textContent=r.message||"Worker account created.";workerForm.reset();await loadWorkerDirectory()}catch(err){msg.textContent=err.message}};
 assignForm.onsubmit=async e=>{e.preventDefault();const data=Object.fromEntries(new FormData(assignForm)),msg=$("assignMessage");msg.textContent="Assigning…";try{await callWorkAdmin({action:"assign_task",title:data.title,description:data.description,assigned_to:data.assigned_to,due_date:data.due_date||null});msg.textContent="Work assigned successfully.";assignForm.reset();await loadOwnerTasks()}catch(err){msg.textContent=err.message}};
 $("refreshWorkers").onclick=()=>loadWorkerDirectory();await Promise.all([loadWorkerDirectory(),loadOwnerTasks()]);
}
async function loadWorkerDirectory(){
 const host=$("workerList");if(!host)return;host.textContent="Loading workers…";
 try{const r=await callWorkAdmin({action:"list_workers"}),workers=r.workers||[];
  $("workerSelect").innerHTML='<option value="">Choose a worker</option>'+workers.map(w=>'<option value="'+esc(w.id)+'">'+esc(w.display_name||w.email)+' · '+esc(w.email)+'</option>').join("");
  host.innerHTML=workers.length?'<table><thead><tr><th>Name</th><th>Email</th><th>Account</th><th>Created</th></tr></thead><tbody>'+workers.map(w=>'<tr><td>'+esc(w.display_name||"—")+'</td><td>'+esc(w.email)+'</td><td><span class="pill">'+(w.confirmed?"Active":"Invitation pending")+'</span></td><td>'+esc(w.created_at?new Date(w.created_at).toLocaleDateString():"—")+'</td></tr>').join("")+'</tbody></table>':'<div class="empty">No worker accounts created yet.</div>';
 }catch(e){host.textContent="Worker list unavailable: "+e.message}
}
async function loadOwnerTasks(){
 const host=$("ownerTaskList");if(!host)return;host.textContent="Loading tasks…";
 const {data,error}=await sb.from("work_assignments").select("id,title,description,assigned_to,status,due_date,created_at").order("created_at",{ascending:false}).limit(300);
 if(error){host.textContent="Could not load tasks: "+error.message;return}
 let workers=[];try{workers=(await callWorkAdmin({action:"list_workers"})).workers||[]}catch{}
 const names=new Map(workers.map(w=>[w.id,w.display_name||w.email]));
 host.innerHTML=data?.length?'<table><thead><tr><th>Task</th><th>Assigned worker</th><th>Status</th><th>Due date</th></tr></thead><tbody>'+data.map(t=>'<tr><td><strong>'+esc(t.title)+'</strong><br><small>'+esc(t.description||"")+'</small></td><td>'+esc(names.get(t.assigned_to)||t.assigned_to)+'</td><td><span class="pill">'+esc(t.status)+'</span></td><td>'+esc(t.due_date||"—")+'</td></tr>').join("")+'</tbody></table>':'<div class="empty">No work has been assigned yet.</div>';
}
async function loadMyTasks(){
 const host=$("myTaskList");if(!host)return;host.textContent="Loading your tasks…";
 const {data,error}=await sb.from("work_assignments").select("id,title,description,status,due_date,completion_note,created_at").order("created_at",{ascending:false});
 if(error){host.textContent="Could not load your tasks: "+error.message;return}
 host.innerHTML=data?.length?data.map(t=>'<div class="team-card" data-task-row="'+esc(t.id)+'" style="margin:10px 0"><h3>'+esc(t.title)+'</h3><p>'+esc(t.description||"No additional details.")+'</p><p><strong>Due:</strong> '+esc(t.due_date||"Not set")+' · <strong>Status:</strong> '+esc(t.status)+'</p><div class="formrow"><div><label>Update status</label><select data-task-status><option value="assigned" '+(t.status==="assigned"?"selected":"")+'>Assigned</option><option value="in_progress" '+(t.status==="in_progress"?"selected":"")+'>In progress</option><option value="completed" '+(t.status==="completed"?"selected":"")+'>Completed</option></select></div><div><label>Completion note / progress</label><textarea data-task-note rows="2">'+esc(t.completion_note||"")+'</textarea></div></div><button class="btn tiny" data-save-task="'+esc(t.id)+'">Save progress</button> <span class="message" data-task-message role="status"></span></div>').join(""):'<div class="empty">No work assigned to you yet. Check again later.</div>';
 host.querySelectorAll("[data-save-task]").forEach(button=>button.onclick=async()=>{const row=button.closest("[data-task-row]"),msg=row.querySelector("[data-task-message]");button.disabled=true;msg.textContent="Saving…";const {error}=await sb.from("work_assignments").update({status:row.querySelector("[data-task-status]").value,completion_note:row.querySelector("[data-task-note]").value,updated_at:new Date().toISOString()}).eq("id",button.dataset.saveTask);button.disabled=false;msg.textContent=error?"Could not save: "+error.message:"Progress saved.";});
}
