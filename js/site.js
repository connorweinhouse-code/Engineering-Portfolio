(function(){
  "use strict";
  var $ = function(s,r){ return (r||document).querySelector(s); };
  var $$ = function(s,r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  /* ---------- time axis: months counted from July 2022 ---------- */
  var ZERO = 2022*12 + 6;
  function idx(ym){ var p = ym.split("-"); return +p[0]*12 + (+p[1]-1) - ZERO; }
  function label(i){ var m = i + ZERO; return MONTHS[m%12] + " " + Math.floor(m/12); }
  var END = idx(NOW) + 1;                       // right edge: the end of the current month
  PROJECTS.forEach(function(p){ p.a = idx(p.start); p.b = p.end ? idx(p.end)+1 : END; });
  function dates(p){
    if(p.end === p.start) return label(p.a);
    return label(p.a) + " to " + (p.end ? label(p.b-1) : "now");
  }

  function span(n){                              // a number of months, written like a very long shutter speed
    var y = Math.floor(n/12), m = n%12;
    return ((y ? y + " yr " : "") + (m ? m + " mo" : "")).trim() || "0 mo";
  }

  function sym(k){ return '<svg class="sym" aria-hidden="true"><use href="#g-' + k + '"/></svg>'; }

  /* ---------- line above each project ---------- */
  PROJECTS.forEach(function(p){
    var host = $("#" + p.id + " > .span"); if(!host) return;
    var a = p.a/END*100, b = p.b/END*100;
    host.style.setProperty("--a", a.toFixed(2)+"%"); host.style.setProperty("--b", b.toFixed(2)+"%");
    host.classList.toggle("now", !p.end); host.classList.toggle("right", a > 55);
    host.innerHTML = "<i></i><span>" + dates(p) + "</span>";
    var s = $("#" + p.id + " .kind .syms"); if(s) s.innerHTML = p.fields.map(sym).join("");
  });

  /* ---------- light trails ---------- */
  var NS = "http://www.w3.org/2000/svg", svg = $("#trails"), out = $("#readout"), view = $("#view-img"), range = $("#shutter"), rangeOut = $("#shutter-out");
  var W = 0, H = 0, TOP = 26, BASE = 34, sel = PROJECTS.filter(function(p){ return p.id === "cram"; })[0], open = END, lit = "all", raf = 0, cross = null;
  range.max = END; range.value = END;
  function el(n, attrs, parent){ var e = document.createElementNS(NS,n); for(var k in attrs) e.setAttribute(k, attrs[k]); (parent||svg).appendChild(e); return e; }
  function px(m){ return m/END*W; }
  function road(m){                              // one coastal-road curve shared by every trail
    var u = m/END, h = H-TOP-BASE;
    return TOP + h*(.655 - .31*Math.pow(u,1.35)) + Math.sin(u*5.4)*h*.045;
  }
  function py(m, i){                             // lanes tighten toward the present; the oldest project has the nearest lane
    return road(m) + ((PROJECTS.length-1)/2 - i) * (H-TOP-BASE)*(.074 - .008*m/END);
  }
  function path(a, b, y){
    var s = "", step = Math.max(.25, END/160);
    for(var m=a; m<b; m+=step) s += (s?"L":"M") + px(m).toFixed(1) + " " + y(m).toFixed(1);
    return s + "L" + px(b).toFixed(1) + " " + y(b).toFixed(1);
  }
  function lane(p){ return function(m){ return py(m, p.i); }; }
  function build(){
    W = svg.clientWidth || 1200; H = W < 620 ? 280 : 430;
    var named = W >= 860;
    svg.setAttribute("viewBox", "0 0 "+W+" "+H); svg.setAttribute("height", H);
    svg.textContent = "";
    for(var m=0; m<END; m++){                    // quarter lines, stronger at each new year
      var mo = (m+ZERO)%12; if(mo%3) continue;
      var x = px(m);
      el("line", {x1:x, x2:x, y1:TOP, y2:H-BASE+(mo?0:8), "class":"grid"+(mo?"":" yr")});
      if(!mo) el("text", {x:x+7, y:H-10}).textContent = Math.floor((m+ZERO)/12);
    }
    el("path", {"class":"road", d:path(0, END, function(m){ return road(m) + (H-TOP-BASE)*.40; })});
    PROJECTS.forEach(function(p, i){
      var g = el("a", {href:"#"+p.id, "aria-label":p.title+", "+dates(p)});
      var c = p.end ? "var(--tail)" : "var(--head)";
      p.i = i; p.g = g;
      p.els = [el("path",{"class":"glow",style:"stroke:"+c},g), el("path",{"class":"core",style:"stroke:"+c},g), el("path",{"class":"hit","stroke-width":W<620?16:26},g)];
      p.name = null;
      if(named){
        var left = p.a/END > .2;
        p.name = el("text", {x:px(p.a)+(left?-12:0), y:py(p.a,i)+(left?4:-12), "class":"name", "text-anchor":left?"end":"start"}, g);
        p.name.textContent = p.title;
      }
      p.dots = (p.marks||[]).map(function(k){
        var m = idx(k[0])+.5, d = el("circle", {cx:px(m), cy:py(m,i), r:5.5, "class":"mark", style:"stroke:"+c}, g);
        el("title", {}, d).textContent = k[1] + ", " + label(idx(k[0]));
        return {m:m, e:d};
      });
      ["mouseenter","focus"].forEach(function(ev){ g.addEventListener(ev, function(){ pick(p); }); });
    });
    cross = el("g", {"class":"cross"}); cross.style.display = "none";
    draw();
  }
  function draw(){
    var n = 0, on = 0, sum = 0;
    PROJECTS.forEach(function(p){
      var shown = p.a < open, match = lit === "all" || p.fields.indexOf(lit) > -1, d = shown ? path(p.a, Math.min(p.b, open), lane(p)) : "";
      if(shown && match){ n++; if(open <= p.b && (!p.end || open < p.b)) on++; sum += Math.min(p.b, open) - p.a; }
      p.g.style.display = shown ? "" : "none";
      p.els.forEach(function(e){ e.setAttribute("d", d); });
      p.dots.forEach(function(k){ k.e.style.display = k.m <= open ? "" : "none"; });
      var hot = p === sel;
      p.g.setAttribute("class", (hot ? "hot" : "") + (match ? "" : " dim"));
      p.els[0].setAttribute("stroke-width", hot ? 17 : 9); p.els[0].setAttribute("stroke-opacity", hot ? .3 : .16);
      p.els[1].setAttribute("stroke-width", hot ? 5 : 2.6); p.els[1].setAttribute("stroke-opacity", hot ? 1 : .85);
    });
    rangeOut.textContent = label(Math.max(0, Math.ceil(open)-1));
    $("#m-count").textContent = n; $("#m-on").textContent = on; $("#m-sum").textContent = span(Math.round(sum));
  }
  function row(dl, k, v){ var t = document.createElement("dt"), d = document.createElement("dd"); t.textContent = k; d.textContent = v; dl.appendChild(t); dl.appendChild(d); }
  function pick(p){
    sel = p; draw();
    view.className = "view-img" + (p.image ? "" : " stat") + (p.fit ? " fit" : "") + (p.white ? " white" : "");
    view.innerHTML = p.image ? '<img alt="">' : "<div><b></b><span></span></div>";
    if(p.image){ view.firstChild.src = p.image; view.firstChild.style.setProperty("--op", p.pos || "50% 50%"); }
    else { $("b",view).textContent = p.stat[0]; $("span",view).textContent = p.stat[1]; }
    out.innerHTML = '<h3></h3><p class="kind"><span class="syms">' + p.fields.map(sym).join("") + '</span><span></span></p><p></p><dl class="facts"></dl>';
    out.children[0].innerHTML = '<a style="color:inherit"></a>'; out.children[0].firstChild.href = "#" + p.id; out.children[0].firstChild.textContent = p.title;
    out.children[1].lastChild.textContent = p.fields.map(function(k){ return FIELDS[k].name; }).join(", ");
    out.children[2].textContent = p.summary;
    var dl = out.children[3];
    row(dl, "Exposure", span(p.b - p.a) + ", " + dates(p)); row(dl, "Role", p.role); row(dl, "Tools", p.tools); row(dl, "Result", p.result);
  }
  range.addEventListener("input", function(){
    cancelAnimationFrame(raf); open = +range.value;
    if(sel.a >= open){ var v = PROJECTS.filter(function(p){ return p.a < open; }); if(v.length) return pick(v[v.length-1]); }
    draw();
  });

  /* crosshair: shows the month under the pointer and which trails cross it */
  svg.addEventListener("pointermove", function(e){
    if(e.pointerType === "touch") return;
    var r = svg.getBoundingClientRect(), m = (e.clientX - r.left)/W*END; if(m < 0 || m >= open){ cross.style.display = "none"; return; }
    var live = PROJECTS.filter(function(p){ return p.a <= m && m < p.b && (lit === "all" || p.fields.indexOf(lit) > -1); });
    var x = px(m), t = label(Math.floor(m)) + ", " + live.length + (live.length === 1 ? " project" : " projects"), w = t.length*7 + 18, tx = Math.min(W-w-6, Math.max(6, x-w/2));
    cross.textContent = ""; cross.style.display = "";
    el("line", {x1:x, x2:x, y1:TOP, y2:H-BASE}, cross);
    el("rect", {x:tx, y:1, width:w, height:23, rx:3}, cross);
    el("text", {x:tx+w/2, y:17, "text-anchor":"middle"}, cross).textContent = t;
    live.forEach(function(p){ el("circle", {cx:x, cy:py(m,p.i), r:4, style:"fill:var(--on-night)"}, cross); });
  });
  svg.addEventListener("pointerleave", function(){ cross.style.display = "none"; });

  /* field buttons above the chart */
  var chips = $("#chips");
  ["all"].concat(Object.keys(FIELDS)).forEach(function(k){
    var b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-pressed", String(k === "all"));
    b.innerHTML = k === "all" ? "All" : sym(k) + FIELDS[k].name;
    b.addEventListener("click", function(){
      lit = k; $$("button", chips).forEach(function(c){ c.setAttribute("aria-pressed", String(c === b)); });
      if(k !== "all" && sel.fields.indexOf(k) < 0){ var v = PROJECTS.filter(function(p){ return p.fields.indexOf(k) > -1 && p.a < open; }); if(v.length) return pick(v[v.length-1]); }
      draw();
    });
    chips.appendChild(b);
  });

  build(); pick(sel);
  var lastW = svg.clientWidth;
  addEventListener("resize", function(){ if(svg.clientWidth !== lastW){ lastW = svg.clientWidth; build(); } });
  if(!reduce && !location.hash && "IntersectionObserver" in window){   // open the shutter once, when the chart comes into view
    open = 4; draw();
    var io = new IntersectionObserver(function(es){
      if(!es[0].isIntersecting) return; io.disconnect();
      var t0 = 0;
      raf = requestAnimationFrame(function f(t){
        t0 = t0 || t; var k = Math.min(1,(t-t0)/2200); open = 4 + (END-4)*(1-Math.pow(1-k,2)); range.value = open; draw();
        if(k < 1) raf = requestAnimationFrame(f); else { open = END; draw(); }
      });
    }, {threshold:.3});
    io.observe(svg);
  }

  /* ---------- filters ---------- */
  var filters = $("#filters"), note = $("#filter-note"), NOTE = note.textContent;
  function setFilter(k){
    PROJECTS.forEach(function(p){ var a = document.getElementById(p.id); if(a) a.hidden = k !== "all" && p.fields.indexOf(k) < 0; });
    $$("button", filters).forEach(function(b){ b.setAttribute("aria-pressed", String(b.dataset.f === k)); });
    note.textContent = k === "all" ? NOTE : FIELDS[k].note;
  }
  ["all"].concat(Object.keys(FIELDS)).forEach(function(k){
    var n = k === "all" ? PROJECTS.length : PROJECTS.filter(function(p){ return p.fields.indexOf(k) > -1; }).length;
    var b = document.createElement("button"); b.type = "button"; b.dataset.f = k;
    b.innerHTML = (k === "all" ? "All" : sym(k) + FIELDS[k].name) + " <em>" + n + "</em>";
    b.addEventListener("click", function(){ setFilter(k); });
    filters.appendChild(b);
  });
  setFilter("all");

  /* ---------- links into case files; older addresses still work ---------- */
  var OLD = {home:"intro", top:"intro", work:"projects", "case-files":"projects", method:"how", resume:"experience", "duke-projects":"iv-pole"};
  function go(hash, push){
    var id = decodeURIComponent(hash.replace(/^#/,"")), f = /^work-(\w+)$/.exec(id);
    if(f && FIELDS[f[1]]){ setFilter(f[1]); id = "projects"; }
    var t = document.getElementById(OLD[id] || id); if(!t) return false;
    var item = t.closest(".project"), box = t.closest("details");
    if(item && item.hidden) setFilter("all");
    if(box) box.open = true;
    nav(false);
    if(push && location.hash !== "#"+t.id) history.pushState(null, "", "#"+t.id);
    requestAnimationFrame(function(){
      align(t, Math.abs(t.getBoundingClientRect().top) > innerHeight*3);
      if(!t.hasAttribute("tabindex")) t.setAttribute("tabindex","-1");
      t.focus({preventScroll:true});
    });
    return true;
  }
  // Images that load mid-scroll can move the target, so check once more after arriving.
  var moved = false;
  ["wheel","touchstart","keydown"].forEach(function(ev){ addEventListener(ev, function(){ moved = true; }, {passive:true}); });
  function pad(){ return parseFloat(getComputedStyle(root).scrollPaddingTop) || 0; }
  function align(t, jump){
    moved = false;
    t.scrollIntoView({block:"start", behavior: jump || reduce ? "instant" : "smooth"});
    (jump ? [350,1100,2200] : [1100,2200]).forEach(function(ms){
      setTimeout(function(){
        if(!moved && Math.abs(t.getBoundingClientRect().top - pad()) > 6) t.scrollIntoView({block:"start", behavior:"instant"});
      }, ms);
    });
  }
  document.addEventListener("click", function(e){
    var a = e.target.closest('a[href^="#"]');
    if(!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
    if(go(a.getAttribute("href"), true)) e.preventDefault();
  });
  addEventListener("popstate", function(){ go(location.hash || "#intro"); });
  $$(".case").forEach(function(d){
    var s = $("summary", d);
    d.addEventListener("toggle", function(){
      s.firstChild.textContent = d.open ? "Close case file" : "Open case file";
      if(!d.open) $$("video", d).forEach(function(v){ v.pause(); });
    });
  });

  /* ---------- header ---------- */
  var menu = $("#menu-btn"), navEl = $("#main-nav");
  function nav(o){ navEl.classList.toggle("open", o); menu.setAttribute("aria-expanded", String(o)); }
  menu.addEventListener("click", function(){ nav(!navEl.classList.contains("open")); });
  document.addEventListener("keydown", function(e){ if(e.key === "Escape" && navEl.classList.contains("open")){ nav(false); menu.focus(); } });
  var links = $$("#main-nav > ol > li > a"), subs = $$(".sub a", navEl), secs = links.map(function(a){ return $(a.getAttribute("href")); });
  function spy(){
    var y = innerHeight*.35, cur = -1;
    secs.forEach(function(s,i){ if(s.getBoundingClientRect().top <= y) cur = i; });
    if(innerHeight + scrollY >= document.documentElement.scrollHeight - 4) cur = secs.length-1;
    links.forEach(function(a,i){ if(i === cur) a.setAttribute("aria-current","true"); else a.removeAttribute("aria-current"); });
    var sub = null;
    if(cur > -1 && secs[cur].id === "projects") subs.forEach(function(a){ var r = $(a.getAttribute("href")).getBoundingClientRect(); if(r.height && r.top <= y && r.bottom > y) sub = a; });
    subs.forEach(function(a){ if(a === sub) a.setAttribute("aria-current","true"); else a.removeAttribute("aria-current"); });
    var h = document.documentElement.scrollHeight - innerHeight, k = h > 0 ? Math.min(1, Math.max(0, scrollY/h)) : 0;
    $("#read-bar").style.setProperty("--p", k.toFixed(3)); $("#read-pct").textContent = Math.round(k*100);
  }
  addEventListener("scroll", spy, {passive:true}); spy();
  var themeBtn = $("#theme-btn"), root = document.documentElement;
  function themeLabel(){ var d = root.dataset.theme === "dark"; themeBtn.textContent = d ? "Light" : "Dark"; themeBtn.setAttribute("aria-label", d ? "Switch to light mode" : "Switch to dark mode"); }
  themeBtn.addEventListener("click", function(){
    if(root.dataset.theme === "dark") delete root.dataset.theme; else root.dataset.theme = "dark";
    try{ localStorage.setItem("cw-theme", root.dataset.theme || "light"); }catch(e){}
    themeLabel();
  });
  themeLabel();

  /* ---------- copy buttons ---------- */
  $$("[data-copy]").forEach(function(b){
    b.addEventListener("click", function(){
      function say(t){ b.textContent = t; setTimeout(function(){ b.textContent = "Copy"; }, 1600); }
      if(navigator.clipboard) navigator.clipboard.writeText(b.dataset.copy).then(function(){ say("Copied"); }, function(){ say("Select and copy"); });
      else say("Select and copy");
    });
  });

  /* ---------- cellular automaton demo: 8-neighbor spread weighted by vegetation, wind and slope ---------- */
  (function(){
    var cv = $("#ca"), cx = cv.getContext("2d"), GW = cv.width, GH = cv.height, wind = $("#ca-wind"), wOut = $("#ca-wind-out"), btn = $("#ca-run"), res = $("#ca-out");
    var veg = new Float32Array(GW*GH), hgt = new Float32Array(GW*GH), st = new Uint8Array(GW*GH), timer = 0, steps = 0, seed = 7;
    function rnd(){ seed = (seed*16807) % 2147483647; return seed/2147483647; }
    var x, y, i;
    for(y=0;y<GH;y++) for(x=0;x<GW;x++){
      i = y*GW+x;
      hgt[i] = Math.sin(x*.07+1)*Math.cos(y*.11) + .5*Math.sin(x*.17+y*.13);
      veg[i] = Math.max(0, Math.min(1, .66 + .2*Math.sin(x*.13+2*Math.sin(y*.09)) + .16*Math.sin(y*.29+x*.05) + .26*(rnd()-.5)));
    }
    function reset(){ st.fill(0); steps = 0; for(var a=-1;a<2;a++) for(var b=-1;b<2;b++) st[(GH/2+a|0)*GW + (GW/2+b|0)] = 1; }
    function paint(){
      var im = cx.createImageData(GW,GH), d = im.data;
      for(var i=0;i<st.length;i++){
        var v = veg[i], s = 1 + hgt[i]*.14, c = v < .4 ? [150*s,152*s,150*s] : [(96-v*38)*s,(136-v*26)*s,(104-v*36)*s];
        if(st[i] === 1) c = [255,205,110]; else if(st[i] > 1) c = [128*s,46*s,38*s];
        d[i*4]=c[0]; d[i*4+1]=c[1]; d[i*4+2]=c[2]; d[i*4+3]=255;
      }
      cx.putImageData(im,0,0);
    }
    function step(){
      var th = wind.value*Math.PI/180, wx = Math.sin(th), wy = -Math.cos(th), next = st.slice(), burning = 0;
      for(var y=0;y<GH;y++) for(var x=0;x<GW;x++){
        var i = y*GW+x;
        if(st[i] === 1){ if(rnd() < .42) next[i] = 2; else burning++; continue; }
        if(st[i] || veg[i] < .4) continue;
        var miss = 1;                              // chance that no burning neighbor ignites this cell
        for(var a=-1;a<2;a++) for(var b=-1;b<2;b++){
          var X = x+b, Y = y+a; if((!a && !b) || X<0 || Y<0 || X>=GW || Y>=GH) continue;
          var j = Y*GW+X; if(st[j] !== 1) continue;
          var len = Math.sqrt(a*a+b*b), along = (b*wx + a*wy)/len;   // wind blowing from neighbor toward cell
          miss *= 1 - Math.min(.95, .36*veg[i]*Math.exp(.9*along)*Math.exp(1.2*(hgt[i]-hgt[j]))/len);
        }
        if(rnd() < 1-miss){ next[i] = 1; burning++; }
      }
      st = next; steps++; paint();
      return burning;
    }
    function finish(){
      clearInterval(timer); timer = 0; btn.textContent = "Run again";
      var n = 0; for(var i=0;i<st.length;i++) if(st[i]) n++;
      res.textContent = "Burned " + Math.round(n/st.length*100) + "% of the grid in " + steps + " steps. Run it again and the edge changes, because every run is random.";
    }
    function start(){ seed = Date.now()%2147483646+1; reset(); res.textContent = ""; timer = setInterval(function(){ if(!step() || steps > 260) finish(); }, 45); btn.textContent = "Stop"; }
    btn.addEventListener("click", function(){ if(timer) finish(); else start(); });
    wind.addEventListener("input", function(){ wOut.textContent = wind.value + "°"; });
    reset(); paint();
  })();

  if(location.hash) go(location.hash);
})();
