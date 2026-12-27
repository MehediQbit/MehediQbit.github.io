/* script.js — language toggle + rendering from config.js.
   All visible text comes from I18N / CONTENT in config.js, per language. */
(function(){
  var C=window.SITE_CONFIG||{}, T=window.I18N||{}, CT=window.CONTENT||{};
  function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
  function pickLang(){
    try{var s=localStorage.getItem("mq-lang"); if(s==="bn"||s==="en") return s;}catch(e){}
    return (navigator.language||"en").toLowerCase().indexOf("bn")===0 ? "bn" : "en";
  }
  var lang=pickLang(), typeTimer=null, typedState={li:0,ci:0,del:false};

  function dict(){ return T[lang]||T.en; }

  function renderStatic(){
    var d=dict();
    document.querySelectorAll("[data-i18n]").forEach(function(el){
      var k=el.getAttribute("data-i18n"); if(d[k]!=null) el.textContent=d[k];
    });
    document.title=d.docTitle;
    var m=document.querySelector('meta[name="description"]'); if(m) m.setAttribute("content",d.metaDesc);
    var mt=document.getElementById("marquee-track");
    if(mt) mt.textContent=d.marquee+d.marquee;
  }
  function renderSkills(){
    var d=dict(), g=document.getElementById("skills-grid"); if(!g||!CT.skills) return;
    g.innerHTML=CT.skills.map(function(s){
      var c=s[lang]||s.en;
      return '<article class="skill"><div class="skill-head"><b><i class="'+esc(s.icon)+'" style="color:'+esc(s.color)+'"></i> '+esc(s.name)+'</b>'+
      '<span class="tag '+(s.status==="now"?"tag-now":"tag-next")+'">'+esc(s.status==="now"?d.tagNow:d.tagNext)+'</span></div>'+
      '<p>'+esc(c.desc)+'</p><div class="bar" role="progressbar" aria-valuenow="'+Number(s.level||0)+'" aria-valuemin="0" aria-valuemax="100" aria-label="'+esc(s.name)+'"><i data-level="'+Number(s.level||0)+'" style="width:0%"></i></div><div class="bar-label">'+esc(c.note)+' · '+Number(s.level||0)+'%</div></article>';
    }).join("");
  }
  function renderRoad(){
    var d=dict(), g=document.getElementById("roadmap-list"); if(!g||!CT.roadmap) return;
    var nums={en:["01","02","03","04"],bn:["০১","০২","০৩","০৪"]};
    g.innerHTML=CT.roadmap.map(function(r,i){
      var c=r[lang]||r.en;
      return '<div class="step'+(r.status==="now"?" active":"")+'"><div class="step-num">'+(nums[lang]||nums.en)[i]+'</div>'+
      '<div class="step-body"><h3>'+esc(c.t)+(r.status==="now"?' <span class="tag tag-now">'+esc(d.tagCurrent)+'</span>':"")+'</h3><p>'+esc(c.d)+'</p></div></div>';
    }).join("");
  }
  function renderProjects(){
    var d=dict(), g=document.getElementById("projects-grid"); if(!g||!CT.projects) return;
    var pl={live:d.pillLive,progress:d.pillProg,next:d.pillNext,done:d.pillDone};
    var pc={live:"pill-live",progress:"pill-prog",next:"pill-next",done:"pill-live"};
    var f=(typeof projFilter!=="undefined"&&projFilter)||"all";
    var q=((typeof projQuery!=="undefined"&&projQuery)||"").toLowerCase();
    var list=CT.projects.filter(function(p){
      if(f!=="all"&&p.status!==f) return false;
      if(!q) return true;
      var c=p[lang]||p.en;
      return (c.t+" "+c.d+" "+c.s).toLowerCase().indexOf(q)>-1;
    });
    var np=document.getElementById("noProjects"); if(np) np.hidden=list.length>0;
    g.innerHTML=list.map(function(p){
      var c=p[lang]||p.en;
      return '<article class="project"><div class="icon" style="color:'+esc(p.color)+'"><i class="'+esc(p.icon)+'"></i></div>'+
      '<span class="pill '+(pc[p.status]||"pill-next")+'">'+esc(pl[p.status]||d.pillNext)+'</span>'+
      '<h3>'+esc(c.t)+'</h3><p>'+esc(c.d)+'</p>'+
      (p.link?'<a class="plink" href="'+esc(p.link)+'" target="_blank" rel="noopener noreferrer">'+esc(c.l||d.projOpen)+' →</a>':"")+
      '<span class="stack">'+esc(c.s)+'</span></article>';
    }).join("");
  }
  function renderSocials(){
    var g=document.getElementById("social-grid"); if(!g||!C.socials) return;
    g.innerHTML=C.socials.map(function(s){
      var detail=(lang==="bn"?s.bn:s.en)||s.en;
      var ext=s.url.indexOf("mailto:")===0?"":' target="_blank" rel="noopener noreferrer"';
      return '<a class="social" href="'+esc(s.url)+'"'+ext+' aria-label="'+esc(s.name)+'">'+
      '<span class="sicon" style="color:'+esc(s.color)+'"><i class="'+esc(s.icon)+'"></i></span>'+
      '<span><b>'+esc(s.name)+'</b><small>'+esc(detail)+' · @MehediQbit</small></span><i class="fa-solid fa-arrow-up-right-from-square arrow"></i></a>';
    }).join("");
  }
  function startTypewriter(){
    var el=document.getElementById("typed"); if(!el) return;
    if(typeTimer){clearTimeout(typeTimer); typeTimer=null;}
    typedState={li:0,ci:0,del:false};
    var lines=dict().typed||[];
    var reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if(reduce||!lines.length){ el.textContent=lines[0]||""; return; }
    (function tick(){
      var line=lines[typedState.li];
      if(!typedState.del){ typedState.ci++; el.textContent=line.slice(0,typedState.ci);
        if(typedState.ci===line.length){ typedState.del=true; typeTimer=setTimeout(tick,1900); return; }
        typeTimer=setTimeout(tick,62); return; }
      typedState.ci--; el.textContent=line.slice(0,typedState.ci);
      if(typedState.ci===0){ typedState.del=false; typedState.li=(typedState.li+1)%lines.length; typeTimer=setTimeout(tick,350); return; }
      typeTimer=setTimeout(tick,32);
    })();
  }
  var revealObserver=null;
  function setupReveal(){
    if(window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if(!("IntersectionObserver" in window)) return;
    if(!revealObserver){
      revealObserver=new IntersectionObserver(function(entries){
        entries.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add("in"); revealObserver.unobserve(en.target); } });
      },{threshold:0.12,rootMargin:"0px 0px -6% 0px"});
    }
    document.querySelectorAll(".sec,.panel,.skill,.project,.social,.step-body,.contact").forEach(function(el){
      if(el.classList.contains("in")||el.dataset.revealBound) return;
      el.dataset.revealBound="1"; el.classList.add("reveal"); revealObserver.observe(el);
    });
  }
  function applyLang(next,save){
    lang=(next==="bn"?"bn":"en");
    document.documentElement.lang=(lang==="bn"?"bn":"en");
    document.documentElement.setAttribute("data-lang",lang);
    document.getElementById("btn-bn").classList.toggle("active",lang==="bn");
    document.getElementById("btn-en").classList.toggle("active",lang==="en");
    document.getElementById("btn-bn").setAttribute("aria-pressed",lang==="bn");
    document.getElementById("btn-en").setAttribute("aria-pressed",lang==="en");
    if(save){ try{localStorage.setItem("mq-lang",lang);}catch(e){} }
    renderStatic(); renderSkills(); renderRoad(); renderProjects(); renderSocials(); renderFaq(); updateDynamicLabels(); startTypewriter(); setupReveal(); animateBars();
    var cl=document.getElementById("copyLabel"); if(cl) cl.textContent=dict().copy;
  }
  document.querySelectorAll("[data-setlang]").forEach(function(b){
    b.addEventListener("click",function(){ applyLang(b.getAttribute("data-setlang"),true); });
  });
  applyLang(lang,false);

  // Gentle tilt, desktop fine-pointer only
  var card=document.getElementById("tilt-card");
  var reduce2=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(card&&window.matchMedia("(pointer:fine)").matches&&!reduce2){
    document.addEventListener("mousemove",function(e){
      var r=card.getBoundingClientRect();
      if(e.clientY>r.bottom+120||e.clientY<r.top-120){card.style.transform="";return;}
      card.style.transform="rotateY("+((window.innerWidth/2-e.pageX)/110)+"deg) rotateX("+((window.innerHeight/2-e.pageY)/110)+"deg)";
    });
    document.addEventListener("mouseleave",function(){card.style.transform="";});
  }
  // Compact header on scroll
  var topbar=document.querySelector(".topbar");
  if(topbar){
    var onScroll=function(){ topbar.classList.toggle("scrolled",window.scrollY>40); };
    window.addEventListener("scroll",onScroll,{passive:true}); onScroll();
  }
  // Copy email
  var btn=document.getElementById("copyBtn");
  if(btn) btn.addEventListener("click",function(){
    var email=C.email||"hello@devmehedi.pro.bd", label=document.getElementById("copyLabel");
    function done(){ if(label) label.textContent=dict().copied; setTimeout(function(){ if(label) label.textContent=dict().copy; },2200); }
    if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(email).then(done).catch(done); else done();
  });

  /* ---- UI/UX features (2026-12-27) ---- */
  var projFilter="all", projQuery="";
  function toast(msg){
    var t=document.getElementById("toast"); if(!t) return;
    t.textContent=msg; t.classList.add("show");
    clearTimeout(t._h); t._h=setTimeout(function(){t.classList.remove("show");},2400);
  }
  function renderFaq(){
    var g=document.getElementById("faq-list"); if(!g||!CT.faq) return;
    g.innerHTML=CT.faq.map(function(item,i){
      var c=item[lang]||item.en;
      return '<div class="faq-item"><button type="button" class="faq-q" aria-expanded="false" data-faq="'+i+'"><span>'+esc(c.q)+'</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>'+
      '<div class="faq-a" hidden><p>'+esc(c.a)+'</p></div></div>';
    }).join("");
    g.querySelectorAll(".faq-q").forEach(function(btn){
      btn.addEventListener("click",function(){
        var panel=btn.nextElementSibling, open=btn.getAttribute("aria-expanded")==="true";
        g.querySelectorAll(".faq-q").forEach(function(b){b.setAttribute("aria-expanded","false"); b.nextElementSibling.hidden=true;});
        if(!open){ btn.setAttribute("aria-expanded","true"); panel.hidden=false; }
      });
    });
  }
  function updateDynamicLabels(){
    var d=dict();
    document.querySelectorAll("[data-i18n-ph]").forEach(function(el){
      var k=el.getAttribute("data-i18n-ph"); if(d[k]!=null) el.setAttribute("placeholder",d[k]);
    });
    var tb=document.getElementById("themeBtn");
    if(tb) tb.setAttribute("aria-label",document.documentElement.getAttribute("data-theme")==="dark"?d.themeLight:d.themeDark);
    var bt=document.getElementById("backTop"); if(bt) bt.setAttribute("aria-label",d.backTop);
  }
  function animateBars(){
    var bars=document.querySelectorAll(".bar i[data-level]");
    if(window.matchMedia("(prefers-reduced-motion: reduce)").matches||!("IntersectionObserver" in window)){
      bars.forEach(function(b){b.style.width=b.getAttribute("data-level")+"%";}); return;
    }
    var obs=new IntersectionObserver(function(entries){
      entries.forEach(function(en){ if(en.isIntersecting){ en.target.style.width=en.target.getAttribute("data-level")+"%"; obs.unobserve(en.target); } });
    },{threshold:0.4});
    bars.forEach(function(b){obs.observe(b);});
  }
  // Theme toggle (light stays the default — eye-friendly)
  var themeBtn=document.getElementById("themeBtn");
  function syncThemeIcon(){
    if(!themeBtn) return;
    var dark=document.documentElement.getAttribute("data-theme")==="dark";
    themeBtn.innerHTML='<i class="fa-solid '+(dark?"fa-sun":"fa-moon")+'" aria-hidden="true"></i>';
    updateDynamicLabels();
  }
  if(themeBtn) themeBtn.addEventListener("click",function(){
    var next=document.documentElement.getAttribute("data-theme")==="dark"?"light":"dark";
    document.documentElement.setAttribute("data-theme",next);
    try{localStorage.setItem("mq-theme",next);}catch(e){}
    syncThemeIcon();
  });
  syncThemeIcon();
  // Project filter + search
  document.querySelectorAll("[data-filter]").forEach(function(btn){
    btn.addEventListener("click",function(){
      projFilter=btn.getAttribute("data-filter");
      document.querySelectorAll("[data-filter]").forEach(function(b){b.classList.toggle("active",b===btn);});
      renderProjects(); setupReveal();
      document.querySelectorAll("#projects-grid .project").forEach(function(el){el.classList.add("in");});
    });
  });
  var searchInput=document.getElementById("projSearch");
  if(searchInput) searchInput.addEventListener("input",function(){
    projQuery=searchInput.value.trim(); renderProjects();
    document.querySelectorAll("#projects-grid .project").forEach(function(el){el.classList.add("in");});
  });
  // Share (native share sheet, else copy link)
  var shareBtn=document.getElementById("shareBtn");
  if(shareBtn) shareBtn.addEventListener("click",function(){
    var url=C.siteUrl||location.href, title=document.title;
    if(navigator.share){ navigator.share({title:title,url:url}).catch(function(){}); }
    else if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(url).then(function(){toast(dict().linkCopied);}).catch(function(){toast(url);});
    } else toast(url);
  });
  // Copy-email toast (in addition to the label change)
  var copyBtn2=document.getElementById("copyBtn");
  if(copyBtn2) copyBtn2.addEventListener("click",function(){ toast(dict().copied); });
  // Quick message form -> opens the visitor's email app, nothing sent from here
  var form=document.getElementById("msgForm");
  if(form) form.addEventListener("submit",function(e){
    e.preventDefault();
    var name=(document.getElementById("formName").value||"").trim();
    var msg=(document.getElementById("formMsg").value||"").trim();
    var subject=encodeURIComponent(name?("Website message from "+name):"Website message");
    var body=encodeURIComponent(msg+(name?("\n\n— "+name):""));
    location.href="mailto:"+(C.email||"hello@devmehedi.pro.bd")+"?subject="+subject+"&body="+body;
  });
  // Print / save PDF
  var printBtn=document.getElementById("printBtn");
  if(printBtn) printBtn.addEventListener("click",function(){ window.print(); });
  // Reading progress + back-to-top + scrollspy
  var progress=document.getElementById("progressBar"), backTop=document.getElementById("backTop");
  function onScroll2(){
    var h=document.documentElement, max=h.scrollHeight-h.clientHeight;
    if(progress) progress.style.width=(max>0?(h.scrollTop/max*100):0)+"%";
    if(backTop) backTop.classList.toggle("show",window.scrollY>600);
  }
  window.addEventListener("scroll",onScroll2,{passive:true}); onScroll2();
  if(backTop) backTop.addEventListener("click",function(){ window.scrollTo({top:0,behavior:"smooth"}); });
  if("IntersectionObserver" in window){
    var spy=new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(!en.isIntersecting) return;
        document.querySelectorAll('.nav a,.mobile-nav a').forEach(function(a){
          a.classList.toggle("active",a.getAttribute("href")==="#"+en.target.id);
        });
      });
    },{rootMargin:"-40% 0px -55% 0px"});
    ["about","skills","roadmap","projects","connect"].forEach(function(id){
      var el=document.getElementById(id); if(el) spy.observe(el);
    });
  }
  renderFaq(); updateDynamicLabels(); animateBars();
})();
