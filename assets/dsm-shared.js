/* Deep Space Mechanics — Shared Nav, Ops Sync, Discord Copy & GoatCounter (v2.1) */
(function () {
  var HUB = "https://deepspacemechanics.github.io/";
  var TOOLS = [
    { key: "hub", name: "Hub Home (All 6 Tools)", url: HUB },
    { key: "atlas", name: "1★–7★ Web Ship Atlas (110 Ships)", url: HUB + "stfc-ship-atlas/" },
    { key: "polaron", name: "Polaron & Infusion Calculator", url: HUB + "stfc-polaron-calculator/" },
    { key: "aggregation", name: "Aggregation & Dauntless Planner", url: HUB + "stfc-aggregation-planner/" },
    { key: "latinum", name: "Concentrated Latinum Planner", url: HUB + "stfc-latinum-planner/" },
    { key: "at", name: "Alliance Tournament Optimizer", url: HUB + "stfc-alliance-tournament-optimizer/" },
    { key: "at", name: "Alliance Tournament Optimizer", url: HUB + "stfc-alliance-tournament-optimizer/" },
    { key: "daily", name: "Daily Loop Triage (20-Min Routine)", url: HUB + "stfc-daily-triage/" }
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
