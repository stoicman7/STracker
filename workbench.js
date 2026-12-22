/* STracker Research Workbench — browser-only edition */
(() => {
  "use strict";
  const KEY = "stracker_workbench";
  const VERSION = 1;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const uid = p => p + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2,7);
  const norm = v => String(v || "").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
  const dateOf = p => p && (p.published_online_date || p.publication_date || p.published || p.publicationDate || p.date) || "";
  const formatPublicationDate = value => window.STrackerApp && window.STrackerApp.formatPublicationDate
    ? window.STrackerApp.formatPublicationDate(value)
    : String(value || "");
  const publicationDatesOf = p => {
    const formatter = window.STrackerApp && window.STrackerApp.getPublicationDatesText;
    return esc(formatter ? formatter(p) : "Published online: " + (formatPublicationDate(dateOf(p)) || "Date unavailable"));
  };
  const authorsOf = p => p && (p.authorship || p.authors || (p.authorships || []).map(a => a.author && a.author.display_name || "").filter(Boolean).join(", ")) || "";
  const journalOf = p => p && (p.journal_name || p.journal || p.primary_location && p.primary_location.source && p.primary_location.source.display_name) || "";
  const abstractOf = p => p && (p.abstract_text || p.abstract) || "";
  const doiOf = p => String(p && p.doi || "").replace(/^https?:\/\/(dx\.)?doi\.org\//i,"");
  const urlOf = p => p && (p.primary_location && p.primary_location.landing_page_url || p.url || (doiOf(p) ? "https://doi.org/" + doiOf(p) : "")) || "";
  const publicationUrlOf = p => {
    const direct = [p && p.primary_location && p.primary_location.landing_page_url, p && p.url].find(value => typeof value === "string" && /^https?:\/\//i.test(value.trim()));
    const doi = doiOf(p);
    return direct ? direct.trim() : (doi ? "https://doi.org/" + encodeURI(doi) : "");
  };
  const keyOf = p => doiOf(p) ? "doi:" + doiOf(p).toLowerCase() : p && p.pmid ? "pmid:" + p.pmid : p && p.id || "title:" + norm(p && p.title) + "|" + String(dateOf(p)).slice(0,4);
  const DEFAULT_APPEARANCE = Object.freeze({
    theme:"light",
    darkPalette:"charcoal",
    accent:"burgundy",
    textSize:"standard",
    density:"comfortable",
    contrast:false,
    motion:"system"
  });
  const fresh = () => ({schemaVersion:VERSION,library:[],collections:[{id:"inbox",name:"Inbox"}],projects:[],reviews:[],history:[],preferences:{autoCheckMinutes:0,lastAutoCheck:0,nextTracker:0,notifications:false,appearance:Object.assign({},DEFAULT_APPEARANCE)}});
  function normalizeAppearance(value) {
    const appearance=Object.assign({},DEFAULT_APPEARANCE,value||{});
    if(!["light","dark","system","sepia"].includes(appearance.theme))appearance.theme=DEFAULT_APPEARANCE.theme;
    if(!["charcoal","black","onyx","obsidian","midnight","graphite","carbon","slate","espresso","burgundy","forest","ocean","plum","raven","titanium","phantom","bloodmoon","stealth","arctic","stormfront","cinder","deep-space","vanta","sapphire","blacktop","obsidian-bronze","glacier","nightshift","abyssal"].includes(appearance.darkPalette))appearance.darkPalette=DEFAULT_APPEARANCE.darkPalette;
    if(!["burgundy","blue","green","violet","slate"].includes(appearance.accent))appearance.accent=DEFAULT_APPEARANCE.accent;
    if(!["small","standard","large"].includes(appearance.textSize))appearance.textSize=DEFAULT_APPEARANCE.textSize;
    if(!["comfortable","compact"].includes(appearance.density))appearance.density=DEFAULT_APPEARANCE.density;
    if(!["system","reduced","full"].includes(appearance.motion))appearance.motion=DEFAULT_APPEARANCE.motion;
    appearance.contrast=Boolean(appearance.contrast);
    return appearance;
  }
  function applyAppearance() {
    const appearance=normalizeAppearance(data.preferences.appearance);
    data.preferences.appearance=appearance;
    const darkQuery=typeof window.matchMedia==="function"?window.matchMedia("(prefers-color-scheme: dark)"):null;
    const motionQuery=typeof window.matchMedia==="function"?window.matchMedia("(prefers-reduced-motion: reduce)"):null;
    const theme=appearance.theme==="system"?(darkQuery&&darkQuery.matches?"dark":"light"):appearance.theme;
    const reduced=appearance.motion==="reduced"||(appearance.motion==="system"&&Boolean(motionQuery&&motionQuery.matches));
    const root=document.documentElement;
    root.dataset.theme=theme;
    root.dataset.darkPalette=appearance.darkPalette;
    root.dataset.accent=appearance.accent;
    root.dataset.textSize=appearance.textSize;
    root.dataset.density=appearance.density;
    root.dataset.contrast=appearance.contrast?"high":"normal";
    root.dataset.motion=reduced?"reduced":"full";
  }
  function watchSystemAppearance() {
    if(typeof window.matchMedia!=="function")return;
    const queries=["(prefers-color-scheme: dark)","(prefers-reduced-motion: reduce)"];
    queries.forEach(query=>{
      const media=window.matchMedia(query);
      const refresh=()=>{
        const appearance=normalizeAppearance(data.preferences.appearance);
        if((query.includes("color-scheme")&&appearance.theme==="system")||
           (query.includes("reduced-motion")&&appearance.motion==="system"))applyAppearance();
      };
      if(media.addEventListener)media.addEventListener("change",refresh);
      else if(media.addListener)media.addListener(refresh);
    });
  }
  let data = fresh(), activeTab = null, activeReview = null, activeProject = null, activeNavigationKey = "scroll:#searchInput", searchResults = [], searchOrder = [], diagnostics = [];
  const libraryView = {status:"all",tag:"all",sort:"published-newest",favorite:"all"};
  let appearanceDarkPalettesExpanded=false;
  const ACTIVE_VIEW_KEY = "stracker_active_view";

  function normalizeActiveViewState(saved, workspace) {
    if(!saved||typeof saved!=="object")return null;
    const tabs=["favorites","library","projects","project","reviews","history","analytics","sources","settings"];
    let activeTab=tabs.includes(saved.activeTab)?saved.activeTab:null;
    let activeProject=null,activeReview=null;
    const projects=Array.isArray(workspace&&workspace.projects)?workspace.projects:[];
    const reviews=Array.isArray(workspace&&workspace.reviews)?workspace.reviews:[];
    if(activeTab==="project"){
      activeProject=projects.some(project=>project&&project.id===saved.activeProject)?saved.activeProject:null;
      if(!activeProject)activeTab="projects";
    }
    if(activeTab==="reviews"&&reviews.some(review=>review&&review.id===saved.activeReview))activeReview=saved.activeReview;
    const scrollKeys=["scroll:#searchInput","scroll:#advancedTrackButton","scroll:#results","scroll:#trackedTopics"];
    const activeNavigationKey=activeTab
      ?"tab:"+(activeTab==="project"?"projects":activeTab)
      :(scrollKeys.includes(saved.activeNavigationKey)?saved.activeNavigationKey:"scroll:#searchInput");
    const scrollY=Number(saved.scrollY);
    return {
      activeTab,activeReview,activeProject,activeNavigationKey,
      scrollY:Number.isFinite(scrollY)&&scrollY>=0?Math.min(scrollY,1000000):null
    };
  }

  function restoreActiveViewState() {
    try {
      const saved=JSON.parse(sessionStorage.getItem(ACTIVE_VIEW_KEY)||"null");
      const restored=normalizeActiveViewState(saved,data);
      if(!restored)return null;
      activeTab=restored.activeTab;
      activeReview=restored.activeReview;
      activeProject=restored.activeProject;
      activeNavigationKey=restored.activeNavigationKey;
      return restored.scrollY;
    } catch(_) { return null; }
  }

  function persistActiveViewState() {
    try {
      sessionStorage.setItem(ACTIVE_VIEW_KEY,JSON.stringify({
        activeTab,activeReview,activeProject,activeNavigationKey,scrollY:window.scrollY||0
      }));
    } catch(_) {}
  }

  function toast(msg) {
    let el = $("#swaToast");
    if (!el) { el = document.createElement("div"); el.id = "swaToast"; el.className = "swa-toast"; document.body.appendChild(el); }
    el.textContent = msg; el.classList.add("show"); clearTimeout(el._timer); el._timer = setTimeout(() => el.classList.remove("show"), 3000);
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); return true; }
    catch (e) { toast("Local storage is full. Export a backup or remove unused records."); console.error(e); return false; }
  }
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) { data = fresh(); save(); return; }
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") throw new Error("Invalid workspace data");
      data = Object.assign(fresh(), parsed);
      ["library","collections","projects","reviews","history"].forEach(k => { if (!Array.isArray(data[k])) data[k] = []; });
      data.projects.forEach(project => { if (!Array.isArray(project.paperKeys)) project.paperKeys = []; });
      data.preferences = Object.assign(fresh().preferences, data.preferences || {});
      data.preferences.appearance = normalizeAppearance(data.preferences.appearance);
      data.library.forEach(entry => {
        if (!entry || typeof entry !== "object") return;
        entry.tags = normalizeLibraryTags(entry.tags);
        entry.status = getLibraryStatus(entry);
        entry.important = entry.status === "important";
      });
      if (!data.collections.length) data.collections.push({id:"inbox",name:"Inbox"});
      data.schemaVersion = VERSION;
    } catch (e) {
      try { const raw = localStorage.getItem(KEY); if (raw) sessionStorage.setItem(KEY + "_recovery", raw); } catch (_) {}
      data = fresh(); save(); console.error("Workspace restored after a local-data error:",e);
      setTimeout(() => toast("Workspace data was unreadable. A recovery copy was retained for this session."), 400);
    }
  }
  function download(name, body, type) {
    const blob = new Blob([body],{type:type || "text/plain;charset=utf-8"});
    const url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url),1000);
  }
  function csv(rows) { return rows.map(r => r.map(v => '"' + String(v == null ? "" : v).replace(/"/g,'""') + '"').join(",")).join("\n"); }
  function bibtex(p) {
    const fields = ["  title = {" + String(p.title || "").replace(/[{}]/g,"") + "}"];
    if (authorsOf(p)) fields.push("  author = {" + authorsOf(p).replace(/,\s*/g," and ") + "}");
    if (String(dateOf(p)).slice(0,4)) fields.push("  year = {" + String(dateOf(p)).slice(0,4) + "}");
    if (journalOf(p)) fields.push("  journal = {" + journalOf(p) + "}");
    if (doiOf(p)) fields.push("  doi = {" + doiOf(p) + "}");
    return "@article{" + (norm(p.title).replace(/\s+/g,"").slice(0,25) || "paper") + ",\n" + fields.join(",\n") + "\n}";
  }
  function ris(p) {
    const out = ["TY  - JOUR","TI  - " + (p.title || "")];
    authorsOf(p).split(/,\s*/).filter(Boolean).forEach(a => out.push("AU  - " + a));
    if (journalOf(p)) out.push("JO  - " + journalOf(p));
    if (dateOf(p)) out.push("PY  - " + String(dateOf(p)).slice(0,4));
    if (doiOf(p)) out.push("DO  - " + doiOf(p));
    if (p.pmid) out.push("AN  - PMID:" + p.pmid);
    if (urlOf(p)) out.push("UR  - " + urlOf(p));
    out.push("ER  - "); return out.join("\n");
  }
  function citation(p) {
    const y = String(dateOf(p)).slice(0,4) || "n.d.";
    return (authorsOf(p) || "Unknown authors") + " (" + y + "). " + (p.title || "Untitled") + ". " + journalOf(p) + (doiOf(p) ? ". https://doi.org/" + doiOf(p) : "");
  }
  function libraryEntry(key) { return data.library.find(e => e.key === key); }
  function removePaperFromLibraryAndProjects(key) {
    data.library=data.library.filter(item=>item.key!==key);
    (data.projects||[]).forEach(project=>{
      if(Array.isArray(project.paperKeys))project.paperKeys=project.paperKeys.filter(paperKey=>paperKey!==key);
    });
  }
  function removePaperEverywhere(key) {
    removePaperFromLibraryAndProjects(key);
    (data.reviews||[]).forEach(review=>{
      review.papers=(review.papers||[]).filter(record=>record.key!==key);
    });
  }
  function applyPaperDeletion(kind,id,key,scope) {
    if(kind==="project"){
      const project=(data.projects||[]).find(item=>item.id===id);
      if(!project)return false;
      if(scope==="project-only")project.paperKeys=(project.paperKeys||[]).filter(paperKey=>paperKey!==key);
      else if(scope==="library-projects")removePaperFromLibraryAndProjects(key);
      else if(scope==="everywhere")removePaperEverywhere(key);
      else return false;
    } else if(kind==="review"){
      const review=(data.reviews||[]).find(item=>item.id===id);
      if(!review)return false;
      if(scope==="review-only")review.papers=(review.papers||[]).filter(record=>record.key!==key);
      else if(scope==="everywhere")removePaperEverywhere(key);
      else return false;
    } else if(kind==="library"){
      if(!libraryEntry(key))return false;
      if(scope==="library-projects")removePaperFromLibraryAndProjects(key);
      else if(scope==="everywhere")removePaperEverywhere(key);
      else return false;
    } else return false;
    save();
    updateSidebarCounts();
    const modal=$("#swaModal");if(modal)modal.hidden=true;
    render();
    const messages={
      "project-only":"Removed from this project only. The paper remains in My Library, other Projects and Literature Reviews.",
      "review-only":"Removed from this Literature Review only. The paper remains in My Library, Projects and other Literature Reviews.",
      "library-projects":"Removed from My Library and all Projects. Literature Review records were kept.",
      "everywhere":"Deleted everywhere: My Library, all Projects and all Literature Reviews."
    };
    toast(messages[scope]||"Paper removed.");
    return true;
  }
  function openPaperDeleteChoices(kind,id,key) {
    const modal=$("#swaModal"),content=$("#swaModalContent");
    if(!modal||!content)return false;
    const paper=findPaper(key),title=paper&&paper.title||"this paper";
    const choices=kind==="project"
      ? [
          ["project-only","Remove from this project only","Keep it in My Library, other Projects and all Literature Reviews."],
          ["library-projects","Remove from My Library and all Projects","Remove its saved Library record and every Project link. Keep Literature Review records."],
          ["everywhere","Delete everywhere","Remove it from My Library, every Project and every Literature Review."]
        ]
      : kind==="review"
        ? [
            ["review-only","Remove from this Literature Review only","Keep it in My Library, Projects and all other Literature Reviews."],
            ["everywhere","Delete everywhere","Remove it from My Library, every Project and every Literature Review."]
          ]
        : [
            ["library-projects","Remove from My Library and all Projects","Remove every Project link too. Keep Literature Review records."],
            ["everywhere","Delete everywhere","Remove it from My Library, every Project and every Literature Review."]
          ];
    modal.dataset.deleteKind=kind;
    modal.dataset.deleteId=id||"";
    modal.dataset.deleteKey=key;
    content.innerHTML='<h2>Remove paper</h2><p class="swa-muted swa-delete-paper-title">'+esc(title)+'</p>'+
      '<p class="swa-muted">Choose how broadly to remove this paper. Each option explains what will be kept.</p>'+
      '<div class="swa-delete-choices">'+choices.map(choice=>
        '<button type="button" class="swa-delete-choice'+(choice[0]==="everywhere"?' is-destructive':'')+'" data-action="delete-paper-choice" data-delete-scope="'+choice[0]+'">'+
        '<strong>'+esc(choice[1])+'</strong><span>'+esc(choice[2])+'</span></button>'
      ).join("")+'</div>';
    modal.hidden=false;
    return true;
  }
  function removeLibraryPaper(key) {
    if(!libraryEntry(key))return false;
    return openPaperDeleteChoices("library","",key);
  }
  function normalizeLibraryTags(tags) {
    const values = Array.isArray(tags) ? tags : String(tags || "").split(",");
    const seen = new Set(), normalized = [];
    values.forEach(value => {
      const tag = String(value == null ? "" : value).trim().replace(/\s+/g, " ");
      const identity = tag.toLocaleLowerCase();
      if (!tag || seen.has(identity)) return;
      seen.add(identity);
      normalized.push(tag);
    });
    return normalized;
  }
  function getLibraryStatus(entry) {
    const status = String(entry && entry.status || "").toLowerCase();
    return ["unread","reading","read","important"].includes(status)
      ? status
      : (entry && entry.important ? "important" : "unread");
  }
  function setPaperReadingStatus(key,status) {
    if(!key||!["unread","reading","read","important"].includes(status))return false;
    const now=new Date().toISOString();
    let updated=false;
    const entry=libraryEntry(key);
    if(entry){
      entry.status=status;
      entry.important=status==="important";
      entry.updatedAt=now;
      updated=true;
    }
    (data.reviews||[]).forEach(review=>{
      (review.papers||[]).forEach(record=>{
        if(record.key===key){
          record.status=status;
          record.important=status==="important";
          record.updatedAt=now;
          updated=true;
        }
      });
    });
    if(updated)save();
    return updated;
  }
  function levenshteinDistance(a,b) {
    const left=String(a||""),right=String(b||""),prev=Array.from({length:right.length+1},(_,i)=>i);
    for(let i=1;i<=left.length;i++){let diagonal=prev[0];prev[0]=i;for(let j=1;j<=right.length;j++){const above=prev[j];prev[j]=Math.min(prev[j]+1,prev[j-1]+1,diagonal+(left[i-1]===right[j-1]?0:1));diagonal=above;}}
    return prev[right.length];
  }
  function rankTagSuggestions(names,value) {
    const token=String(value||"").split(",").pop().trim().toLocaleLowerCase();if(!token)return [];
    return names.map(label=>{const lower=String(label||"").toLocaleLowerCase();if(!lower||lower===token)return null;const index=lower.indexOf(token),distance=levenshteinDistance(token,lower);const score=lower.startsWith(token)?0:index>=0?10+index:distance<=Math.max(1,Math.floor(token.length*.35))?20+distance:99;return score<99?{label,score}:null;}).filter(Boolean).sort((a,b)=>a.score-b.score||a.label.localeCompare(b.label,undefined,{sensitivity:"base"})).slice(0,5).map(x=>x.label);
  }
  function knownTagNames() {
    return Array.from(new Map(data.library.flatMap(entry=>normalizeLibraryTags(entry.tags)).map(tag=>[tag.toLocaleLowerCase(),tag])).values()).sort((a,b)=>a.localeCompare(b,undefined,{sensitivity:"base"}));
  }
  function tagSuggestions(value){return rankTagSuggestions(knownTagNames(),value);}
  function tagColorIndex(tag){
    const info=tagFamilyInfo(tag);
    const label=String(info?info.family+" "+info.label:tag||"").toLocaleLowerCase().replace(/[^a-z0-9]+/g," ").trim();
    const semantic=[
      {index:0,pattern:/\bsepsis\b|\bseptic\b|\binfection(s)?\b|\binfectious\b|\bpathogen(s)?\b|\bbacterial\b/},
      {index:1,pattern:/\bdiabet(es|ic|ics)?\b|\binsulin\b|\bglycemic\b|\bglycaemic\b|\bhyperglycemia\b/},
      {index:2,pattern:/\bnutrition\b|\bdietary\b|\bdiet\b|\bfeeding\b|\bfeed\b|\bforage\b/},
      {index:3,pattern:/\bcancer\b|\bcancerous\b|\btumou?r\b|\boncology\b|\bneoplasm\b/},
      {index:4,pattern:/\bobesity\b|\boverweight\b|\badiposity\b/},
      {index:5,pattern:/\bcardiovascular\b|\bheart\b|\bhypertension\b|\bvascular\b/},
      {index:6,pattern:/\binflammation\b|\binflammatory\b|\bimmune\b|\bimmunology\b/},
      {index:7,pattern:/\breproduction\b|\bfertility\b|\bpregnancy\b|\bgestation\b/}
    ];
    const match=semantic.find(rule=>rule.pattern.test(label));
    if(match)return match.index;
    if(info)return tagFamilyColorIndex(info.family);
    let hash=2166136261;
    for(let i=0;i<label.length;i++)hash=Math.imul(hash^label.charCodeAt(i),16777619);
    return (hash>>>0)%8;
  }
  function paperTagChips(tags){
    const normalized=normalizeLibraryTags(tags),visible=normalized.slice(0,5);
    const chips=visible.map(tag=>{
      const info=tagFamilyInfo(tag),label=info?info.label:tag;
      return '<span class="swa-tag-pill swa-tag-color-'+tagColorIndex(tag)+'" title="'+esc(tag)+'">'+esc(label)+'</span>';
    }).join("");
    const extra=normalized.slice(5);
    return chips+(extra.length?'<span class="swa-tag-overflow" title="'+esc(extra.join(", "))+'">+'+extra.length+' more</span>':"");
  }
  function paperTagsMarkup(tags){return paperTagChips(tags);}
  function paperLabelsMarkup(status,tags){const badge=status?'<span class="swa-status-pill swa-status-'+esc(status)+'">'+esc(status)+'</span>':"";const chips=paperTagsMarkup(tags);return badge||chips?'<div class="swa-paper-labels">'+badge+chips+'</div>':"";}
  function tagFamilyInfo(tag){
    const match=String(tag||"").trim().match(/^([A-Za-z][A-Za-z0-9 _-]{0,23})\s*:\s*(.+)$/);
    return match?{family:match[1].trim().replace(/\s+/g," ").toLocaleLowerCase(),label:match[2].trim()}:null;
  }
  function tagFamilyColorIndex(family){
    let hash=2166136261;const value=String(family||"").trim().toLocaleLowerCase();
    for(let i=0;i<value.length;i++)hash=Math.imul(hash^value.charCodeAt(i),16777619);
    return (hash>>>0)%8;
  }
  function libraryCardTagsMarkup(tags,familyColors){
    const normalized=normalizeLibraryTags(tags);
    if(!normalized.length)return "";
    const visible=normalized.slice(0,5).map(tag=>{
      const info=tagFamilyInfo(tag);
      const color="swa-tag-color-"+tagColorIndex(tag);
      const label=info?info.label:tag;
      const title=info?info.family+": "+info.label:tag;
      return '<span class="swa-tag-pill swa-library-tag-pill '+color+'" title="'+esc(title)+'" aria-label="'+esc(tag)+'">'+esc(label)+'</span>';
    }).join("");
    const extra=normalized.slice(5);
    const overflow=extra.length?'<span class="swa-tag-overflow" title="'+esc(extra.join(", "))+'">+'+extra.length+' more</span>':"";
    return '<div class="swa-library-card-tags'+(familyColors?' swa-library-card-tags--families':'')+'" aria-label="Paper tags">'+visible+overflow+'</div>';
  }
  function statusIconMarkup(status){
    const icons={
      unread:'<circle cx="12" cy="12" r="7.5"/>',
      reading:'<circle cx="6.3" cy="12" r="3.4"/><circle cx="17.7" cy="12" r="3.4"/><path d="M9.7 11.5h4.6M2.9 10.7 2.2 9M21.1 10.7l.7-1.7"/>',
      read:'<circle cx="12" cy="12" r="8"/><path d="m8.5 12.2 2.3 2.3 4.8-5"/>',
      important:'<path d="M12 21s7-4.4 7-11a7 7 0 1 0-14 0c0 6.6 7 11 7 11Z"/><circle cx="12" cy="10" r="2.4"/>'
    };
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+(icons[status]||icons.unread)+'</svg>';
  }
  function uiIconMarkup(name){
    const paths={
      details:'<path d="M6 3.75h8l4 4v12.5H6z"/><path d="M14 3.75v4h4M9 12h6M9 15.5h6"/>',
      tag:'<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>',
      favorite:'<path d="m12 3.7 2.55 5.17 5.7.83-4.13 4.03.98 5.69L12 16.73l-5.1 2.69.97-5.69-4.13-4.03 5.71-.83L12 3.7Z"/>',
      library:'<path d="M6 3.75h12v17l-6-3.7-6 3.7z"/><path d="M12 7v6M9 10h6"/>',
      review:'<path d="M4 5.5c2.8-1 5.5-.6 8 1.2 2.5-1.8 5.2-2.2 8-1.2v13c-2.8-1-5.5-.6-8 1.2-2.5-1.8-5.2-2.2-8-1.2z"/><path d="M12 6.7v13M16 9.5v5M13.5 12h5"/>',
      project:'<path d="M3.5 7h6l2 2h9v10.5h-17z"/><path d="M12 11v5M9.5 13.5h5"/>',
      trash:'<path d="M3 6h18M8 6V4h8v2m-11 0 1 14h12l1-14M10 11v5m4-5v5"/>',
      close:'<path d="m6 6 12 12M18 6 6 18"/>'
    };
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+(paths[name]||paths.details)+'</svg>';
  }
  function paperActionIcon(action,label,icon,attributes,extraClass){
    return '<button type="button" class="swa-action-icon'+(extraClass?' '+extraClass:'')+'" data-action="'+esc(action)+'" data-tooltip="'+esc(label)+'" aria-label="'+esc(label)+'" '+(attributes||'')+'>'+uiIconMarkup(icon)+'</button>';
  }
  function savedPaperActionsMarkup(entry,removeAction,ownerId){
    const key=esc(entry.key),favorite=Boolean(entry.favorite);
    const favoriteButton=paperActionIcon("toggle-favorite",favorite?"Remove from favorites":"Add to favorites","favorite",
      'data-key="'+key+'" aria-pressed="'+(favorite?"true":"false")+'"',favorite?"is-favorite":"");
    const removeLabel=removeAction==="remove-review-paper"?"Remove from this Literature Review":"Remove from this project";
    const removeAttrs='data-key="'+key+'"'+(ownerId?' data-id="'+esc(ownerId)+'"':'');
    return '<div class="swa-actions swa-paper-actions">'+
      paperActionIcon("detail-key","Details","details",'data-key="'+key+'"')+
      paperActionIcon("tag","Notes & Tags","tag",'data-key="'+key+'"')+
      favoriteButton+libraryStatusControlMarkup(entry)+
      paperActionIcon(removeAction,removeLabel,"trash",removeAttrs,"swa-danger-icon")+
      '</div>';
  }
  function libraryStatusControlMarkup(entry){
    const status=getLibraryStatus(entry);
    const labels={unread:"Unread",reading:"Reading",read:"Read",important:"Important"};
    const options=["unread","reading","read","important"].map(value=>
      '<button type="button" class="swa-status-option'+(value===status?' is-current':'')+'" data-action="set-status" data-key="'+esc(entry.key)+'" data-status-value="'+value+'"'+(value===status?' aria-current="true"':'')+'>'+statusIconMarkup(value)+'<span>'+labels[value]+'</span></button>'
    ).join("");
    return '<details class="swa-status-control"><summary class="swa-library-icon-btn swa-status-trigger swa-status-'+status+'" data-tooltip="'+labels[status]+'" aria-label="Reading status: '+labels[status]+'. Change status">'+statusIconMarkup(status)+'</summary><div class="swa-status-menu" role="group" aria-label="Change reading status">'+options+'</div></details>';
  }
  function syncPaperCardTags(card,entry){
    if(!card)return;const markup=paperLabelsMarkup(entry?getLibraryStatus(entry):"",entry&&entry.tags);let row=$(".swa-paper-labels",card);
    if(!markup){if(row)row.remove();return;}
    if(!row){row=document.createElement("div");row.className="swa-paper-labels";card.insertBefore(row,card.firstChild);}
    const inner=markup.replace(/^<div class="swa-paper-labels">|<\/div>$/g,"");if(row.innerHTML!==inner)row.innerHTML=inner;
  }
  function ensureLibraryEntry(p) {
    if (!p || !p.title) return null;
    const key=keyOf(p);
    let entry=libraryEntry(key);
    if(entry){entry.paper=p;entry.updatedAt=new Date().toISOString();}
    else {entry={key,paper:p,savedAt:new Date().toISOString(),status:"unread",tags:[],collectionIds:["inbox"],notes:"",important:false};data.library.unshift(entry);}
    return entry;
  }
  function savePaper(p) {
    const entry=ensureLibraryEntry(p);
    if(!entry)return;
    save();toast("Saved to My Library.");render();decorate();
    return entry;
  }
  function projectById(id){return data.projects.find(project=>project.id===id)||null;}
  function attachPaperToProject(p,project){
    if(!p||!project)return false;
    const entry=ensureLibraryEntry(p);
    if(!entry)return false;
    if(!Array.isArray(project.paperKeys))project.paperKeys=[];
    if(project.paperKeys.includes(entry.key))return false;
    project.paperKeys.push(entry.key);
    return true;
  }
  function createProject(paper){
    const name=prompt("Project name:");
    if(!name||!name.trim())return null;
    const project={id:uid("project"),name:name.trim(),createdAt:new Date().toISOString(),paperKeys:[]};
    data.projects.unshift(project);
    if(paper)attachPaperToProject(paper,project);
    save();activeProject=project.id;activeTab="project";render();closeMobileSidebar();
    const modal=$("#swaModal");if(modal)modal.hidden=true;
    const section=$("#researchWorkbench");if(section)section.scrollIntoView({behavior:"smooth",block:"start"});
    toast(paper?"Project created and paper added.":"Project created.");
    return project;
  }
  function openProject(id){
    if(!projectById(id))return;
    activeProject=id;activeTab="project";render();closeMobileSidebar();
    const section=$("#researchWorkbench");if(section)section.scrollIntoView({behavior:"smooth",block:"start"});
  }
  function openProjectPicker(paper){
    if(!paper)return;
    if(!data.projects.length)return createProject(paper);
    const modal=$("#swaModal");if(!modal)return;
    modal.dataset.paper=JSON.stringify(paper);modal.dataset.key=keyOf(paper);
    $("#swaModalContent").innerHTML='<h2>Add paper to a project</h2><p class="swa-muted">Choose a project for this paper.</p>'+
      data.projects.map(project=>'<button class="swa-project-picker-option" type="button" data-action="add-paper-to-project" data-id="'+esc(project.id)+'"><strong>'+esc(project.name)+'</strong><span>'+(project.paperKeys||[]).length+' papers</span></button>').join("")+
      '<button class="swa-btn" type="button" data-action="new-project-from-paper">Create a new project</button>';
    modal.hidden=false;
  }
  function renderProjects(panel){
    panel.innerHTML='<div class="swa-line"><strong>'+data.projects.length+' projects</strong><button class="swa-btn primary" data-action="new-project">New project</button></div>'+
      (data.projects.length?data.projects.map(project=>'<article class="swa-item"><div class="swa-line"><div><h3>'+esc(project.name)+'</h3><p>'+(project.paperKeys||[]).length+' papers · Created '+esc(new Date(project.createdAt||Date.now()).toLocaleDateString())+'</p></div><span class="swa-pill">Project</span></div><div class="swa-actions"><button class="swa-btn primary" data-project-id="'+esc(project.id)+'">Open project</button></div></article>').join(""):'<div class="swa-empty">Create a project to group papers around a topic, question or research task.</div>');
  }
  function renderProject(panel,project){
    const keys=Array.isArray(project.paperKeys)?project.paperKeys:[];
    const entries=keys.map(libraryEntry).filter(Boolean);
    const available=data.library.filter(entry=>!keys.includes(entry.key));
    const live=(window.STrackerApp&&window.STrackerApp.getCurrentResults&&window.STrackerApp.getCurrentResults())||searchResults;
    panel.innerHTML='<div class="swa-project-navigation"><button class="swa-btn" type="button" data-action="back-to-projects">← Back to Projects</button></div>'+
      '<div class="swa-line"><div><strong>'+entries.length+' papers in this project</strong><p class="swa-muted">Papers are also saved in My Library.</p></div>'+
      '<div class="swa-actions"><button class="swa-btn" data-action="rename-project" data-id="'+esc(project.id)+'">Rename</button><button class="swa-action-icon swa-danger-icon" data-action="delete-project" data-id="'+esc(project.id)+'" data-tooltip="Delete project" aria-label="Delete project">'+uiIconMarkup("trash")+'</button></div></div>'+
      '<div class="swa-project-add"><div class="swa-field"><label for="swaProjectAddPaper">Add a paper from My Library</label><select class="swa-select" id="swaProjectAddPaper"><option value="">Choose a paper</option>'+
      available.map(entry=>'<option value="'+esc(entry.key)+'">'+esc(String(entry.paper.title||"Untitled").slice(0,120))+'</option>').join("")+'</select></div>'+
      '<button class="swa-btn primary" data-action="add-project-library-paper" data-id="'+esc(project.id)+'"'+(available.length?'':' disabled')+'>Add selected paper</button>'+
      '<button class="swa-btn" data-action="add-current-to-project" data-id="'+esc(project.id)+'"'+(live.length?'':' disabled')+'>Add current search results ('+live.length+')</button></div>'+
      (entries.length?entries.map(entry=>'<article class="swa-item swa-library-entry"><div class="swa-library-card-top"><div>'+paperLabelsMarkup(getLibraryStatus(entry),entry.tags)+'</div><span class="swa-muted">'+esc(formatPublicationDate(dateOf(entry.paper))||"Date unavailable")+'</span></div>'+
        '<h3>'+esc(entry.paper.title)+'</h3><p>'+esc(authorsOf(entry.paper))+(journalOf(entry.paper)?' · '+esc(journalOf(entry.paper)):'')+'</p>'+
        savedPaperActionsMarkup(entry,"remove-project-paper",project.id)+'</article>'
      ).join(""):'<div class="swa-empty">No papers in this project yet. Add papers from My Library or the current search results.</div>');
  }
  function addCurrentResultsToProject(project){
    if(!project)return;
    const live=(window.STrackerApp&&window.STrackerApp.getCurrentResults&&window.STrackerApp.getCurrentResults())||searchResults;
    let added=0;live.forEach(paper=>{if(attachPaperToProject(paper,project))added++;});
    save();updateSidebarCounts();if(activeTab==="project"&&activeProject===project.id)render();
    toast(added?added+" paper"+(added===1?"":"s")+" added to "+project.name+".":"No new papers to add.");
  }
  function toggleFavorite(p) {
    if (!p || !p.title) return;
    const key = keyOf(p);
    let entry = libraryEntry(key);
    if (!entry) {
      entry = {key,paper:p,savedAt:new Date().toISOString(),status:"unread",tags:[],collectionIds:["inbox"],notes:"",important:false,favorite:true};
      data.library.unshift(entry);
    } else {
      entry.paper = p;
      entry.favorite = !Boolean(entry.favorite);
      entry.updatedAt = new Date().toISOString();
    }
    save();
    updateSidebarCounts();
    updateFavoriteButtons(key, Boolean(entry.favorite));
    toast(entry.favorite ? "Added to Favorites and saved to My Library." : "Removed from Favorites. The paper remains in My Library.");
    if (activeTab === "favorites" || activeTab === "library") render();
  }
  function updateFavoriteButtons(key, favorite) {
    $$("[data-action=\"toggle-favorite\"]").forEach(button => {
      if (button.dataset.key !== key) return;
      const label = favorite ? "Remove from favorites" : "Add to favorites";
      button.setAttribute("aria-label", label);
      button.dataset.tooltip = label;
      button.title = label;
      button.classList.toggle("is-favorite", favorite);
      button.setAttribute("aria-pressed", favorite ? "true" : "false");
    });
    $$("[data-action=\"save-paper\"]").forEach(button => {
      if (button.dataset.key !== key) return;
      button.classList.add("is-saved");
      button.setAttribute("aria-pressed", "true");
      button.setAttribute("aria-label", "Saved to My Library");
      button.dataset.tooltip = "Saved to My Library";
      button.title = "Saved to My Library";
    });
  }


  function createReview() {
    const title = prompt("Review project title:");
    if (!title || !title.trim()) return null;
    const question = prompt("Research question (optional):") || "";
    const project = {id:uid("review"),title:title.trim(),question:question.trim(),createdAt:new Date().toISOString(),papers:[],duplicatesSkipped:0,protocol:{population:"",intervention:"",comparator:"",outcomes:"",inclusion:"",exclusion:""}};
    data.reviews.unshift(project); save(); activeReview = project.id; activeTab = "reviews"; render(); return project;
  }
  function addToReview(p, project) {
    if (!data.reviews.length) project = createReview();
    project = data.reviews.find(r => r.id === project) || project || data.reviews[0];
    if (!project || !p) return;
    const key = keyOf(p);
    if (project.papers.some(x => x.key === key)) { project.duplicatesSkipped = (project.duplicatesSkipped || 0) + 1; save(); toast("This record is already in the review."); return; }
    const savedEntry=libraryEntry(key);
    project.papers.push({key,paper:p,status:savedEntry?getLibraryStatus(savedEntry):"unread",important:savedEntry?Boolean(savedEntry.important):false,decision:"pending",reason:"",notes:"",extraction:{design:"",population:"",sampleSize:"",intervention:"",comparator:"",outcomes:"",findings:"",limitations:""},addedAt:new Date().toISOString()});
    save(); toast("Added to literature review.");
  }
  function counts(r) {
    const a = r.papers || [];
    return {total:a.length,included:a.filter(x=>x.decision==="include").length,excluded:a.filter(x=>x.decision==="exclude").length,uncertain:a.filter(x=>x.decision==="uncertain").length,pending:a.filter(x=>x.decision==="pending").length,screened:a.filter(x=>x.decision!=="pending").length};
  }
  function storeHistory(detail) {
    const meta = detail.searchMeta || window.STrackerCurrentSearch || {};
    const papers = Array.isArray(detail.papers) ? detail.papers : [];
    if (!meta.query && !meta.criteria) return;
    const query = String(meta.query || "").trim().replace(/\s+/g, " ");
    const mode = meta.type || "quick";
    const criteriaKey = JSON.stringify(meta.criteria || null);
    const optionsKey = JSON.stringify(meta.searchOptions || null);
    const duplicateIndex = data.history.findIndex(entry =>
      entry.mode === mode &&
      String(entry.query || "").trim().replace(/\s+/g, " ").toLocaleLowerCase() === query.toLocaleLowerCase() &&
      JSON.stringify(entry.criteria || null) === criteriaKey &&
      JSON.stringify(entry.searchOptions || null) === optionsKey
    );
    const existing = duplicateIndex >= 0 ? data.history.splice(duplicateIndex, 1)[0] : null;
    data.history.unshift({
      id:existing ? existing.id : uid("search"),
      title:detail.title || "Search",
      query,
      criteria:meta.criteria || null,
      searchOptions:meta.searchOptions || null,
      mode,
      runAt:new Date().toISOString(),
      resultCount:papers.length,
      papers:papers.slice(0,100).map(p=>({key:keyOf(p),title:p.title,authors:authorsOf(p),date:dateOf(p),doi:doiOf(p),url:urlOf(p)}))
    });
    data.history = data.history.slice(0,35); save();
  }


  function addStyles() {
    if ($("#swaStyles")) return;
    const s=document.createElement("style"); s.id="swaStyles";
    s.textContent=[
      ".swa-section{margin:24px 0}.swa-head,.swa-line{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}.swa-head p,.swa-muted{font-size:12px;color:var(--ink-muted)}",
      ".swa-tabs{display:flex;gap:7px;overflow-x:auto;border-bottom:1px solid var(--line);padding:10px 0 13px;margin:8px 0 16px}.swa-tab,.swa-btn{border:1px solid var(--line-strong)!important;background:var(--paper-raised)!important;color:var(--ink-soft)!important;border-radius:6px!important;padding:8px 11px!important;font-size:12px!important;white-space:nowrap;cursor:pointer}.swa-tab.active,.swa-btn.primary{background:var(--accent)!important;color:#fff!important;border-color:var(--accent)!important}",
      ".swa-menu-toggle{display:none;position:absolute;z-index:1202;top:9px;left:12px;align-items:center;gap:7px;min-height:32px;padding:6px 9px!important;background:var(--paper-sunken)!important;border:1px solid var(--line-strong)!important;border-radius:6px!important;color:var(--ink-soft)!important;font-size:11px!important;font-weight:600!important;letter-spacing:.01em}.swa-menu-toggle svg{display:block;width:15px;height:15px;flex:0 0 15px}.swa-menu-toggle:hover{background:var(--accent-tint)!important;border-color:var(--accent-tint-strong)!important;color:var(--accent-dark)!important}",
      "body.swa-app-shell{padding-left:238px}#swaSidebar{position:fixed;z-index:1200;inset:0 auto 0 0;width:238px;height:100vh;height:100dvh;display:flex;flex-direction:column;overflow:hidden;background:var(--paper-raised);color:var(--ink);padding:22px 14px max(16px,env(safe-area-inset-bottom,0px));box-sizing:border-box;border-right:1px solid var(--line);font-family:var(--font-body)}.swa-side-label{margin:19px 9px 7px;color:var(--ink-muted);font:10px var(--font-mono);letter-spacing:.13em;text-transform:uppercase}.swa-side-link{width:100%;display:flex;align-items:center;justify-content:space-between;gap:8px;text-align:left;padding:10px 11px!important;margin:2px 0;border:1px solid transparent!important;border-radius:7px!important;background:transparent!important;color:var(--ink-soft)!important;font-size:13px!important;font-weight:500!important;white-space:normal}.swa-side-link:hover{background:var(--paper-sunken)!important;color:var(--accent-dark)!important}.swa-side-link.active{background:var(--accent-tint)!important;border-color:var(--accent-tint-strong)!important;color:var(--accent-dark)!important;font-weight:600!important}.swa-side-count{min-width:21px;padding:2px 6px;border-radius:12px;background:var(--paper-sunken);color:var(--ink-muted);text-align:center;font:10px var(--font-mono)}.swa-side-link.active .swa-side-count{background:var(--accent);color:#fff}.swa-side-divider{height:1px;background:var(--line);margin:14px 7px}.swa-sidebar-backdrop{display:none}.swa-workspace-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px;padding-bottom:12px;border-bottom:1px solid var(--line)}.swa-workspace-head h2{margin:0;font-size:23px}.swa-close-workspace{padding:6px 10px!important;background:transparent!important;color:var(--ink-muted)!important;border:1px solid var(--line-strong)!important}.swa-fav-btn.is-favorite{background:var(--accent-tint)!important;border-color:var(--accent-tint-strong)!important;color:var(--accent-dark)!important;font-weight:700!important}.swa-result-actions .swa-btn{min-height:34px}#researchWorkbench[hidden]{display:none!important}",
      ".swa-side-nav{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding-bottom:8px}.swa-side-nav>.swa-side-label:first-child{margin-top:2px}.swa-side-footer{flex:0 0 auto;padding-top:12px;border-top:1px solid var(--line);background:var(--paper-raised)}.swa-side-footer .swa-side-link:not(.active){margin:0;background:transparent!important;border-color:transparent!important;color:var(--ink-soft)!important;font-weight:500!important}.swa-side-footer .swa-side-link:not(.active):hover{background:var(--paper-sunken)!important;color:var(--accent-dark)!important}.swa-side-footer .swa-side-link.active{background:var(--accent-tint)!important;border-color:var(--accent-tint-strong)!important;color:var(--accent-dark)!important;font-weight:600!important}",
      ".swa-project-navigation{display:flex;justify-content:flex-start;margin:0 0 12px}.swa-project-navigation .swa-btn{min-height:34px}",
      ".swa-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.swa-stat,.swa-item{background:var(--paper-raised);border:1px solid var(--line);border-radius:8px;padding:12px;margin:9px 0}.swa-stat{background:var(--paper-sunken)}.swa-stat strong{font-size:22px;display:block}.swa-stat span,.swa-label{font-size:11px;color:var(--ink-muted)}",
      ".swa-item h3{font-size:14px;line-height:1.4;margin:4px 0}.swa-item p{font-size:12px;color:var(--ink-muted);line-height:1.5;margin:5px 0}.swa-actions{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}.swa-field{display:grid;gap:5px;margin:9px 0}.swa-field label{font-size:11px;color:var(--ink-muted)}.swa-input,.swa-select,.swa-textarea{width:100%;box-sizing:border-box;padding:9px;border:1px solid var(--line-strong);border-radius:6px;background:var(--paper-raised);color:var(--ink);font:inherit;font-size:13px}.swa-textarea{min-height:75px;resize:vertical}",
      ".swa-review-projects-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px;margin-top:10px}.swa-review-project-card{min-width:0;margin:0;padding:14px 15px;border-radius:10px;box-shadow:0 1px 2px rgba(var(--shadow-color),.035);transition:transform .16s ease,border-color .16s ease,box-shadow .16s ease}.swa-review-project-card:hover{transform:translateY(-2px);border-color:var(--line-strong);box-shadow:0 7px 18px rgba(var(--shadow-color),.07)}.swa-review-card-copy h3{font-size:15px;line-height:1.35;margin:0 0 5px;overflow-wrap:anywhere}.swa-review-card-copy p{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;min-height:0;margin:0;color:var(--ink-muted);font-size:11px;line-height:1.45}.swa-review-card-metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin-top:11px}.swa-review-card-metrics>span{display:flex;align-items:baseline;justify-content:center;gap:4px;min-width:0;padding:6px 4px;border-radius:6px;background:var(--paper-sunken)}.swa-review-card-metrics strong{font:600 14px/1 var(--font-mono);font-variant-numeric:tabular-nums;color:var(--ink)}.swa-review-card-metrics small{font-size:9px;line-height:1.2;color:var(--ink-muted)}.swa-review-card-actions{align-items:center;gap:5px;margin-top:11px;padding-top:9px;border-top:1px solid var(--line)}.swa-review-card-actions .swa-btn{min-height:29px;padding:6px 8px!important;border-radius:5px!important;font-size:10.5px!important}.swa-review-card-actions .swa-danger-icon{flex:0 0 29px;width:29px;min-width:29px;height:29px;min-height:29px;margin-left:auto}.swa-review-list-toolbar{margin-bottom:0}.swa-review-list-toolbar>strong{font-size:12px;color:var(--ink-soft)}@media(max-width:720px){.swa-review-projects-grid{grid-template-columns:1fr}}@media(max-width:420px){.swa-review-project-card{padding:12px}.swa-review-card-actions .swa-btn{font-size:10px!important;padding:6px 7px!important}.swa-review-card-metrics{gap:4px}.swa-review-card-metrics>span{flex-direction:column;align-items:center;gap:3px;padding:6px 2px}}@media(prefers-reduced-motion:reduce){.swa-review-project-card{transition:none}.swa-review-project-card:hover{transform:none}}",
      ".swa-empty{border:1px dashed var(--line-strong);border-radius:8px;padding:20px;text-align:center;color:var(--ink-muted);font-size:12px}.swa-pill{font-size:10px;border:1px solid var(--line);border-radius:20px;padding:3px 7px;margin:2px;display:inline-block;color:var(--ink-muted)}.swa-table{width:100%;border-collapse:collapse;font-size:12px}.swa-table td,.swa-table th{text-align:left;padding:8px;border-bottom:1px solid var(--line)}.swa-table th{color:var(--ink-muted)}",
      ".swa-analytics-source{display:flex;justify-content:space-between;align-items:center;gap:12px;margin:2px 0 14px;color:var(--ink-muted);font-size:12px}.swa-analytics-source strong{color:var(--ink-soft);font-family:var(--font-mono);font-weight:500}.swa-analytics-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-bottom:16px}.swa-analytics-stat{background:var(--paper-raised);border:1px solid var(--line);border-radius:8px;padding:13px 14px;min-width:0}.swa-analytics-stat strong{display:block;color:var(--ink);font-size:23px;font-weight:600;font-variant-numeric:tabular-nums}.swa-analytics-stat span{display:block;margin-top:3px;color:var(--ink-muted);font-size:11px;line-height:1.35}.swa-analytics-panel{min-width:0;background:var(--paper-raised);border:1px solid var(--line);border-radius:9px;padding:16px 18px;margin:0 0 14px}.swa-analytics-panel h3{font-size:16px;font-weight:600;margin:0 0 12px;color:var(--ink)}.swa-analytics-panel-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:15px}.swa-analytics-panel-head h3{margin:0 0 3px}.swa-analytics-panel-head p{margin:0;color:var(--ink-muted);font-size:11px}.swa-analytics-panel-head>span{white-space:nowrap;color:var(--ink-muted);font:10px var(--font-mono);padding-top:4px}.swa-year-chart{display:grid;gap:11px}.swa-year-row{display:grid;grid-template-columns:48px minmax(0,1fr) 30px;align-items:center;gap:11px;min-height:14px}.swa-year-label,.swa-year-count{font:11px var(--font-mono);font-variant-numeric:tabular-nums;color:var(--ink-muted)}.swa-year-count{text-align:right;color:var(--ink-soft)}.swa-year-track{height:10px;background:var(--paper-sunken);border-radius:2px;overflow:hidden;width:100%}.swa-year-bar{display:block;height:100%;min-width:2px;background:var(--accent);border-radius:2px;transition:width .25s ease}.swa-analytics-breakdowns{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.swa-analytics-breakdowns .swa-analytics-panel{margin:0}.swa-rank-table tr:last-child td{border-bottom:0}.swa-rank-table td{padding:8px 5px}.swa-rank{width:24px;color:var(--ink-faint);font:10px var(--font-mono)}.swa-rank-count{text-align:right!important;color:var(--ink-soft);font:11px var(--font-mono);font-variant-numeric:tabular-nums}.swa-analytics-note{margin:12px 2px;color:var(--ink-muted);font-size:11px;line-height:1.5}.swa-library-toolbar{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:10px}.swa-library-controls{display:grid;gap:9px;margin:8px 0 16px}.swa-library-filters{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.swa-library-filters .swa-field{margin:0;min-width:0}.swa-paper-tags{display:flex;flex-wrap:wrap;gap:5px;margin:8px 0 2px}.swa-tag-pill{display:inline-flex;align-items:center;border:1px solid var(--line-strong);background:var(--paper-sunken);border-radius:12px;padding:3px 8px;font-size:10px;line-height:1.35;color:var(--ink-soft)}.swa-library-entry .swa-paper-tags{margin:8px 0}.swa-library-entry .swa-actions{align-items:center}.swa-library-entry .swa-status-select{max-width:128px}.swa-library-entry .swa-remove-lib-btn{flex:0 0 26px!important;width:26px;min-width:26px;height:26px;min-height:26px;padding:0!important;margin-left:auto;display:inline-flex;align-items:center;justify-content:center;color:#B42318!important;background:transparent!important;border:0!important;border-radius:4px!important;box-shadow:none!important}.swa-library-entry .swa-remove-lib-btn svg{display:block;width:13px;height:13px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.swa-library-entry .swa-remove-lib-btn:hover{color:#8F1D16!important;background:transparent!important;opacity:.78}.swa-library-entry .swa-remove-lib-btn:focus-visible{outline:2px solid rgba(180,35,24,.35);outline-offset:2px}",
      ".swa-library-toolbar{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:10px}.swa-library-controls{display:grid;gap:9px;margin:8px 0 16px}.swa-library-controls[hidden]{display:none!important}.swa-library-filter-scroll{overflow-x:auto;padding-bottom:5px}.swa-library-filters{display:grid;grid-template-columns:repeat(3,minmax(145px,1fr)) minmax(230px,1.4fr);gap:9px;min-width:700px}.swa-library-filters .swa-field{margin:0;min-width:0}.swa-library-filters .swa-field label{font-size:10px}.swa-library-export-row{display:flex;justify-content:flex-end}.swa-paper-labels{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:0 0 6px}.swa-library-card-top{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin:0 0 6px}.swa-tag-pill{display:inline-flex;align-items:center;border:1px solid transparent;border-radius:12px;padding:3px 8px;font-size:10px;line-height:1.35;font-weight:600}.swa-tag-color-0{background:#e5efff;border-color:#c2d8ff;color:#2455a6}.swa-tag-color-1{background:#ffebeb;border-color:#ffd0d0;color:#a83333}.swa-tag-color-2{background:#e5f5eb;border-color:#c2e8d0;color:#237346}.swa-tag-color-3{background:#f0eaff;border-color:#d9cbff;color:#6542a1}.swa-tag-color-4{background:#fff3dc;border-color:#f4dfb5;color:#8a5a12}.swa-tag-color-5{background:#e0f4f4;border-color:#bce4e4;color:#176b70}.swa-tag-color-6{background:#ffeaf2;border-color:#f7cddd;color:#a13e66}.swa-tag-color-7{background:#eceff3;border-color:#d8dee6;color:#4d5c70}.swa-status-pill{display:inline-flex;align-items:center;border:1px solid var(--line-strong);border-radius:12px;padding:3px 8px;font-size:10px;line-height:1.35;color:var(--ink-soft);background:var(--paper-sunken);text-transform:capitalize}.swa-status-reading{background:#e8f1ff;border-color:#cbdcff;color:#28589e}.swa-status-read{background:#e5f5eb;border-color:#c2e8d0;color:#237346}.swa-status-important{background:#fff3dc;border-color:#f4dfb5;color:#8a5a12}.swa-library-entry .swa-paper-labels{margin:0}.swa-library-entry .swa-actions{align-items:center}.swa-library-entry .swa-status-select{max-width:128px}.swa-tag-suggestions{display:flex;flex-wrap:wrap;gap:6px;margin-top:7px}.swa-tag-suggestions[hidden]{display:none}.swa-tag-suggestion{border:1px solid var(--line-strong);background:var(--paper-sunken);color:var(--ink-soft);border-radius:14px;padding:5px 9px;font-size:11px;cursor:pointer}.swa-side-empty{padding:7px 11px;color:var(--ink-muted);font-size:11px}.swa-side-project-link .swa-project-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.swa-project-add{display:flex;align-items:flex-end;gap:8px;flex-wrap:wrap;margin:12px 0 16px;padding:12px;border:1px solid var(--line);border-radius:8px;background:var(--paper-sunken)}.swa-project-add .swa-field{flex:1 1 240px;margin:0}.swa-project-picker-option{width:100%;display:flex;align-items:center;justify-content:space-between;gap:12px;margin:7px 0;padding:11px 12px;border:1px solid var(--line);border-radius:7px;background:var(--paper-raised);color:var(--ink);text-align:left;cursor:pointer}.swa-project-picker-option:hover{border-color:var(--accent)}.swa-project-picker-option span{font-size:11px;color:var(--ink-muted)}",
      ".swa-modal{position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.58);display:flex;align-items:center;justify-content:center;padding:12px}.swa-modal[hidden]{display:none}.swa-dialog{background:var(--paper-raised);color:var(--ink);border:1px solid var(--line-strong);border-radius:11px;padding:20px;max-width:740px;width:100%;max-height:90vh;overflow:auto}.swa-dialog h2{font-size:18px;line-height:1.4}.swa-abstract{white-space:pre-wrap;font-size:13px;line-height:1.65;max-height:300px;overflow:auto;color:var(--ink-soft)}.swa-toast{position:fixed;z-index:11000;top:18px;bottom:auto;left:50%;transform:translate(-50%,-12px);opacity:0;pointer-events:none;background:var(--ink);color:var(--paper);padding:10px 14px;border-radius:7px;font-size:12px;max-width:90vw;transition:.2s}.swa-toast.show{opacity:1;transform:translate(-50%,0)}.swa-result-actions{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;padding-top:10px;border-top:1px solid var(--line)}.swa-progress{height:7px;background:var(--paper-sunken);border-radius:9px;overflow:hidden}.swa-progress span{display:block;height:100%;background:var(--accent)}",
      "@media(max-width:850px){body.swa-app-shell{padding-left:0}#swaSidebar{transform:translateX(-105%);transition:transform .22s ease;box-shadow:12px 0 35px rgba(0,0,0,.12)}body.swa-sidebar-open #swaSidebar{transform:translateX(0)}.swa-sidebar-backdrop{position:fixed;z-index:1199;inset:0;background:rgba(20,14,11,.36)}body.swa-sidebar-open .swa-sidebar-backdrop{display:block}.swa-menu-toggle{display:flex;position:static;top:auto;left:auto;flex:0 0 auto;width:max-content;margin:8px 14px 0}header{padding:8px 14px!important}.header-inner{min-height:30px;flex-wrap:wrap;justify-content:flex-start;gap:3px 12px}.header-brand{gap:9px}header h1{font-size:22px}.header-kicker{font-size:8px;letter-spacing:.08em}header p{flex:1 1 100%;text-align:left;font-size:10px;line-height:1.35}main{padding:14px 14px 44px}.swa-result-actions .swa-btn{flex:1}.swa-analytics-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.swa-analytics-breakdowns{grid-template-columns:1fr}.swa-analytics-panel{padding:14px}}",
      "@media(min-width:851px){.swa-menu-toggle{display:none}}",
      "@media(max-width:650px){.swa-grid{grid-template-columns:1fr}.swa-library-filters{grid-template-columns:repeat(3,minmax(145px,1fr)) minmax(230px,1.4fr)}.swa-dialog{padding:14px;max-height:94vh}.swa-result-actions .swa-btn{flex:1}.swa-workspace-head h2{font-size:20px}}",
      ".swa-library-entry{padding:15px 16px;margin:11px 0}.swa-library-entry .swa-library-card-top{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0}.swa-library-entry .swa-library-card-top .swa-status-pill{padding:2px 7px;font-size:10px;line-height:1.3}.swa-library-entry>h3{font-size:16px!important;line-height:1.38!important;font-weight:600;margin:8px 0 4px!important;overflow-wrap:anywhere}.swa-library-entry>.swa-library-citation{font-size:11.5px;line-height:1.45;margin:0;color:var(--ink-muted)}.swa-library-card-tags{display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin:9px 0 0;min-height:18px}.swa-library-card-tags .swa-tag-pill{padding:2px 7px;font-size:10px;line-height:1.3;font-weight:500;opacity:1}.swa-library-card-tags .swa-library-tag-pill{background:var(--paper-sunken);border-color:transparent;color:var(--ink-muted)}.swa-tag-overflow{display:inline-flex;align-items:center;min-height:18px;padding:1px 6px;border:1px solid var(--line);border-radius:10px;background:var(--paper-sunken);color:var(--ink-muted);font-size:9px;line-height:1.3;font-weight:500}.swa-library-entry .swa-library-actions{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-top:11px;padding-top:10px;border-top:1px solid var(--line)}.swa-library-entry .swa-library-actions>.swa-btn,.swa-library-entry .swa-library-actions>.swa-status-select{box-sizing:border-box;height:32px;min-height:32px;display:inline-flex;align-items:center;justify-content:center;margin:0;padding:0 10px!important;border-radius:6px!important;font:500 11px/1.2 var(--font-body)!important}.swa-library-entry .swa-library-actions>.swa-status-select{width:auto;min-width:112px;max-width:132px;padding:0 25px 0 9px!important;background-color:var(--paper-raised);color:var(--ink-soft)}.swa-library-entry .swa-library-icon-btn{width:32px;min-width:32px;padding:0!important}.swa-library-entry .swa-library-icon-btn svg{display:block;width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}.swa-library-entry .swa-fav-btn.is-favorite{background:var(--accent-tint)!important;border-color:var(--accent-tint-strong)!important;color:var(--accent-dark)!important}.swa-library-entry .swa-library-actions>.swa-remove-lib-btn{flex:0 0 32px!important;width:32px;min-width:32px;height:32px;min-height:32px;padding:0!important;margin-left:auto;display:inline-flex;align-items:center;justify-content:center;color:#B42318!important;background:transparent!important;border:0!important;border-radius:4px!important;box-shadow:none!important}.swa-library-entry .swa-library-actions>.swa-remove-lib-btn svg{display:block;width:13px;height:13px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.swa-library-entry .swa-library-actions>.swa-remove-lib-btn:hover{color:#8F1D16!important;background:transparent!important;opacity:.78}.swa-library-entry .swa-library-actions>.swa-remove-lib-btn:focus-visible{outline:2px solid rgba(180,35,24,.35);outline-offset:2px}@media(max-width:650px){.swa-library-entry{padding:13px}.swa-library-entry .swa-library-actions{gap:6px}.swa-library-entry .swa-library-actions>.swa-status-select{min-width:108px;max-width:124px}}",
      ".swa-library-entry.swa-my-library-entry{padding:15px 16px;margin:11px 0;overflow:visible}.swa-my-library-entry .swa-library-card-tags{margin:0 0 9px;min-height:18px}.swa-my-library-entry .swa-library-card-top{margin:0 0 5px}.swa-my-library-entry>h3{font-size:16px!important;line-height:1.38!important;font-weight:600;margin:4px 0 4px!important;overflow-wrap:anywhere}.swa-my-library-entry>.swa-library-citation{font-size:11.5px;line-height:1.45;margin:0;color:var(--ink-muted)}.swa-library-publication-link{display:inline-flex;align-items:center;gap:5px;margin-top:9px;color:var(--accent-dark);font-size:11px;font-weight:600;text-decoration:none}.swa-library-publication-link:hover{text-decoration:underline;text-underline-offset:3px}.swa-library-publication-link svg{width:12px;height:12px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}.swa-library-publication-link.is-unavailable{color:var(--ink-faint);font-weight:500}.swa-my-library-entry .swa-library-actions{display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin-top:11px;padding-top:9px;border-top:1px solid var(--line)}.swa-my-library-entry .swa-library-icon-btn,.swa-detail-icon{position:relative;display:inline-flex;align-items:center;justify-content:center;flex:0 0 32px;width:32px;min-width:32px;height:32px;min-height:32px;padding:0!important;border:1px solid transparent!important;border-radius:7px!important;background:transparent!important;color:var(--ink-muted)!important;cursor:pointer}.swa-my-library-entry .swa-library-icon-btn svg,.swa-detail-icon svg,.swa-status-trigger svg,.swa-status-option svg{display:block;width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}.swa-my-library-entry .swa-library-icon-btn:hover,.swa-detail-icon:hover,.swa-status-trigger:hover{background:var(--paper-sunken)!important;color:var(--ink)!important}.swa-my-library-entry .swa-fav-btn.is-favorite{color:var(--accent-dark)!important;background:var(--accent-tint)!important}.swa-my-library-entry .swa-remove-lib-btn{margin-left:auto;color:var(--ink-faint)!important}.swa-my-library-entry .swa-library-actions>.swa-remove-lib-btn{flex:0 0 32px!important;width:32px;min-width:32px;height:32px;min-height:32px}.swa-my-library-entry .swa-remove-lib-btn:hover{color:#A83232!important;background:#f9eeee!important}.swa-my-library-entry .swa-status-control{position:relative;display:inline-flex}.swa-my-library-entry .swa-status-control>summary{display:inline-flex;align-items:center;justify-content:center;list-style:none;cursor:pointer}.swa-my-library-entry .swa-status-control>summary::-webkit-details-marker{display:none}.swa-my-library-entry .swa-status-trigger.swa-status-unread{color:#77818e!important}.swa-my-library-entry .swa-status-trigger.swa-status-reading{color:#315f9c!important}.swa-my-library-entry .swa-status-trigger.swa-status-read{color:#28704f!important}.swa-my-library-entry .swa-status-trigger.swa-status-important{color:#9a6a20!important}.swa-status-menu{position:absolute;right:0;bottom:calc(100% + 7px);z-index:40;display:grid;gap:2px;min-width:145px;padding:5px;border:1px solid var(--line-strong);border-radius:8px;background:var(--paper-raised);box-shadow:0 8px 24px rgba(33,27,22,.14)}.swa-status-option{display:flex;align-items:center;gap:9px;width:100%;padding:8px 9px;border:0;border-radius:5px;background:transparent;color:var(--ink-soft);text-align:left;font:500 11px var(--font-body);cursor:pointer}.swa-status-option svg{width:14px;height:14px;color:var(--ink-muted)}.swa-status-option:hover,.swa-status-option.is-current{background:var(--paper-sunken);color:var(--ink)}.swa-status-option[aria-current=true]{font-weight:700}.swa-status-option[data-status-value=read] svg{color:#28704f}.swa-status-option[data-status-value=reading] svg{color:#315f9c}.swa-status-option[data-status-value=important] svg{color:#9a6a20}.swa-library-card-tags--families .swa-library-tag-pill.swa-tag-color-neutral{background:var(--paper-sunken);border-color:var(--line);color:var(--ink-muted)}.swa-library-card-tags--families .swa-library-tag-pill.swa-tag-color-0{background:#e5efff;border-color:#c2d8ff;color:#2455a6}.swa-library-card-tags--families .swa-library-tag-pill.swa-tag-color-1{background:#ffebeb;border-color:#ffd0d0;color:#a83333}.swa-library-card-tags--families .swa-library-tag-pill.swa-tag-color-2{background:#e5f5eb;border-color:#c2e8d0;color:#237346}.swa-library-card-tags--families .swa-library-tag-pill.swa-tag-color-3{background:#f0eaff;border-color:#d9cbff;color:#6542a1}.swa-library-card-tags--families .swa-library-tag-pill.swa-tag-color-4{background:#fff3dc;border-color:#f4dfb5;color:#8a5a12}.swa-library-card-tags--families .swa-library-tag-pill.swa-tag-color-5{background:#e0f4f4;border-color:#bce4e4;color:#176b70}.swa-library-card-tags--families .swa-library-tag-pill.swa-tag-color-6{background:#ffeaf2;border-color:#f7cddd;color:#a13e66}.swa-library-card-tags--families .swa-library-tag-pill.swa-tag-color-7{background:#eceff3;border-color:#d8dee6;color:#4d5c70}.swa-library-icon-btn[data-tooltip]::after,.swa-status-trigger[data-tooltip]::after,.swa-detail-icon[data-tooltip]::after{content:attr(data-tooltip);position:absolute;left:50%;bottom:calc(100% + 7px);transform:translate(-50%,3px);z-index:60;padding:5px 7px;border-radius:4px;background:var(--band-ink);color:#fff;font:500 10px/1.2 var(--font-body);letter-spacing:.01em;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .12s ease,transform .12s ease}.swa-library-icon-btn[data-tooltip]:hover::after,.swa-library-icon-btn[data-tooltip]:focus-visible::after,.swa-status-trigger[data-tooltip]:hover::after,.swa-status-trigger[data-tooltip]:focus-visible::after,.swa-detail-icon[data-tooltip]:hover::after,.swa-detail-icon[data-tooltip]:focus-visible::after{opacity:1;transform:translate(-50%,0)}.swa-detail-actions{display:flex;align-items:center;gap:7px;margin:14px 0 10px;padding:9px 0;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}.swa-detail-icon{width:34px;min-width:34px;height:34px;min-height:34px;border-color:var(--line)!important;background:var(--paper-raised)!important}.swa-detail-icon:disabled{opacity:.35;cursor:not-allowed}.swa-detail-icon:disabled:hover{background:var(--paper-raised)!important;color:var(--ink-muted)!important}.swa-citation-unavailable,.swa-field-hint{font-size:11px;color:var(--ink-muted);line-height:1.5}.swa-notes-paper-title{margin:0 0 12px;overflow-wrap:anywhere}.swa-notes-actions{display:flex;justify-content:flex-end;margin-top:12px}.swa-field-hint{margin:2px 0 0}.swa-my-library-entry .swa-status-control[open] .swa-status-menu{animation:swa-status-in .12s ease-out}@keyframes swa-status-in{from{opacity:0;transform:translateY(3px)}to{opacity:1;transform:translateY(0)}}@media(max-width:650px){.swa-library-entry.swa-my-library-entry{padding:13px}.swa-my-library-entry .swa-library-actions{gap:4px}.swa-my-library-entry .swa-library-icon-btn{flex-basis:32px;width:32px;min-width:32px}}"
    ].join("") + ".swa-status-control{position:relative;display:inline-flex}.swa-status-control>summary{display:inline-flex;align-items:center;justify-content:center;list-style:none;cursor:pointer}.swa-status-control>summary::-webkit-details-marker{display:none}.swa-status-control>summary::marker{content:''}" + ".swa-action-icon{position:relative;display:inline-flex;align-items:center;justify-content:center;flex:0 0 32px;width:32px;min-width:32px;height:32px;min-height:32px;padding:0!important;border:1px solid transparent!important;border-radius:7px!important;background:transparent!important;color:var(--ink-muted)!important;cursor:pointer}.swa-action-icon svg{display:block;width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}.swa-action-icon:hover{background:var(--paper-sunken)!important;color:var(--ink)!important}.swa-action-icon.is-favorite{background:var(--accent-tint)!important;color:var(--accent-dark)!important}.swa-action-icon.swa-danger-icon{color:#B42318!important}.swa-action-icon.swa-danger-icon:hover{background:#fff0ef!important;color:#8F1D16!important}.swa-action-icon[data-tooltip]::after,.swa-close-workspace[data-tooltip]::after{content:attr(data-tooltip);position:absolute;left:50%;bottom:calc(100% + 7px);transform:translate(-50%,3px);z-index:80;padding:5px 7px;border-radius:4px;background:var(--band-ink);color:#fff;font:500 10px/1.2 var(--font-body);white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .12s ease,transform .12s ease}.swa-action-icon[data-tooltip]:hover::after,.swa-action-icon[data-tooltip]:focus-visible::after,.swa-close-workspace[data-tooltip]:hover::after,.swa-close-workspace[data-tooltip]:focus-visible::after{opacity:1;transform:translate(-50%,0)}.swa-result-actions .swa-action-icon[data-tooltip]::after{top:calc(100% + 6px);bottom:auto;z-index:1201}.swa-paper-actions,.swa-result-actions{align-items:center;gap:5px}.swa-dialog{position:relative;padding-top:48px}.swa-modal-close{display:inline-flex;align-items:center;justify-content:center;width:30px;min-width:30px;height:30px;min-height:30px;padding:0!important;border:0!important;border-radius:6px!important;background:transparent!important;color:#B42318!important;cursor:pointer}.swa-modal-close svg,.swa-close-workspace svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.swa-modal-close:hover{background:#fff0ef!important;color:#8F1D16!important}.swa-modal-close-top{position:absolute;top:9px;right:10px;z-index:5}.swa-close-workspace{position:relative;display:inline-flex;align-items:center;justify-content:center;width:30px;min-width:30px;height:30px;padding:0!important;border:0!important;border-radius:6px!important;background:transparent!important;color:#B42318!important;cursor:pointer}.swa-close-workspace:hover{background:#fff0ef!important;color:#8F1D16!important}.swa-delete-choices{display:grid;gap:8px;margin:14px 0 2px}.swa-delete-choice{display:grid;gap:4px;width:100%;padding:11px 12px;border:1px solid var(--line-strong);border-radius:7px;background:var(--paper-raised);color:var(--ink);text-align:left;cursor:pointer}.swa-delete-choice strong{font-size:12px;color:#B42318}.swa-delete-choice span{font-size:11px;line-height:1.45;color:var(--ink-muted)}.swa-delete-choice:hover{border-color:#D99A96;background:#fff9f8}.swa-delete-paper-title{font-weight:600;color:var(--ink-soft)!important;overflow-wrap:anywhere}.swa-action-icon{flex-basis:34px;width:34px;min-width:34px;height:34px;min-height:34px}.swa-action-icon svg{width:17px;height:17px}.swa-library-entry .swa-library-icon-btn,.swa-my-library-entry .swa-library-icon-btn{flex-basis:34px;width:34px;min-width:34px;height:34px;min-height:34px}.swa-library-entry .swa-library-icon-btn svg,.swa-my-library-entry .swa-library-icon-btn svg,.swa-status-option svg{width:16px;height:16px}.swa-library-entry .swa-library-actions>.swa-remove-lib-btn,.swa-my-library-entry .swa-library-actions>.swa-remove-lib-btn{flex-basis:34px;width:34px;min-width:34px;height:34px;min-height:34px}.swa-library-entry .swa-library-actions>.swa-remove-lib-btn svg,.swa-my-library-entry .swa-remove-lib-btn svg{width:15px;height:15px}.swa-detail-icon svg{width:17px;height:17px}.swa-action-icon.is-saved{background:#e5f5eb!important;border-color:#c2e8d0!important;color:#237346!important}.swa-action-icon.is-saved:hover{background:#d8f0e1!important;color:#1d633b!important}.swa-my-library-entry .swa-library-card-top{align-items:flex-start;flex-wrap:nowrap}.swa-library-header-labels{display:flex;align-items:center;gap:7px;min-width:0;flex:1 1 auto;flex-wrap:wrap}.swa-my-library-entry .swa-library-header-labels .swa-library-card-tags{margin:0;min-height:0}.swa-my-library-entry .swa-library-card-top>.swa-muted{flex:0 0 auto;white-space:nowrap}"; document.head.appendChild(s);
  }
  function mount() {
    if ($("#researchWorkbench")) return;
    const anchor=$("#results") || $("#trackedTopics"); if (!anchor) return;
    document.body.classList.add("swa-app-shell");
    const sidebar=document.createElement("aside");
    sidebar.id="swaSidebar";
    sidebar.setAttribute("aria-label","Main navigation");
    sidebar.innerHTML='<nav class="swa-side-nav" aria-label="Sections"><div class="swa-side-label">Discovery</div><button class="swa-side-link" type="button" data-scroll="#searchInput">Search papers</button><button class="swa-side-link" type="button" data-scroll="#advancedTrackButton">Track a topic</button><button class="swa-side-link" type="button" data-scroll="#results">Search results</button><div class="swa-side-divider"></div><div class="swa-side-label">Your workspace</div><button class="swa-side-link" type="button" data-scroll="#trackedTopics">Tracked topics <span class="swa-side-count" data-count="tracked">0</span></button><button class="swa-side-link" type="button" data-tab="library">My Library <span class="swa-side-count" data-count="library">0</span></button><button class="swa-side-link" type="button" data-tab="projects">Projects <span class="swa-side-count" data-count="projects">0</span></button><button class="swa-side-link" type="button" data-tab="reviews">Literature Reviews <span class="swa-side-count" data-count="reviews">0</span></button><button class="swa-side-link" type="button" data-tab="history">Search History <span class="swa-side-count" data-count="history">0</span></button><div class="swa-side-divider"></div><div class="swa-side-label">Analysis & settings</div><button class="swa-side-link" type="button" data-tab="analytics">Analytics</button><button class="swa-side-link" type="button" data-tab="sources">Source Diagnostics</button></nav><div class="swa-side-footer"><button class="swa-side-link" type="button" data-tab="settings">Settings & Backup</button></div>';
    document.body.appendChild(sidebar);
    const backdrop=document.createElement("div"); backdrop.id="swaSidebarBackdrop"; backdrop.className="swa-sidebar-backdrop"; document.body.appendChild(backdrop);
    const menu=document.createElement("button"); menu.type="button"; menu.className="swa-menu-toggle"; menu.innerHTML='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 5.5h14M3 10h14M3 14.5h14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg><span>Menu</span>'; menu.setAttribute("aria-label","Open navigation"); menu.setAttribute("aria-expanded","false"); const header=$("header"); if(header)header.insertAdjacentElement("afterend",menu); else document.body.appendChild(menu);
    menu.addEventListener("click",()=>{const open=document.body.classList.toggle("swa-sidebar-open");menu.setAttribute("aria-expanded",open?"true":"false");});
    backdrop.addEventListener("click",closeMobileSidebar);
    sidebar.addEventListener("click",ev=>{
      const button=ev.target.closest(".swa-side-link");
      if(!button||!sidebar.contains(button))return;

      if(button.dataset.tab){
        ev.preventDefault();
        ev.stopPropagation();
        setTab(button.dataset.tab);
        return;
      }

      if(button.dataset.scroll){
        ev.preventDefault();
        ev.stopPropagation();
        const target=$(button.dataset.scroll);
        if(!target){
          toast("This section is not available on the current page.");
          closeMobileSidebar();
          return;
        }
        activeTab=null;
        activeReview=null;
        activeProject=null;
        activeNavigationKey="scroll:"+button.dataset.scroll;
        const workspace=$("#researchWorkbench");
        if(workspace)workspace.hidden=true;
        syncSidebarNavigation();
        persistActiveViewState();
        target.scrollIntoView({behavior:"smooth",block:"start"});
        if(target.id==="searchInput")target.focus({preventScroll:true});
        closeMobileSidebar();
      }
    });
    const section=document.createElement("section"); section.id="researchWorkbench"; section.className="card swa-section"; section.hidden=true;
    section.innerHTML='<div class="swa-workspace-head"><div><div class="section-eyebrow">Workspace</div><h2 id="swaTitle">Favorites</h2></div><button class="swa-close-workspace" type="button" data-action="close-workspace" aria-label="Close workspace" data-tooltip="Close workspace">'+uiIconMarkup("close")+'</button></div><div id="swaPanel"></div><input hidden id="swaImport" type="file" accept=".json,application/json">';
    const welcome=document.querySelector(".welcome-card");
    if(welcome)welcome.insertAdjacentElement("afterend",section);
    else anchor.insertAdjacentElement("afterend",section);
    const modal=document.createElement("div"); modal.id="swaModal"; modal.className="swa-modal"; modal.hidden=true; modal.innerHTML='<div class="swa-dialog"><button class="swa-modal-close swa-modal-close-top" type="button" data-action="close" aria-label="Close dialog" data-tooltip="Close">'+uiIconMarkup("close")+'</button><div id="swaModalContent"></div></div>'; document.body.appendChild(modal);
    window.addEventListener("stracker:trackers-updated", updateSidebarCounts);
    updateSidebarCounts();
    render();
  }
  function closeMobileSidebar() {
    document.body.classList.remove("swa-sidebar-open");
    const menu=$(".swa-menu-toggle"); if(menu)menu.setAttribute("aria-expanded","false");
  }
  function syncSidebarNavigation() {
    const sidebar=$("#swaSidebar");
    if(!sidebar)return;
    $$(".swa-side-link",sidebar).forEach(button=>{
      const key=button.dataset.tab ? "tab:"+button.dataset.tab : "scroll:"+button.dataset.scroll;
      const active=key===activeNavigationKey;
      button.classList.toggle("active",active);
      if(active)button.setAttribute("aria-current","page");
      else button.removeAttribute("aria-current");
    });
  }
  function updateSidebarCounts() {
    const counts={tracked:document.querySelectorAll("#trackedTopics .tracker-card").length,library:data.library.length,projects:data.projects.length,reviews:data.reviews.length,history:data.history.length};
    Object.keys(counts).forEach(key=>{const el=$('[data-count="'+key+'"]');if(el)el.textContent=String(counts[key]);});
  }

  function setTab(t) {
    activeTab=t; activeReview=null; activeProject=null;
    activeNavigationKey="tab:"+(t==="project"?"projects":t);
    render();
    closeMobileSidebar();
    const section=$("#researchWorkbench");
    if(section)section.scrollIntoView({behavior:"smooth",block:"start"});
  }
  function render() {
    const section=$("#researchWorkbench"), p=$("#swaPanel");
    if(!section||!p)return;
    updateSidebarCounts();
    if(activeTab)activeNavigationKey="tab:"+(activeTab==="project"?"projects":activeTab);
    syncSidebarNavigation();
    persistActiveViewState();
    if(!activeTab){section.hidden=true;return;}
    section.hidden=false;
    const project=activeTab==="project"?projectById(activeProject):null;
    const titles={favorites:"Favorites",library:"My Library",projects:"Projects",reviews:"Literature Reviews",history:"Search History",analytics:"Analytics",sources:"Source Diagnostics",settings:"Settings & Backup"};
    const title=$("#swaTitle");if(title)title.textContent=project?project.name:(titles[activeTab]||"Workspace");
    const views={favorites:p=>renderLibrary(p,true),library:p=>renderLibrary(p,false),projects:renderProjects,project:p=>project?renderProject(p,project):renderProjects(p),reviews:renderReviews,history:renderHistory,analytics:renderAnalytics,sources:renderSources,settings:renderSettings};
    (views[activeTab]||views.favorites)(p);
  }
  function renderLibrary(panel, favoritesOnly) {
    const q = window.swaLibraryQuery || "";
    const base = favoritesOnly ? data.library.filter(entry => entry.favorite) : data.library;
    const tagNames = knownTagNames();
    if (libraryView.tag !== "all" && libraryView.tag !== "__no_tags__" &&
        !tagNames.some(tag => tag.toLocaleLowerCase() === libraryView.tag.toLocaleLowerCase())) libraryView.tag = "all";
    const items = base.filter(entry => {
      const tags = normalizeLibraryTags(entry.tags), status = getLibraryStatus(entry);
      const statusMatches = libraryView.status === "all" || status === libraryView.status;
      const tagMatches = libraryView.tag === "all" ||
        (libraryView.tag === "__no_tags__" ? tags.length === 0 : tags.some(tag => tag.toLocaleLowerCase() === libraryView.tag.toLocaleLowerCase()));
      const favoriteMatches = favoritesOnly || libraryView.favorite === "all" ||
        (libraryView.favorite === "favorite" && Boolean(entry.favorite)) ||
        (libraryView.favorite === "unfavorite" && !entry.favorite);
      const searchText = [entry.paper && entry.paper.title, authorsOf(entry.paper), journalOf(entry.paper)].join(" ").toLowerCase();
      return statusMatches && tagMatches && favoriteMatches && (!q || searchText.includes(q.toLowerCase()));
    });
    sortLibraryItems(items, libraryView.sort);
    panel.innerHTML =
      '<div class="swa-library-toolbar"><strong>' + items.length + (items.length !== base.length ? ' of ' + base.length : '') +
      (favoritesOnly ? ' favorite papers' : ' saved papers') + '</strong>' +
      '</div>' +
      '<div class="swa-field"><label>Search ' + (favoritesOnly ? "favorites" : "your library") + '</label>' +
      '<input class="swa-input" id="swaLibSearch" placeholder="Title, author or journal" value="' + esc(q) + '"></div>' +
      '<div class="swa-library-controls" id="swaLibraryControls">' +
        '<div class="swa-library-filter-scroll"><div class="swa-library-filters">' +
          '<div class="swa-field"><label for="swaLibTagFilter">Tag</label><select class="swa-select" id="swaLibTagFilter">' +
            '<option value="all">All tags</option><option value="__no_tags__">Untagged</option>' +
            tagNames.map(tag => '<option value="' + esc(tag) + '">' + esc(tag) + '</option>').join("") + '</select></div>' +
          '<div class="swa-field"><label for="swaLibStatusFilter">Reading status</label><select class="swa-select" id="swaLibStatusFilter">' +
            '<option value="all">All statuses</option><option value="unread">Unread</option><option value="reading">Reading</option><option value="read">Read</option><option value="important">Important</option></select></div>' +
          '<div class="swa-field"><label for="swaLibSort">Order by</label><select class="swa-select" id="swaLibSort">' +
            '<option value="published-newest">Publication date · Newest first</option><option value="published-oldest">Publication date · Oldest first</option>' +
            '<option value="added-newest">Added to Library · Newest first</option><option value="added-oldest">Added to Library · Oldest first</option>' +
            '<option value="status-az">Reading status · A–Z</option><option value="status-za">Reading status · Z–A</option>' +
            '<option value="tag">Tag A–Z</option><option value="title">Title A–Z</option></select></div>' +
          '<div class="swa-field"><label for="swaLibFavoriteFilter">Favorite</label><select class="swa-select" id="swaLibFavoriteFilter"' + (favoritesOnly ? ' disabled' : '') + '>' +
            '<option value="all">All papers</option><option value="favorite">Favorites</option><option value="unfavorite">Unfavorited</option></select></div>' +
        '</div></div>' + (favoritesOnly ? '' : '<div class="swa-library-export-row"><button class="swa-btn" data-action="lib-csv"' + (data.library.length ? '' : ' disabled') + '>Export CSV</button></div>') +
      '</div>' +
      (items.length ? items.map(e => {
        const date = '<span class="swa-muted">' + esc(formatPublicationDate(dateOf(e.paper)) || "Date unavailable") + '</span>';
        const title = '<h3>' + esc(e.paper.title) + '</h3>';
        const citationMeta = '<p class="swa-library-citation">' + esc(authorsOf(e.paper)) + (journalOf(e.paper) ? ' · ' + esc(journalOf(e.paper)) : '') + '</p>';
        const tags = libraryCardTagsMarkup(e.tags, !favoritesOnly);
        // Keep each saved paper's reading status visible beside its tags.
        const currentStatus = getLibraryStatus(e);
        const readingStatusTag = '<span class="swa-status-pill swa-status-' + esc(currentStatus) + '">' + esc(currentStatus) + '</span>';
        const libraryCardHeaderLabels = '<div class="swa-library-header-labels">' + readingStatusTag + tags + '</div>';
        const detailAction = '<button class="swa-library-icon-btn swa-library-detail-btn" type="button" data-action="detail-key" data-key="' + esc(e.key) + '" data-tooltip="Details" aria-label="Details"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 3.75h8l4 4v12.5H6z"/><path d="M14 3.75v4h4M9 12h6M9 15.5h6"/></svg></button>';
        const tagAction = '<button class="swa-library-icon-btn" type="button" data-action="tag" data-key="' + esc(e.key) + '" data-tooltip="Notes & Tags" aria-label="Notes and tags">'+uiIconMarkup("tag")+'</button>';
        const favoriteAction = '<button class="swa-library-icon-btn swa-fav-btn' + (e.favorite ? ' is-favorite' : '') + '" type="button" data-action="toggle-favorite" data-key="' + esc(e.key) + '" data-tooltip="' + (e.favorite ? 'Remove from favorites' : 'Add to favorites') + '" aria-label="' + (e.favorite ? 'Remove from favorites' : 'Add to favorites') + '" aria-pressed="' + (e.favorite ? 'true' : 'false') + '"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m12 3.7 2.55 5.17 5.7.83-4.13 4.03.98 5.69L12 16.73l-5.1 2.69.97-5.69-4.13-4.03 5.71-.83L12 3.7Z"/></svg></button>';
        const addProjectAction = '<button class="swa-library-icon-btn" type="button" data-action="add-to-project" data-key="' + esc(e.key) + '" data-tooltip="Add to project" aria-label="Add to project">' + uiIconMarkup("project") + '</button>';
        const addReviewAction = '<button class="swa-library-icon-btn" type="button" data-action="review-paper" data-key="' + esc(e.key) + '" data-tooltip="Add to Literature Review" aria-label="Add to Literature Review">' + uiIconMarkup("review") + '</button>';
        const removeAction = '<button class="swa-library-icon-btn swa-remove-lib-btn" type="button" data-action="remove-lib" data-key="' + esc(e.key) + '" data-tooltip="Remove from Library" aria-label="Remove from Library"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 6h18M8 6V4h8v2m-11 0 1 14h12l1-14M10 11v5m4-5v5"/></svg></button>';
        if (favoritesOnly) {
          const status = '<span class="swa-status-pill swa-status-' + esc(getLibraryStatus(e)) + '">' + esc(getLibraryStatus(e)) + '</span>';
          const statusSelect = '<select class="swa-select swa-status-select" data-status="' + esc(e.key) + '" aria-label="Reading status"><option value="unread">Unread</option><option value="reading">Reading</option><option value="read">Read</option><option value="important">Important</option></select>';
          return '<article class="swa-item swa-library-entry"><div class="swa-library-card-top"><div>' + status + '</div>' + date + '</div>' +
            title + citationMeta + tags +
            '<div class="swa-actions swa-library-actions">' +
            detailAction + tagAction + favoriteAction + libraryStatusControlMarkup(e) + addProjectAction + addReviewAction + removeAction +
            '</div></article>';
        }
        const publicationUrl = publicationUrlOf(e.paper);
        const publicationLink = publicationUrl
          ? '<a class="swa-library-publication-link" href="' + esc(publicationUrl) + '" target="_blank" rel="noopener noreferrer">View publication <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M14 4h6v6M20 4l-9 9"/><path d="M18 13v6H5V6h6"/></svg></a>'
          : '<span class="swa-library-publication-link is-unavailable">Publication link unavailable</span>';
        return '<article class="swa-item swa-library-entry swa-my-library-entry">' +
          '<div class="swa-library-card-top">' + libraryCardHeaderLabels + date + '</div>' +
          title + citationMeta + publicationLink +
          '<div class="swa-actions swa-library-actions">' +
          detailAction + tagAction + favoriteAction + libraryStatusControlMarkup(e) + addProjectAction + addReviewAction + removeAction +
          '</div></article>';
      }).join("") : '<div class="swa-empty">' + (base.length ? 'No papers match this search and these filters.' :
        (favoritesOnly ? 'No favorites yet. Select the star on a search result to save it here.' :
          'Your library is empty. Save a paper from its details or add it to Favorites.')) + '</div>');
    const statusFilter = $("#swaLibStatusFilter", panel), tagFilter = $("#swaLibTagFilter", panel);
    const sortFilter = $("#swaLibSort", panel), favoriteFilter = $("#swaLibFavoriteFilter", panel);
    if (statusFilter) statusFilter.value = libraryView.status;
    if (tagFilter) tagFilter.value = libraryView.tag;
    if (sortFilter) sortFilter.value = libraryView.sort;
    if (favoriteFilter) favoriteFilter.value = favoritesOnly ? "all" : libraryView.favorite;
    if (favoritesOnly) items.forEach(e => {
      const status = $('[data-status="' + CSS.escape(e.key) + '"]', panel);
      if (status) status.value = getLibraryStatus(e);
    });
  }
  function openReviewPicker(paper){
    if(!paper)return;
    const modal=$("#swaModal");if(!modal)return;
    modal.dataset.paper=JSON.stringify(paper);
    modal.dataset.key=keyOf(paper);
    const reviewOptions=data.reviews.length
      ? data.reviews.map(review=>'<button class="swa-project-picker-option" type="button" data-action="add-paper-to-review" data-id="'+esc(review.id)+'"><strong>'+esc(review.title)+'</strong><span>'+((review.papers||[]).length)+' records</span></button>').join("")
      : '<p class="swa-empty">No Literature Reviews yet. Create one to add this paper for screening.</p>';
    $("#swaModalContent").innerHTML='<h2>Add to Literature Review</h2><p class="swa-muted">Choose an existing review or create a new one.</p>'+
      reviewOptions+
      '<button class="swa-project-picker-option swa-picker-create-option" type="button" data-action="create-review-from-paper"><strong>Create a new Literature Review</strong><span>Start a new screening project</span></button>';
    modal.hidden=false;
  }
  function renderReviews(panel) {
    if(activeReview) { const r=data.reviews.find(x=>x.id===activeReview); if(r)return renderReview(panel,r); activeReview=null; }
    const cards=data.reviews.map(r=>{
      const c=counts(r);
      return '<article class="swa-item swa-review-project-card">'+
        '<div class="swa-review-card-copy"><h3>'+esc(r.title)+'</h3><p>'+esc(r.question||"No research question recorded.")+'</p></div>'+
        '<div class="swa-review-card-metrics" aria-label="Review project counts">'+
          '<span><strong>'+c.total+'</strong><small>Records</small></span>'+
          '<span><strong>'+c.included+'</strong><small>Included</small></span>'+
          '<span><strong>'+c.excluded+'</strong><small>Excluded</small></span>'+
          '<span><strong>'+c.pending+'</strong><small>Pending</small></span>'+
        '</div>'+
        '<div class="swa-actions swa-review-card-actions">'+
          '<button class="swa-btn primary" data-action="open-review" data-id="'+esc(r.id)+'">Open screening</button>'+
          '<button class="swa-btn" data-action="add-current" data-id="'+esc(r.id)+'">Add current results</button>'+
          '<button class="swa-btn" data-action="review-export" data-id="'+esc(r.id)+'">Export CSV</button>'+
          '<button class="swa-action-icon swa-danger-icon" data-action="delete-review" data-id="'+esc(r.id)+'" data-tooltip="Delete Literature Review" aria-label="Delete Literature Review">'+uiIconMarkup("trash")+'</button>'+
        '</div>'+
      '</article>';
    }).join("");
    panel.innerHTML='<div class="swa-line swa-review-list-toolbar"><strong>'+data.reviews.length+' review projects</strong><button class="swa-btn primary" data-action="new-review">Create review project</button></div>'+
      (cards?'<div class="swa-review-projects-grid">'+cards+'</div>':'<div class="swa-empty">Create a review project to screen titles and abstracts and extract study information.</div>');
  }
  function renderReview(panel,r) {
    const c=counts(r);
    panel.innerHTML='<div class="swa-line"><button class="swa-btn" data-action="review-back">← All projects</button><button class="swa-btn" data-action="review-export" data-id="'+r.id+'">Export screening CSV</button></div><h3>'+esc(r.title)+'</h3><p class="swa-muted">'+esc(r.question||"No research question")+'</p><div class="swa-grid"><div class="swa-stat"><strong>'+c.total+'</strong><span>Identified in project</span></div><div class="swa-stat"><strong>'+c.screened+'</strong><span>Screened</span></div><div class="swa-stat"><strong>'+c.included+'</strong><span>Included</span></div><div class="swa-stat"><strong>'+c.pending+'</strong><span>Pending</span></div></div><div class="swa-progress"><span style="width:'+(c.total?c.screened/c.total*100:0)+'%"></span></div><p class="swa-muted">Counts are local project records, not a complete PRISMA 2020 flow. Records from each source and independent deduplication totals must be documented before using them in a formal review. Duplicate additions skipped: '+(r.duplicatesSkipped||0)+'</p><div class="swa-actions"><button class="swa-btn" data-action="add-current" data-id="'+r.id+'">Add current results</button><button class="swa-btn" data-action="protocol" data-id="'+r.id+'">Edit review criteria</button></div>'+(r.papers.length?r.papers.map(x=>'<article class="swa-item" data-review-row="'+esc(x.key)+'"><div class="swa-line"><span class="swa-pill">'+esc(x.decision)+'</span><span class="swa-muted">'+esc(dateOf(x.paper)||"Date unavailable")+'</span></div><h3>'+esc(x.paper.title)+'</h3><p>'+esc(authorsOf(x.paper))+'</p><p>'+esc(String(abstractOf(x.paper)).slice(0,900)||"No abstract supplied.")+'</p><div class="swa-grid"><div class="swa-field"><label>Decision</label><select class="swa-select" data-review="decision" data-key="'+esc(x.key)+'"><option>pending</option><option>include</option><option>exclude</option><option>uncertain</option></select></div><div class="swa-field"><label>Exclusion reason</label><select class="swa-select" data-review="reason" data-key="'+esc(x.key)+'"><option value="">Not chosen</option><option>Wrong population</option><option>Wrong intervention / exposure</option><option>Wrong comparator</option><option>Wrong outcome</option><option>Wrong study design</option><option>Not primary research</option><option>Not relevant</option><option>Other</option></select></div></div><div class="swa-field"><label>Screening notes</label><textarea class="swa-textarea" data-review="notes" data-key="'+esc(x.key)+'">'+esc(x.notes||"")+'</textarea></div><details><summary>Study data extraction</summary><div class="swa-grid">'+["design","population","sampleSize","intervention","comparator","outcomes","findings","limitations"].map(f=>'<div class="swa-field"><label>'+esc(f.replace(/([A-Z])/g," $1"))+'</label><input class="swa-input" data-extract="'+f+'" data-key="'+esc(x.key)+'" value="'+esc(x.extraction&&x.extraction[f]||"")+'"></div>').join("")+'</div></details>'+savedPaperActionsMarkup(libraryEntry(x.key)||{key:x.key,paper:x.paper,tags:[],status:x.status||"unread",important:x.important},"remove-review-paper",r.id)+'</article>').join(""):'<div class="swa-empty">No records in this review. Add the current search results.</div>');
    $$('[data-review="decision"]',panel).forEach(el=>{const x=r.papers.find(y=>y.key===el.dataset.key);if(x)el.value=x.decision;});
    $$('[data-review="reason"]',panel).forEach(el=>{const x=r.papers.find(y=>y.key===el.dataset.key);if(x)el.value=x.reason||"";});
  }
  function renderHistory(panel) {
    panel.innerHTML='<div class="swa-line"><strong>'+data.history.length+' recent searches</strong><button class="swa-btn" data-action="clear-history"' + (data.history.length ? '' : ' disabled') + '>Clear history</button></div>'+(data.history.length?data.history.map(h=>'<article class="swa-item"><div class="swa-line"><h3>'+esc(h.title)+'</h3><span class="swa-muted">'+esc(new Date(h.runAt).toLocaleString())+'</span></div><p>Query: '+esc(h.query||"Advanced criteria")+' · '+h.resultCount+' records</p><div class="swa-actions"><button class="swa-btn" data-action="rerun" data-id="'+h.id+'">Run query again</button><button class="swa-btn" data-action="snapshot" data-id="'+h.id+'">View saved snapshot</button></div></article>').join(""):'<div class="swa-empty">Completed searches will appear here with a compact result snapshot.</div>');
  }
  function renderAnalytics(panel) {
    const live = window.STrackerApp && window.STrackerApp.getCurrentResults
      ? window.STrackerApp.getCurrentResults()
      : searchResults;
    const usingSearchResults = live && live.length > 0;
    const list = usingSearchResults ? live : data.library.map(e => e.paper);
    const years = {}, authors = {}, journals = {};
    let datedRecords = 0;

    list.forEach(p => {
      const rawDate = String(dateOf(p) || "");
      const yearMatch = rawDate.match(/^(\d{4})/);
      if (yearMatch) {
        const year = yearMatch[1];
        years[year] = (years[year] || 0) + 1;
        datedRecords += 1;
      }
      authorsOf(p).split(/,\s*/).filter(Boolean).slice(0, 5).forEach(author => {
        authors[author] = (authors[author] || 0) + 1;
      });
      const journal = journalOf(p);
      if (journal) journals[journal] = (journals[journal] || 0) + 1;
    });

    const yearKeys = Object.keys(years).sort();
    const visibleYears = yearKeys.slice(-12);
    const maxYearCount = Math.max(1, ...visibleYears.map(y => years[y]));
    const visibleYearRecords = visibleYears.reduce((sum, y) => sum + years[y], 0);
    const yearRows = visibleYears.map(year => {
      const count = years[year];
      const width = Math.max(1.5, count / maxYearCount * 100);
      return '<div class="swa-year-row">' +
        '<span class="swa-year-label">' + esc(year) + '</span>' +
        '<div class="swa-year-track" role="img" aria-label="' + esc(year + ": " + count + " papers") + '">' +
          '<span class="swa-year-bar" style="width:' + width.toFixed(1) + '%"></span>' +
        '</div>' +
        '<strong class="swa-year-count">' + count + '</strong>' +
      '</div>';
    }).join("");

    panel.innerHTML =
      '<div class="swa-analytics-source">' +
        '<span>' + (usingSearchResults ? "Current search results" : "Your saved library") + '</span>' +
        '<strong>' + list.length + ' records</strong>' +
      '</div>' +
      '<div class="swa-analytics-stats">' +
        '<div class="swa-analytics-stat"><strong>' + list.length + '</strong><span>Records analyzed</span></div>' +
        '<div class="swa-analytics-stat"><strong>' + datedRecords + '</strong><span>With publication year</span></div>' +
        '<div class="swa-analytics-stat"><strong>' + Object.keys(authors).length + '</strong><span>Author names</span></div>' +
        '<div class="swa-analytics-stat"><strong>' + Object.keys(journals).length + '</strong><span>Journals</span></div>' +
      '</div>' +
      '<section class="swa-analytics-panel">' +
        '<div class="swa-analytics-panel-head"><div><h3>Publication year distribution</h3><p>Number of papers by publication year</p></div>' +
        '<span>' + visibleYearRecords + ' dated records shown</span></div>' +
        (yearRows
          ? '<div class="swa-year-chart">' + yearRows + '</div>'
          : '<div class="swa-empty">No publication years are available in this dataset.</div>') +
      '</section>' +
      '<div class="swa-analytics-breakdowns">' +
        '<section class="swa-analytics-panel"><h3>Most frequent authors</h3>' + topTable(authors) + '</section>' +
        '<section class="swa-analytics-panel"><h3>Journals represented</h3>' + topTable(journals) + '</section>' +
      '</div>' +
      '<p class="swa-analytics-note">These figures describe the records currently retrieved or saved in this browser, not the entire published literature.</p>';
  }
  function topTable(obj) {
    const rows = Object.entries(obj).sort((a, b) => b[1] - a[1]).slice(0, 6);
    return rows.length
      ? '<table class="swa-table swa-rank-table"><tbody>' + rows.map((row, index) =>
          '<tr><td class="swa-rank">' + (index + 1) + '</td><td>' + esc(row[0]) + '</td><td class="swa-rank-count">' + row[1] + '</td></tr>'
        ).join("") + '</tbody></table>'
      : '<p class="swa-muted">No data available.</p>';
  }
  function renderSources(panel) {
    const rows=diagnostics.length?diagnostics:window.STrackerDiagnostics||[];
    panel.innerHTML='<div class="swa-line"><strong>Last search source report</strong><span class="swa-muted">Zero results ≠ source failure</span></div>'+(rows.length?'<table class="swa-table"><thead><tr><th>Source</th><th>Status</th><th>Records</th><th>Details</th><th>Action</th></tr></thead><tbody>'+rows.map(x=>'<tr><td>'+esc(x.name)+'</td><td>'+esc(x.status)+'</td><td>'+esc(x.count==null?"—":x.count)+'</td><td>'+esc(x.detail||"")+'</td><td>'+(x.status==="Failed"?'<button class="swa-btn" data-action="retry-source" data-source="'+esc(x.name)+'">Retry</button>':'—')+'</td></tr>').join("")+'</tbody></table>':'<div class="swa-empty">Run a search to see source successes, zero-result responses and failures.</div>');
  }
  function renderSettings(panel) {
    const pref=data.preferences;
    panel.innerHTML='<h3>Data portability</h3><p class="swa-muted">Library records, notes, paper projects, literature reviews and search history remain on this device. Export a backup before clearing browser data.</p><div class="swa-actions"><button class="swa-btn primary" data-action="backup">Download JSON backup</button><button class="swa-btn" data-action="import">Restore / merge backup</button><button class="swa-btn" data-action="storage-info">Storage overview</button></div><h3 style="margin-top:20px">Automatic checks while STracker is open</h3><p class="swa-muted">One saved profile is checked at a time, only while this tab is visible. Checks cannot run after the browser closes.</p><div class="swa-field"><label>Checking interval</label><select class="swa-select" id="swaAuto"><option value="0">Off</option><option value="15">Every 15 minutes</option><option value="30">Every 30 minutes</option><option value="60">Every hour</option><option value="240">Every 4 hours</option></select></div><button class="swa-btn" data-action="notifications">Enable browser notifications</button><p class="swa-muted">Browser throttling, network availability and source rate limits can delay checks. This is not background push notification delivery.</p>';
    $("#swaAuto",panel).value=String(pref.autoCheckMinutes||0);
    panel.insertAdjacentHTML("beforeend",'<div class="swa-settings-appearance"><div><strong>Appearance</strong><span>Theme, colors and display preferences</span></div><button type="button" class="swa-appearance-trigger" data-action="open-appearance" aria-haspopup="dialog">Customize</button></div>');
  }
  function renderAppearanceDialog() {
    const appearance=normalizeAppearance(data.preferences.appearance);
    const modeChoices=[
      ["light","Light","Warm paper interface"],
      ["dark","Dark","A darker low-light interface"],
      ["system","System","Follow your device setting"],
      ["sepia","Sepia","A softer paper-inspired palette"]
    ];
    const accentChoices=[
      ["burgundy","Burgundy","#950606"],
      ["blue","Blue","#2d6094"],
      ["green","Forest","#28684f"],
      ["violet","Violet","#63458c"],
      ["slate","Graphite","#58616c"]
    ];
    const darkPaletteChoices=[
      ["charcoal","Charcoal","The original warm dark finish"],
      ["black","True Black","Pure black · OLED friendly"],
      ["onyx","Onyx","Deep neutral black"],
      ["obsidian","Obsidian","Soft black with cool depth"],
      ["midnight","Midnight","Quiet blue-black"],
      ["graphite","Graphite","Balanced mineral grey"],
      ["carbon","Carbon","Dense industrial charcoal"],
      ["slate","Slate Night","Cool slate, low saturation"],
      ["espresso","Espresso","Deep roasted brown"],
      ["burgundy","Burgundy Noir","Subtle wine undertone"],
      ["forest","Forest Night","Muted deep green"],
      ["ocean","Deep Ocean","Dark teal-blue"],
      ["plum","Aubergine","Subtle dark plum"],
      ["raven","Raven","Near-black graphite with cold steel depth."],
      ["titanium","Titanium","Industrial gunmetal with crisp silver contrast."],
      ["phantom","Phantom","Stealth black with restrained violet undertones."],
      ["bloodmoon","Blood Moon","Deep oxblood shadows with muted wine surfaces."],
      ["stealth","Stealth Ops","Tactical black with quiet field-green layers."],
      ["arctic","Arctic Ops","Cold navy steel with clear, icy contrast."],
      ["stormfront","Stormfront","Storm-grey layers with a hard blue edge."],
      ["cinder","Cinder","Charred black with warm ash and ember tones."],
      ["deep-space","Deep Space","Almost-black indigo with cosmic blue depth."],
      ["vanta","Vanta","Ultra-deep black with minimal, precise surfaces."],
      ["sapphire","Sapphire Protocol","Blackened sapphire with rich midnight-blue layers."],
      ["blacktop","Blacktop","Asphalt black with subtle tactical-grey surfaces."],
      ["obsidian-bronze","Obsidian Bronze","Black stone with restrained antique-bronze warmth."],
      ["glacier","Glacier","Deep polar teal with cold, glassy contrast."],
      ["nightshift","Nightshift","Noir charcoal with a subtle midnight-violet cast."],
      ["abyssal","Abyssal","Deep-sea black with dark teal undertones."]
    ];
    const visibleDarkPaletteChoices=appearanceDarkPalettesExpanded
      ? darkPaletteChoices
      : darkPaletteChoices.filter(option=>option[0]===appearance.darkPalette);
    const darkPaletteToggleText=appearanceDarkPalettesExpanded
      ? "− Show fewer finishes"
      : "+ "+(darkPaletteChoices.length-1)+" more finishes";
    const makeOptions=(setting,options,current,extraClass)=>options.map(option=>{
      const value=option[0],label=option[1],description=(setting==="theme"||setting==="darkPalette")?(option[2]||""):"";
      const pressed=String(current)===String(value)?"true":"false";
      const swatch=setting==="accent"?'<span class="swa-accent-dot" style="--appearance-swatch:'+option[2]+'"></span>':
        setting==="theme"?'<span class="swa-theme-preview swa-preview-'+value+'" aria-hidden="true"><i></i><i></i><i></i></span>':
        setting==="darkPalette"?'<span class="swa-dark-preview swa-dark-preview-'+value+'" aria-hidden="true"><i></i><b></b></span>':"";
      return '<button type="button" class="swa-appearance-option '+(extraClass||"")+'" data-appearance-setting="'+setting+'" data-value="'+value+'" aria-pressed="'+pressed+'">'+swatch+'<span class="swa-appearance-option-label">'+label+'</span>'+(description?'<span class="swa-appearance-option-description">'+description+'</span>':"")+'</button>';
    }).join("");
    const simpleOptions=(setting,options,current)=>options.map(option=>{
      const value=option[0],label=option[1];
      return '<button type="button" class="swa-appearance-choice" data-appearance-setting="'+setting+'" data-value="'+value+'" aria-pressed="'+(String(current)===String(value)?"true":"false")+'">'+label+'</button>';
    }).join("");
    const modal=$("#swaModal"),content=$("#swaModalContent");
    if(!modal||!content)return;
    content.innerHTML=
      '<div class="swa-appearance-dialog"><div class="swa-appearance-intro"><h2>Customize appearance</h2><p>Changes apply immediately and are saved on this device.</p></div>'+
      '<section class="swa-appearance-section"><h3>Color mode</h3><div class="swa-appearance-grid">'+makeOptions("theme",modeChoices,appearance.theme,"swa-theme-option")+'</div></section>'+
      '<section class="swa-appearance-section"><h3>Dark theme finish</h3><p class="swa-appearance-help">Used in Dark mode and when System mode follows your device’s dark setting.</p><div class="swa-dark-palette-picker"><div class="swa-dark-palette-grid" id="swaDarkPaletteGrid">'+makeOptions("darkPalette",visibleDarkPaletteChoices,appearance.darkPalette,"swa-dark-palette-option")+'</div><button type="button" class="swa-dark-palette-toggle" data-dark-palette-toggle aria-expanded="'+(appearanceDarkPalettesExpanded?"true":"false")+'" aria-controls="swaDarkPaletteGrid">'+darkPaletteToggleText+'</button></div></section>'+
      '<section class="swa-appearance-section"><h3>Accent color</h3><div class="swa-accent-grid">'+makeOptions("accent",accentChoices,appearance.accent,"swa-accent-option")+'</div></section>'+
      '<section class="swa-appearance-section"><h3>Text size</h3><div class="swa-appearance-choice-row">'+simpleOptions("textSize",[["small","Small"],["standard","Standard"],["large","Large"]],appearance.textSize)+'</div></section>'+
      '<section class="swa-appearance-section"><h3>Interface spacing</h3><div class="swa-appearance-choice-row">'+simpleOptions("density",[["comfortable","Comfortable"],["compact","Compact"]],appearance.density)+'</div></section>'+
      '<section class="swa-appearance-section"><h3>Motion</h3><div class="swa-appearance-choice-row">'+simpleOptions("motion",[["system","System"],["reduced","Reduced"],["full","Full"]],appearance.motion)+'</div><p class="swa-appearance-help">System follows your device accessibility preference.</p></section>'+
      '<section class="swa-appearance-section swa-appearance-contrast"><div><h3>High contrast</h3><p>Strengthen text and boundary contrast across the interface.</p></div><button type="button" class="swa-appearance-choice" data-appearance-setting="contrast" data-value="'+(appearance.contrast?"false":"true")+'" aria-pressed="'+(appearance.contrast?"true":"false")+'">'+(appearance.contrast?"On":"Off")+'</button></section>'+
      '<div class="swa-appearance-actions"><button type="button" class="swa-appearance-reset" data-appearance-reset>Reset to defaults</button><button type="button" class="swa-btn primary" data-action="close">Done</button></div></div>';
  }
  function openAppearanceDialog() {
    appearanceDarkPalettesExpanded=false;
    renderAppearanceDialog();
    const modal=$("#swaModal");
    if(modal)modal.hidden=false;
    const selected=modal&&modal.querySelector('[data-appearance-setting="theme"][aria-pressed="true"]');
    if(selected)selected.focus({preventScroll:true});
  }
  function openAlexWorkLookupUrl(p) {
    if (!p) return "";
    const doi = doiOf(p);
    const pmid = String(p.pmid || p.externalIds?.PubMed || "").trim();
    const filter = doi ? "doi:https://doi.org/" + doi : (pmid ? "ids.pmid:" + pmid : "");
    if (!filter) return "";
    const params = new URLSearchParams({
      filter,
      per_page:"1",
      select:"id,display_name,publication_year,authorships,primary_location,referenced_works,cited_by_count"
    });
    return "https://api.openalex.org/works?" + params.toString();
  }


  function openAlexGraphUrl(workId, relation, page = {}) {
    if (!workId || !["citations","references"].includes(relation)) return "";
    const id = String(workId).split("/").pop();
    if (!/^W\d+$/i.test(id)) return "";
    const params = new URLSearchParams({
      per_page:"20",
      select:"id,display_name,publication_year,authorships,primary_location,doi"
    });
    if (relation === "citations") {
      params.set("filter","cites:" + id);
      params.set("sort","publication_date:desc");
      params.set("corpus","all");
      params.set("include_pulled","true");
      params.set("page",String(Math.max(1,Number(page.value)||1)));
    } else {
      const offset = Math.max(0,Number(page.value)||0);
      const ids = (Array.isArray(page.referenceIds)?page.referenceIds:[])
        .slice(offset,offset+20)
        .map(value=>String(value||"").split("/").pop())
        .filter(value=>/^W\d+$/i.test(value));
      if (!ids.length) return "";
      params.set("filter","openalex:" + ids.join("|"));
    }
    return "https://api.openalex.org/works?" + params.toString();
  }


  function mapOpenAlexGraphRecords(papers, relation) {
    const field = relation === "citations" ? "citingPaper" : "citedPaper";
    return (Array.isArray(papers)?papers:[]).map(paper=>{
      const authors = Array.isArray(paper.authorships)
        ? paper.authorships.map(item=>item&&item.author&&item.author.display_name||"").filter(Boolean).map(name=>({name}))
        : [];
      const location = paper.primary_location || {};
      const source = location.source || {};
      return {
        [field]: {
          title:paper.display_name||"Untitled paper",
          year:paper.publication_year||"",
          authors,
          url:location.landing_page_url||paper.doi||paper.id||"",
          venue:source.display_name||""
        },
        contexts:[],
        intents:[],
        isInfluential:false
      };
    });
  }


  function europePmcLookupUrl(p) {
    if (!p) return "";
    const pmid = String(p.pmid||p.externalIds?.PubMed||"").trim();
    if (pmid) return "https://www.ebi.ac.uk/europepmc/webservices/rest/MED/"+encodeURIComponent(pmid)+"/";
    const pmcid = String(p.pmcid||p.externalIds?.PMC||"").replace(/^PMC/i,"").trim();
    if (pmcid) return "https://www.ebi.ac.uk/europepmc/webservices/rest/PMC/"+encodeURIComponent(pmcid)+"/";
    const doi = doiOf(p);
    if (!doi) return "";
    const params = new URLSearchParams({query:"EXT_ID:"+doi,format:"json",resultType:"core",pageSize:"1"});
    return "https://www.ebi.ac.uk/europepmc/webservices/rest/search?"+params.toString();
  }


  function mapEuropePmcGraphRecords(records, relation) {
    const field = relation === "citations" ? "citingPaper" : "citedPaper";
    return (Array.isArray(records)?records:[]).map(record=>{
      const id = String(record.id||"");
      const source = String(record.source||"MED").toUpperCase();
      const doi = String(record.doi||"").trim();
      const url = source==="MED"&&id
        ? "https://pubmed.ncbi.nlm.nih.gov/"+encodeURIComponent(id)+"/"
        : (doi
          ? "https://doi.org/"+encodeURIComponent(doi)
          : (id?"https://europepmc.org/article/"+encodeURIComponent(source)+"/"+encodeURIComponent(id):""));
      const authors = String(record.authorString||"").split(/,\s*/).filter(Boolean).map(name=>({name}));
      return {
        [field]: {
          title:record.title||"Untitled paper",
          year:record.pubYear||"",
          authors,
          url,
          venue:record.journalAbbreviation||record.journalTitle||""
        },
        contexts:record.text?[record.text]:[],
        intents:[],
        isInfluential:false
      };
    });
  }


  async function fetchCitationJson(url, provider) {
    const controller = new AbortController();
    const timer = setTimeout(()=>controller.abort(),15000);
    try {
      const response = await fetch(url,{signal:controller.signal});
      if (!response.ok) throw new Error(provider+" returned HTTP "+response.status+".");
      return await response.json();
    } finally {
      clearTimeout(timer);
    }
  }


  async function fetchOpenAlexGraph(p, relation, page, container) {
    let work = container._openAlexWork;
    if (!work) {
      const lookupUrl = openAlexWorkLookupUrl(p);
      if (!lookupUrl) throw new Error("OpenAlex cannot resolve this paper without a DOI or PMID.");
      const lookup = await fetchCitationJson(lookupUrl,"OpenAlex");
      work = Array.isArray(lookup.results)?lookup.results[0]:null;
      if (!work || !work.id) throw new Error("OpenAlex has no exact record for this paper.");
      container._openAlexWork = work;
    }

    if (relation === "references") {
      const refs = Array.isArray(work.referenced_works)?work.referenced_works:[];
      const offset = Math.max(0,Number(page.value)||0);
      const chunk = refs.slice(offset,offset+20);
      if (!chunk.length) return {records:[],nextPage:null,provider:"OpenAlex",citationCount:Number(work.cited_by_count)||0};
      const url = openAlexGraphUrl(work.id,relation,{value:offset,referenceIds:refs});
      const payload = await fetchCitationJson(url,"OpenAlex");
      return {
        records:mapOpenAlexGraphRecords(payload.results,relation),
        nextPage:offset+chunk.length<refs.length?{type:"offset",value:offset+chunk.length}:null,
        provider:"OpenAlex"
      };
    }

    const currentPage = Math.max(1,Number(page.value)||1);
    const url = openAlexGraphUrl(work.id,relation,{value:currentPage});
    const payload = await fetchCitationJson(url,"OpenAlex");
    const total = Number(payload.meta&&payload.meta.count||0);
    return {
      records:mapOpenAlexGraphRecords(payload.results,relation),
      nextPage:currentPage*20<total?{type:"page",value:currentPage+1}:null,
      provider:"OpenAlex",
      citationCount:total
    };
  }


  async function fetchEuropePmcGraph(p, relation, page) {
    const lookupUrl = europePmcLookupUrl(p);
    if (!lookupUrl) throw new Error("Europe PMC cannot resolve this paper without a PMID, PMCID or DOI.");
    let source = "MED";
    let id = String(p.pmid||"").trim();
    if (!id) {
      const pmcid = String(p.pmcid||"").replace(/^PMC/i,"").trim();
      if (pmcid) {
        source = "PMC";
        id = pmcid;
      } else {
        const lookup = await fetchCitationJson(lookupUrl,"Europe PMC");
        const found = lookup.resultList&&Array.isArray(lookup.resultList.result)?lookup.resultList.result[0]:null;
        if (!found||!found.id||!found.source) throw new Error("Europe PMC has no exact record for this paper.");
        source = String(found.source).toUpperCase();
        id = String(found.id);
      }
    }

    const offset = Math.max(0,Number(page.value)||0);
    const pageNumber = Math.floor(offset/20)+1;
    const url = "https://www.ebi.ac.uk/europepmc/webservices/rest/"+encodeURIComponent(source)+"/"+
      encodeURIComponent(id)+"/"+relation+"?format=json&pageSize=20&page="+pageNumber;
    const payload = await fetchCitationJson(url,"Europe PMC");
    const list = relation==="citations"
      ? payload.citationList&&payload.citationList.citation
      : payload.referenceList&&payload.referenceList.reference;
    const records = mapEuropePmcGraphRecords(list,relation);
    const total = Number(payload.hitCount||0);
    return {
      records,
      nextPage:offset+records.length<total&&records.length?{type:"offset",value:offset+records.length}:null,
      provider:"Europe PMC",
      citationCount:relation==="citations"?total:null
    };
  }


  function iCitePmid(p) {
    return String(p && (p.pmid || p.externalIds && p.externalIds.PubMed) || "").trim();
  }


  function mapICiteGraphRecords(papers, relation) {
    const field = relation === "citations" ? "citingPaper" : "citedPaper";
    return (Array.isArray(papers) ? papers : []).map(record => {
      const pmid = String(record && (record.pmid || record._id) || "").trim();
      const rawAuthors = Array.isArray(record && record.authors) ? record.authors : [];
      const authors = rawAuthors.map(author => {
        if (typeof author === "string") return author;
        if (!author || typeof author !== "object") return "";
        return author.fullName || author.name ||
          [author.firstName, author.lastName].filter(Boolean).join(" ");
      }).filter(Boolean).map(name => ({name}));
      const doi = String(record && record.doi || "").trim();
      return {
        [field]: {
          title: String(record && record.title || "").trim() || "Bibliographic title unavailable",
          year: record && (record.pubYear || record.year) || "",
          authors,
          url: doi ? "https://doi.org/" + encodeURI(doi) :
            (pmid ? "https://pubmed.ncbi.nlm.nih.gov/" + encodeURIComponent(pmid) + "/" : ""),
          venue: record && (record.journalNameIso || record.journal) || ""
        },
        contexts: [],
        intents: [],
        isInfluential: false
      };
    });
  }


  async function fetchICiteGraph(p, relation, page, container) {
    const pmid = iCitePmid(p);
    if (!pmid) throw new Error("NIH iCite requires a PubMed ID (PMID).");

    let target = container._iCiteTarget;
    if (!target) {
      const url = "https://icite.od.nih.gov/api/pubs/" + encodeURIComponent(pmid) + "?legacy=false";
      target = await fetchCitationJson(url, "NIH iCite");
      if (Array.isArray(target)) target = target[0] || null;
      if (!target) throw new Error("NIH iCite has no exact record for this PMID.");
      container._iCiteTarget = target;
    }

    const ids = relation === "citations"
      ? (Array.isArray(target.citedByPmids) ? target.citedByPmids : [])
      : (Array.isArray(target.citedPmids) ? target.citedPmids : []);
    const offset = Math.max(0, Number(page && page.value) || 0);
    const chunk = ids.slice(offset, offset + 20).map(value => String(value).trim()).filter(Boolean);
    if (!chunk.length) {
      return {
        records: [],
        nextPage: null,
        provider: "NIH iCite",
        citationCount: relation === "citations" && Number.isFinite(Number(target.citedByPmidCount))
          ? Number(target.citedByPmidCount) : ids.length
      };
    }

    const params = new URLSearchParams({
      pmids: chunk.join(","),
      legacy: "false"
    });
    const payload = await fetchCitationJson("https://icite.od.nih.gov/api/pubs?" + params.toString(), "NIH iCite");
    const papers = Array.isArray(payload) ? payload :
      (Array.isArray(payload.results) ? payload.results : (payload.pmid || payload._id ? [payload] : []));
    const mapped = mapICiteGraphRecords(papers, relation);
    const total = relation === "citations" && Number.isFinite(Number(target.citedByPmidCount))
      ? Number(target.citedByPmidCount) : ids.length;

    return {
      records: mapped,
      nextPage: offset + chunk.length < ids.length ? {type: "offset", value: offset + chunk.length} : null,
      provider: "NIH iCite",
      citationCount: total
    };
  }


  function openCitationsIdentifier(p) {
    if (!p) return "";
    const doi = doiOf(p);
    if (doi) return "doi:" + doi;
    const pmid = iCitePmid(p);
    return pmid ? "pmid:" + pmid : "";
  }


  function openCitationsGraphUrl(p, relation) {
    if (!["citations", "references"].includes(relation)) return "";
    const identifier = openCitationsIdentifier(p);
    if (!identifier) return "";
    return "https://api.opencitations.net/index/v2/" + relation + "/" + identifier;
  }


  function openCitationsCountUrl(p) {
    const identifier = openCitationsIdentifier(p);
    return identifier
      ? "https://api.opencitations.net/index/v2/citation-count/" + identifier
      : "";
  }


  function openCitationsIdentifiers(value) {
    return String(value || "").match(/(?:doi|pmid|omid|openalex|pmcid):[^\s;]+/gi) || [];
  }


  function mapOpenCitationsGraphRecords(edges, metadata, relation) {
    const field = relation === "citations" ? "citingPaper" : "citedPaper";
    const metaRows = Array.isArray(metadata) ? metadata : [];
    return (Array.isArray(edges) ? edges : []).map(edge => {
      const ids = openCitationsIdentifiers(edge && (relation === "citations" ? edge.citing : edge.cited));
      const match = metaRows.find(item => {
        const metaIds = openCitationsIdentifiers(item && item.id);
        return metaIds.some(id => ids.some(candidate => candidate.toLowerCase() === id.toLowerCase()));
      }) || {};
      const doi = (ids.find(id => /^doi:/i.test(id)) || "").slice(4);
      const pmid = (ids.find(id => /^pmid:/i.test(id)) || "").slice(5);
      const openAlex = (ids.find(id => /^openalex:/i.test(id)) || "").slice(9);
      const authorNames = String(match.author || "").split(";").map(value => value.replace(/\s*\[[^\]]*\]\s*$/, "").trim()).filter(Boolean);
      const venue = String(match.venue || "").replace(/\s*\[[^\]]*\]\s*$/, "").trim();
      return {
        [field]: {
          title: String(match.title || "").trim() || "Bibliographic details unavailable",
          year: match.pub_date || String(edge && edge.creation || "").slice(0, 4),
          authors: authorNames.map(name => ({name})),
          url: doi ? "https://doi.org/" + encodeURI(doi) :
            (pmid ? "https://pubmed.ncbi.nlm.nih.gov/" + encodeURIComponent(pmid) + "/" :
              (openAlex ? "https://openalex.org/" + encodeURIComponent(openAlex) : "")),
          venue
        },
        contexts: [],
        intents: [],
        isInfluential: false
      };
    });
  }


  async function fetchOpenCitationsGraph(p, relation, page, container) {
    const url = openCitationsGraphUrl(p, relation);
    if (!url) throw new Error("OpenCitations requires a DOI or PMID.");

    const countUrl = relation === "citations" ? openCitationsCountUrl(p) : "";
    const tasks = [];
    if (!Array.isArray(container._openCitationsEdges)) {
      tasks.push(fetchCitationJson(url, "OpenCitations").then(payload => {
        container._openCitationsEdges = Array.isArray(payload) ? payload : [];
      }));
    }
    if (countUrl && (container._openCitationsCount === undefined || container._openCitationsCount === null)) {
      tasks.push(fetchCitationJson(countUrl, "OpenCitations citation count").then(payload => {
        const row = Array.isArray(payload) ? payload[0] : payload;
        const count = Number(row && row.count);
        if (Number.isFinite(count) && count >= 0) container._openCitationsCount = Math.floor(count);
      }));
    }
    if (tasks.length) await Promise.all(tasks);

    const edges = Array.isArray(container._openCitationsEdges) ? container._openCitationsEdges : [];
    const offset = Math.max(0, Number(page && page.value) || 0);
    const chunk = edges.slice(offset, offset + 20);
    const citationCount = relation === "citations"
      ? (Number.isFinite(container._openCitationsCount) ? container._openCitationsCount : edges.length)
      : null;
    if (!chunk.length) {
      return {records: [], nextPage: null, provider: "OpenCitations (COCI)", citationCount};
    }

    const identifiers = Array.from(new Set(chunk.flatMap(edge =>
      openCitationsIdentifiers(edge && (relation === "citations" ? edge.citing : edge.cited))
    )));
    let metadata = [];
    if (identifiers.length) {
      const metaUrl = "https://api.opencitations.net/meta/v1/metadata/" + encodeURIComponent(identifiers.join("__"));
      try {
        const payload = await fetchCitationJson(metaUrl, "OpenCitations Meta");
        metadata = Array.isArray(payload) ? payload : [];
      } catch (error) {
        metadata = [];
      }
    }

    return {
      records: mapOpenCitationsGraphRecords(chunk, metadata, relation),
      nextPage: offset + chunk.length < edges.length ? {type: "offset", value: offset + chunk.length} : null,
      provider: "OpenCitations (COCI)",
      citationCount
    };
  }




  function citationGraphMarkup(records, relation, nextOffset, provider, citationCount) {
    provider = provider || "citation index";
    const field = relation==="citations"?"citingPaper":"citedPaper";
    const heading = relation==="citations"?"Papers that cite this paper":"References cited by this paper";
    const rows = (Array.isArray(records)?records:[]).map(record=>{
      const paper = record&&record[field]||{};
      const title = paper.title||"Untitled paper";
      const authors = Array.isArray(paper.authors)?paper.authors.map(a=>a&&a.name||"").filter(Boolean).join(", "):"";
      const year = paper.year?String(paper.year):"";
      const url = typeof paper.url==="string"&&/^https?:\/\//i.test(paper.url)?paper.url:"";
      const titleMarkup = url?'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(title)+'</a>':esc(title);
      const contexts = Array.isArray(record.contexts)?record.contexts.filter(Boolean).slice(0,2):[];
      const intents = Array.isArray(record.intents)?record.intents.filter(Boolean).join(", "):"";
      return '<article class="swa-item">'+
        '<div class="swa-line"><strong>'+titleMarkup+'</strong><span class="swa-muted">'+esc(year)+'</span></div>'+
        (authors?'<p>'+esc(authors)+'</p>':'')+
        (paper.venue?'<p class="swa-muted">'+esc(paper.venue)+'</p>':'')+
        (intents?'<p class="swa-muted">Citation intent: '+esc(intents)+'</p>':'')+
        contexts.map(c=>'<p class="swa-muted">Citation context: '+esc(c)+'</p>').join("")+
        (record.isInfluential?'<span class="swa-pill">Influential citation</span>':'')+
        '</article>';
    }).join("");

    let continuation = nextOffset;
    if (typeof continuation === "number" && continuation >= 0) continuation = {type:"offset",value:continuation};
    let more = "";
    if (continuation && ["page","offset"].includes(continuation.type)) {
      const attr = continuation.type==="page"
        ? 'data-page="'+Number(continuation.value)+'"'
        : 'data-offset="'+Number(continuation.value)+'"';
      more = '<div class="swa-actions"><button class="swa-btn" data-action="load-more-citation-graph" data-relation="'+
        esc(relation)+'" data-provider="'+esc(provider.toLowerCase().replace(/[^a-z]/g,""))+'" '+attr+'>Load more</button></div>';
    }
    return '<section class="swa-citation-graph"><h3>'+heading+'</h3>'+
      '<p class="swa-muted">Direct records in '+esc(provider)+'’s citation index.'+(Number.isFinite(Number(citationCount))&&citationCount!==null?' · '+esc(new Intl.NumberFormat().format(Number(citationCount)))+' citations reported':'')+'.</p>'+
      (rows||'<p class="swa-muted">No matching records were found in this index. This does not prove that no papers cite or are cited by this work.</p>')+
      more+'</section>';
  }


  async function loadCitationGraph(p, relation, page = {type:"start"}) {
    const container = $("#swaCitationGraph");
    if (!container) return;
    if (!page || typeof page!=="object") page={type:"offset",value:Number(page)||0};

    const initial = page.type==="start";
    const requestKey = relation+":"+String(page.value||0)+":"+String(page.provider||"");
    container.dataset.request=requestKey;
    const buttons = $$('[data-action="show-citation-graph"]',$("#swaModalContent"));
    buttons.forEach(item=>{item.disabled=false;});
    const button = $('[data-action="show-citation-graph"][data-relation="'+relation+'"]',$("#swaModalContent"));
    if (button) button.disabled=true;

    if (initial) {
      container._records=[];
      container._openAlexWork=null;
      container._iCiteTarget=null;
      container._openCitationsEdges=null;
      container._openCitationsCount=null;
      container.innerHTML='<p class="swa-muted">Loading exact citation records…</p>';
    } else {
      const more = $('[data-action="load-more-citation-graph"]',container);
      if (more) more.disabled=true;
    }

    const previous = !initial&&Array.isArray(container._records)?container._records:[];
    let result=null;
    const failures=[];
    try {
      if (!initial&&page.provider==="openalex") {
        const next=await fetchOpenAlexGraph(p,relation,page,container);
        result={...next,records:previous.concat(next.records)};
      } else if (!initial&&page.provider==="nihicite") {
        const next=await fetchICiteGraph(p,relation,page,container);
        result={...next,records:previous.concat(next.records)};
      } else if (!initial&&page.provider==="opencitationscoci") {
        const next=await fetchOpenCitationsGraph(p,relation,page,container);
        result={...next,records:previous.concat(next.records)};
      } else if (!initial&&page.provider==="europepmc") {
        const next=await fetchEuropePmcGraph(p,relation,page);
        result={...next,records:previous.concat(next.records)};
      } else {
        const attempts=[
          async()=>fetchOpenAlexGraph(p,relation,{type:"page",value:1},container),
          async()=>fetchICiteGraph(p,relation,{type:"offset",value:0},container),
          async()=>fetchEuropePmcGraph(p,relation,{type:"offset",value:0}),
          async()=>fetchOpenCitationsGraph(p,relation,{type:"offset",value:0},container)
        ];

        let emptySuccess=null;
        for (const attempt of attempts) {
          try {
            const candidate=await attempt();
            if (candidate.records.length) {result=candidate;break;}
            if (!emptySuccess) emptySuccess=candidate;
          } catch(error) {failures.push(error);}
        }
        if (!result) result=emptySuccess;
      }

      if (container.dataset.request!==requestKey) return;
      if (!result) {
        const reason=failures.map(error=>error&&error.message||"").filter(Boolean).join(" ");
        container.innerHTML='<p class="swa-muted">The citation services could not load this exact paper’s citation records. This may be a temporary connection or API problem. Please try again.</p>'+
          '<div class="swa-actions"><button class="swa-btn" data-action="show-citation-graph" data-relation="'+esc(relation)+'">Retry</button></div>'+
          (reason?'<p class="swa-muted">'+esc(reason)+'</p>':"");
        return;
      }
      container._records=result.records;
      container.innerHTML=citationGraphMarkup(result.records,relation,result.nextPage,result.provider,result.citationCount);
    } catch(error) {
      if (container.dataset.request!==requestKey) return;
      container.innerHTML='<p class="swa-muted">Unable to load this citation page. Please try again.</p>'+
        '<p class="swa-muted">'+esc(error&&error.message||"Unknown citation lookup error.")+'</p>';
    } finally {
      if (container.dataset.request===requestKey&&button) button.disabled=false;
    }
  }


  function details(p) {
    if(!p)return;
    const key=keyOf(p);
    const exactCitationId=openCitationsIdentifier(p)||String(p.pmcid||"").trim();
    const citationUnavailable=exactCitationId?"":'<p class="swa-muted swa-citation-unavailable">Citation and reference lookup requires a supported DOI, PMID or PMCID. This paper will not be searched by title alone.</p>';
    const graphActions =
      '<div class="swa-detail-actions" aria-label="Paper actions">' +
        '<button type="button" class="swa-detail-icon" data-action="show-citation-graph" data-relation="citations" data-tooltip="Citations" aria-label="Citations"'+(!exactCitationId?' disabled':'')+'><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4.5 6.5h6v5h-6zM13.5 12.5h6v5h-6z"/><path d="M10.5 9h2.2a3 3 0 0 1 3 3v.5M13.5 15h-2.2a3 3 0 0 1-3-3v-.5"/></svg></button>' +
        '<button type="button" class="swa-detail-icon" data-action="show-citation-graph" data-relation="references" data-tooltip="References" aria-label="References"'+(!exactCitationId?' disabled':'')+'><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 5.5c2.8-1 5.5-.6 8 1.2 2.5-1.8 5.2-2.2 8-1.2v13c-2.8-1-5.5-.6-8 1.2-2.5-1.8-5.2-2.2-8-1.2z"/><path d="M12 6.7v13"/></svg></button>' +
        '<button type="button" class="swa-detail-icon" data-action="copy-cite" data-tooltip="Copy citation" aria-label="Copy citation"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="8" y="8" width="11" height="12" rx="1.5"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v10A1.5 1.5 0 0 0 5.5 17H8"/></svg></button>' +
      '</div>';
    const doi = doiOf(p);
    const pmid = String(p.pmid || p.externalIds?.PubMed || "").trim();
    const publicationUrl = publicationUrlOf(p);
    const sourceNames = Array.isArray(p.source_names) ? p.source_names : (p.source_name ? [p.source_name] : []);
    const sourceLabel = Array.from(new Set(sourceNames.map(value => String(value || "").trim()).filter(Boolean))).join(", ") || p.primary_location?.source?.display_name || "Not supplied";
    const doiMarkup = doi
      ? '<a href="https://doi.org/' + esc(encodeURIComponent(doi)) + '" target="_blank" rel="noopener noreferrer">' + esc(doi) + '</a>'
      : "Not supplied";
    const pmidMarkup = pmid
      ? '<a href="https://pubmed.ncbi.nlm.nih.gov/' + esc(encodeURIComponent(pmid)) + '/" target="_blank" rel="noopener noreferrer">' + esc(pmid) + '</a>'
      : "Not supplied";
    $("#swaModalContent").innerHTML =
      '<h2>' + esc(p.title || "Untitled") + '</h2>' +
      '<p>' + esc(authorsOf(p) || "Unknown authors") + '</p>' +
      '<p><strong>' + esc(journalOf(p) || "Unknown journal") + '</strong> · ' + publicationDatesOf(p) + '</p>' +
      '<p class="swa-muted swa-modal-identifiers">DOI: ' + doiMarkup + ' · PMID: ' + pmidMarkup + '</p>' +
      '<p class="swa-muted swa-modal-source">Source: ' + esc(sourceLabel) + '</p>' +
      (publicationUrl ? '<p><a class="swa-publication-link" href="' + esc(publicationUrl) + '" target="_blank" rel="noopener noreferrer">View publication</a></p>' : "") +
      (p.relatedTitleGroup ? '<span class="swa-pill">Possible related title/version</span>' : "") +
      '<h3>Abstract</h3><div class="swa-abstract">' + esc(abstractOf(p) || (p.abstract_status === "retrieval-failed" ? "The source could not retrieve this paper abstract. Try the search again or consult the publication record." : "No abstract was supplied by the source.")) + '</div>' +
      graphActions +
      citationUnavailable +
      '<div id="swaCitationGraph" aria-live="polite"></div>';
    $("#swaModal").dataset.key=key;
    $("#swaModal").dataset.paper=JSON.stringify(p);
    $("#swaModal").hidden=false;
  }
  function notesAndTags(p) {
    if(!p)return;
    const key=keyOf(p),entry=libraryEntry(key);
    if(!entry)return toast("This paper is not in My Library.");
    $("#swaModalContent").innerHTML =
      '<h2>Notes &amp; Tags</h2>' +
      '<p class="swa-muted swa-notes-paper-title">'+esc(p.title||"Untitled")+'</p>' +
      '<div class="swa-field"><label for="swaNote">Personal note</label><textarea id="swaNote" class="swa-textarea" placeholder="Add your observations, questions or findings...">'+esc(entry.notes||"")+'</textarea></div>' +
      '<div class="swa-field"><label for="swaTags">Tags</label><input id="swaTags" class="swa-input" autocomplete="off" placeholder="e.g. Topic: dairy, Method: meta-analysis" value="'+esc((entry.tags||[]).join(", "))+'"><div id="swaTagSuggestions" class="swa-tag-suggestions" role="listbox" hidden></div><p class="swa-field-hint">Separate tags with commas.</p></div>' +
      '<div class="swa-notes-actions"><button type="button" class="swa-btn primary" data-action="save-note">Save notes &amp; tags</button></div>';
    $("#swaModal").dataset.key=key;
    $("#swaModal").dataset.paper=JSON.stringify(p);
    $("#swaModal").hidden=false;
  }
  function findPaper(key) {
    const live=(window.STrackerApp&&window.STrackerApp.getCurrentResults&&window.STrackerApp.getCurrentResults())||searchResults;
    const p=live.find(x=>keyOf(x)===key);if(p)return p;
    const e=libraryEntry(key);if(e)return e.paper;
    for(const r of data.reviews){const x=r.papers.find(y=>y.key===key);if(x)return x.paper;}
    return null;
  }
  function citationCount(p) {
    const value = p && p.cited_by_count;
    return typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : null;
  }
  function publicationTimestamp(p) {
    const value = Date.parse(dateOf(p));
    return Number.isFinite(value) ? value : null;
  }
  function sortLibraryItems(items, mode) {
    const statusOrder = {unread:0,reading:1,read:2,important:3};
    const titleOfEntry = entry => String(entry && entry.paper && entry.paper.title || "");
    const firstTag = entry => normalizeLibraryTags(entry && entry.tags)
      .sort((a,b) => a.localeCompare(b, undefined, {sensitivity:"base"}))[0] || "";
    return items.sort((a,b) => {
      if (mode === "status") {
        const difference = statusOrder[getLibraryStatus(a)] - statusOrder[getLibraryStatus(b)];
        if (difference) return difference;
      } else if (mode === "status-az" || mode === "status-za") {
        const direction = mode === "status-az" ? 1 : -1;
        const difference = getLibraryStatus(a).localeCompare(getLibraryStatus(b), undefined, {sensitivity:"base"}) * direction;
        if (difference) return difference;
      } else if (mode === "tag") {
        const aTag = firstTag(a), bTag = firstTag(b);
        if (!aTag && bTag) return 1;
        if (!bTag && aTag) return -1;
        const difference = aTag.localeCompare(bTag, undefined, {sensitivity:"base"});
        if (difference) return difference;
      } else if (mode === "title") {
        const difference = titleOfEntry(a).localeCompare(titleOfEntry(b), undefined, {sensitivity:"base"});
        if (difference) return difference;
      } else {
        const addedDate = mode === "added-newest" || mode === "added-oldest";
        const direction = mode.endsWith("oldest") ? 1 : -1;
        const aRaw = addedDate ? (a.savedAt || a.updatedAt || "") : "";
        const bRaw = addedDate ? (b.savedAt || b.updatedAt || "") : "";
        const aDate = addedDate
          ? (Number.isFinite(Date.parse(aRaw)) ? Date.parse(aRaw) : null)
          : publicationTimestamp(a.paper);
        const bDate = addedDate
          ? (Number.isFinite(Date.parse(bRaw)) ? Date.parse(bRaw) : null)
          : publicationTimestamp(b.paper);
        if (aDate === null && bDate !== null) return 1;
        if (bDate === null && aDate !== null) return -1;
        if (aDate !== null && bDate !== null && aDate !== bDate) return direction * (aDate - bDate);
      }
      return titleOfEntry(a).localeCompare(titleOfEntry(b), undefined, {sensitivity:"base"});
    });
  }
  function sortResults(mode) {
    const papers = (searchOrder.length ? searchOrder : searchResults).slice();
    const ranked = papers.map((paper, sourceIndex) => ({ paper, sourceIndex }));
    ranked.sort((a, b) => {
      if (mode === "relevance") {
        const aScore = Number.isFinite(Number(a.paper && a.paper.relevance_score)) ? Number(a.paper.relevance_score) : 0;
        const bScore = Number.isFinite(Number(b.paper && b.paper.relevance_score)) ? Number(b.paper.relevance_score) : 0;
        if (aScore !== bScore) return bScore - aScore;
      } else if (mode === "newest") {
        const aDate = publicationTimestamp(a.paper), bDate = publicationTimestamp(b.paper);
        if (aDate === null && bDate !== null) return 1;
        if (bDate === null && aDate !== null) return -1;
        if (aDate !== null && bDate !== null && aDate !== bDate) return bDate - aDate;
      } else if (mode === "citations") {
        const aCount = citationCount(a.paper), bCount = citationCount(b.paper);
        if (aCount === null && bCount !== null) return 1;
        if (bCount === null && aCount !== null) return -1;
        if (aCount !== null && bCount !== null && aCount !== bCount) return bCount - aCount;
      }
      return a.sourceIndex - b.sourceIndex;
    });
    const ordered = ranked.map(item => item.paper);
    if (window.STrackerApp && typeof window.STrackerApp.setCurrentResults === "function") {
      window.STrackerApp.setCurrentResults(ordered);
    }
  }
  function updateSortControl() {
    const select=$("#swaSort"),list=$("#paperList");
    if(!select||!list)return;
    const papers=(window.STrackerApp&&window.STrackerApp.getCurrentResults&&window.STrackerApp.getCurrentResults())||searchResults;
    const citationTotal=papers.reduce((total,paper)=>total+(citationCount(paper)!==null?1:0),0);
    const option=$('option[value="citations"]',select);
    if(option){
      const label=citationTotal?"Most cited ("+citationTotal+" with data)":"Most cited (unavailable)";
      // This function runs inside a MutationObserver watching #results.
      // Avoid rewriting the same text, or the observer will trigger itself forever.
      if(option.textContent!==label)option.textContent=label;
      const disabled=citationTotal===0;
      if(option.disabled!==disabled)option.disabled=disabled;
    }
    if(citationTotal===0&&select.value==="citations"){
      select.value="relevance";
      sortResults("relevance");
    }
  }
  function decorate() {
    const list=$("#paperList");if(!list)return;
    const papers=(window.STrackerApp&&window.STrackerApp.getCurrentResults&&window.STrackerApp.getCurrentResults())||searchResults;
    $$(".paper",list).forEach((card,i)=>{
      const index=Number(card.dataset.paperIndex),p=papers[Number.isInteger(index)&&papers[index]?index:i];if(!p)return;
      const entry=libraryEntry(keyOf(p));
      syncPaperCardTags(card, entry);
      const isSaved=Boolean(entry);
      if(card.dataset.swaDone){
        const favoriteButton=$('[data-action="toggle-favorite"]',card);
        if(favoriteButton){
          const active=Boolean(entry&&entry.favorite);
          favoriteButton.classList.toggle("is-favorite",active);
          favoriteButton.setAttribute("aria-pressed",active?"true":"false");
          favoriteButton.dataset.tooltip=active?"Remove from favorites":"Add to favorites";
          favoriteButton.setAttribute("aria-label",favoriteButton.dataset.tooltip);
        }
        const saveButton=$('[data-action="save-paper"]',card);
        if(saveButton){
          saveButton.classList.toggle("is-saved",isSaved);
          saveButton.setAttribute("aria-pressed",isSaved?"true":"false");
          saveButton.dataset.tooltip=isSaved?"Saved to My Library":"Save to My Library";
          saveButton.setAttribute("aria-label",saveButton.dataset.tooltip);
        }
        return;
      }
      card.dataset.swaDone="1";
      const actions=document.createElement("div");actions.className="swa-result-actions";
      const isFavorite=Boolean(entry&&entry.favorite),paperIndex=papers.indexOf(p),paperKey=keyOf(p);
      actions.innerHTML=
        paperActionIcon("details","Paper details","details",'data-index="'+paperIndex+'"')+
        paperActionIcon("search-notes","Notes & Tags","tag",'data-index="'+paperIndex+'" data-key="'+esc(paperKey)+'"')+
        paperActionIcon("toggle-favorite",isFavorite?"Remove from favorites":"Add to favorites","favorite",'data-index="'+paperIndex+'" data-key="'+esc(paperKey)+'" aria-pressed="'+(isFavorite?"true":"false")+'"',isFavorite?"is-favorite":"")+
        paperActionIcon("save-paper",isSaved?"Saved to My Library":"Save to My Library","library",'data-index="'+paperIndex+'" data-key="'+esc(paperKey)+'" aria-pressed="'+(isSaved?"true":"false")+'"',isSaved?"is-saved":"")+
        paperActionIcon("add-to-project","Add to project","project",'data-index="'+paperIndex+'" data-key="'+esc(paperKey)+'"')+
        paperActionIcon("review-paper","Add to Literature Review","review",'data-index="'+paperIndex+'" data-key="'+esc(paperKey)+'"');
      card.appendChild(actions);
    });
    const head=$("#results .card:first-child");
    const toolbarHost=head&&$(".results-heading-row",head);
    if(head&&!$("#swaSort")){
      const row=document.createElement("div");row.className="swa-results-toolbar";
      row.innerHTML='<select id="swaSort" class="swa-select" aria-label="Sort search results" title="Sort search results"><option value="relevance">Most relevant</option><option value="newest">Newest first</option><option value="citations">Most cited</option></select>';
      (toolbarHost||head).appendChild(row);
      const select=$("#swaSort");
      select.addEventListener("change",()=>sortResults(select.value));
    }
    updateSortControl();
  }
  function onResults(ev) {
    const d=ev.detail||{};searchResults=Array.isArray(d.papers)?d.papers:[];
    searchOrder=searchResults.slice();
    storeHistory(d); updateSidebarCounts();
    setTimeout(()=>{decorate();const select=$("#swaSort");if(select){select.value="relevance";sortResults("relevance");}updateSortControl();if(activeTab==="analytics"||activeTab==="sources")render();},0);
  }
  function exportReview(r) {
    if(!r)return;
    const h=["Title","Authors","Year","DOI","Decision","Reason","Screening notes","Design","Population","Sample size","Intervention","Comparator","Outcomes","Findings","Limitations"];
    const rows=r.papers.map(x=>{const e=x.extraction||{};return [x.paper.title,authorsOf(x.paper),String(dateOf(x.paper)).slice(0,4),doiOf(x.paper),x.decision,x.reason,x.notes,e.design,e.population,e.sampleSize,e.intervention,e.comparator,e.outcomes,e.findings,e.limitations];});
    download("stracker-review.csv",csv([h].concat(rows)),"text/csv;charset=utf-8");
  }
  function backup() { download("stracker-backup-"+new Date().toISOString().slice(0,10)+".json",JSON.stringify({application:"STracker",formatVersion:VERSION,exportedAt:new Date().toISOString(),data},null,2),"application/json;charset=utf-8"); }
  function importFile(file) {
    const reader=new FileReader();reader.onload=()=>{
      try {
        const parsed=JSON.parse(reader.result),incoming=parsed.data||parsed;
        if(!Array.isArray(incoming.library)||!Array.isArray(incoming.reviews))throw new Error("Not a valid STracker workspace backup.");
        if(confirm("Press OK to merge the backup. Press Cancel to replace the current workspace.")){
          const merge=(a,b,k)=>Array.from(new Map(a.map(x=>[x[k],x]).concat(b.filter(x=>x&&x[k]).map(x=>[x[k],x]))).values());
          data.library=merge(data.library,incoming.library,"key");data.reviews=merge(data.reviews,incoming.reviews,"id");data.collections=merge(data.collections,incoming.collections||[],"id");data.projects=merge(data.projects,incoming.projects||[],"id");data.history=(incoming.history||[]).concat(data.history).slice(0,35);
        } else {
          data=Object.assign(fresh(),incoming);
          ["library","collections","projects","reviews","history"].forEach(k=>{if(!Array.isArray(data[k]))data[k]=[];});
          data.projects.forEach(project=>{if(!Array.isArray(project.paperKeys))project.paperKeys=[];});
          data.preferences=Object.assign(fresh().preferences,data.preferences||{});
          data.preferences.appearance=normalizeAppearance(data.preferences.appearance);
          if(!data.collections.length)data.collections.push({id:"inbox",name:"Inbox"});
          data.schemaVersion=VERSION;
        }
        data.preferences.appearance=normalizeAppearance(data.preferences.appearance);
        applyAppearance();save();render();toast("Backup imported.");
      }catch(e){toast(e.message||"Could not import backup.");}
    };reader.readAsText(file);
  }
  async function copyText(t) {
    try { if(navigator.clipboard&&navigator.clipboard.writeText)await navigator.clipboard.writeText(t);else{const a=document.createElement("textarea");a.value=t;document.body.appendChild(a);a.select();document.execCommand("copy");a.remove();}toast("Citation copied.");}
    catch(_){toast("Copy unavailable in this browser.");}
  }
  function monitor() {
    const mins=Number(data.preferences.autoCheckMinutes||0);
    if(!mins||document.visibilityState!=="visible"||Date.now()-Number(data.preferences.lastAutoCheck||0)<mins*60000)return;
    const buttons=$$(".check-tracker-button");if(!buttons.length)return;
    const n=Number(data.preferences.nextTracker||0)%buttons.length;
    data.preferences.nextTracker=(n+1)%buttons.length;data.preferences.lastAutoCheck=Date.now();save();buttons[n].click();

  }
  function bind() {
    const root=$("#researchWorkbench");if(!root)return;
    root.addEventListener("click",ev=>{
      const statusOption=ev.target.closest(".swa-status-option[data-action='set-status']");
      if(!statusOption||!root.contains(statusOption))return;
      ev.preventDefault();
      ev.stopPropagation();
      const statusKey=statusOption.dataset.key;
      const nextStatus=statusOption.dataset.statusValue;
      if(setPaperReadingStatus(statusKey,nextStatus)){
        render();
        toast("Reading status: "+nextStatus+".");
      }
    });
    document.addEventListener("click",ev=>{
      const activeStatusMenu=ev.target.closest(".swa-status-control");
      $$(".swa-status-control[open]").forEach(menu=>{if(menu!==activeStatusMenu)menu.open=false;});
      const projectLink=ev.target.closest("[data-project-id]");if(projectLink){openProject(projectLink.dataset.projectId);return;}
      const tab=ev.target.closest("[data-tab]");if(tab){setTab(tab.dataset.tab);return;}
      const b=ev.target.closest("[data-action]");if(!b)return;
      const a=b.dataset.action,id=b.dataset.id,key=b.dataset.key,idx=Number(b.dataset.index);
      const live=(window.STrackerApp&&window.STrackerApp.getCurrentResults&&window.STrackerApp.getCurrentResults())||searchResults;
      const p=b.dataset.index!==undefined?live[idx]:(key?findPaper(key):null);
      if(a==="open-appearance")openAppearanceDialog();
      else if(a==="backup")backup();
      else if(a==="back-to-projects"){activeProject=null;activeTab="projects";activeReview=null;render();const section=$("#researchWorkbench");if(section)section.scrollIntoView({behavior:"smooth",block:"start"});}
      else if(a==="import")$("#swaImport").click();
      else if(a==="new-project")createProject();
      else if(a==="new-project-from-paper"){let paper=null;try{paper=JSON.parse($("#swaModal").dataset.paper||"null");}catch(_){}createProject(paper);}
      else if(a==="add-to-project"&&p)openProjectPicker(p);
      else if(a==="add-paper-to-project"){
        let paper=null;try{paper=JSON.parse($("#swaModal").dataset.paper||"null");}catch(_){}
        const project=projectById(id);
        if(paper&&project){
          const added=attachPaperToProject(paper,project);
          if(added){save();updateSidebarCounts();toast("Paper added to "+project.name+".");}
          else toast("This paper is already in "+project.name+".");
          $("#swaModal").hidden=true;
          if(activeTab==="project"&&activeProject===project.id)render();
        }
      }
      else if(a==="add-project-library-paper"){
        const project=projectById(id),select=$("#swaProjectAddPaper"),entry=select&&libraryEntry(select.value);
        if(project&&entry&&attachPaperToProject(entry.paper,project)){save();updateSidebarCounts();render();toast("Paper added to "+project.name+".");}
      }
      else if(a==="add-current-to-project")addCurrentResultsToProject(projectById(id));
      else if(a==="remove-project-paper")openPaperDeleteChoices("project",id,key);
      else if(a==="rename-project"){
        const project=projectById(id);if(project){const name=prompt("Project name:",project.name);if(name&&name.trim()){project.name=name.trim();save();render();toast("Project renamed.");}}
      }
      else if(a==="delete-project"){
        const project=projectById(id);if(project&&confirm("Delete the project \""+project.name+"\"? Its papers will remain in My Library.")){data.projects=data.projects.filter(item=>item.id!==id);activeProject=null;activeTab="projects";save();render();toast("Project deleted.");}
      }
      else if(a==="new-review")createReview();
      else if(a==="open-review"){activeReview=id;render();}
      else if(a==="review-back"){activeReview=null;render();}
      else if(a==="add-current"){const r=data.reviews.find(x=>x.id===id);if(r){live.forEach(x=>addToReview(x,r.id));activeReview=r.id;render();}}
      else if(a==="review-paper"&&p)openReviewPicker(p);
      else if(a==="add-paper-to-review"){
        let paper=null;try{paper=JSON.parse($("#swaModal").dataset.paper||"null");}catch(_){}
        if(paper){
          addToReview(paper,id);
          $("#swaModal").hidden=true;
          activeReview=id;
          if(activeTab==="reviews")render();
        }
      }
      else if(a==="create-review-from-paper"){
        let paper=null;try{paper=JSON.parse($("#swaModal").dataset.paper||"null");}catch(_){}
        const review=paper?createReview():null;
        if(review){
          addToReview(paper,review.id);
          $("#swaModal").hidden=true;
        }
      }
      else if(a==="review-export")exportReview(data.reviews.find(x=>x.id===id));
      else if(a==="delete-review"&&confirm("Delete this review project?")){data.reviews=data.reviews.filter(x=>x.id!==id);activeReview=null;save();render();}
      else if(a==="remove-review-paper")openPaperDeleteChoices("review",id,key);
      else if(a==="protocol"){const r=data.reviews.find(x=>x.id===id);if(r){["population","intervention","comparator","outcomes","inclusion","exclusion"].forEach(f=>{r.protocol[f]=prompt(f+":",r.protocol[f]||"")||r.protocol[f]||"";});save();toast("Review criteria saved.");}}
      else if(a==="save-paper"&&p)savePaper(p);
      else if(a==="toggle-favorite"&&p)toggleFavorite(p);
      else if(a==="details"&&p)details(p);
      else if(a==="detail-key")details(findPaper(key));
      else if(a==="tag"||a==="search-notes"){
        const paper=p||findPaper(key);
        if(paper){
          if(!libraryEntry(keyOf(paper))){ensureLibraryEntry(paper);save();updateSidebarCounts();}
          notesAndTags(paper);
        }
      }
      else if(a==="set-status"){
        const nextStatus=b.dataset.statusValue;
        if(setPaperReadingStatus(key,nextStatus)){
          render();
          toast("Reading status: "+nextStatus+".");
        }
      }
      else if(a==="remove-lib")removeLibraryPaper(key);
      else if(a==="collection"){const name=prompt("Collection name:");if(name&&name.trim()){data.collections.push({id:uid("collection"),name:name.trim()});save();toast("Collection created.");}}
      else if(a==="lib-ris"||a==="lib-bib"||a==="lib-csv"){
        if(!data.library.length)return toast("Your library is empty.");
        if(a==="lib-ris")download("stracker-library.ris",data.library.map(x=>ris(x.paper)).join("\n"),"application/x-research-info-systems");
        if(a==="lib-bib")download("stracker-library.bib",data.library.map(x=>bibtex(x.paper)).join("\n\n"),"application/x-bibtex");
        if(a==="lib-csv")download("stracker-library.csv",csv([["Title","Authors","Year","Journal","DOI","URL","Status","Notes"]].concat(data.library.map(x=>[x.paper.title,authorsOf(x.paper),String(dateOf(x.paper)).slice(0,4),journalOf(x.paper),doiOf(x.paper),urlOf(x.paper),x.status,x.notes]))),"text/csv");
      }
      else if(a==="clear-history"&&confirm("Clear search history?")){data.history=[];save();render();}
      else if(a==="rerun"){
        const h=data.history.find(x=>x.id===id);
        if(!h)return toast("Search history entry not found.");
        if(h.mode==="advanced"&&h.criteria&&window.STrackerApp&&window.STrackerApp.runSavedCriteria)window.STrackerApp.runSavedCriteria(h.criteria);
        else if(h.query&&window.STrackerApp&&window.STrackerApp.quickSearch)window.STrackerApp.quickSearch(h.query);
        else toast("No reusable query was saved.");
      }
      else if(a==="snapshot"){const h=data.history.find(x=>x.id===id);if(h){$("#swaModalContent").innerHTML="<h2>"+esc(h.title)+"</h2><p>"+esc(h.query)+" · "+h.resultCount+" results</p>"+(h.papers||[]).map(x=>'<article class="swa-item"><h3>'+esc(x.title)+'</h3><p>'+esc(x.authors)+' · '+esc(x.date||"Date unavailable")+'</p>'+(x.url?'<a href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">Open publication</a>':"")+"</article>").join("");$("#swaModal").hidden=false;}}
      else if(a==="retry-source"){
        const source=b.dataset.source;
        if(!window.STrackerApp||!window.STrackerApp.retrySource)return toast("Source retry is unavailable.");
        b.disabled=true;b.textContent="Retrying…";
        window.STrackerApp.retrySource(source).then(n=>{
          toast(source+": retry returned "+n+" records.");
          if(activeTab==="sources")render();
        }).catch(error=>{
          toast(source+" retry failed: "+(error&&error.message||"Unknown error"));
          if(activeTab==="sources")render();
        });
      }
      else if(a==="notifications"){
        if(!("Notification"in window))return toast("Notifications not supported.");
        Notification.requestPermission().then(x=>{data.preferences.notifications=x==="granted";save();toast(x==="granted"?"Notifications enabled.":"Permission not granted.");});
      }
      else if(a==="storage-info"){const kb=(new Blob([JSON.stringify(data)]).size/1024).toFixed(1);alert("Approximate workspace size: "+kb+" KB\nPapers: "+data.library.length+"\nProjects: "+data.projects.length+"\nReviews: "+data.reviews.length+"\nSearches: "+data.history.length);}
      else if(a==="close")$("#swaModal").hidden=true;
      else if(a==="close-workspace"){activeTab=null;activeProject=null;activeReview=null;activeNavigationKey="scroll:#searchInput";const section=$("#researchWorkbench");if(section)section.hidden=true;syncSidebarNavigation();persistActiveViewState();}
    });
    root.addEventListener("input",ev=>{
      if(ev.target.id==="swaLibSearch"){window.swaLibraryQuery=ev.target.value;const pos=ev.target.selectionStart;renderLibrary($("#swaPanel"),activeTab==="favorites");const f=$("#swaLibSearch");f.focus();f.setSelectionRange(pos,pos);}
      if(ev.target.matches("[data-review],[data-extract]"))updateReview(ev.target);
    });
    root.addEventListener("change",ev=>{
      const el=ev.target;
      if(el.matches("[data-status]")){const e=libraryEntry(el.dataset.status);if(e){e.status=el.value;e.important=el.value==="important";save();render();}}
      if(el.id==="swaLibStatusFilter"){libraryView.status=el.value;renderLibrary($("#swaPanel"),activeTab==="favorites");}
      if(el.id==="swaLibTagFilter"){libraryView.tag=el.value;renderLibrary($("#swaPanel"),activeTab==="favorites");}
      if(el.id==="swaLibSort"){libraryView.sort=el.value;renderLibrary($("#swaPanel"),activeTab==="favorites");}
      if(el.id==="swaLibFavoriteFilter"){libraryView.favorite=el.value;renderLibrary($("#swaPanel"),activeTab==="favorites");}
      if(el.matches("[data-collection]")){const e=libraryEntry(el.dataset.collection);if(e&&el.value){e.collectionIds=[el.value];save();toast("Collection updated.");}}
      if(el.id==="swaAuto"){data.preferences.autoCheckMinutes=Number(el.value)||0;data.preferences.lastAutoCheck=Date.now();save();toast(el.value==="0"?"Automatic checking off.":"Checks enabled while page is visible.");}
      if(el.matches("[data-review],[data-extract]")){
        updateReview(el);
        if(el.dataset.review==="decision"||el.dataset.review==="reason")render();
      }
    });
    $("#swaImport").addEventListener("change",ev=>{if(ev.target.files&&ev.target.files[0])importFile(ev.target.files[0]);ev.target.value="";});
    $("#swaModal").addEventListener("input",ev=>{if(ev.target.id==="swaTags")renderTagSuggestions();});
    $("#swaModal").addEventListener("click",ev=>{
      if(ev.target.id==="swaModal"){$("#swaModal").hidden=true;return;}
      const darkPaletteToggle=ev.target.closest("[data-dark-palette-toggle]");
      if(darkPaletteToggle){
        ev.preventDefault();
        appearanceDarkPalettesExpanded=!appearanceDarkPalettesExpanded;
        renderAppearanceDialog();
        const next=$("#swaModal").querySelector("[data-dark-palette-toggle]");
        if(next)next.focus({preventScroll:true});
        return;
      }
      const appearanceChoice=ev.target.closest("[data-appearance-setting]");
      if(appearanceChoice){
        ev.preventDefault();
        const setting=appearanceChoice.dataset.appearanceSetting;
        const value=appearanceChoice.dataset.value;
        if(["theme","darkPalette","accent","textSize","density","motion"].includes(setting)){
          data.preferences.appearance=normalizeAppearance(Object.assign({},data.preferences.appearance,{[setting]:value}));
        } else if(setting==="contrast") {
          data.preferences.appearance=normalizeAppearance(Object.assign({},data.preferences.appearance,{contrast:value==="true"}));
        } else return;
        save();applyAppearance();renderAppearanceDialog();
        const next=$("#swaModal").querySelector('[data-appearance-setting="'+setting+'"][aria-pressed="true"]');
        if(next)next.focus({preventScroll:true});
        return;
      }
      if(ev.target.closest("[data-appearance-reset]")){
        data.preferences.appearance=Object.assign({},DEFAULT_APPEARANCE);
        save();applyAppearance();renderAppearanceDialog();
        const done=$("#swaModal").querySelector('[data-action="close"]');
        if(done)done.focus({preventScroll:true});
        return;
      }
      const b=ev.target.closest("[data-action]");if(!b)return;
      const a=b.dataset.action,key=$("#swaModal").dataset.key;let p=null;try{p=JSON.parse($("#swaModal").dataset.paper||"null");}catch(_){}
      if(a==="delete-paper-choice"){
        applyPaperDeletion($("#swaModal").dataset.deleteKind,$("#swaModal").dataset.deleteId,$("#swaModal").dataset.deleteKey,b.dataset.deleteScope);
        return;
      }
      if(a==="tag-suggestion"){
        const input=$("#swaTags");
        if(input){const value=input.value,comma=value.lastIndexOf(","),prefix=comma>=0?value.slice(0,comma+1)+" ":"";input.value=prefix+b.dataset.tag+", ";renderTagSuggestions();input.focus();}
        return;
      }
      if(a==="copy-cite"&&p)copyText(citation(p));
      if(a==="show-citation-graph"&&p)loadCitationGraph(p,b.dataset.relation,{type:"start"});
      if(a==="load-more-citation-graph"&&p)loadCitationGraph(p,b.dataset.relation,{
        type:b.dataset.page?"page":"offset",
        value:b.dataset.page||Number(b.dataset.offset)||0,
        provider:b.dataset.provider||"openalex"
      });
      if(a==="save-note"){
        if(!libraryEntry(key)&&p)savePaper(p);
        const e=libraryEntry(key);if(e){e.notes=$("#swaNote").value;e.tags=normalizeLibraryTags($("#swaTags").value.split(","));save();toast("Notes and tags saved.");decorate();if(activeTab==="favorites"||activeTab==="library"||activeTab==="project")render();}
      }
      if(a==="close")$("#swaModal").hidden=true;
    });
  }
  function updateReview(el) {
    const r=data.reviews.find(x=>x.id===activeReview);const row=el.closest("[data-review-row]");if(!r||!row)return;
    const x=r.papers.find(y=>y.key===row.dataset.reviewRow);if(!x)return;
    if(el.dataset.review==="decision")x.decision=el.value;
    if(el.dataset.review==="reason")x.reason=el.value;
    if(el.dataset.review==="notes")x.notes=el.value;
    if(el.dataset.extract)x.extraction[el.dataset.extract]=el.value;
    if(el.dataset.review==="decision"){const pill=$(".swa-pill",row);if(pill)pill.textContent=el.value;}
    save();
  }
  function renderTagSuggestions() {
    const input=$("#swaTags"),list=$("#swaTagSuggestions");if(!input||!list)return;
    const suggestions=tagSuggestions(input.value);
    list.innerHTML=suggestions.map(tag=>'<button type="button" class="swa-tag-suggestion" data-action="tag-suggestion" data-tag="'+esc(tag)+'">'+esc(tag)+'</button>').join("");
    list.hidden=!suggestions.length;
  }
  function boot() {
    load();
    const restoredScrollY=restoreActiveViewState();
    if("scrollRestoration"in history)history.scrollRestoration="manual";
    addStyles();applyAppearance();watchSystemAppearance();mount();bind();
    window.addEventListener("pagehide",persistActiveViewState);
    let activeViewScrollTimer=0;
    window.addEventListener("scroll",()=>{
      clearTimeout(activeViewScrollTimer);
      activeViewScrollTimer=setTimeout(persistActiveViewState,140);
    },{passive:true});
    window.addEventListener("stracker:results",onResults);
    window.addEventListener("stracker:sources",ev=>{diagnostics=ev.detail&&ev.detail.sources||[];if(activeTab==="sources")render();});
    window.addEventListener("stracker:tracker-check",ev=>{
      const result=ev.detail||{};
      const count=Number(result.newCount||0);
      if(count>0){
        const message=count+" new paper"+(count===1?"":"s")+" found for "+(result.trackerLabel||"a tracked topic")+".";
        toast(message);
        if(data.preferences.notifications&&"Notification"in window&&Notification.permission==="granted"){
          new Notification("STracker found new research",{body:message});
        }
      }
    });
    const observer=new MutationObserver(decorate);const results=$("#results");if(results)observer.observe(results,{childList:true,subtree:true});
    setInterval(monitor,60000);document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")monitor();});
    render();decorate();
    if(restoredScrollY!==null)requestAnimationFrame(()=>window.scrollTo(0,restoredScrollY));
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();