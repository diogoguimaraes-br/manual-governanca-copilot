/* Manual de Governança do Copilot — navegação, abas das demos, copiar código */
(function () {
  var PAGES = [
    ["00_roteiro.html", "Roteiro"],
    ["01_adocao.html", "Adoção"],
    ["02_governanca.html", "Governança"],
    ["03_playbooks.html", "Playbooks"],
    ["04_chamadas_e_schemas.html", "Chamadas e schemas"],
    ["05_limites_e_releases.html", "Limites, custos e releases"],
    ["Copilot_Cost_Management_API_Catalogo_Parametros_Completos.html", "Gestão de custos (API)"],
    ["06_monitor_documentacao.html", "Monitor de documentação"],
  ];
  var here = location.pathname.split("/").pop();
  var main = document.querySelector("main");
  var hero = document.querySelector(".hero");
  var footer = document.querySelector("footer");
  if (!main) return;

  function slug(t) {
    return t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  /* ids nas seções */
  var isDoc = !!main.querySelector("section>.wrap>h2");
  if (isDoc) document.body.classList.add("doc");
  var heads = [].slice.call(main.querySelectorAll("section>h2, section>.wrap>h2"));
  heads.forEach(function (h) {
    var s = h.closest("section");
    if (!s.id) s.id = slug(h.textContent).slice(0, 40);
  });

  /* barra lateral */
  var side = document.createElement("aside");
  side.className = "side";
  var h = '<div class="brand"><i></i>Manual de Governança</div><h4>Documentos</h4>';
  PAGES.forEach(function (p) {
    h += '<a href="' + p[0] + '"' + (p[0] === here ? ' class="on"' : "") + ">" + p[1] + "</a>";
  });
  h += '<h4>Nesta página</h4><div class="toc">';
  heads.forEach(function (x) {
    var c = x.cloneNode(true);
    [].slice.call(c.querySelectorAll(".src")).forEach(function (e) { e.remove(); });
    var nn = c.querySelector(".n"), num = nn ? nn.textContent + ". " : "";
    if (nn) nn.remove();
    h += '<a href="#' + x.closest("section").id + '">' + (num ? '<span>' + num + '</span>' : "") + c.textContent.trim() + "</a>";
  });
  h += '</div><div class="langs" role="group" aria-label="Idioma">' +
    '<button type="button" data-lang="pt" title="Português (Brasil)" aria-label="Português (Brasil)">' +
    '<svg viewBox="0 0 28 20" width="28" height="20"><rect width="28" height="20" rx="3" fill="#169b45"/><path d="M14 2.5 25 10 14 17.5 3 10z" fill="#f7d417"/><circle cx="14" cy="10" r="4.2" fill="#1c3f94"/></svg></button>' +
    '<button type="button" data-lang="en" title="English" aria-label="English">' +
    '<svg viewBox="0 0 28 20" width="28" height="20"><rect width="28" height="20" rx="3" fill="#1c3f94"/><path d="M0 0 28 20M28 0 0 20" stroke="#fff" stroke-width="4"/><path d="M0 0 28 20M28 0 0 20" stroke="#c8102e" stroke-width="1.6"/><path d="M14 0v20M0 10h28" stroke="#fff" stroke-width="6"/><path d="M14 0v20M0 10h28" stroke="#c8102e" stroke-width="3.4"/></svg></button></div>' +
    '<button class="theme" type="button">Alternar tema</button>';
  side.innerHTML = h;

  var content = document.createElement("div");
  content.className = "content";
  var shell = document.createElement("div");
  shell.className = "shell";
  document.body.insertBefore(shell, document.body.firstChild);
  shell.appendChild(side);
  shell.appendChild(content);
  if (hero) content.appendChild(hero);
  content.appendChild(main);

  /* anterior / próximo */
  var i = PAGES.findIndex(function (p) { return p[0] === here; });
  if (i >= 0) {
    var pg = document.createElement("nav");
    pg.className = "pager";
    pg.innerHTML =
      (i > 0 ? '<a href="' + PAGES[i - 1][0] + '"><small>Anterior</small>' + PAGES[i - 1][1] + "</a>" : "<span></span>") +
      (i < PAGES.length - 1 ? '<a class="next" href="' + PAGES[i + 1][0] + '"><small>Próximo</small>' + PAGES[i + 1][1] + "</a>" : "");
    main.appendChild(pg);
  }
  if (footer) content.appendChild(footer);

  /* menu móvel */
  var mb = document.createElement("button");
  mb.className = "menu"; mb.type = "button"; mb.textContent = "Menu";
  mb.onclick = function () { side.classList.toggle("open"); };
  document.body.appendChild(mb);
  side.addEventListener("click", function (e) { if (e.target.tagName === "A") side.classList.remove("open"); });

  /* tema */
  var tb = side.querySelector(".theme");
  tb.onclick = function () {
    var r = document.documentElement;
    var dark = r.dataset.theme ? r.dataset.theme === "dark" : matchMedia("(prefers-color-scheme:dark)").matches;
    r.dataset.theme = dark ? "light" : "dark";
    try { localStorage.setItem("manual-theme", r.dataset.theme); } catch (e) {}
  };
  try { var t = localStorage.getItem("manual-theme"); if (t) document.documentElement.dataset.theme = t; } catch (e) {}

  /* destaque do sumário ao rolar */
  var links = [].slice.call(side.querySelectorAll(".toc a"));
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (l) { l.classList.toggle("on", l.getAttribute("href") === "#" + en.target.id); });
        }
      });
    }, { rootMargin: "-10% 0px -80% 0px" });
    heads.forEach(function (x) { io.observe(x.closest("section")); });
  }

  /* blocos de código: barra com rótulo e botão copiar */
  [].slice.call(document.querySelectorAll("pre")).forEach(function (pre) {
    if (pre.parentElement.classList.contains("code")) return;
    var w = document.createElement("div");
    w.className = "code";
    var label = pre.getAttribute("data-label") || "";
    w.innerHTML = '<div class="bar"><b>' + label + '</b><button type="button">Copiar</button></div>';
    pre.parentNode.insertBefore(w, pre);
    w.appendChild(pre);
    w.querySelector("button").onclick = function (e) {
      var b = e.target;
      (navigator.clipboard ? navigator.clipboard.writeText(pre.innerText) : Promise.reject())
        .then(function () { b.textContent = T("Copiado"); }, function () { b.textContent = T("Selecione e copie"); });
      setTimeout(function () { b.textContent = T("Copiar"); }, 1600);
    };
  });

  /* demos: abas Chamada / Resposta */
  [].slice.call(document.querySelectorAll(".demo")).forEach(function (d) {
    var panes = [].slice.call(d.querySelectorAll(".pane"));
    if (panes.length < 2) return;
    var bar = document.createElement("div");
    bar.className = "tabs";
    panes.forEach(function (p, n) {
      var b = document.createElement("button");
      b.type = "button"; b.textContent = p.getAttribute("data-tab");
      b.onclick = function () {
        panes.forEach(function (q, m) { q.classList.toggle("on", m === n); });
        [].slice.call(bar.children).forEach(function (c, m) { c.classList.toggle("on", m === n); });
      };
      bar.appendChild(b);
    });
    panes[0].parentNode.insertBefore(bar, panes[0]);
    bar.children[0].click();
  });

  /* selos do monitor da documentação oficial (dados em monitor/status.js) */
  var MON = window.MANUAL_MONITOR;
  if (MON && MON.sources && here !== "06_monitor_documentacao.html") {
    var byUrl = {}, byBase = {};
    Object.keys(MON.sources).forEach(function (id) {
      var s = MON.sources[id]; byUrl[s.url] = s; byBase[s.url.replace(/[?#].*$/, "")] = s;
    });
    var here_changed = 0, seen = {};
    [].slice.call(document.querySelectorAll('a[href^="https://"]')).forEach(function (a) {
      var s = byUrl[a.href] || byBase[a.href.replace(/[?#].*$/, "")];
      if (!s || a.getAttribute("data-mon") || s.status === "unknown") return;
      a.setAttribute("data-mon", "1");
      var b = document.createElement("span");
      b.className = "src mon " + s.status;
      var d = s.latest && s.latest.ms_date ? String(s.latest.ms_date).slice(0, 10) : "";
      if (s.status === "ok") {
        b.appendChild(document.createTextNode("doc oficial · atualizada em"));
        var tm = document.createElement("span"); tm.textContent = " " + d; b.appendChild(tm);
      } else if (s.status === "changed") {
        b.appendChild(document.createTextNode("doc oficial mudou: revisar"));
      } else {
        b.appendChild(document.createTextNode("doc oficial: falha na leitura"));
      }
      a.parentNode.insertBefore(b, a.nextSibling);
      if (s.status === "changed" && !seen[s.url]) { seen[s.url] = 1; here_changed++; }
    });
    if (here_changed && here !== "06_monitor_documentacao.html") {
      var warn = document.createElement("div");
      warn.className = "note";
      var wb = document.createElement("b"); wb.textContent = "Documentação oficial mudou";
      warn.appendChild(wb);
      warn.appendChild(document.createTextNode(" em "));
      var wn = document.createElement("span"); wn.textContent = String(here_changed); warn.appendChild(wn);
      warn.appendChild(document.createTextNode(" fonte(s) usada(s) nesta página desde a última revisão. "));
      var wa = document.createElement("a"); wa.href = "06_monitor_documentacao.html#fontes"; wa.textContent = "Ver no monitor"; warn.appendChild(wa);
      main.insertBefore(warn, main.firstChild);
    }
  }

  /* idioma: padrão pt-BR; en traduz os textos (blocos de código não são traduzidos) */
  var EN = window.MANUAL_EN || {};
  var lang = "pt";
  try { lang = localStorage.getItem("manual-lang") || "pt"; } catch (e) {}
  if (isDoc) lang = "pt";
  var orig = new WeakMap();
  function norm(s) { return s.replace(/\s+/g, " ").trim(); }
  function T(s) { return lang === "en" && EN[s] ? EN[s] : s; }
  window.manualT = T;
  var titlePt = document.title;
  function applyLang() {
    document.documentElement.lang = isDoc ? "pt-BR" : lang === "en" ? "en" : "pt-BR";
    var w = document.createTreeWalker(isDoc ? side : document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        for (var p = n.parentNode; p && p !== document.body; p = p.parentNode) {
          var t = p.nodeName;
          if (t === "PRE" || t === "SCRIPT" || t === "STYLE") return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var n;
    while ((n = w.nextNode())) {
      if (!orig.has(n)) orig.set(n, n.nodeValue);
      var o = orig.get(n), k = norm(o);
      if (!k) continue;
      var out = o;
      if (lang === "en" && EN[k]) {
        out = o.match(/^\s*/)[0] + EN[k] + o.match(/\s*$/)[0];
      }
      if (n.nodeValue !== out) n.nodeValue = out;
    }
    if (!isDoc) document.title = lang === "en" && EN[titlePt] ? EN[titlePt] : titlePt;
    [].slice.call(document.querySelectorAll(".langs button")).forEach(function (b) {
      b.classList.toggle("on", b.getAttribute("data-lang") === lang);
      b.setAttribute("aria-pressed", b.getAttribute("data-lang") === lang);
    });
  }
  [].slice.call(document.querySelectorAll(".langs button")).forEach(function (b) {
    b.onclick = function () {
      lang = b.getAttribute("data-lang");
      try { localStorage.setItem("manual-lang", lang); } catch (e) {}
      applyLang();
    };
  });
  applyLang();

  /* abre a demo apontada pelo hash */
  function openHash() {
    var el = location.hash && document.getElementById(location.hash.slice(1));
    if (el && el.tagName === "DETAILS") el.open = true;
  }
  addEventListener("hashchange", openHash); openHash();
})();
