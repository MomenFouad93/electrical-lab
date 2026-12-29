/* Top bar: app mark and name (tap = home screen) and the language menu.
   Configured by window.SUITE (ui/suite.js): app, langs, getLang, setLang, home (function), version (optional string).
   The bar lives in a shadow root, so app CSS never changes it and it never changes the app.
   Height is exposed as the CSS variable --suite-h on <html> (use it to offset fixed / 100vh layouts). */
(function () {
  "use strict";
  if (window.SuiteBar && window.SuiteBar.el) return;
  var NAMES = { en: "English", fr: "Français", ar: "العربية", es: "Español", pt: "Português (BR)", ru: "Русский", zh: "中文", pl: "Polski", hu: "Magyar", it: "Italiano", de: "Deutsch" };
  var HOME_T = { en: "Home", fr: "Accueil", ar: "الرئيسية", es: "Inicio", pt: "Início", ru: "Главная", zh: "首页", pl: "Start", hu: "Kezdőlap" };
  var LANG_T = { en: "Language", fr: "Langue", ar: "اللغة", es: "Idioma", pt: "Idioma", ru: "Язык", zh: "语言", pl: "Język", hu: "Nyelv" };
  var H = 40;

  function cfg() { return window.SUITE || {}; }
  function lang() { try { var g = cfg().getLang; var l = g ? g() : (document.documentElement.lang || "en"); return String(l || "en").slice(0, 2).toLowerCase(); } catch (e) { return "en"; } }
  function tr(map) { var l = lang(); return map[l] || map.en; }
  function txt(v) { if (v && typeof v === "object") { var l = lang(); return v[l] || v.en || ""; } return v == null ? "" : String(v); }
  function ver() { try { var v = cfg().version; return typeof v === "function" ? v() : v; } catch (e) { return ""; } }
  function rtl() { return (document.documentElement.getAttribute("dir") || "").toLowerCase() === "rtl" || lang() === "ar"; }

  var CSS = ":host{all:initial;display:block;position:relative;z-index:2147483000;font-family:'Century Gothic','TeX Gyre Adventor','URW Gothic',Futura,'Segoe UI',Arial,sans-serif}" +
    ".bar{box-sizing:border-box;height:" + H + "px;padding:0 12px;padding-top:env(safe-area-inset-top,0);height:calc(" + H + "px + env(safe-area-inset-top,0px));display:flex;align-items:center;gap:10px;background:#242269;color:#fff;border-bottom:3px solid #F55B41;font-size:14px;line-height:1}" +
    "a,button{font:inherit;color:inherit}" +
    ".home{border:0;background:none;cursor:pointer;display:flex;align-items:center;gap:8px;text-decoration:none;min-width:0;padding:6px 8px;margin:0 -8px;border-radius:8px}" +
    ".home:hover,.home:focus-visible{background:rgba(255,255,255,.12);outline:none}" +
    ".mark{flex:none;width:22px;height:22px}" +
    ".app{font-weight:700;line-height:1.5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}" +
    ".sp{flex:1}" +
    ".lang{position:relative}" +
    ".lb{display:flex;align-items:center;gap:6px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.28);border-radius:999px;padding:5px 10px;cursor:pointer;min-height:28px}" +
    ".lb:hover,.lb:focus-visible{background:rgba(255,255,255,.22);outline:none}" +
    ".menu{position:absolute;top:calc(100% + 6px);inset-inline-end:0;background:#fff;color:#242269;border-radius:12px;box-shadow:0 12px 32px rgba(20,20,60,.28);padding:6px;min-width:170px;display:none}" +
    ".menu.on{display:block}" +
    ".menu button{display:flex;width:100%;justify-content:space-between;gap:12px;background:none;border:0;border-radius:8px;padding:10px 12px;cursor:pointer;text-align:start;font-size:15px}" +
    ".menu button:hover,.menu button:focus-visible{background:#F1F3FA;outline:none}" +
    ".menu button[aria-checked=true]{font-weight:700;color:#C8412B}" +
    ".ver{font-size:12px;opacity:.8;white-space:nowrap;border:1px solid rgba(255,255,255,.3);border-radius:999px;padding:4px 8px}" +
    "@media(max-width:640px){.ver{font-size:11px;padding:3px 6px}}" +
    "@media(max-width:380px){.lc{display:none}}" +
    "@media print{:host{display:none}}";

  /* own mark: a gear with a lightning bolt, mechanical and electrical */
  var MARK = '<svg class="mark" viewBox="0 0 24 24" aria-hidden="true"><g fill="#fff"><rect x="10.4" y="0.9" width="3.2" height="4.4" rx=".8" transform="rotate(0 12 12)"/><rect x="10.4" y="0.9" width="3.2" height="4.4" rx=".8" transform="rotate(45 12 12)"/><rect x="10.4" y="0.9" width="3.2" height="4.4" rx=".8" transform="rotate(90 12 12)"/><rect x="10.4" y="0.9" width="3.2" height="4.4" rx=".8" transform="rotate(135 12 12)"/><rect x="10.4" y="0.9" width="3.2" height="4.4" rx=".8" transform="rotate(180 12 12)"/><rect x="10.4" y="0.9" width="3.2" height="4.4" rx=".8" transform="rotate(225 12 12)"/><rect x="10.4" y="0.9" width="3.2" height="4.4" rx=".8" transform="rotate(270 12 12)"/><rect x="10.4" y="0.9" width="3.2" height="4.4" rx=".8" transform="rotate(315 12 12)"/><circle cx="12" cy="12" r="8.3"/></g><path d="M13.4 5.6L7.9 13.1h3.5l-.9 5.3 5.6-7.6h-3.6z" fill="#F2A900" stroke="#242269" stroke-width=".7" stroke-linejoin="round"/></svg>';

  var host, root, menuOpen = false;
  function render() {
    if (!root) return;
    var c = cfg(), langs = (c.langs || []).filter(function (l) { return NAMES[l]; }), cur = lang(), v = ver();
    root.innerHTML = "<style>" + CSS + "</style>" +
      '<nav class="bar" dir="' + (rtl() ? "rtl" : "ltr") + '" aria-label="' + esc(txt(c.app)) + '">' +
      '<button class="home" type="button" title="' + esc(tr(HOME_T)) + '" aria-label="' + esc(txt(c.app) + ", " + tr(HOME_T)) + '">' + MARK + '<span class="app">' + esc(txt(c.app)) + "</span></button><span class=\"sp\"></span>" +
      (langs.length > 1 ? '<div class="lang"><button class="lb" type="button" aria-haspopup="menu" aria-expanded="' + menuOpen + '" title="' + esc(tr(LANG_T)) + '">' +
        '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/></svg>' +
        '<span class="lc">' + esc(cur.toUpperCase()) + "</span></button>" +
        '<div class="menu' + (menuOpen ? " on" : "") + '" role="menu">' + langs.map(function (l) {
          return '<button type="button" role="menuitemradio" aria-checked="' + (l === cur) + '" data-l="' + l + '"><span>' + NAMES[l] + "</span><span>" + l.toUpperCase() + "</span></button>";
        }).join("") + "</div></div>" : "") +
      (v ? '<span class="ver" title="Version">' + esc(String(v)) + "</span>" : "") +
      "</nav>";
    root.querySelector(".home").addEventListener("click", function () { if (typeof cfg().home === "function") cfg().home(); });
    var lb = root.querySelector(".lb");
    if (lb) lb.addEventListener("click", function (e) { e.stopPropagation(); menuOpen = !menuOpen; render(); if (menuOpen) { var f = root.querySelector('.menu [aria-checked="true"]') || root.querySelector(".menu button"); if (f) f.focus(); } });
    Array.prototype.forEach.call(root.querySelectorAll(".menu button"), function (b) {
      b.addEventListener("click", function (e) { e.stopPropagation(); menuOpen = false; var l = b.getAttribute("data-l"); try { if (cfg().setLang) cfg().setLang(l); } catch (er) { console.warn("suite setLang", er); } setTimeout(render, 30); });
    });
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function mount() {
    if (host) return;
    host = document.createElement("div"); host.id = "suite-bar"; host.setAttribute("data-suite", "1");
    root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;
    document.body.insertBefore(host, document.body.firstChild);
    document.documentElement.style.setProperty("--suite-h", "calc(" + H + "px + env(safe-area-inset-top, 0px))");
    render();
    document.addEventListener("click", function () { if (menuOpen) { menuOpen = false; render(); } });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && menuOpen) { menuOpen = false; render(); } });
    /* follow language / dir changes made by the app itself */
    try { new MutationObserver(function () { render(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang", "dir"] }); } catch (e) {}
  }
  window.SuiteBar = { init: function (c) { if (c) window.SUITE = Object.assign(window.SUITE || {}, c); if (document.body) { mount(); render(); } }, refresh: render, height: H, get el() { return host; } };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
})();
