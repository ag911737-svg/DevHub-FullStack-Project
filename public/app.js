const $ = (s) => document.querySelector(s);
const state = { token: localStorage.getItem("devhub_token"), user: null, mode: "login" };
const demoProjects = [
  { id:"demo-1", title:"FocusFlow — Study Planner", description:"A clean workspace to plan study sessions, track goals and build consistent learning habits.", tech:["JavaScript","CSS","Productivity"], authorId:"demo", createdAt:new Date().toISOString() },
  { id:"demo-2", title:"Weatherly Dashboard", description:"A responsive weather experience with location search, forecasts and a calm data-first interface.", tech:["React","API","UI Design"], authorId:"demo", createdAt:new Date().toISOString() },
  { id:"demo-3", title:"Pixel Portfolio", description:"A personal portfolio template designed to make creative work feel clear, memorable and easy to explore.", tech:["HTML","CSS","Responsive"], authorId:"demo", createdAt:new Date().toISOString() }
];
const esc = (s="") => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
async function api(url, options={}) {
  const headers = { "Content-Type":"application/json", ...(options.headers||{}) };
  if (state.token) headers.Authorization = `Bearer ${state.token}`;
  const response = await fetch(url, { ...options, headers });
  const data = await response.json().catch(()=>({}));
  if (!response.ok) throw new Error(data.message || "Something went wrong.");
  return data;
}
function toast(message) { const el=$("#toast"); el.textContent=message; el.classList.add("show"); setTimeout(()=>el.classList.remove("show"),2600); }
function openAuth(mode="login") {
  state.mode=mode; $("#modalTitle").textContent=mode==="login"?"Welcome back.":"Make room for ideas.";
  $("#modalSub").textContent=mode==="login"?"Sign in to continue your journey.":"Create an account and share what you build.";
  $("#nameLabel").classList.toggle("hidden",mode==="login");
  $("#authForm").elements.password.autocomplete=mode==="login"?"current-password":"new-password";
  $("#authSubmit").textContent=mode==="login"?"Log in":"Create account";
  $("#authSwitch").innerHTML=mode==="login"?'New here? <button type="button">Create an account</button>':'Already have an account? <button type="button">Log in</button>';
  $("#authSwitch button").onclick=()=>openAuth(mode==="login"?"register":"login");
  $("#authError").textContent=""; $("#authForm").reset(); $("#modalBackdrop").classList.remove("hidden");
}
function closeAuth(){ $("#modalBackdrop").classList.add("hidden"); }
function updateUser() {
  if(state.user){$("#userMenu").classList.remove("hidden");$("#userMenu").textContent=(state.user.name||"D").slice(0,1).toUpperCase();$("#loginOpen").classList.add("hidden");$("#registerOpen").classList.add("hidden");}
  else{$("#userMenu").classList.add("hidden");$("#loginOpen").classList.remove("hidden");$("#registerOpen").classList.remove("hidden");}
}
async function loadUser(){
  if(!state.token){updateUser();return;}
  try{const data=await api("/api/auth/me");state.user=data.user;}
  catch{state.token=null;localStorage.removeItem("devhub_token");}
  updateUser();
}
function projectCard(p){
  const tags=(p.tech||[]).slice(0,4).map(t=>`<span class="tag">${esc(t)}</span>`).join("");
  const mine=state.user && p.authorId===state.user.id;
  const date=new Date(p.createdAt).toLocaleDateString(undefined,{month:"short",day:"numeric"});
  return `<article class="project-card"><div class="project-top"><span class="project-symbol">⌘</span><span class="project-date">${esc(date)}</span></div><h3>${esc(p.title)}</h3><p>${esc(p.description)}</p><div class="tags">${tags}</div><div class="project-footer"><span>By ${esc(p.authorName||"Community builder")}</span><span>${p.link?`<a href="${esc(p.link)}" target="_blank" rel="noopener noreferrer">View project ↗</a>`:"Community project"}</span>${mine?`<button data-delete="${esc(p.id)}">Delete</button>`:""}</div></article>`;
}
async function loadProjects(){
  try{
    const data=await api("/api/projects"); const projects=data.projects.length?data.projects:demoProjects;
    $("#projectGrid").innerHTML=projects.map(projectCard).join("");
    $("#projectCount").textContent=`${data.projects.length||"3 sample"} projects`;
  }catch{
    $("#projectGrid").innerHTML=demoProjects.map(projectCard).join("");
    $("#projectCount").textContent="Sample projects";
  }
}
$("#authForm").addEventListener("submit",async e=>{
  e.preventDefault();const form=new FormData(e.currentTarget);const payload=Object.fromEntries(form.entries());
  $("#authSubmit").disabled=true;$("#authError").textContent="";
  try{
    const data=await api(`/api/auth/${state.mode}`,{method:"POST",body:JSON.stringify(payload)});
    state.token=data.token;state.user=data.user;localStorage.setItem("devhub_token",state.token);
    closeAuth();updateUser();await loadProjects();toast(state.mode==="login"?"You're signed in.":"Account created. Welcome to DevHub!");
  }catch(err){$("#authError").textContent=err.message;}
  finally{$("#authSubmit").disabled=false;}
});
function openProject(){if(!state.user){openAuth("login");toast("Sign in to publish a project.");return;}$("#projectError").textContent="";$("#projectForm").reset();$("#projectBackdrop").classList.remove("hidden");}
$("#projectForm").addEventListener("submit",async e=>{
  e.preventDefault();const f=new FormData(e.currentTarget);const payload={title:f.get("title"),description:f.get("description"),tech:String(f.get("tech")||"").split(",").map(x=>x.trim()).filter(Boolean),link:f.get("link")};
  try{await api("/api/projects",{method:"POST",body:JSON.stringify(payload)});$("#projectBackdrop").classList.add("hidden");await loadProjects();toast("Your project is now live on DevHub.");}
  catch(err){$("#projectError").textContent=err.message;}
});
$("#projectGrid").addEventListener("click",async e=>{
  const id=e.target.dataset.delete;if(!id)return;
  if(!confirm("Delete this project?"))return;
  try{await api(`/api/projects/${id}`,{method:"DELETE"});await loadProjects();toast("Project deleted.");}catch(err){toast(err.message);}
});
$("#loginOpen").onclick=()=>openAuth("login");
$("#registerOpen").onclick=()=>openAuth("register");
$("#heroJoin").onclick=()=>openAuth("register");
$("#ctaJoin").onclick=()=>openAuth("register");
$("#addProject").onclick=openProject;
$("#modalClose").onclick=closeAuth;
$("#projectClose").onclick=()=>$("#projectBackdrop").classList.add("hidden");
$("#modalBackdrop").addEventListener("click",e=>{if(e.target.id==="modalBackdrop")closeAuth();});
$("#projectBackdrop").addEventListener("click",e=>{if(e.target.id==="projectBackdrop")$("#projectBackdrop").classList.add("hidden");});
$("#userMenu").onclick=()=>{if(confirm("Sign out of DevHub?")){state.token=null;state.user=null;localStorage.removeItem("devhub_token");updateUser();loadProjects();toast("You have been signed out.");}};
$("#year").textContent=new Date().getFullYear();
(async()=>{await loadUser();await loadProjects();})();
