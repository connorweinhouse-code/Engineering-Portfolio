(function(){
  "use strict";
  var $ = function(s,r){ return (r||document).querySelector(s); };
  var $$ = function(s,r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };
  var root = document.documentElement, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, live = root.classList.contains("live");
  var MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  function clamp(v){ return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(v){ v = clamp(v); return v*v*(3-2*v); }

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

  /* ---------- symbols and dates on each project ---------- */
  PROJECTS.forEach(function(p){
    var k = $("#" + p.id + " .kind"); if(!k) return;
    $(".syms", k).innerHTML = p.fields.map(sym).join("");
    var w = $(".when", k); w.innerHTML = "<i></i>"; w.appendChild(document.createTextNode(dates(p))); w.classList.toggle("now", !p.end);
  });

  /* ---------- opening: the trails in the photo become the timeline ----------
     SRC holds lines traced from img/photo/aero-theatre.jpg, in that image's own pixels.
     Each project starts on one of them and is moved, point by point, to its place on the chart. */
  var IMG = {w:1800, h:1391};
  var SRC = {
    red1:[[-40,672],[110,660],[400,665],[800,672],[1100,680],[1280,700],[1450,745],[1840,770]],
    red2:[[-40,668],[400,667],[800,676],[1100,717],[1400,742],[1840,768]],
    white1:[[-40,701],[400,745],[800,795],[1165,842]],
    white2:[[-40,732],[400,795],[735,855]],
    blue:[[-40,794],[400,915],[705,996]]
  };
  var FROM = {robotics:["red1",0], sweeper:["red2",5], tutoring:["red1",-4], applied:["red2",12], gait:["red2",-3], pos:["red1",9], cram:["white1",0], wildfire:["white2",0], "iv-pole":["blue",0], portfolio:["white1",16]};
  var NS = "http://www.w3.org/2000/svg", N = 44;
  var svg = $("#trails"), out = $("#readout"), clock = $("#clock"), photo = $("#photo"), title = $(".title"), chart = $(".chart"), intro = $("#intro"), cHead = $(".c-head"), cFoot = $(".c-foot");
  var W = 0, H = 0, Y0 = 0, Y1 = 0, sel = null, open = END, lift = 1, lit = "all", cross = null, gridG = null, touched = false;
  function el(n, attrs, parent){ var e = document.createElementNS(NS,n); for(var k in attrs) e.setAttribute(k, attrs[k]); (parent||svg).appendChild(e); return e; }
  function px(m){ return m/END*W; }
  function road(m){ var u = m/END, h = Y1-Y0; return Y0 + h*(.60 - .27*Math.pow(u,1.35)) + Math.sin(u*5.4)*h*.045; }
  function py(m, i){ return road(m) + ((PROJECTS.length-1)/2 - i) * (Y1-Y0)*(.078 - .012*m/END); }   // oldest project in the nearest lane
  function line(pts){ var s = ""; for(var i=0;i<pts.length;i++) s += (i?"L":"M") + pts[i][0].toFixed(1) + " " + pts[i][1].toFixed(1); return s; }
  function along(poly, t){                        // point at fraction t of a traced line, by horizontal distance
    var x = poly[0][0] + (poly[poly.length-1][0]-poly[0][0])*t, i = 1;
    while(i < poly.length-1 && poly[i][0] < x) i++;
    var a = poly[i-1], b = poly[i], k = (x-a[0])/(b[0]-a[0]);
    return [x, a[1] + (b[1]-a[1])*k];
  }
  function build(){
    W = svg.clientWidth || innerWidth; H = svg.clientHeight || 500;
    if(live){ var c = chart.getBoundingClientRect(), f = cFoot.getBoundingClientRect(); Y0 = W < 801 ? cHead.getBoundingClientRect().bottom - c.top + 6 : 84; Y1 = f.top - c.top - 26; }
    else { Y0 = 10; Y1 = H - 30; }
    svg.setAttribute("viewBox", "0 0 "+W+" "+H); svg.textContent = "";
    var named = W >= 800, img = $("img", photo), pos = getComputedStyle(img).objectPosition.split(" ").map(parseFloat);
    var ph = photo.clientHeight || innerHeight, k = Math.max(W/IMG.w, ph/IMG.h), ox = (W-IMG.w*k)*pos[0]/100, oy = (ph-IMG.h*k)*pos[1]/100;
    gridG = el("g", {});
    for(var m=0; m<END; m++){
      if((m+ZERO)%12) continue;
      el("line", {x1:px(m), x2:px(m), y1:Y0, y2:Y1+6, "class":"grid"}, gridG);
      el("text", {x:px(m)+8, y:Y1+18}, gridG).textContent = Math.floor((m+ZERO)/12);
    }
    PROJECTS.forEach(function(p, i){
      var g = el("a", {href:"#"+p.id, "aria-label":p.title+", "+dates(p)}), c = p.end ? "var(--tail)" : "var(--head)", from = FROM[p.id] || ["red1",0];
      p.i = i; p.g = g; p.src = []; p.dst = [];
      for(var n=0; n<=N; n++){
        var t = n/N, s = along(SRC[from[0]], t), m = p.a + (p.b-p.a)*t;
        p.src.push([ox + s[0]*k, oy + (s[1]+from[1])*k]); p.dst.push([px(m), py(m,i)]);
      }
      p.halo = el("path", {"class":"halo", style:"stroke:"+c, "stroke-width":2, "stroke-opacity":.2}, g);
      p.glow = el("path", {"class":"glow", style:"stroke:"+c}, g);
      p.core = el("path", {"class":"core", style:"stroke:"+(p.id === "iv-pole" ? "var(--cool)" : c)}, g);
      p.hit = el("path", {"class":"hit", d:line(p.dst)}, g);
      p.name = null;
      if(named){
        var left = p.a/END > .2;
        p.name = el("text", {x:px(p.a)+(left?-12:0), y:py(p.a,i)+(left?4:-12), "text-anchor":left?"end":"start"}, g);
        p.name.textContent = p.title;
      }
      p.dots = (p.marks||[]).map(function(q){
        var m = idx(q[0])+.5, d = el("circle", {cx:px(m), cy:py(m,i), r:5, "class":"mark", style:"stroke:"+c}, g);
        el("title", {}, d).textContent = q[1] + ", " + label(idx(q[0]));
        return {m:m, e:d};
      });
      ["mouseenter","focus"].forEach(function(ev){ g.addEventListener(ev, function(){ if(lift < 1) return; touched = true; pick(p); }); });
    });
    cross = el("g", {"class":"cross"}); cross.style.display = "none";
    draw();
  }
  function draw(){
    var moving = lift < 1, k = ease(lift), fade = moving ? 1 - ease((lift-.8)/.2) : 1;
    gridG.style.opacity = ease((lift-.7)/.3);
    PROJECTS.forEach(function(p){
      var match = lit === "all" || p.fields.indexOf(lit) > -1, hot = p === sel && !moving, d = "";
      if(moving){ d = line(p.src.map(function(a,n){ var b = p.dst[n]; return [a[0]+(b[0]-a[0])*k, a[1]+(b[1]-a[1])*k]; })); p.halo.setAttribute("d", d); }
      else {
        p.halo.setAttribute("d", line(p.dst));
        if(open > p.a){ var n = Math.min(1,(open-p.a)/(p.b-p.a))*N, pts = p.dst.slice(0, Math.floor(n)+1), f = n-Math.floor(n); if(f > 0){ var a = p.dst[Math.floor(n)], b = p.dst[Math.floor(n)+1]; pts.push([a[0]+(b[0]-a[0])*f, a[1]+(b[1]-a[1])*f]); } d = line(pts); }
      }
      p.halo.setAttribute("stroke-opacity", moving ? .2*k : .2);
      p.glow.setAttribute("d", d); p.core.setAttribute("d", d);
      p.glow.setAttribute("stroke-width", hot ? 16 : 8); p.glow.setAttribute("stroke-opacity", (hot ? .26 : .15)*fade);
      p.core.setAttribute("stroke-width", hot ? 4.2 : 2.3); p.core.setAttribute("stroke-opacity", fade);
      if(p.name) p.name.style.opacity = moving ? 0 : open > p.a ? 1 : .35;
      p.dots.forEach(function(q){ q.e.style.display = !moving && q.m <= open ? "" : "none"; });
      p.g.setAttribute("class", (hot ? "hot" : "") + (match || moving ? "" : " dim"));
    });
    clock.textContent = label(Math.max(0, Math.ceil(open)-1));
  }
  function pick(p){
    if(sel === p && out.firstChild) return draw();
    sel = p; draw();
    out.innerHTML = '<div class="thumb"></div><div><h3><a></a></h3><p></p><p><span class="syms">' + p.fields.map(sym).join(" ") + '</span></p></div><p></p>';
    var th = out.children[0], a = $("a", out), ps = out.children[1].children;
    if(p.image){ th.className = "thumb pic"; th.innerHTML = '<img alt="">'; th.firstChild.src = p.image; th.firstChild.style.setProperty("--op", p.pos || "50% 50%"); }
    else { th.innerHTML = "<b></b>"; th.firstChild.textContent = p.stat[0]; }
    a.href = "#" + p.id; a.textContent = p.title; ps[1].textContent = dates(p) + ", " + span(p.b-p.a) + ". " + p.role + ".";
    out.children[2].textContent = p.summary + " " + p.result + ".";
  }
  var chips = $("#chips");
  ["all"].concat(Object.keys(FIELDS)).forEach(function(k){
    var b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-pressed", String(k === "all"));
    b.innerHTML = k === "all" ? "All" : sym(k) + FIELDS[k].name;
    b.addEventListener("click", function(){
      lit = k; $$("button", chips).forEach(function(c){ c.setAttribute("aria-pressed", String(c === b)); });
      if(k !== "all" && sel.fields.indexOf(k) < 0){ var v = PROJECTS.filter(function(p){ return p.fields.indexOf(k) > -1 && p.a < open; }); if(v.length){ touched = true; return pick(v[v.length-1]); } }
      draw();
    });
    chips.appendChild(b);
  });
  /* crosshair: the month under the pointer, and which trails cross it */
  svg.addEventListener("pointermove", function(e){
    if(e.pointerType === "touch" || lift < 1) return;
    var r = svg.getBoundingClientRect(), y = e.clientY - r.top, m = (e.clientX - r.left)/W*END;
    if(m < 0 || m >= open || y < Y0 || y > Y1){ cross.style.display = "none"; return; }
    var on = PROJECTS.filter(function(p){ return p.a <= m && m < p.b && (lit === "all" || p.fields.indexOf(lit) > -1); });
    var x = px(m), t = label(Math.floor(m)) + ", " + on.length + (on.length === 1 ? " project" : " projects"), flip = x > W - 190;
    cross.textContent = ""; cross.style.display = "";
    el("line", {x1:x, x2:x, y1:Y0, y2:Y1}, cross);
    el("text", {x:x + (flip ? -10 : 10), y:Y1-10, "text-anchor":flip ? "end" : "start"}, cross).textContent = t;
    on.forEach(function(p){ var q = (m-p.a)/(p.b-p.a)*N, i = Math.floor(q), a = p.dst[i], b = p.dst[Math.min(N,i+1)]; el("circle", {cx:x, cy:a[1]+(b[1]-a[1])*(q-i), r:4, style:"fill:var(--ink)"}, cross); });
  });
  svg.addEventListener("pointerleave", function(){ cross.style.display = "none"; });

  function stage(){                               // scroll position decides everything; nothing plays by itself
    if(!live) return;
    var s = clamp(scrollY / (intro.offsetHeight - innerHeight));
    if(scrollY > intro.offsetHeight + 50 && lift === 1 && open === END) return;
    var t = ease((s-.02)/.15), l = clamp((s-.05)/.30), o = clamp((s-.38)/.50);
    title.style.opacity = 1-t; title.style.transform = "translateY(" + (-70*t).toFixed(1) + "px)"; title.style.visibility = t === 1 ? "hidden" : "";
    photo.style.opacity = 1 - ease((s-.07)/.25);
    chart.style.visibility = s > .02 ? "visible" : "hidden";
    svg.style.opacity = ease((s-.02)/.06); svg.style.pointerEvents = l === 1 ? "" : "none";
    var ui = ease((s-.27)/.09); cHead.style.opacity = ui; cFoot.style.opacity = ui; cHead.style.visibility = cFoot.style.visibility = ui ? "" : "hidden";
    lift = l; open = l < 1 ? 1 : 3.4 + (END-3.4)*o;
    if(l === 1){
      if(o === 1){ if(!touched) return pick(START); }
      else { touched = false; var v = PROJECTS.filter(function(p){ return p.a < open; }); return pick(v[v.length-1] || PROJECTS[0]); }
    }
    draw();
  }
  var START = PROJECTS.filter(function(p){ return p.id === "cram"; })[0];
  pickReady();
  function pickReady(){ sel = null; build(); pick(START); }

  /* ---------- signature: one path of light down the page ----------
     Every [data-side] block gives the path two points, in its left or right margin.
     It crosses the page only in the gaps between blocks, always behind the content. */
  var main = $("#main"), pathSvg = $("#path"), P = null;
  function el2(n, a){ return el(n, a, pathSvg); }
  function layout(){
    var top = main.getBoundingClientRect().top, mw = main.clientWidth, mh = main.offsetHeight, small = mw < 801;
    var w = $(".work > .wrap"), r = w.getBoundingClientRect(), cs = getComputedStyle(w), L = r.left + parseFloat(cs.paddingLeft), Rr = r.right - parseFloat(cs.paddingRight), g = (parseFloat(cs.paddingRight))*.5;
    var xl = small ? 18 : L-g, xr = small ? 18 : Rr+g, way = [], dots = [], last = 0;
    function add(x, y){ if(y > last + 30){ way.push([x,y]); last = y; return true; } }
    add(small ? 18 : xr, intro.offsetHeight + 20);
    $$("[data-side]", main).concat([$("#pch")]).map(function(e){ var b = e.getBoundingClientRect(); return {e:e, t:b.top-top, b:b.bottom-top, l:b.left}; })
      .filter(function(o){ return o.b - o.t > 40; }).sort(function(a,b){ return a.t-b.t; }).forEach(function(o){
        if(o.e.id === "pch"){ last = o.t; if(!small) add(o.l + 14, o.b - 6); return; }   // leaves the photo where the real road does
        var x = o.e.dataset.side === "l" ? xl : xr;
        if(add(x, o.t + 22) && o.e.hasAttribute("data-dot")) dots.push([x, o.t+22]);
        if(o.e.hasAttribute("data-end")) return;
        add(x, o.b - 10);
      });
    var pts = [], i, n;
    function put(x, y){ pts.push([x + Math.sin(y/190)*(small ? 3 : 7), y]); }
    for(i=1;i<way.length;i++){
      var a = way[i-1], b = way[i], dy = b[1]-a[1], steps = Math.max(8, Math.round((dy + Math.abs(b[0]-a[0]))/16));
      for(n = i===1 ? 0 : 1; n<=steps; n++){
        var t = n/steps, u = 1-t, c = a[0] === b[0] ? .33 : .55;
        put(u*u*u*a[0] + 3*u*u*t*a[0] + 3*u*t*t*b[0] + t*t*t*b[0], u*u*u*a[1] + 3*u*u*t*(a[1]+dy*c) + 3*u*t*t*(b[1]-dy*c) + t*t*t*b[1]);
      }
    }
    var len = [0]; for(i=1;i<pts.length;i++) len.push(len[i-1] + Math.hypot(pts[i][0]-pts[i-1][0], pts[i][1]-pts[i-1][1]));
    var total = len[len.length-1], d = line(pts), d2 = line(pts.map(function(p){ return [p[0]+9+Math.sin(p[1]/330)*4, p[1]+5]; }));
    pathSvg.textContent = ""; pathSvg.setAttribute("viewBox", "0 0 "+mw+" "+mh); pathSvg.style.height = mh+"px";
    var gr = el("linearGradient", {id:"pg", gradientUnits:"userSpaceOnUse", x1:0, y1:pts[0][1], x2:0, y2:last}, el2("defs", {}));
    [[0,"#F2503C"],[.28,"#FFB45A"],[.62,"#FFE6BC"],[1,"#FFE6BC"]].forEach(function(s){ el("stop", {offset:s[0], "stop-color":s[1]}, gr); });
    var strokes = [[d2,"#F2503C",1,.6],[d,"url(#pg)",small?8:14,.07],[d,"url(#pg)",small?3.5:5,.18],[d,"url(#pg)",small?1.4:1.8,.95]].map(function(s){ return el2("path", {d:s[0], stroke:s[1], "stroke-width":s[2], "stroke-opacity":s[3], "stroke-dasharray":(total+60)+" "+(total+60)}); });
    P = {pts:pts, len:len, total:total, strokes:strokes, last:-1, H:mh,
      dots:dots.map(function(q){ var x = q[0] + Math.sin(q[1]/190)*(small?3:7); return {y:q[1], e:el2("circle", {cx:x, cy:q[1], r:small?4.5:6, fill:"#0E1017", stroke:"#FFB45A", "stroke-width":2})}; }),
      halo:el2("circle", {r:small?9:15, fill:"#FFE6BC", opacity:.16}), tip:el2("circle", {r:small?3:4, fill:"#FFF6E6"})};
    trace();
  }
  function trace(){
    if(!P) return;
    var y = live ? scrollY + innerHeight*.66 : 1e9;
    if(live && scrollY + innerHeight > root.scrollHeight - 60) y = 1e9;
    var lo = 0, hi = P.pts.length-1; while(lo < hi){ var m = (lo+hi+1)>>1; if(P.pts[m][1] <= y) lo = m; else hi = m-1; }
    var a = P.pts[lo], b = P.pts[lo+1], f = b ? clamp((y-a[1])/((b[1]-a[1])||1)) : 0, l = P.len[lo] + (b ? (P.len[lo+1]-P.len[lo])*f : 0);
    if(l === P.last) return; P.last = l;
    P.strokes.forEach(function(s){ s.setAttribute("stroke-dashoffset", (P.total+60-l).toFixed(1)); });
    var x = b ? a[0]+(b[0]-a[0])*f : a[0], yy = b ? a[1]+(b[1]-a[1])*f : a[1];
    [P.tip,P.halo].forEach(function(c){ c.setAttribute("cx", x); c.setAttribute("cy", yy); c.style.opacity = live ? "" : 0; });
    P.dots.forEach(function(q){ q.e.setAttribute("fill", q.y <= yy+1 ? "#FFE6BC" : "#0E1017"); });
  }

  /* ---------- photographs come up as they enter ---------- */
  if(live && "IntersectionObserver" in window){
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.remove("dark-room"); io.unobserve(e.target); } }); }, {threshold:.18});
    $$(".im, .bleed").forEach(function(f){ if(f.getBoundingClientRect().top > innerHeight && !f.closest("details")){ f.classList.add("dark-room"); io.observe(f); } });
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
  var OLD = {home:"intro", top:"intro", fields:"work", projects:"work", "case-files":"work", method:"how", resume:"experience", photos:"photography", "duke-projects":"iv-pole"};
  function go(hash, push){
    var id = decodeURIComponent(hash.replace(/^#/,"")), f = /^work-(\w+)$/.exec(id);
    if(f && FIELDS[f[1]]){ setFilter(f[1]); id = "work"; }
    if(id === "timeline" && live){ nav(false); scrollTo({top:$("#intro").offsetHeight - innerHeight, behavior:"smooth"}); return true; }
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
  function pad(){ return parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0; }
  function align(t, jump){
    moved = false;
    t.scrollIntoView({block:"start", behavior: jump || !live ? "instant" : "smooth"});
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

  var all = $("#all-rows");
  all.addEventListener("click", function(){
    var o = all.getAttribute("aria-pressed") !== "true"; all.setAttribute("aria-pressed", String(o)); all.textContent = o ? "Close every entry" : "Open every entry";
    $$(".row").forEach(function(r){ r.open = o; });
  });

  /* ---------- header ---------- */
  var bar = $("#top"), menu = $("#menu-btn"), navEl = $("#main-nav"), ruler = $("#ruler");
  function nav(o){ navEl.classList.toggle("open", o); menu.setAttribute("aria-expanded", String(o)); menu.textContent = o ? "Close" : "Menu"; }
  menu.addEventListener("click", function(){ nav(!navEl.classList.contains("open")); });
  document.addEventListener("keydown", function(e){ if(e.key === "Escape" && navEl.classList.contains("open")){ nav(false); menu.focus(); } });
  var navLinks = $$('a[href^="#"]', navEl), secs = navLinks.map(function(a){ return $(a.getAttribute("href")); });
  function ticks(){
    $$("span", ruler).forEach(function(t){ t.remove(); });
    var h = root.scrollHeight - innerHeight;
    secs.forEach(function(s){ var t = document.createElement("span"); t.style.left = Math.min(100, (s.getBoundingClientRect().top + scrollY - 84)/h*100).toFixed(2) + "%"; ruler.appendChild(t); });
  }
  function spy(){
    var y = innerHeight*.35, cur = -1;
    secs.forEach(function(s,i){ if(s.getBoundingClientRect().top <= y) cur = i; });
    if(innerHeight + scrollY >= root.scrollHeight - 4) cur = secs.length-1;
    navLinks.forEach(function(a,i){ if(i === cur) a.setAttribute("aria-current","true"); else a.removeAttribute("aria-current"); });
    ruler.firstElementChild.style.setProperty("--p", clamp(scrollY/(root.scrollHeight - innerHeight)).toFixed(4));
    bar.classList.toggle("solid", scrollY > innerHeight*(live ? 1 : .8));
  }

  if(!live) $(".cue a").textContent = "See the timeline";

  /* one scroll handler, one frame */
  var queued = false;
  function frame(){ queued = false; stage(); trace(); spy(); }
  addEventListener("scroll", function(){ if(!queued){ queued = true; requestAnimationFrame(frame); } }, {passive:true});
  var lastW = innerWidth, lastH = innerHeight, timer = 0;
  addEventListener("resize", function(){
    if(innerWidth === lastW && Math.abs(innerHeight-lastH) < 120) return;   // ignore the phone address bar
    lastW = innerWidth; lastH = innerHeight; build(); frame();
  });
  new ResizeObserver(function(){ clearTimeout(timer); timer = setTimeout(function(){ layout(); ticks(); }, 60); }).observe(main);
  layout(); ticks(); frame();
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ build(); frame(); });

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
        var v = veg[i], s = 1 + hgt[i]*.14, c = v < .4 ? [104*s,106*s,114*s] : [(70-v*36)*s,(84-v*34)*s,(88-v*34)*s];
        if(st[i] === 1) c = [255,206,128]; else if(st[i] > 1) c = [150*s,48*s,36*s];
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
    function start(){ seed = Date.now()%2147483646+1; reset(); res.textContent = ""; timer = setInterval(function(){ if(!step() || steps > 320) finish(); }, 45); btn.textContent = "Stop"; }
    btn.addEventListener("click", function(){ if(timer) finish(); else start(); });
    wind.addEventListener("input", function(){ wOut.textContent = wind.value + "°"; });
    reset(); for(var q=0;q<34;q++) step();        // start on a frame mid-run, not an empty grid
    paint();
  })();

  if(location.hash) go(location.hash);
})();
