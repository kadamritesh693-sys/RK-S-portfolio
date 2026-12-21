"use strict";
// Shared DOM helpers and defensive storage (works when localStorage is blocked).
const $ = (id) => document.getElementById(id);
const config = window.RK_CONFIG;
const store = {
  read(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } },
  write(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } }
};

// 1. Theme, colour, typography and reduced-motion preference.
const defaults = { theme: "dark", accent: "teal", size: "normal", motion: false };
const saved = store.read("rk-v2-settings", defaults);
let prefs = { ...defaults, ...(saved && typeof saved === "object" ? saved : {}) };
if (!["system","dark","light"].includes(prefs.theme)) prefs.theme = "system";
if (!["teal","blue","violet","amber"].includes(prefs.accent)) prefs.accent = "teal";
if (!["normal","large","larger"].includes(prefs.size)) prefs.size = "normal";
const systemTheme = matchMedia("(prefers-color-scheme: light)");
const systemMotion = matchMedia("(prefers-reduced-motion: reduce)");
const reduced = () => prefs.motion || systemMotion.matches;
function applyPreferences() {
  const root = document.documentElement;
  root.dataset.theme = prefs.theme === "system" ? (systemTheme.matches ? "light" : "dark") : prefs.theme;
  root.dataset.accent = prefs.accent;
  root.dataset.size = prefs.size;
  root.dataset.motion = reduced() ? "reduce" : "normal";
}
applyPreferences();
systemTheme.addEventListener("change", applyPreferences);
systemMotion.addEventListener("change", applyPreferences);
if ($("theme-setting")) {
  function syncSettings() {
    $("theme-setting").value = prefs.theme;
    $("accent-setting").value = prefs.accent;
    $("size-setting").value = prefs.size;
    $("motion-setting").checked = Boolean(prefs.motion);
  }
  function updateSettings() {
    prefs = { theme: $("theme-setting").value, accent: $("accent-setting").value, size: $("size-setting").value, motion: $("motion-setting").checked };
    applyPreferences();
    $("settings-status").textContent = store.write("rk-v2-settings", prefs) ? "Preferences saved in this browser." : "Preferences applied for this page only.";
  }
  syncSettings();
  for (const id of ["theme-setting","accent-setting","size-setting","motion-setting"]) $(id).addEventListener("change", updateSettings);
  $("reset-settings").addEventListener("click", () => { prefs = {...defaults}; syncSettings(); updateSettings(); });
}

// 2. Short, non-blocking loader (once per tab session).
if (!reduced()) {
  try {
    if (!sessionStorage.getItem("rk-v2-loaded")) {
      sessionStorage.setItem("rk-v2-loaded", "yes");
      $("loader").hidden = false;
      setTimeout(() => { $("loader").hidden = true; }, 420);
    }
  } catch { /* Do not show loader when session storage is unavailable. */ }
}

// 3. Modal navigation dashboard: native dialog gives keyboard focus containment.
const drawer = $("dashboard");
const menuButton = $("menu");
let closingDrawer = false;
menuButton.addEventListener("click", () => {
  if (!drawer.open) {
    drawer.showModal();
    menuButton.setAttribute("aria-expanded","true");
    $("menu-close").focus();
  }
});
function closeDrawer() {
  if (!drawer.open || closingDrawer) return;
  if (reduced()) { drawer.close(); return; }
  closingDrawer = true;
  drawer.classList.add("closing");
  setTimeout(() => { if (drawer.open) drawer.close(); }, 230);
}
$("menu-close").addEventListener("click", closeDrawer);
drawer.addEventListener("cancel", event => { event.preventDefault(); closeDrawer(); });
drawer.addEventListener("click", event => { if (event.target === drawer) {
  const r = drawer.getBoundingClientRect();
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) closeDrawer();
} });
drawer.addEventListener("close", () => {
  closingDrawer = false; drawer.classList.remove("closing");
  menuButton.setAttribute("aria-expanded","false"); menuButton.focus();
});

// 4. Scroll indicator and animated introduction.
function updateProgress() {
  const total = document.documentElement.scrollHeight - innerHeight;
  $("progress").style.width = (total > 0 ? Math.max(0, Math.min(100, scrollY / total * 100)) : 0) + "%";
}
addEventListener("scroll",updateProgress,{passive:true});
addEventListener("resize",updateProgress);
updateProgress();
const typing = $("typing");
if (typing && !reduced()) {
  const words = ["Learning HTML & CSS","Practising C and Python","Building web projects","Exploring JavaScript"];
  let word=0, count=0, deleting=false;
  function type() {
    if (reduced()) { typing.textContent=words[0]; return; }
    const value=words[word]; count += deleting ? -1 : 1; typing.textContent=value.slice(0,count);
    if (count === value.length) { deleting=true; setTimeout(type,1300); }
    else if (count === 0) { deleting=false; word=(word+1)%words.length; setTimeout(type,280); }
    else setTimeout(type,deleting ? 35 : 80);
  }
  type();
}

// 5. Fullscreen viewport viewer with keyboard and swipe navigation.
const photos = Array.from(document.querySelectorAll(".photo-link"));
const viewer = $("viewer"), large = $("large");
let photoIndex=0, photoTrigger=null, touchStart=null;
function showPhoto(index) {
  photoIndex=(index+photos.length)%photos.length;
  const a=photos[photoIndex], img=a.querySelector("img");
  large.src=a.getAttribute("href"); large.alt=img.alt;
  $("caption").textContent=img.alt;
  $("photo-count").textContent=(photoIndex+1)+" / "+photos.length;
  $("prev").hidden=$("next").hidden=photos.length<2;
}
photos.forEach((link,index) => link.addEventListener("click", event => {
  event.preventDefault(); photoTrigger=link; showPhoto(index); viewer.showModal(); $("viewer-close").focus();
}));
$("viewer-close").addEventListener("click",()=>viewer.close());
$("prev").addEventListener("click",()=>showPhoto(photoIndex-1));
$("next").addEventListener("click",()=>showPhoto(photoIndex+1));
viewer.addEventListener("close",()=>photoTrigger?.focus());
viewer.addEventListener("keydown",event=>{
  if (event.key==="ArrowLeft"||event.key==="ArrowRight") {
    event.preventDefault(); showPhoto(photoIndex+(event.key==="ArrowLeft"?-1:1));
  }
});
large.addEventListener("error",()=> { if (viewer.open) $("caption").textContent="Photo unavailable. Check the file: "+photos[photoIndex]?.getAttribute("href"); });
large.addEventListener("touchstart",event=>{const t=event.changedTouches[0];touchStart=[t.clientX,t.clientY];},{passive:true});
large.addEventListener("touchend",event=>{
  if(!touchStart)return;
  const t=event.changedTouches[0], dx=t.clientX-touchStart[0], dy=t.clientY-touchStart[1];
  if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy))showPhoto(photoIndex+(dx<0?1:-1));
  touchStart=null;
},{passive:true});

// 6. Client-side search: safe text rendering, no server required.
if ($("search-input")) {
  const input=$("search-input"), results=$("search-results"), count=$("search-count");
  const entries=window.PORTFOLIO_INDEX || [];
  function normal(s) { return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,""); }
  function search() {
    const query=normal(input.value.trim()); const tokens=query.split(/\s+/).filter(Boolean);
    const hits=entries.map(entry=>{
      const title=normal(entry.title), text=normal(entry.text);
      return {entry,score:tokens.every(t=>title.includes(t)||text.includes(t))?1+tokens.reduce((s,t)=>s+(title.includes(t)?4:0),0):0};
    }).filter(hit=>hit.score>0).sort((a,b)=>b.score-a.score);
    results.replaceChildren();
    count.textContent=query ? hits.length+" result"+(hits.length===1?"":"s") : "Browse all indexed pages and topics.";
    for (const {entry} of hits) {
      const a=document.createElement("a");a.className="search-result";a.href=entry.url;
      const h=document.createElement("h3");h.textContent=entry.title;
      const p=document.createElement("p");
      const position=tokens.length?normal(entry.text).indexOf(tokens[0]):-1;
      const start=Math.max(0,position-65);
      p.textContent=(start?"…":"")+entry.text.slice(start,start+170)+(entry.text.length>start+170?"…":"");
      a.append(h,p);results.append(a);
    }
    if(!hits.length) { const p=document.createElement("p");p.textContent="No matching pages. Try a different word.";results.append(p); }
  }
  input.addEventListener("input",search);search();
}

// 7. Share via native share sheet, clipboard, or manual copy.
let toastTimer;
function toast(message) { const t=$("toast");t.textContent=message;t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.hidden=true,3000); }
document.querySelectorAll(".share").forEach(button=>button.addEventListener("click",async()=>{
  const url=new URL("index.html",location.href).href;
  if(location.protocol==="file:"){alert("Publish the portfolio or open it through a local web server before sharing its URL.");return;}
  try {
    if(navigator.share){await navigator.share({title:"Ritesh Kadam | Portfolio",url});return;}
  } catch(error){if(error.name==="AbortError")return;}
  try { await navigator.clipboard.writeText(url); if(drawer.open)closeDrawer();toast("Portfolio link copied."); }
  catch { prompt("Copy this portfolio link:",url); }
}));

// 8. Contact and feedback. Formspree sends on the server only after configuration.
function validEndpoint(value) { return /^https:\/\/formspree\.io\/f\/[A-Za-z0-9]+$/.test(value || ""); }
for(const form of document.querySelectorAll(".remote-form")) {
  const kind=form.dataset.form;
  const endpoint=kind==="feedback" ? config.feedbackEndpoint || config.contactEndpoint : config.contactEndpoint;
  const status=form.querySelector(".form-status"), button=form.querySelector("button[type=submit]"), note=form.querySelector("[data-config-note]");
  const configured=validEndpoint(endpoint);
  if(!configured) {
    note.textContent="Online delivery is not configured yet. This button opens an email draft; you must send it yourself.";
    button.textContent="Open email draft ↗";
  } else { note.textContent="Your message will be sent through Formspree to the portfolio owner. Do not include sensitive information."; }
  form.addEventListener("submit",async event=>{
    event.preventDefault();status.dataset.error="false";
    const data=new FormData(form);
    if(data.get("_gotcha")){status.textContent="Unable to submit.";return;}
    if(!configured) {
      const subject=kind==="feedback"?"Portfolio feedback":String(data.get("subject"));
      const content=[String(data.get("message")), "", "From: "+(data.get("name")||"Anonymous"),"Email: "+(data.get("email")||"Not supplied"),...(kind==="feedback"?["Rating: "+data.get("rating")+"/5"]:[])].join("\n");
      location.href="mailto:"+config.email+"?subject="+encodeURIComponent(subject)+"&body="+encodeURIComponent(content);
      status.textContent="Email draft requested. Send it in your email application.";return;
    }
    data.set("form_type",kind);
    button.disabled=true;status.textContent="Submitting…";
    try {
      const response=await fetch(endpoint,{method:"POST",body:data,headers:{"Accept":"application/json"}});
      if(!response.ok)throw new Error("Submission rejected");
      status.textContent="Thank you — your submission was accepted by the form service.";form.reset();
    } catch {
      status.dataset.error="true";status.textContent="Submission failed. Your message is still here; try again or use the contact email.";
    } finally {button.disabled=false;}
  });
}

// 9. Certificates: display real configured entries, never invented qualifications.
if ($("certificate-list")) {
  const list=Array.isArray(config.certificates)?config.certificates:[];
  for(const item of list) {
    if(!item.title || !item.file)continue;
    const card=document.createElement("article");card.className="card";
    const h=document.createElement("h2");h.textContent=item.title;
    const p=document.createElement("p");p.textContent=[item.issuer,item.date].filter(Boolean).join(" · ");
    const a=document.createElement("a");a.className="btn secondary";a.href=item.file;a.target="_blank";a.rel="noopener";a.textContent="View certificate ↗";
    card.append(h,p,a);$("certificate-list").append(card);
  }
  if($("certificate-list").children.length)$("certificate-empty").hidden=true;
}

// 10. Isolated coding playground. No same-origin privileges, no network requests.
if ($("preview")) {
  const editors={html:$("html-code"),css:$("css-code"),js:$("js-code")};
  const starter={
    html:'<main>\n  <h1>Hello, Ritesh!</h1>\n  <p>My first interactive web page.</p>\n  <button id="hello">Click me</button>\n  <p id="message"></p>\n</main>',
    css:'body {\n  font-family: system-ui;\n  background: #eaf6f5;\n  color: #123a3b;\n  padding: 24px;\n}\nbutton {\n  background: #087c76;\n  color: white;\n  border: 0;\n  padding: 12px 18px;\n  border-radius: 8px;\n  cursor: pointer;\n}',
    js:'document.querySelector("#hello").addEventListener("click", () => {\n  document.querySelector("#message").textContent = "I made this with JavaScript!";\n});'
  };
  const cached=store.read("rk-v2-playground",starter);
  for(const key of Object.keys(editors))editors[key].value=typeof cached?.[key]==="string"?cached[key]:starter[key];
  const values=()=>Object.fromEntries(Object.entries(editors).map(([k,e])=>[k,e.value]));
  function compose(safe=true){
    const {html,css,js}=values();
    // Escaping closing tags prevents accidental early termination of editor blocks.
    const csp=safe?'<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data: blob:; font-src data:; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">':"";
    return '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+csp+'<style>'+css.replace(/<\/style/gi,"<\\/style")+'</style></head><body>'+html+'<script>'+js.replace(/<\/script/gi,"<\\/script")+'</script></body></html>';
  }
  function run(){ $("preview").srcdoc=compose();$("editor-status").textContent="Preview refreshed."; }
  const keys=Object.keys(editors);
  function switchTab(key,focus=false){
    for(const k of keys) {const active=k===key;editors[k].hidden=!active;const tab=$("tab-"+k);tab.setAttribute("aria-selected",String(active));tab.tabIndex=active?0:-1;}
    if(focus)$("tab-"+key).focus();
  }
  for(const key of keys) {
    const tab=$("tab-"+key);
    tab.addEventListener("click",()=>switchTab(key));
    tab.addEventListener("keydown",event=>{
      const i=keys.indexOf(key);let next;
      if(event.key==="ArrowRight")next=(i+1)%keys.length;
      if(event.key==="ArrowLeft")next=(i+keys.length-1)%keys.length;
      if(event.key==="Home")next=0;if(event.key==="End")next=keys.length-1;
      if(next!==undefined){event.preventDefault();switchTab(keys[next],true);}
    });
    editors[key].addEventListener("input",()=>{store.write("rk-v2-playground",values());$("editor-status").textContent="Code changed. Run to refresh the preview.";});
  }
  $("run-code").addEventListener("click",run);
  $("reset-code").addEventListener("click",()=>{if(!confirm("Replace all three editors with the starter code?"))return;for(const k of keys)editors[k].value=starter[k];store.write("rk-v2-playground",values());run();});
  $("download-code").addEventListener("click",()=>{const url=URL.createObjectURL(new Blob([compose(false)],{type:"text/html"}));const a=document.createElement("a");a.href=url;a.download="my-web-project.html";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
  run();
}
