/* Deep Space Mechanics — Shared Nav, Ops Sync, Discord Copy & GoatCounter (v2.1) */
(function () {
  var HUB = "https://deepspacemechanics.github.io/";
  var TOOLS = [
    { key: "hub", name: "Hub Home (All 6 Tools)", url: HUB },
    { key: "atlas", name: "1★–7★ Web Ship Atlas (110 Ships)", url: HUB + "stfc-ship-atlas/" },
    { key: "polaron", name: "Polaron & Squadron Calc", url: HUB + "stfc-polaron-calculator/" },
    { key: "aggregation", name: "Aggregation & Dauntless Planner", url: HUB + "stfc-aggregation-planner/" },
    { key: "latinum", name: "Concentrated Latinum Planner", url: HUB + "stfc-latinum-planner/" },
    { key: "at", name: "Alliance Tournament Optimizer", url: HUB + "stfc-alliance-tournament-optimizer/" },
    { key: "daily", name: "Daily Loop Triage (20-Min Routine)", url: HUB + "stfc-daily-triage/" },
    { key: "speedrun", name: "Solo Armada & Daily Speedrun", url: HUB + "stfc-speedrun-planner/" },
    { key: "mining", name: "Galaxy Mining Atlas", url: HUB + "stfc-mining-atlas/" },
    { key: "crews", name: "Mobile Crew & F2P Finder", url: HUB + "stfc-crew-finder/" }
  ];

  function getOps() {
    var saved = parseInt(localStorage.getItem("dsm_ops"), 10);
    return (saved >= 1 && saved <= 80) ? saved : 52;
  }

  function setOps(val) {
    var n = Math.min(80, Math.max(1, parseInt(val, 10) || 52));
    localStorage.setItem("dsm_ops", String(n));
    var navInput = document.getElementById("dsmNavOps");
    if (navInput && String(navInput.value) !== String(n)) navInput.value = n;
    var pageInput = document.getElementById("opsInput");
    if (pageInput && String(pageInput.value) !== String(n)) {
      pageInput.value = n;
      pageInput.dispatchEvent(new Event("input", { bubbles: true }));
    }
    return n;
  }

  function showToast(msg) {
    var old = document.getElementById("dsmToast");
    if (old) old.remove();
    var el = document.createElement("div");
    el.id = "dsmToast";
    el.className = "dsm-toast";
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.remove(); }, 2400);
  }

  function copyForDiscord(summaryText) {
    var payload = summaryText.trim() + "\n— Calculated with Deep Space Mechanics (https://deepspacemechanics.github.io/)";
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(payload).then(function () {
        showToast("Copied for Alliance Discord!");
      });
    } else {
      var ta = document.createElement("textarea");
      ta.value = payload;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast("Copied for Alliance Discord!");
    }
    if (window.goatcounter && window.goatcounter.count) {
      window.goatcounter.count({ path: "discord-copy", title: "Copy for Discord", event: true });
    }
  }

  function renderNav(containerId, activeKey) {
    var host = document.getElementById(containerId);
    if (!host) return;
    var items = TOOLS.map(function (t) {
      var cls = t.key === activeKey ? ' class="active"' : "";
      return '<a href="' + t.url + '"' + cls + '>' + t.name + '</a>';
    }).join("");

    host.innerHTML =
      '<nav class="dsm-topbar" aria-label="Deep Space Mechanics Navigation">' +
        '<div class="dsm-topbar-left">' +
          '<a class="dsm-brand-link" href="' + HUB + '"><span>&#9670;</span> Deep Space Mechanics</a>' +
          '<div class="dsm-dropdown" id="dsmToolDrop">' +
            '<button type="button" class="dsm-drop-btn" id="dsmDropBtn">Tools &#9662;</button>' +
            '<div class="dsm-drop-menu">' + items + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="dsm-topbar-right">' +
          '<label class="dsm-ops-chip" for="dsmNavOps">My Ops' +
            '<input id="dsmNavOps" type="number" min="1" max="80" value="' + getOps() + '" />' +
          '</label>' +
          '<a class="dsm-pack-pill" href="https://ko-fi.com/deepspacemechanics/shop" target="_blank" rel="noopener noreferrer">$5 Companion Pack</a>' +
        '</div>' +
      '</nav>';

    var drop = document.getElementById("dsmToolDrop");
    var btn = document.getElementById("dsmDropBtn");
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      drop.classList.toggle("open");
    });
    document.addEventListener("click", function () { drop.classList.remove("open"); });

    var navOps = document.getElementById("dsmNavOps");
    navOps.addEventListener("change", function () { setOps(this.value); });
  }

  // Auto-sync any page-level #opsInput with localStorage
  document.addEventListener("DOMContentLoaded", function () {
    var pageInput = document.getElementById("opsInput");
    if (pageInput) {
      pageInput.value = getOps();
      pageInput.dispatchEvent(new Event("input", { bubbles: true }));
      pageInput.addEventListener("change", function () { setOps(this.value); });
    }
  });

  // Global GoatCounter outbound Ko-fi click tracking
  document.addEventListener("click", function (e) {
    var link = e.target.closest('a[href*="ko-fi.com/deepspacemechanics"]');
    if (link && window.goatcounter && window.goatcounter.count) {
      window.goatcounter.count({
        path: "outbound-kofi" + (link.href.indexOf("/shop") !== -1 ? "-shop" : "-tip"),
        title: "Ko-fi Click: " + (link.textContent || "").trim(),
        event: true
      });
    }
  });

  window.DSM = {
    getOps: getOps,
    setOps: setOps,
    copyForDiscord: copyForDiscord,
    renderNav: renderNav
  };
})();

/* === DSM Subtle Post-Result Ko-fi Prompt (All 7 Tools) === */
(function () {
  var KOFI_URL = "https://ko-fi.com/deepspacemechanics?ref=post-result";
  var SHOP_URL = "https://ko-fi.com/deepspacemechanics/shop?ref=post-result";

  function injectPromptStyles() {
    if (document.getElementById("dsm-kofi-prompt-css")) return;
    var style = document.createElement("style");
    style.id = "dsm-kofi-prompt-css";
    style.textContent =
      ".dsm-post-kofi{" +
        "margin-top:10px;padding:9px 12px;border-radius:8px;" +
        "background:rgba(229,169,82,0.07);border:1px solid rgba(229,169,82,0.24);" +
        "color:#94A3B8;font-size:0.84rem;line-height:1.45;" +
        "display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;" +
      "}" +
      ".dsm-post-kofi a{" +
        "color:#E5A952;font-weight:600;text-decoration:none;white-space:nowrap;" +
      "}" +
      ".dsm-post-kofi a:hover{text-decoration:underline;}" +
      ".dsm-kofi-toast{" +
        "position:fixed;bottom:20px;left:50%;transform:translateX(-50%);" +
        "background:#131A26;color:#E6EDF3;border:1px solid #56B4D3;" +
        "border-radius:10px;padding:11px 16px;font-size:0.88rem;" +
        "box-shadow:0 8px 24px rgba(0,0,0,0.45);z-index:9999;" +
        "display:flex;align-items:center;gap:12px;flex-wrap:wrap;max-width:92vw;" +
        "opacity:0;transition:opacity 0.2s ease;" +
      "}" +
      ".dsm-kofi-toast.show{opacity:1;}" +
      ".dsm-kofi-toast a{color:#E5A952;font-weight:700;text-decoration:none;white-space:nowrap;}" +
      ".dsm-kofi-toast a:hover{text-decoration:underline;}" +
      ".dsm-kofi-toast-close{" +
        "background:transparent;border:none;color:#94A3B8;font-size:1rem;cursor:pointer;padding:0 2px;line-height:1;" +
      "}";
    document.head.appendChild(style);
  }

  function trackPromptClick(e, sourceTag) {
    e.stopPropagation();
    if (window.goatcounter && typeof window.goatcounter.count === "function") {
      window.goatcounter.count({
        path: "outbound-kofi-post-result",
        title: "Ko-fi Post-Result Prompt (" + sourceTag + ")",
        event: true
      });
    }
  }

  function buildSupportStrip() {
    var box = document.createElement("div");
    box.className = "dsm-post-kofi";
    box.innerHTML =
      '<span>Saved you time today? Keep Deep Space Mechanics 100% free &amp; ad-free.</span>' +
      '<span>' +
        '<a href="' + KOFI_URL + '" target="_blank" rel="noopener noreferrer" data-dsm-src="inline-tip">Fuel the Warp Core on Ko-fi &#8594;</a>' +
        ' &nbsp;&middot;&nbsp; ' +
        '<a href="' + SHOP_URL + '" target="_blank" rel="noopener noreferrer" data-dsm-src="inline-pack">$5 Companion Pack</a>' +
      '</span>';
    box.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function (e) {
        trackPromptClick(e, a.getAttribute("data-dsm-src"));
      });
    });
    return box;
  }

  function mountPostResultPrompts() {
    // Skip the main hub home page so only tool pages get the post-result strip
    var path = window.location.pathname || "/";
    if (path === "/" || path === "/index.html") return;

    injectPromptStyles();

    var discordRows = document.querySelectorAll(".dsm-discord-row");
    if (discordRows.length > 0) {
      discordRows.forEach(function (row) {
        if (row.nextElementSibling && row.nextElementSibling.classList.contains("dsm-post-kofi")) return;
        row.insertAdjacentElement("afterend", buildSupportStrip());
      });
      return;
    }

    // Fallback for tools without an initial .dsm-discord-row (e.g., Ship Atlas grid view)
    var footer = document.querySelector("footer");
    if (footer && !document.querySelector(".dsm-post-kofi")) {
      footer.parentNode.insertBefore(buildSupportStrip(), footer);
    }
  }

  var toastTimer = null;
  function showKofiToast() {
    injectPromptStyles();
    var existing = document.getElementById("dsm-kofi-toast");
    if (existing) existing.remove();
    if (toastTimer) clearTimeout(toastTimer);

    var toast = document.createElement("div");
    toast.id = "dsm-kofi-toast";
    toast.className = "dsm-kofi-toast";
    toast.setAttribute("role", "status");
    toast.innerHTML =
      '<span>&#10003; Copied for Discord!</span>' +
      '<a href="' + KOFI_URL + '" target="_blank" rel="noopener noreferrer">Keep DSM ad-free on Ko-fi &#8594;</a>' +
      '<button type="button" class="dsm-kofi-toast-close" aria-label="Dismiss">&times;</button>';

    toast.querySelector("a").addEventListener("click", function (e) {
      trackPromptClick(e, "discord-toast");
    });
    toast.querySelector(".dsm-kofi-toast-close").addEventListener("click", function () {
      toast.remove();
    });

    document.body.appendChild(toast);
    requestAnimationFrame(function () {
      toast.classList.add("show");
    });

    toastTimer = setTimeout(function () {
      toast.classList.remove("show");
      setTimeout(function () {
        if (toast.parentNode) toast.remove();
      }, 220);
    }, 5500);
  }

  function enhanceCopyForDiscord() {
    if (!window.DSM || typeof window.DSM.copyForDiscord !== "function" || window.DSM._kofiEnhanced) return;
    var originalCopy = window.DSM.copyForDiscord;
    window.DSM.copyForDiscord = function () {
      var result = originalCopy.apply(this, arguments);
      showKofiToast();
      return result;
    };
    window.DSM._kofiEnhanced = true;
  }

  function initPostResultKofi() {
    mountPostResultPrompts();
    enhanceCopyForDiscord();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initPostResultKofi);
  } else {
    initPostResultKofi();
  }
})();

/* === DSM Discord Top-Bar Link (All 7 Tools + Hub) === */
(function () {
  var DISCORD_URL = "https://discord.gg/upHc2eefc";

  function addDiscordNav() {
    var kofiBtn = document.querySelector('#dsmNavHost a[href*="ko-fi.com"]');
    if (!kofiBtn || document.getElementById("dsm-nav-discord")) return;

    var link = document.createElement("a");
    link.id = "dsm-nav-discord";
    link.href = DISCORD_URL;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Discord";
    link.style.cssText =
      "display:inline-flex;align-items:center;padding:6px 11px;border-radius:8px;" +
      "font-size:0.82rem;font-weight:600;text-decoration:none;color:#56B4D3;" +
      "background:rgba(86,180,211,0.12);border:1px solid rgba(86,180,211,0.4);";

    link.addEventListener("click", function () {
      if (window.goatcounter && typeof window.goatcounter.count === "function") {
        window.goatcounter.count({
          path: "outbound-discord",
          title: "Discord Nav Click",
          event: true
        });
      }
    });

    kofiBtn.parentNode.insertBefore(link, kofiBtn);
  }

  if (window.DSM && typeof window.DSM.renderNav === "function" && !window.DSM._discordWrapped) {
    var origRenderNav = window.DSM.renderNav;
    window.DSM.renderNav = function () {
      var res = origRenderNav.apply(this, arguments);
      addDiscordNav();
      return res;
    };
    window.DSM._discordWrapped = true;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", addDiscordNav);
  } else {
    addDiscordNav();
  }
})();
