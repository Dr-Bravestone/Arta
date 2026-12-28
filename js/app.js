/* =====================================================================
   APPLICATION CONTROLLER — No Home For A Stranger (Nod-Krai Moonlit)
   Render dinamis dari window.NHFAS_DATA, localStorage aman, Export/Import
   JSON, Chapter Status Tracker, Beat Scratchpad + Detektor Kata Jangkar,
   Focus Timer (Web Audio API), Command Palette (Ctrl+K), fase bulan
   dinamis, circadian sky, aurora/meteor langka, typewriter & lore
   Columbina, serta percikan partikel ceklis.
   ===================================================================== */
(function () {
  "use strict";

  const DATA = window.NHFAS_DATA;
  const KEYS = DATA.STORAGE_KEYS;
  const DEFAULT_TITLE = document.title;
  const STATUS_ORDER = ["Beat", "Draft", "Revised", "Synced"];

  /* Status Runtime */
  const runtime = {
    activeTab: "workflow",
    activeCycleId: "cycle-1",
    activeScriptCat: "all",
    activeTrackerFilter: "all",
    pendingImportData: null,
    confirmCallback: null,
    assetStatus: {},
    whisperIdx: -1,
    lastLoreIdx: -1,
    lastRetconHintAt: 0,
    typeTimer: null,
    isTyping: false,
    currentFullText: "",
    meteorTimeout: null,
    audioCtx: null,
    timerInterval: null,
    timerRunning: false,
    timerMode: "focus",
    timerPresetMinutes: 25,
    timerRemainingSec: 25 * 60,
    timerMuted: false,
    cmdkItems: [],
    cmdkSelected: 0,
    allStepIds: []
  };

  /* Inisialisasi status awal 8 aset */
  runtime.assetStatus.columbina = {
    label: DATA.COLUMBINA_ASSET.label,
    state: "loading",
    source: "Memeriksa ./assets/..."
  };
  DATA.ELEMENTS.forEach(el => {
    runtime.assetStatus[el.key] = {
      label: el.file,
      state: "loading",
      source: "Memeriksa ./assets/..."
    };
  });

  /* =====================================================================
     UTILITAS UMUM & PENYIMPANAN AMAN
     ===================================================================== */
  function escHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function svgIcon(id, cls = "ico") {
    return `<svg class="${cls}" aria-hidden="true"><use href="#${id}" /></svg>`;
  }

  function readStorageJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeStorageJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      showToast("Penyimpanan browser penuh atau diblokir.");
    }
  }

  function readStorageText(key, fallback = "") {
    try {
      const v = localStorage.getItem(key);
      return v !== null ? v : fallback;
    } catch {
      return fallback;
    }
  }

  function writeStorageText(key, value) {
    try {
      localStorage.setItem(key, String(value));
    } catch {
      /* abaikan error kuota */
    }
  }

  function prefersReducedMotion() {
    return (
      document.body.classList.contains("reduce-motion") ||
      (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    );
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  /* Salin clipboard yang aman di iFrame maupun HTTPS */
  function copyText(str, okMessage = "Tersalin ke clipboard.") {
    const ta = document.createElement("textarea");
    ta.value = String(str ?? "");
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-9999px";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try {
      const ok = document.execCommand("copy");
      if (ok) {
        showToast(okMessage);
        return true;
      }
    } catch {
      /* lanjut ke fallback */
    } finally {
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(String(str ?? "")).then(
        () => showToast(okMessage),
        () => showToast("Gagal menyalin otomatis. Salin secara manual.")
      );
      return true;
    }
    showToast("Gagal menyalin otomatis.");
    return false;
  }

  /* =====================================================================
     MODAL KONFIRMASI KUSTOM (Pengganti confirm()/alert())
     ===================================================================== */
  function openConfirmModal({ title, message, confirmLabel = "Lanjut", danger = true, onConfirm }) {
    const modal = document.getElementById("confirmModal");
    const titleEl = document.getElementById("confirmModalTitle");
    const msgEl = document.getElementById("confirmModalMessage");
    const proceedBtn = document.getElementById("confirmProceedBtn");
    if (!modal || !titleEl || !msgEl || !proceedBtn) return;

    titleEl.textContent = title;
    msgEl.textContent = message;
    proceedBtn.textContent = confirmLabel;
    proceedBtn.className = danger ? "btn danger" : "btn primary";
    runtime.confirmCallback = typeof onConfirm === "function" ? onConfirm : null;
    modal.hidden = false;
    proceedBtn.focus();
  }

  function closeConfirmModal() {
    const modal = document.getElementById("confirmModal");
    if (modal) modal.hidden = true;
    runtime.confirmCallback = null;
  }

  /* =====================================================================
     RONA LANGIT CIRCADIAN (Berdasarkan jam lokal)
     ===================================================================== */
  function applyCircadianTheme() {
    const hour = new Date().getHours();
    const phase =
      DATA.CIRCADIAN_PHASES.find(p => hour >= p.start && hour <= p.end) ||
      DATA.CIRCADIAN_PHASES[DATA.CIRCADIAN_PHASES.length - 1];
    document.documentElement.setAttribute("data-circadian", phase.key);
    const label = document.getElementById("circadianLabel");
    if (label) label.textContent = phase.label;
    return phase;
  }

  /* =====================================================================
     METEOR LANGKA (16–38 detik, nonaktif saat tab hidden / reduce-motion)
     ===================================================================== */
  function scheduleNextMeteor() {
    clearTimeout(runtime.meteorTimeout);
    const delay = 16000 + Math.floor(Math.random() * 22000);
    runtime.meteorTimeout = setTimeout(() => {
      if (!document.hidden && !prefersReducedMotion()) {
        spawnMeteor();
      }
      scheduleNextMeteor();
    }, delay);
  }

  function spawnMeteor() {
    const layer = document.getElementById("meteorLayer");
    if (!layer) return;
    const streak = document.createElement("div");
    streak.className = "meteor-streak";
    streak.style.top = `${6 + Math.random() * 26}vh`;
    streak.style.right = `${-6 + Math.random() * 34}vw`;
    layer.appendChild(streak);
    streak.addEventListener("animationend", () => streak.remove(), { once: true });
    setTimeout(() => streak.remove(), 1600);
  }

  /* =====================================================================
     FASE BULAN DINAMIS (0% sabit tipis → 50% setengah → 100% purnama)
     ===================================================================== */
  function updateMoonPhase(progressFraction) {
    const litPath = document.getElementById("moonLitPath");
    const glow = document.getElementById("moonGlowCircle");
    if (!litPath) return;

    const p = Math.max(0, Math.min(1, progressFraction));
    const cx = 170;
    const cy = 170;
    const r = 72;
    /* Petakan 0% → 14% sabit tipis, 50% → 57% sekitar setengah, 100% → 100% purnama penuh */
    let f = 0.14 + 0.86 * p;
    if (Math.abs(p - 0.5) < 0.04) f = 0.5;
    if (p >= 0.999) f = 1;

    const topY = cy - r;
    const botY = cy + r;
    const rx = Math.abs(r * (1 - 2 * f));
    const sweepTerminator = f < 0.5 ? 1 : 0;

    let d;
    if (Math.abs(f - 0.5) < 0.004) {
      d = `M ${cx} ${topY} A ${r} ${r} 0 0 0 ${cx} ${botY} L ${cx} ${topY} Z`;
    } else {
      d = `M ${cx} ${topY} A ${r} ${r} 0 0 0 ${cx} ${botY} A ${rx.toFixed(2)} ${r} 0 0 ${sweepTerminator} ${cx} ${topY} Z`;
    }
    litPath.setAttribute("d", d);

    if (glow) {
      glow.setAttribute("opacity", (0.34 + 0.54 * p).toFixed(2));
    }
  }

  /* =====================================================================
     PERCIKAN PARTIKEL MIKRO SAAT MENCENTANG CEKLIS
     ===================================================================== */
  function spawnCheckBurst(checkboxEl, color, isHumanGate) {
    if (!checkboxEl || prefersReducedMotion()) return;
    const layer = document.getElementById("sparkLayer");
    if (!layer) return;

    const rect = checkboxEl.getBoundingClientRect();
    const ox = rect.left + rect.width / 2;
    const oy = rect.top + rect.height / 2;
    const count = isHumanGate ? 18 : 10;

    for (let i = 0; i < count; i++) {
      const p = document.createElement("span");
      p.className = "spark-particle" + (isHumanGate || i % 3 === 0 ? " diamond" : "");
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const dist = (isHumanGate ? 28 : 18) + Math.random() * (isHumanGate ? 42 : 24);
      const tx = Math.cos(angle) * dist;
      const ty = Math.sin(angle) * dist;
      const sz = isHumanGate ? 4 + Math.random() * 4 : 3.5 + Math.random() * 3;
      const spColor = isHumanGate && i % 2 === 0 ? "#e7ccd6" : (color || "#d8e4f5");

      p.style.left = `${ox}px`;
      p.style.top = `${oy}px`;
      p.style.setProperty("--tx", `${tx.toFixed(1)}px`);
      p.style.setProperty("--ty", `${ty.toFixed(1)}px`);
      p.style.setProperty("--sz", `${sz.toFixed(1)}px`);
      p.style.setProperty("--sp-color", spColor);
      p.style.setProperty("--dur", `${(isHumanGate ? 720 : 540) + Math.random() * 180}ms`);
      p.style.setProperty("--rot", `${Math.floor(Math.random() * 90)}deg`);
      layer.appendChild(p);
      p.addEventListener("animationend", () => p.remove(), { once: true });
      setTimeout(() => p.remove(), 1100);
    }
  }

  /* =====================================================================
     CHIBI COLUMBINA — TYPEWRITER, LORE ACAK & REAKSI KONTEKSTUAL
     ===================================================================== */
  function setColumbinaMessage(text) {
    const textEl = document.getElementById("columbinaBubbleText");
    const cursorEl = document.querySelector("#columbinaBubble .type-cursor");
    if (!textEl) return;

    clearInterval(runtime.typeTimer);
    runtime.currentFullText = String(text || "");

    if (prefersReducedMotion()) {
      textEl.textContent = runtime.currentFullText;
      runtime.isTyping = false;
      if (cursorEl) cursorEl.classList.add("idle");
      return;
    }

    textEl.textContent = "";
    runtime.isTyping = true;
    if (cursorEl) cursorEl.classList.remove("idle");

    let idx = 0;
    const chars = Array.from(runtime.currentFullText);
    runtime.typeTimer = setInterval(() => {
      idx += 1;
      textEl.textContent = chars.slice(0, idx).join("");
      if (idx >= chars.length) {
        clearInterval(runtime.typeTimer);
        runtime.isTyping = false;
        if (cursorEl) cursorEl.classList.add("idle");
      }
    }, 22);
  }

  function finishTypingImmediately() {
    const textEl = document.getElementById("columbinaBubbleText");
    const cursorEl = document.querySelector("#columbinaBubble .type-cursor");
    if (!textEl || !runtime.isTyping) return false;
    clearInterval(runtime.typeTimer);
    textEl.textContent = runtime.currentFullText;
    runtime.isTyping = false;
    if (cursorEl) cursorEl.classList.add("idle");
    return true;
  }

  function nextWhisper() {
    runtime.whisperIdx = (runtime.whisperIdx + 1) % DATA.WHISPERS.length;
    setColumbinaMessage(DATA.WHISPERS[runtime.whisperIdx]);
  }

  function showRandomLore() {
    const facts = DATA.LORE_FACTS;
    if (!facts || !facts.length) return;
    let pick = Math.floor(Math.random() * facts.length);
    if (facts.length > 1 && pick === runtime.lastLoreIdx) {
      pick = (pick + 1 + Math.floor(Math.random() * (facts.length - 1))) % facts.length;
    }
    runtime.lastLoreIdx = pick;
    setColumbinaMessage(`Lore (${pick + 1}/${facts.length}): ${facts[pick]}`);
  }

  function handleBubbleClick() {
    if (finishTypingImmediately()) return;
    nextWhisper();
  }

  function triggerRetconCaution() {
    const now = Date.now();
    if (now - runtime.lastRetconHintAt < 8000) return;
    runtime.lastRetconHintAt = now;
    setColumbinaMessage(DATA.CONTEXTUAL_LINES.retconCaution);
  }

  function initColumbinaImage() {
    const img = document.getElementById("columbinaImg");
    const fallback = document.getElementById("columbinaFallback");
    if (!img || !fallback) return;

    let triedFallbackJpg = false;
    img.addEventListener("load", () => {
      img.hidden = false;
      fallback.hidden = true;
      updateAssetStatus("columbina", "ok", img.getAttribute("src") || "");
    });
    img.addEventListener("error", () => {
      if (!triedFallbackJpg) {
        triedFallbackJpg = true;
        img.src = DATA.COLUMBINA_ASSET.fallback;
        return;
      }
      img.hidden = true;
      fallback.hidden = false;
      updateAssetStatus("columbina", "missing", "");
    });

    /* Terapkan ulang src untuk memastikan event load/error selalu tertangkap */
    img.src = DATA.COLUMBINA_ASSET.primary;
  }

  function previewPickedGif(evt) {
    const file = evt.target.files && evt.target.files[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = document.getElementById("columbinaImg");
    const fallback = document.getElementById("columbinaFallback");
    if (!img || !fallback) return;
    img.src = url;
    img.hidden = false;
    fallback.hidden = true;
    updateAssetStatus("columbina", "ok", "blob:");
    showToast("Chibi Columbina dimuat sementara untuk sesi ini.");
    evt.target.value = "";
  }

  function applyColumbinaMode(mode) {
    const stage = document.getElementById("columbinaStage");
    const label = document.getElementById("columbinaModeLabel");
    if (!stage || !label) return;
    stage.classList.remove("sticker-mode", "screen-mode");
    if (mode === "sticker") {
      stage.classList.add("sticker-mode");
      label.textContent = "Stiker";
    } else if (mode === "screen") {
      stage.classList.add("screen-mode");
      label.textContent = "Screen";
    } else {
      label.textContent = "Transparan";
    }
  }

  function cycleColumbinaMode() {
    const stage = document.getElementById("columbinaStage");
    if (!stage) return;
    let next = "transparent";
    if (!stage.classList.contains("screen-mode") && !stage.classList.contains("sticker-mode")) {
      next = "screen";
    } else if (stage.classList.contains("screen-mode")) {
      next = "sticker";
    }
    applyColumbinaMode(next);
    writeStorageText(KEYS.COLUMBINA_MODE, next);
  }

  /* =====================================================================
     CEK STATUS ASET ./assets/ & HIDRASI IKON 7 ELEMEN
     ===================================================================== */
  function updateAssetStatus(key, state, src) {
    if (!runtime.assetStatus[key]) return;
    runtime.assetStatus[key].state = state;
    if (state === "ok") {
      if (src && src.startsWith("blob:")) runtime.assetStatus[key].source = "Dipilih manual (sementara)";
      else if (src && src.includes(".jpg") && key === "columbina") runtime.assetStatus[key].source = "Fallback ./assets/Chibi_Columbina.jpg";
      else runtime.assetStatus[key].source = "Termuat dari ./assets/";
    } else if (state === "fallback") {
      runtime.assetStatus[key].source = "Fallback SVG monoline";
    } else if (state === "missing") {
      runtime.assetStatus[key].source = "Belum ada di ./assets/";
    } else {
      runtime.assetStatus[key].source = "Memeriksa ./assets/...";
    }
    renderAssetStatusGrid();
  }

  function renderAssetStatusGrid() {
    const grid = document.getElementById("assetStatusGrid");
    if (!grid) return;
    const keys = ["columbina", ...DATA.ELEMENTS.map(e => e.key)];
    grid.innerHTML = keys
      .map(k => {
        const info = runtime.assetStatus[k];
        const dotCls =
          info.state === "ok"
            ? "ok"
            : info.state === "fallback"
            ? "fallback"
            : info.state === "missing"
            ? "missing"
            : "";
        return `
          <div class="asset-chip" title="${escHtml(info.label + " — " + info.source)}">
            <span class="asset-dot ${dotCls}"></span>
            <div style="min-width:0; flex:1;">
              <div class="asset-name">${escHtml(info.label)}</div>
              <div class="asset-state">${escHtml(info.source)}</div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function mountFallbackSvg(container, elKey) {
    container.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#svg-el-${escHtml(elKey)}" /></svg>`;
  }

  function hydrateElementAssets() {
    DATA.ELEMENTS.forEach(el => {
      /* Render fallback SVG monoline dulu agar tidak berkedip kosong */
      document.querySelectorAll(`[data-el-crest="${el.key}"], [data-el-icon="${el.key}"]`).forEach(n => {
        mountFallbackSvg(n, el.key);
      });

      const exactUrl = `./assets/${el.file}`;
      const probe = new Image();
      probe.onload = () => {
        updateAssetStatus(el.key, "ok", exactUrl);
        document.querySelectorAll(`[data-el-crest="${el.key}"], [data-el-icon="${el.key}"]`).forEach(n => {
          const img = document.createElement("img");
          img.src = exactUrl;
          img.alt = `Elemen ${el.label}`;
          img.loading = "lazy";
          if (el.blackBg) img.classList.add("blend-black-bg");
          n.innerHTML = "";
          n.appendChild(img);
        });
      };
      probe.onerror = () => {
        updateAssetStatus(el.key, "fallback", "");
      };
      probe.src = exactUrl;
    });
  }

  function recheckAllAssets() {
    updateAssetStatus("columbina", "loading", "");
    DATA.ELEMENTS.forEach(el => updateAssetStatus(el.key, "loading", ""));
    const colImg = document.getElementById("columbinaImg");
    if (colImg) colImg.src = `${DATA.COLUMBINA_ASSET.primary}?t=${Date.now()}`;
    hydrateElementAssets();
    showToast("Memeriksa ulang 8 aset dari ./assets/...");
  }

  /* =====================================================================
     RENDER DINAMIS DARI js/data.js
     ===================================================================== */
  function renderHierarchy() {
    const ul = document.getElementById("hierarchyList");
    if (!ul) return;
    ul.innerHTML = DATA.HIERARCHY.map(
      (item, idx) => `<li><span class="h-num">${idx + 1}</span><span>${item}</span></li>`
    ).join("");
  }

  function renderFlowRibbon() {
    const ribbon = document.getElementById("flowRibbon");
    if (!ribbon) return;
    ribbon.innerHTML = DATA.CYCLES.map((cycle, idx) => {
      const sep =
        idx < DATA.CYCLES.length - 1
          ? `<span class="flow-arrow" aria-hidden="true">${idx === DATA.CYCLES.length - 2 ? "" : svgIcon("ico-arrow-right", "ico xs")}</span>`
          : "";
      return `
        <button type="button" class="flow-node el-${cycle.elKey}" data-jump-cycle="${cycle.id}" id="flow-${cycle.id}">
          <span class="flow-mini-icon" data-el-icon="${cycle.elKey}"></span>
          <span>${cycle.flowLabel}</span>
          <span class="flow-cnt" id="fcnt-${cycle.id}">0/${cycle.steps.length}</span>
        </button>
        ${sep}
      `;
    }).join("");
  }

  function renderCycles() {
    const container = document.getElementById("cyclesContainer");
    if (!container) return;
    runtime.allStepIds = [];

    container.innerHTML = DATA.CYCLES.map(cycle => {
      const stepsHtml = cycle.steps
        .map(step => {
          runtime.allStepIds.push({ ...step, cycleId: cycle.id, elKey: cycle.elKey, cycleTitle: cycle.flowLabel });
          const cls =
            step.kind === "warn"
              ? "step-item warn-step"
              : step.kind === "human-gate"
              ? "step-item human-gate"
              : "step-item";
          const badgeHtml = step.badge
            ? `<span class="pill mini ${step.badge.tone || ""}">${step.badge.tone === "rose" ? svgIcon("ico-shield", "ico xs") : ""} ${escHtml(step.badge.text)}</span>`
            : "";
          const cmdsHtml =
            step.commands && step.commands.length
              ? `<div class="cmd-inline">${step.commands
                  .map(
                    c =>
                      `<code class="inline">${escHtml(c)}</code><button type="button" class="btn sm" data-action="copy-text" data-copy-value="${escHtml(c)}">${svgIcon("ico-copy", "ico xs")} Salin</button>`
                  )
                  .join("")}</div>`
              : "";
          return `
            <li class="${cls}" data-step="${step.id}">
              <input type="checkbox" class="step-check" id="${step.id}" data-cycle-id="${cycle.id}" data-el-key="${cycle.elKey}" data-human-gate="${step.kind === "human-gate" ? "1" : "0"}" />
              <div class="step-content">
                <div class="step-title"><span>${step.title}</span>${badgeHtml}</div>
                <p class="step-desc">${step.desc}</p>
                ${cmdsHtml}
              </div>
            </li>
          `;
        })
        .join("");

      const calloutHtml = cycle.callout
        ? `<div class="callout ${cycle.callout.tone || ""}">${cycle.callout.html}</div>`
        : "";
      const metaBadgeHtml = cycle.metaBadge
        ? `<span class="pill mini ${cycle.metaTone || ""}">${escHtml(cycle.metaBadge)}</span>`
        : "";

      return `
        <article class="cycle-card el-${cycle.elKey}${cycle.defaultCollapsed ? " collapsed" : ""}" id="${cycle.id}">
          <button type="button" class="cycle-header" data-toggle-cycle="${cycle.id}" aria-expanded="${cycle.defaultCollapsed ? "false" : "true"}">
            <div class="cycle-head-main">
              <div class="el-crest" data-el-crest="${cycle.elKey}" title="Elemen ${escHtml(cycle.elKey)}"></div>
              <div class="cycle-head-left">
                <div class="cycle-head-title">
                  <span>${cycle.title}</span>
                  <span class="pill el-pill">${cycle.elBadge}</span>
                  ${metaBadgeHtml}
                </div>
                <div class="cycle-head-sub">${cycle.subtitle}</div>
              </div>
            </div>
            <div class="cycle-head-right">
              <div class="mini-progress-wrap">
                <span class="cycle-count" id="cnt-${cycle.id}">0/${cycle.steps.length}</span>
                <span class="cycle-mini-bar"><span class="cycle-mini-fill" id="bar-${cycle.id}"></span></span>
              </div>
              <span class="chevron">${svgIcon("ico-chevron", "ico")}</span>
            </div>
          </button>
          <div class="cycle-body">
            <div class="cycle-toolbar">
              <span class="el-tagline">${cycle.tagline}</span>
              <button type="button" class="btn sm" data-action="reset-cycle" data-cycle-id="${cycle.id}">${svgIcon("ico-refresh", "ico xs")} ${escHtml(cycle.resetLabel)}</button>
            </div>
            <ul class="step-list">${stepsHtml}</ul>
            ${calloutHtml}
          </div>
        </article>
      `;
    }).join("");
  }

  function renderQuickCards() {
    const grid = document.getElementById("quickCardsGrid");
    if (!grid) return;
    grid.innerHTML = DATA.QUICK_CARDS.map(
      c => `
        <div class="quick-card searchable">
          <h3><span>${escHtml(c.title)}</span><span class="pill el-pill el-${c.elKey}">${escHtml(c.badge)}</span></h3>
          <ol class="quick-steps">${c.steps.map(s => `<li>${s}</li>`).join("")}</ol>
        </div>
      `
    ).join("");

    const psEl = document.getElementById("psCopyAll");
    if (psEl) psEl.textContent = DATA.PROJECT_PATHS.psCopyAssets;
  }

  function renderScriptsTable() {
    const tbody = document.getElementById("scriptsTableBody");
    if (!tbody) return;
    tbody.innerHTML = DATA.SCRIPTS_DATA.map(
      row => `
        <tr data-cat="${row.cat}" class="searchable">
          <td>${row.file}</td>
          <td><span class="pill mini ${row.tone}">${escHtml(row.status)}</span></td>
          <td>${row.when}</td>
          <td>${row.role}</td>
        </tr>
      `
    ).join("");
  }

  function renderMaintenanceCommands() {
    const wrap = document.getElementById("maintenanceCmdList");
    if (!wrap) return;
    wrap.innerHTML = DATA.MAINTENANCE_COMMANDS.map(
      c => `
        <div class="code-row">
          <div class="cmd-meta">
            <span class="cmd-label">${escHtml(c.label)}</span>
            <code>${escHtml(c.cmd)}</code>
          </div>
          <button type="button" class="btn sm ${c.tone}" data-action="copy-text" data-copy-value="${escHtml(c.cmd)}">${svgIcon("ico-copy", "ico xs")} Salin</button>
        </div>
      `
    ).join("");
  }

  function renderBeatModesAndTemplates() {
    const grid = document.getElementById("beatModesGrid");
    if (grid) {
      grid.innerHTML = DATA.BEAT_MODES.map(
        m => `
          <div class="mode-card searchable">
            <div class="mode-card-top">
              <span class="mode-card-name">${escHtml(m.name)}</span>
              <span class="pill mini ${m.tone === "neutral" ? "" : m.tone}">${escHtml(m.short)}</span>
            </div>
            <p class="mode-card-desc">${escHtml(m.desc)}</p>
            <div class="mode-card-foot">
              <button type="button" class="btn sm primary" data-action="copy-text" data-copy-value="${escHtml(m.name)}">${svgIcon("ico-copy", "ico xs")} Salin Nama Template</button>
            </div>
          </div>
        `
      ).join("");
    }

    const modeSelect = document.getElementById("cfMode");
    if (modeSelect) {
      modeSelect.innerHTML = DATA.BEAT_MODES.map(
        m => `<option value="${escHtml(m.name)}">${escHtml(m.name)}</option>`
      ).join("");
    }

    const tplArc = document.getElementById("tplArc");
    const tplScene = document.getElementById("tplScene");
    const tplCaraA = document.getElementById("tplCaraA");
    if (tplArc) tplArc.textContent = DATA.TEMPLATES.arcOverview;
    if (tplScene) tplScene.textContent = DATA.TEMPLATES.sceneBlueprint;
    if (tplCaraA) tplCaraA.textContent = DATA.TEMPLATES.caraA;
  }

  /* =====================================================================
     CHECKLIST, PROGRES, FLOW RIBBON & ACCORDION
     ===================================================================== */
  function loadChecklistState() {
    const data = readStorageJson(KEYS.STATE, {});
    return data && typeof data === "object" ? data : {};
  }

  function refreshChecklistUI() {
    const state = loadChecklistState();
    let total = 0;
    let done = 0;

    DATA.CYCLES.forEach(cycle => {
      const card = document.getElementById(cycle.id);
      if (!card) return;
      let ct = 0;
      let cd = 0;
      cycle.steps.forEach(step => {
        const cb = document.getElementById(step.id);
        if (!cb) return;
        ct += 1;
        total += 1;
        const checked = !!state[step.id];
        cb.checked = checked;
        if (checked) {
          cd += 1;
          done += 1;
        }
        const li = cb.closest(".step-item");
        if (li) li.classList.toggle("done", checked);
      });

      const badge = document.getElementById(`cnt-${cycle.id}`);
      const bar = document.getElementById(`bar-${cycle.id}`);
      const flowNode = document.getElementById(`flow-${cycle.id}`);
      const flowCnt = document.getElementById(`fcnt-${cycle.id}`);
      const pctCycle = ct ? Math.round((cd / ct) * 100) : 0;

      if (badge) badge.textContent = `${cd}/${ct}`;
      if (bar) bar.style.width = `${pctCycle}%`;
      if (flowCnt) flowCnt.textContent = `${cd}/${ct}`;
      if (flowNode) {
        flowNode.classList.toggle("is-done", ct > 0 && cd === ct);
        flowNode.classList.toggle("is-active", !card.classList.contains("collapsed") && runtime.activeCycleId === cycle.id);
      }
    });

    const frac = total ? done / total : 0;
    const pct = Math.round(frac * 100);
    const gText = document.getElementById("globalProgressText");
    const gBar = document.getElementById("globalProgressBar");
    if (gText) gText.textContent = `${done} / ${total} (${pct}%)`;
    if (gBar) gBar.style.width = `${pct}%`;

    updateMoonPhase(frac);
  }

  function toggleCycle(cycleId, forceOpen) {
    const card = document.getElementById(cycleId);
    if (!card) return;
    const shouldCollapse =
      typeof forceOpen === "boolean" ? !forceOpen : !card.classList.contains("collapsed");
    card.classList.toggle("collapsed", shouldCollapse);
    const header = card.querySelector(".cycle-header");
    if (header) header.setAttribute("aria-expanded", String(!shouldCollapse));
    if (!shouldCollapse) {
      runtime.activeCycleId = cycleId;
      if (cycleId === "cycle-retcon") triggerRetconCaution();
    }
    syncFlowRibbonHighlight();
  }

  function syncFlowRibbonHighlight() {
    DATA.CYCLES.forEach(c => {
      const node = document.getElementById(`flow-${c.id}`);
      const card = document.getElementById(c.id);
      if (!node || !card) return;
      node.classList.toggle("is-active", !card.classList.contains("collapsed") && runtime.activeCycleId === c.id);
    });
  }

  function expandAllCycles(expand) {
    DATA.CYCLES.forEach(c => toggleCycle(c.id, expand));
  }

  function jumpToCycle(cycleId, stepIdToHighlight) {
    switchTab("workflow");
    const card = document.getElementById(cycleId);
    if (!card) return;
    toggleCycle(cycleId, true);
    const target = stepIdToHighlight ? document.querySelector(`[data-step="${stepIdToHighlight}"]`) : card;
    if (target) {
      target.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "center" });
      target.classList.remove("flash-step");
      void target.offsetWidth;
      target.classList.add("flash-step");
    }
  }

  function resetCycle(cycleId) {
    const cycle = DATA.CYCLES.find(c => c.id === cycleId);
    if (!cycle) return;
    openConfirmModal({
      title: `Reset ${cycle.flowLabel}?`,
      message: `Seluruh tanda centang pada bagian "${cycle.flowLabel}" akan dikosongkan.`,
      confirmLabel: "Reset Bagian",
      danger: true,
      onConfirm: () => {
        const state = loadChecklistState();
        cycle.steps.forEach(s => {
          delete state[s.id];
        });
        writeStorageJson(KEYS.STATE, state);
        refreshChecklistUI();
        showToast(`Ceklis ${cycle.flowLabel} di-reset.`);
      }
    });
  }

  function openResetAllModal() {
    openConfirmModal({
      title: "Reset seluruh progres ceklis?",
      message: "Semua 35 tanda centang dari Tahap 0 hingga Darurat Retcon akan dikosongkan. Catatan sesi, Chapter Tracker, dan Scratchpad tetap aman.",
      confirmLabel: "Ya, Reset Semua",
      danger: true,
      onConfirm: () => {
        writeStorageJson(KEYS.STATE, {});
        refreshChecklistUI();
        showToast("Seluruh progres ceklis berhasil di-reset.");
      }
    });
  }

  /* =====================================================================
     NAVIGASI TAB, SEARCH & FILTER SKRIP
     ===================================================================== */
  function switchTab(name) {
    runtime.activeTab = name;
    document.querySelectorAll(".tabs-track .tab").forEach(btn => {
      const active = btn.dataset.tab === name;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll(".tab-panel").forEach(panel => {
      panel.classList.toggle("active", panel.id === `tab-${name}`);
    });
    handleSearch(document.getElementById("searchInput")?.value || "");
  }

  function handleSearch(raw) {
    const q = (raw || "").trim().toLowerCase();
    const clearBtn = document.getElementById("searchClear");
    if (clearBtn) clearBtn.hidden = !q;

    document.querySelectorAll("#tab-workflow .cycle-card").forEach(card => {
      let anyVisible = false;
      card.querySelectorAll(".step-item").forEach(item => {
        const hit = !q || item.innerText.toLowerCase().includes(q);
        item.classList.toggle("hidden-by-search", !hit);
        if (hit) anyVisible = true;
      });
      const headHit = card.querySelector(".cycle-header")?.innerText.toLowerCase().includes(q);
      card.classList.toggle("hidden-by-search", Boolean(q && !anyVisible && !headHit));
      if (q && (anyVisible || headHit)) {
        card.classList.remove("collapsed");
      }
    });

    document.querySelectorAll(".searchable").forEach(el => {
      if (el.tagName === "TR") {
        const catOk = runtime.activeScriptCat === "all" || el.dataset.cat === runtime.activeScriptCat;
        const qOk = !q || el.innerText.toLowerCase().includes(q);
        el.style.display = catOk && qOk ? "" : "none";
      } else {
        const hit = !q || el.innerText.toLowerCase().includes(q);
        el.classList.toggle("hidden-by-search", !hit);
      }
    });
  }

  /* =====================================================================
     GENERATOR PERINTAH POWERSHELL DINAMIS
     ===================================================================== */
  function updateCommands() {
    const chap = (document.getElementById("chapInput")?.value || "01").trim();
    const scene = (document.getElementById("sceneInput")?.value || `${chap}-01`).trim();
    const recent = Math.max(1, parseInt(document.getElementById("recentInput")?.value || "5", 10));
    const minW = Math.max(10, parseInt(document.getElementById("minWordsInput")?.value || "50", 10));

    const cmds = [
      { label: "Uji Director + beat dari clipboard (paksa panggil LLM Director)", cmd: `py story_memory.py director --target ${scene} --beat-clipboard --force-director --clipboard` },
      { label: `Sinkron delta < Bab ${chap} & salin jembatan + penutup "="`, cmd: `py scene_delta_log.py --before ${chap} --clipboard` },
      { label: `Salin ulang jembatan < Bab ${chap} dari cache (0 token API)`, cmd: `py scene_delta_log.py --before ${chap} --cached --clipboard` },
      { label: "Ubah jumlah rekap adegan terakhir pada jembatan (rebuild 0 token)", cmd: `py scene_delta_log.py --recent ${recent} --rebuild-only` },
      { label: `Kemas prosa penuh Bab ${chap} sebelum ${scene} (0 token API)`, cmd: `py chapter_packer.py --before ${scene} --clipboard` },
      { label: `Dry-run cek urutan file & token Bab ${chap}`, cmd: `py chapter_packer.py --chapter ${chap} --dry-run` },
      { label: `Kemas Bab ${chap} dengan batas minimal kata lebih rendah`, cmd: `py chapter_packer.py --chapter ${chap} --min-words ${minW}` }
    ];

    const wrap = document.getElementById("cmdList");
    if (!wrap) return;
    wrap.innerHTML = cmds
      .map(
        c => `
          <div class="code-row">
            <div class="cmd-meta">
              <span class="cmd-label">${escHtml(c.label)}</span>
              <code>${escHtml(c.cmd)}</code>
            </div>
            <button type="button" class="btn sm primary" data-action="copy-text" data-copy-value="${escHtml(c.cmd)}">${svgIcon("ico-copy", "ico xs")} Salin</button>
          </div>
        `
      )
      .join("");
  }

  /* =====================================================================
     EXPORT & IMPORT JSON (Backup / Pulihkan Seluruh Kunci localStorage)
     ===================================================================== */
  function exportJsonBackup() {
    const today = new Date().toISOString().slice(0, 10);
    const payload = {
      app: "nhfas-pipeline-nod-krai",
      schemaVersion: DATA.SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      data: {
        [KEYS.STATE]: readStorageJson(KEYS.STATE, {}),
        [KEYS.NOTE]: readStorageText(KEYS.NOTE, ""),
        [KEYS.MOTION]: readStorageText(KEYS.MOTION, "0"),
        [KEYS.COLUMBINA_MODE]: readStorageText(KEYS.COLUMBINA_MODE, "transparent"),
        [KEYS.CHAPTERS]: readStorageJson(KEYS.CHAPTERS, []),
        [KEYS.SCRATCHPAD]: readStorageText(KEYS.SCRATCHPAD, ""),
        [KEYS.TIMER]: readStorageJson(KEYS.TIMER, { preset: 25, mode: "focus", muted: false })
      }
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nhfas-pipeline-backup-${today}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(`Backup diunduh: nhfas-pipeline-backup-${today}.json`);
  }

  function handleImportFile(evt) {
    const file = evt.target.files && evt.target.files[0];
    evt.target.value = "";
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ""));
        if (!parsed || typeof parsed !== "object" || !parsed.data || typeof parsed.data !== "object") {
          throw new Error("Struktur JSON tidak memiliki objek 'data' yang valid.");
        }
        const allowedKeys = Object.values(KEYS);
        const foundKeys = allowedKeys.filter(k => Object.prototype.hasOwnProperty.call(parsed.data, k));
        if (!foundKeys.length) {
          throw new Error("Tidak ada kunci data pipeline NHFAS yang dikenali.");
        }
        runtime.pendingImportData = parsed.data;
        const info = document.getElementById("importModalInfo");
        if (info) {
          const checkCount = parsed.data[KEYS.STATE]
            ? Object.values(parsed.data[KEYS.STATE]).filter(Boolean).length
            : 0;
          const chapterCount = Array.isArray(parsed.data[KEYS.CHAPTERS])
            ? parsed.data[KEYS.CHAPTERS].length
            : 0;
          info.textContent = `Versi skema: ${parsed.schemaVersion || "tidak diketahui"} | Waktu ekspor: ${parsed.exportedAt ? new Date(parsed.exportedAt).toLocaleString("id-ID") : "-"} | Ceklis aktif: ${checkCount} | Scene Tracker: ${chapterCount}.`;
        }
        document.getElementById("importModal").hidden = false;
      } catch (err) {
        openConfirmModal({
          title: "File backup tidak valid",
          message: `Gagal membaca file JSON: ${err.message || "format rusak"}.`,
          confirmLabel: "Mengerti",
          danger: false,
          onConfirm: () => {}
        });
      }
    };
    reader.onerror = () => showToast("Gagal membaca file dari perangkat.");
    reader.readAsText(file);
  }

  function applyImportData(strategy) {
    const incoming = runtime.pendingImportData;
    if (!incoming) return;

    if (strategy === "overwrite") {
      if (incoming[KEYS.STATE] && typeof incoming[KEYS.STATE] === "object") {
        writeStorageJson(KEYS.STATE, incoming[KEYS.STATE]);
      }
      if (typeof incoming[KEYS.NOTE] === "string") writeStorageText(KEYS.NOTE, incoming[KEYS.NOTE]);
      if (typeof incoming[KEYS.MOTION] === "string") writeStorageText(KEYS.MOTION, incoming[KEYS.MOTION]);
      if (typeof incoming[KEYS.COLUMBINA_MODE] === "string") writeStorageText(KEYS.COLUMBINA_MODE, incoming[KEYS.COLUMBINA_MODE]);
      if (Array.isArray(incoming[KEYS.CHAPTERS])) writeStorageJson(KEYS.CHAPTERS, incoming[KEYS.CHAPTERS]);
      if (typeof incoming[KEYS.SCRATCHPAD] === "string") writeStorageText(KEYS.SCRATCHPAD, incoming[KEYS.SCRATCHPAD]);
      if (incoming[KEYS.TIMER] && typeof incoming[KEYS.TIMER] === "object") writeStorageJson(KEYS.TIMER, incoming[KEYS.TIMER]);
    } else {
      /* Merge: gabungkan ceklis true, gabungkan tracker by code/id, isi field kosong saja */
      const mergedState = { ...loadChecklistState() };
      if (incoming[KEYS.STATE] && typeof incoming[KEYS.STATE] === "object") {
        Object.entries(incoming[KEYS.STATE]).forEach(([k, v]) => {
          if (v) mergedState[k] = true;
        });
      }
      writeStorageJson(KEYS.STATE, mergedState);

      if (!readStorageText(KEYS.NOTE) && typeof incoming[KEYS.NOTE] === "string") {
        writeStorageText(KEYS.NOTE, incoming[KEYS.NOTE]);
      }
      if (!readStorageText(KEYS.SCRATCHPAD) && typeof incoming[KEYS.SCRATCHPAD] === "string") {
        writeStorageText(KEYS.SCRATCHPAD, incoming[KEYS.SCRATCHPAD]);
      }

      const curChapters = loadChapters();
      const map = new Map(curChapters.map(c => [c.id, c]));
      const existingCodes = new Set(curChapters.map(c => String(c.code).toLowerCase()));
      if (Array.isArray(incoming[KEYS.CHAPTERS])) {
        incoming[KEYS.CHAPTERS].forEach(item => {
          if (!item || !item.code) return;
          if (!map.has(item.id) && !existingCodes.has(String(item.code).toLowerCase())) {
            map.set(item.id || `ch-${Date.now()}-${Math.random()}`, item);
          }
        });
      }
      saveChapters(Array.from(map.values()));
    }

    runtime.pendingImportData = null;
    document.getElementById("importModal").hidden = true;
    hydrateSavedPreferences();
    refreshChecklistUI();
    renderChapterTracker();
    updateScratchpadMetrics();
    showToast(strategy === "overwrite" ? "Backup diterapkan penuh (Overwrite)." : "Backup berhasil digabungkan (Merge).");
  }

  /* =====================================================================
     CHAPTER STATUS TRACKER (CRUD + Cycle Status + Filter + Summary)
     ===================================================================== */
  function loadChapters() {
    const arr = readStorageJson(KEYS.CHAPTERS, []);
    return Array.isArray(arr) ? arr : [];
  }

  function saveChapters(list) {
    writeStorageJson(KEYS.CHAPTERS, list);
  }

  function renderChapterTracker() {
    const list = loadChapters();
    const summaryEl = document.getElementById("trackerSummary");
    const listEl = document.getElementById("chapterTrackerList");
    if (!summaryEl || !listEl) return;

    const counts = { Beat: 0, Draft: 0, Revised: 0, Synced: 0 };
    list.forEach(item => {
      if (Object.prototype.hasOwnProperty.call(counts, item.status)) counts[item.status] += 1;
    });

    summaryEl.innerHTML = STATUS_ORDER.map(
      st => `
        <div class="stat-tile is-${st.toLowerCase()}">
          <span class="st-label">${st}</span>
          <span class="st-val">${counts[st]}</span>
        </div>
      `
    ).join("");

    const filtered =
      runtime.activeTrackerFilter === "all"
        ? list
        : list.filter(item => item.status === runtime.activeTrackerFilter);

    if (!filtered.length) {
      listEl.innerHTML = `
        <div class="tracker-empty">
          ${list.length ? "Tidak ada scene pada filter status ini." : "Belum ada target scene di Act aktif. Klik <strong>Tambah Scene</strong> untuk mulai memantau."}
        </div>
      `;
      return;
    }

    listEl.innerHTML = filtered
      .map(
        item => `
          <div class="chapter-item" data-chapter-id="${escHtml(item.id)}">
            <div class="chapter-top">
              <div class="chapter-title-wrap">
                <span class="chapter-code">${escHtml(item.code)}</span>
                <span class="chapter-name">${escHtml(item.title)}</span>
              </div>
              <div class="btn-row">
                <button type="button" class="btn sm icon-only" data-action="edit-chapter" data-id="${escHtml(item.id)}" title="Sunting scene">${svgIcon("ico-edit", "ico xs")}</button>
                <button type="button" class="btn sm icon-only rose" data-action="delete-chapter" data-id="${escHtml(item.id)}" title="Hapus scene">${svgIcon("ico-trash", "ico xs")}</button>
              </div>
            </div>
            <div class="chapter-meta">
              <span class="chapter-mode-tag">${escHtml(item.mode)}</span>
              <button type="button" class="status-cycle-btn st-${escHtml(item.status)}" data-action="cycle-chapter-status" data-id="${escHtml(item.id)}" title="Klik untuk ganti status berikutnya">
                ${svgIcon("ico-refresh", "ico xs")} ${escHtml(item.status)}
              </button>
            </div>
            ${item.note ? `<p class="chapter-note-text">${escHtml(item.note)}</p>` : ""}
          </div>
        `
      )
      .join("");
  }

  function openChapterModal(editId) {
    const modal = document.getElementById("chapterModal");
    const titleEl = document.getElementById("chapterModalTitle");
    const errEl = document.getElementById("chapterFormError");
    if (!modal || !titleEl) return;

    errEl.hidden = true;
    const list = loadChapters();
    const found = editId ? list.find(c => c.id === editId) : null;

    document.getElementById("cfId").value = found ? found.id : "";
    document.getElementById("cfCode").value = found ? found.code : "";
    document.getElementById("cfTitle").value = found ? found.title : "";
    document.getElementById("cfMode").value = found ? found.mode : DATA.BEAT_MODES[0].name;
    document.getElementById("cfStatus").value = found ? found.status : "Beat";
    document.getElementById("cfNote").value = found ? found.note || "" : "";

    titleEl.innerHTML = `${svgIcon("ico-compass", "ico")} ${found ? "Sunting Target Scene" : "Tambah Target Bab / Scene"}`;
    modal.hidden = false;
    document.getElementById("cfCode").focus();
  }

  function handleChapterSubmit(evt) {
    evt.preventDefault();
    const errEl = document.getElementById("chapterFormError");
    const id = document.getElementById("cfId").value.trim();
    const code = document.getElementById("cfCode").value.trim();
    const title = document.getElementById("cfTitle").value.trim();
    const mode = document.getElementById("cfMode").value;
    const status = document.getElementById("cfStatus").value;
    const note = document.getElementById("cfNote").value.trim();

    if (!code || !title) {
      errEl.textContent = "Kode scene dan judul singkat wajib diisi.";
      errEl.hidden = false;
      return;
    }

    const list = loadChapters();
    if (id) {
      const idx = list.findIndex(c => c.id === id);
      if (idx >= 0) list[idx] = { ...list[idx], code, title, mode, status, note };
    } else {
      list.push({ id: `ch-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`, code, title, mode, status, note });
    }
    saveChapters(list);
    document.getElementById("chapterModal").hidden = true;
    renderChapterTracker();
    showToast(id ? "Scene tracker diperbarui." : "Scene baru ditambahkan ke tracker.");
  }

  function cycleChapterStatus(id) {
    const list = loadChapters();
    const item = list.find(c => c.id === id);
    if (!item) return;
    const nextIdx = (STATUS_ORDER.indexOf(item.status) + 1) % STATUS_ORDER.length;
    item.status = STATUS_ORDER[nextIdx];
    saveChapters(list);
    renderChapterTracker();
    showToast(`${item.code} → ${item.status}`);
  }

  function deleteChapter(id) {
    const list = loadChapters();
    const item = list.find(c => c.id === id);
    if (!item) return;
    openConfirmModal({
      title: `Hapus ${item.code}?`,
      message: `Entri "${item.title}" akan dihapus dari Chapter Status Tracker.`,
      confirmLabel: "Hapus",
      danger: true,
      onConfirm: () => {
        saveChapters(list.filter(c => c.id !== id));
        renderChapterTracker();
        showToast("Entri scene dihapus.");
      }
    });
  }

  /* =====================================================================
     BEAT SCRATCHPAD MINI & DETEKTOR KATA JANGKAR (Non-Blocking)
     ===================================================================== */
  function detectUnanchoredNouns(rawText) {
    if (!rawText || !rawText.trim()) return { foundAnyNoun: false, unanchored: [] };

    /* Abaikan teks di dalam [[wikilink]] karena properti diambil dari kartu Codex */
    const cleaned = rawText.replace(/\[\[[^\]]*\]\]/g, " _WIKI_ ");
    const tokens = cleaned.toLowerCase().match(/[a-z0-9_'-]+/gi) || [];
    const modifierSet = new Set(DATA.ANCHOR_MODIFIERS.map(w => w.toLowerCase()));
    const singleNouns = new Set(DATA.ANCHOR_NOUNS.filter(n => !n.includes(" ")));
    const phraseNouns = DATA.ANCHOR_NOUNS.filter(n => n.includes(" "));

    const unanchoredSet = new Set();
    let foundAnyNoun = false;

    const hasNearbyModifier = (startIdx, endIdx) => {
      const from = Math.max(0, startIdx - 2);
      const to = Math.min(tokens.length - 1, endIdx + 3);
      for (let j = from; j <= to; j++) {
        if (j >= startIdx && j <= endIdx) continue;
        if (modifierSet.has(tokens[j])) return true;
      }
      return false;
    };

    /* Periksa frasa dua kata (mis. sarung tangan) */
    phraseNouns.forEach(phrase => {
      const parts = phrase.split(" ");
      for (let i = 0; i <= tokens.length - parts.length; i++) {
        if (tokens[i] === parts[0] && tokens[i + 1] === parts[1]) {
          foundAnyNoun = true;
          if (!hasNearbyModifier(i, i + 1)) unanchoredSet.add(phrase);
        }
      }
    });

    /* Periksa kata benda tunggal */
    for (let i = 0; i < tokens.length; i++) {
      const w = tokens[i];
      if (!singleNouns.has(w)) continue;
      foundAnyNoun = true;
      if (!hasNearbyModifier(i, i)) {
        unanchoredSet.add(w);
      }
    }

    return { foundAnyNoun, unanchored: Array.from(unanchoredSet) };
  }

  function updateScratchpadMetrics() {
    const area = document.getElementById("scratchpadInput");
    if (!area) return;
    const text = area.value || "";

    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const bullets = text
      .split(/\r?\n/)
      .filter(line => /^\s*[-*+]\s+\S/.test(line)).length;
    const wikilinks = (text.match(/\[\[[^\]]+\]\]/g) || []).length;

    const wEl = document.getElementById("spWordCount");
    const bEl = document.getElementById("spBulletCount");
    const wkEl = document.getElementById("spWikiCount");
    if (wEl) wEl.textContent = String(words);
    if (bEl) bEl.textContent = String(bullets);
    if (wkEl) wkEl.textContent = String(wikilinks);

    const panel = document.getElementById("anchorPanel");
    const okEl = document.getElementById("anchorOk");
    const msgEl = document.getElementById("anchorMessage");
    const tagsEl = document.getElementById("anchorTags");
    if (!panel || !okEl || !msgEl || !tagsEl) return;

    const result = detectUnanchoredNouns(text);
    if (!text.trim() || !result.foundAnyNoun) {
      panel.hidden = true;
      okEl.hidden = true;
      return;
    }

    if (result.unanchored.length > 0) {
      panel.hidden = false;
      okEl.hidden = true;
      msgEl.textContent =
        "Ditemukan kata benda rawan tertukar tanpa kata sifat/penjelas di sekitarnya. Pertimbangkan menambah 3–5 kata jangkar (warna, bahan, kondisi, atau posisi):";
      tagsEl.innerHTML = result.unanchored
        .slice(0, 12)
        .map(w => `<span class="anchor-tag">${escHtml(w)}</span>`)
        .join("");
    } else {
      panel.hidden = true;
      okEl.hidden = false;
    }
  }

  /* =====================================================================
     FOCUS TIMER (Web Audio API Chime + document.title Update)
     ===================================================================== */
  function saveTimerPrefs() {
    writeStorageJson(KEYS.TIMER, {
      preset: runtime.timerPresetMinutes,
      mode: runtime.timerMode,
      muted: runtime.timerMuted
    });
  }

  function formatClock(totalSeconds) {
    const s = Math.max(0, Math.floor(totalSeconds));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  }

  function renderTimerUI() {
    const clock = document.getElementById("timerDisplay");
    const badge = document.getElementById("timerModeBadge");
    const modeLabel = document.getElementById("timerModeLabel");
    const startBtn = document.getElementById("timerStartBtn");
    const muteBtn = document.getElementById("timerMuteBtn");

    if (clock) clock.textContent = formatClock(runtime.timerRemainingSec);
    if (modeLabel) modeLabel.textContent = runtime.timerMode === "break" ? "Istirahat" : "Fokus";
    if (badge) badge.classList.toggle("is-break", runtime.timerMode === "break");

    if (startBtn) {
      startBtn.innerHTML = runtime.timerRunning
        ? `${svgIcon("ico-pause", "ico xs")} <span>Jeda</span>`
        : `${svgIcon("ico-play", "ico xs")} <span>Mulai</span>`;
    }
    if (muteBtn) {
      muteBtn.innerHTML = runtime.timerMuted
        ? svgIcon("ico-volume-x", "ico xs")
        : svgIcon("ico-volume", "ico xs");
      muteBtn.title = runtime.timerMuted ? "Chime dimatikan (klik untuk aktifkan)" : "Chime lembut aktif (klik untuk bisukan)";
    }

    document.querySelectorAll("[data-timer-preset]").forEach(btn => {
      const match =
        Number(btn.dataset.timerPreset) === runtime.timerPresetMinutes &&
        btn.dataset.timerMode === runtime.timerMode;
      btn.classList.toggle("active", match);
    });

    if (runtime.timerRunning) {
      document.title = `[${formatClock(runtime.timerRemainingSec)}] ${runtime.timerMode === "break" ? "Istirahat" : "Fokus"} — NHFAS`;
    } else {
      document.title = DEFAULT_TITLE;
    }
  }

  function playGentleChime() {
    if (runtime.timerMuted) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!runtime.audioCtx) runtime.audioCtx = new AudioCtx();
      if (runtime.audioCtx.state === "suspended") runtime.audioCtx.resume();

      const now = runtime.audioCtx.currentTime;
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, i) => {
        const osc = runtime.audioCtx.createOscillator();
        const gain = runtime.audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + i * 0.22);
        gain.gain.setValueAtTime(0.0001, now + i * 0.22);
        gain.gain.exponentialRampToValueAtTime(0.075, now + i * 0.22 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.22 + 1.25);
        osc.connect(gain);
        gain.connect(runtime.audioCtx.destination);
        osc.start(now + i * 0.22);
        osc.stop(now + i * 0.22 + 1.3);
      });
    } catch {
      /* abaikan bila browser memblokir AudioContext */
    }
  }

  function setTimerPreset(minutes, mode) {
    stopTimer();
    runtime.timerPresetMinutes = minutes;
    runtime.timerMode = mode === "break" ? "break" : "focus";
    runtime.timerRemainingSec = minutes * 60;
    saveTimerPrefs();
    renderTimerUI();
  }

  function startTimer() {
    if (runtime.timerRunning) return;
    if (runtime.timerRemainingSec <= 0) {
      runtime.timerRemainingSec = runtime.timerPresetMinutes * 60;
    }
    runtime.timerRunning = true;
    /* Pancing AudioContext dalam gestur pengguna agar chime siap */
    if (!runtime.timerMuted && (window.AudioContext || window.webkitAudioContext)) {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!runtime.audioCtx) runtime.audioCtx = new AudioCtx();
        if (runtime.audioCtx.state === "suspended") runtime.audioCtx.resume();
      } catch {
        /* abaikan */
      }
    }

    setColumbinaMessage(
      runtime.timerMode === "break"
        ? DATA.CONTEXTUAL_LINES.timerBreakStart
        : DATA.CONTEXTUAL_LINES.timerStartFocus
    );

    runtime.timerInterval = setInterval(() => {
      runtime.timerRemainingSec -= 1;
      if (runtime.timerRemainingSec <= 0) {
        runtime.timerRemainingSec = 0;
        stopTimer();
        playGentleChime();
        if (runtime.timerMode === "break") {
          showToast("Waktu istirahat selesai. Siap lanjut menulis.");
          setColumbinaMessage(DATA.CONTEXTUAL_LINES.timerBreakDone);
        } else {
          showToast("Sesi fokus selesai. Waktunya jeda sebentar.");
          setColumbinaMessage(DATA.CONTEXTUAL_LINES.timerFocusDone);
        }
        return;
      }
      renderTimerUI();
    }, 1000);
    renderTimerUI();
  }

  function stopTimer() {
    clearInterval(runtime.timerInterval);
    runtime.timerInterval = null;
    runtime.timerRunning = false;
    renderTimerUI();
  }

  function toggleTimer() {
    if (runtime.timerRunning) stopTimer();
    else startTimer();
  }

  function resetTimer() {
    stopTimer();
    runtime.timerRemainingSec = runtime.timerPresetMinutes * 60;
    renderTimerUI();
  }

  function toggleTimerMute() {
    runtime.timerMuted = !runtime.timerMuted;
    saveTimerPrefs();
    renderTimerUI();
    showToast(runtime.timerMuted ? "Chime timer dibisukan." : "Chime lembut timer diaktifkan.");
  }

  /* =====================================================================
     MOTION TOGGLE
     ===================================================================== */
  function applyMotion(reduce) {
    document.body.classList.toggle("reduce-motion", reduce);
    const btn = document.getElementById("motionToggleBtn");
    if (btn) {
      btn.querySelector("span").textContent = reduce ? "Animasi: Mati" : "Animasi: Aktif";
    }
    if (reduce && runtime.isTyping) finishTypingImmediately();
  }

  function toggleMotion() {
    const next = !document.body.classList.contains("reduce-motion");
    applyMotion(next);
    writeStorageText(KEYS.MOTION, next ? "1" : "0");
    showToast(next ? "Animasi latar dihentikan." : "Animasi latar diaktifkan.");
  }

  /* =====================================================================
     COMMAND PALETTE (Ctrl + K / Cmd + K)
     ===================================================================== */
  function buildCommandItems() {
    const items = [
      /* Aksi Cepat */
      { group: "Aksi Cepat", title: runtime.timerRunning ? "Jeda Focus Timer" : "Mulai Focus Timer", sub: `${formatClock(runtime.timerRemainingSec)} • ${runtime.timerMode}`, icon: "ico-timer", run: () => toggleTimer() },
      { group: "Aksi Cepat", title: "Panggil Lore Teyvat & Three Moons", sub: "18 fakta acak dari Columbina", icon: "ico-spark", run: () => showRandomLore() },
      { group: "Aksi Cepat", title: document.body.classList.contains("reduce-motion") ? "Aktifkan Animasi Latar" : "Matikan Animasi Latar", sub: "Toggle reduced motion & aurora", icon: "ico-activity", run: () => toggleMotion() },
      { group: "Aksi Cepat", title: "Export Backup JSON", sub: "Unduh seluruh progres & pengaturan", icon: "ico-download", run: () => exportJsonBackup() },
      { group: "Aksi Cepat", title: "Import Backup JSON", sub: "Pulihkan file .json (Overwrite / Merge)", icon: "ico-upload", run: () => document.getElementById("importJsonInput")?.click() },
      { group: "Aksi Cepat", title: "Tambah Target Scene Tracker", sub: "Buka form tambah bab di Meja Kerja", icon: "ico-plus", run: () => { switchTab("workspace"); openChapterModal(); } },

      /* Lompat Tab */
      { group: "Navigasi Tab", title: "Tab: Alur Utama (0–4 & Retcon)", sub: "Checklist 35 langkah & 7 elemen", icon: "ico-moon", run: () => switchTab("workflow") },
      { group: "Navigasi Tab", title: "Tab: Meja Kerja", sub: "Chapter Status Tracker & Beat Scratchpad", icon: "ico-grid", run: () => switchTab("workspace") },
      { group: "Navigasi Tab", title: "Tab: Contekan & Aset", sub: "Ringkasan alur cepat & cek 8 aset", icon: "ico-zap", run: () => switchTab("quick") },
      { group: "Navigasi Tab", title: "Tab: Peta Skrip & File", sub: "Referensi 13 skrip Python/BAT/State", icon: "ico-layers", run: () => switchTab("scripts") },
      { group: "Navigasi Tab", title: "Tab: Generator Perintah", sub: "PowerShell dinamis & perawatan", icon: "ico-terminal", run: () => switchTab("builder") },
      { group: "Navigasi Tab", title: "Tab: Mode & Template", sub: "8 mode Beat_to_Prose & Markdown", icon: "ico-book", run: () => switchTab("templates") }
    ];

    /* Lompat Kartu Siklus */
    DATA.CYCLES.forEach(c => {
      items.push({
        group: "Kartu Siklus",
        title: `Buka ${c.flowLabel}`,
        sub: c.subtitle.replace(/<[^>]+>/g, ""),
        icon: `svg-el-${c.elKey}`,
        run: () => jumpToCycle(c.id)
      });
    });

    /* Perintah PowerShell Utama & Perawatan */
    DATA.MAINTENANCE_COMMANDS.forEach(m => {
      items.push({
        group: "Salin Perintah PowerShell",
        title: m.cmd,
        sub: m.label,
        icon: "ico-copy",
        run: () => copyText(m.cmd, "Perintah disalin ke clipboard.")
      });
    });

    /* Cari Langkah Ceklis (35 langkah) */
    runtime.allStepIds.forEach(s => {
      const cleanTitle = s.title.replace(/<[^>]+>/g, "");
      items.push({
        group: "Langkah Ceklis",
        title: `[${s.id}] ${cleanTitle}`,
        sub: s.cycleTitle,
        icon: "ico-check",
        run: () => jumpToCycle(s.cycleId, s.id)
      });
    });

    return items;
  }

  function renderCmdkList(query) {
    const listEl = document.getElementById("cmdkList");
    if (!listEl) return;
    const all = buildCommandItems();
    const q = (query || "").trim().toLowerCase();
    runtime.cmdkItems = q
      ? all.filter(i => `${i.group} ${i.title} ${i.sub}`.toLowerCase().includes(q))
      : all;

    if (!runtime.cmdkItems.length) {
      listEl.innerHTML = `<div class="cmdk-empty">Tidak ada hasil untuk “${escHtml(query)}”.</div>`;
      runtime.cmdkSelected = -1;
      return;
    }

    if (runtime.cmdkSelected >= runtime.cmdkItems.length || runtime.cmdkSelected < 0) {
      runtime.cmdkSelected = 0;
    }

    let lastGroup = "";
    listEl.innerHTML = runtime.cmdkItems
      .map((item, idx) => {
        const groupHead =
          item.group !== lastGroup
            ? `<div class="cmdk-group">${escHtml(item.group)}</div>`
            : "";
        lastGroup = item.group;
        return `
          ${groupHead}
          <button type="button" role="option" class="cmdk-item${idx === runtime.cmdkSelected ? " is-selected" : ""}" data-cmdk-idx="${idx}" aria-selected="${idx === runtime.cmdkSelected ? "true" : "false"}">
            <span class="cmdk-item-left">
              ${svgIcon(item.icon, "ico")}
              <span class="cmdk-item-text">
                <span class="cmdk-item-title">${escHtml(item.title)}</span>
                <span class="cmdk-item-sub">${escHtml(item.sub)}</span>
              </span>
            </span>
          </button>
        `;
      })
      .join("");

    const selEl = listEl.querySelector(".cmdk-item.is-selected");
    if (selEl) selEl.scrollIntoView({ block: "nearest" });
  }

  function openCmdk() {
    const modal = document.getElementById("cmdkModal");
    const input = document.getElementById("cmdkInput");
    if (!modal || !input) return;
    modal.hidden = false;
    input.value = "";
    runtime.cmdkSelected = 0;
    renderCmdkList("");
    setTimeout(() => input.focus(), 10);
  }

  function closeCmdk() {
    const modal = document.getElementById("cmdkModal");
    if (modal) modal.hidden = true;
  }

  /* =====================================================================
     HYDRATE PREFERENSI & EVENT DELEGATION
     ===================================================================== */
  function hydrateSavedPreferences() {
    const noteEl = document.getElementById("sessionNote");
    if (noteEl) noteEl.value = readStorageText(KEYS.NOTE, "");

    const spEl = document.getElementById("scratchpadInput");
    if (spEl) spEl.value = readStorageText(KEYS.SCRATCHPAD, "");

    applyMotion(readStorageText(KEYS.MOTION, "0") === "1");

    const savedColMode = readStorageText(KEYS.COLUMBINA_MODE, "transparent");
    if (savedColMode === "1" || savedColMode === "sticker") applyColumbinaMode("sticker");
    else if (savedColMode === "screen") applyColumbinaMode("screen");
    else applyColumbinaMode("transparent");

    const timerPrefs = readStorageJson(KEYS.TIMER, { preset: 25, mode: "focus", muted: false });
    runtime.timerMuted = !!timerPrefs.muted;
    if (!runtime.timerRunning) {
      runtime.timerPresetMinutes = Number(timerPrefs.preset) || 25;
      runtime.timerMode = timerPrefs.mode === "break" ? "break" : "focus";
      runtime.timerRemainingSec = runtime.timerPresetMinutes * 60;
    }
    renderTimerUI();
  }

  function bindEvents() {
    /* Delegasi klik global */
    document.addEventListener("click", evt => {
      const target = evt.target;

      /* Tab switch */
      const tabBtn = target.closest(".tabs-track .tab");
      if (tabBtn && tabBtn.dataset.tab) {
        switchTab(tabBtn.dataset.tab);
        return;
      }

      /* Toggle cycle accordion */
      const cycleHead = target.closest("[data-toggle-cycle]");
      if (cycleHead) {
        toggleCycle(cycleHead.dataset.toggleCycle);
        return;
      }

      /* Flow ribbon jump */
      const flowBtn = target.closest("[data-jump-cycle]");
      if (flowBtn) {
        jumpToCycle(flowBtn.dataset.jumpCycle);
        return;
      }

      /* Filter skrip */
      const scriptChip = target.closest("[data-script-filter]");
      if (scriptChip) {
        runtime.activeScriptCat = scriptChip.dataset.scriptFilter;
        document.querySelectorAll("[data-script-filter]").forEach(c => c.classList.toggle("active", c === scriptChip));
        handleSearch(document.getElementById("searchInput")?.value || "");
        return;
      }

      /* Filter Tracker */
      const trackerChip = target.closest("[data-status-filter]");
      if (trackerChip) {
        runtime.activeTrackerFilter = trackerChip.dataset.statusFilter;
        document.querySelectorAll("[data-status-filter]").forEach(c => c.classList.toggle("active", c === trackerChip));
        renderChapterTracker();
        return;
      }

      /* Preset timer */
      const timerPresetBtn = target.closest("[data-timer-preset]");
      if (timerPresetBtn) {
        setTimerPreset(Number(timerPresetBtn.dataset.timerPreset), timerPresetBtn.dataset.timerMode);
        return;
      }

      /* Eksekusi item Command Palette */
      const cmdkItem = target.closest("[data-cmdk-idx]");
      if (cmdkItem) {
        const idx = Number(cmdkItem.dataset.cmdkIdx);
        const item = runtime.cmdkItems[idx];
        closeCmdk();
        if (item && item.run) item.run();
        return;
      }

      /* Klik backdrop modal untuk menutup */
      if (target.classList.contains("modal-backdrop")) {
        target.hidden = true;
        if (target.id === "confirmModal") runtime.confirmCallback = null;
        if (target.id === "importModal") runtime.pendingImportData = null;
        return;
      }

      /* Aksi tombol berbasis data-action */
      const actBtn = target.closest("[data-action]");
      if (!actBtn) return;
      const action = actBtn.dataset.action;

      switch (action) {
        case "expand-all": expandAllCycles(true); break;
        case "collapse-all": expandAllCycles(false); break;
        case "toggle-motion": toggleMotion(); break;
        case "export-json": exportJsonBackup(); break;
        case "trigger-import": document.getElementById("importJsonInput")?.click(); break;
        case "open-reset-modal": openResetAllModal(); break;
        case "close-confirm-modal": closeConfirmModal(); break;
        case "close-import-modal":
          document.getElementById("importModal").hidden = true;
          runtime.pendingImportData = null;
          break;
        case "apply-import-merge": applyImportData("merge"); break;
        case "apply-import-overwrite": applyImportData("overwrite"); break;
        case "pick-columbina": document.getElementById("gifPicker")?.click(); break;
        case "cycle-columbina-mode": cycleColumbinaMode(); break;
        case "next-whisper": nextWhisper(); break;
        case "random-lore": showRandomLore(); break;
        case "open-cmdk": openCmdk(); break;
        case "close-cmdk": closeCmdk(); break;
        case "timer-toggle": toggleTimer(); break;
        case "timer-reset": resetTimer(); break;
        case "timer-toggle-mute": toggleTimerMute(); break;
        case "reset-cycle": resetCycle(actBtn.dataset.cycleId); break;
        case "recheck-assets": recheckAllAssets(); break;
        case "open-chapter-modal": openChapterModal(); break;
        case "close-chapter-modal": document.getElementById("chapterModal").hidden = true; break;
        case "edit-chapter": openChapterModal(actBtn.dataset.id); break;
        case "delete-chapter": deleteChapter(actBtn.dataset.id); break;
        case "cycle-chapter-status": cycleChapterStatus(actBtn.dataset.id); break;
        case "copy-scratchpad": {
          const val = document.getElementById("scratchpadInput")?.value || "";
          if (!val.trim()) showToast("Scratchpad masih kosong.");
          else copyText(val, "Beat disalin dari Scratchpad.");
          break;
        }
        case "clear-scratchpad": {
          const val = document.getElementById("scratchpadInput")?.value || "";
          if (!val.trim()) {
            showToast("Scratchpad sudah kosong.");
            break;
          }
          openConfirmModal({
            title: "Bersihkan Beat Scratchpad?",
            message: "Seluruh draf beat di dalam Scratchpad akan dihapus dari browser.",
            confirmLabel: "Bersihkan",
            danger: true,
            onConfirm: () => {
              const area = document.getElementById("scratchpadInput");
              if (area) area.value = "";
              writeStorageText(KEYS.SCRATCHPAD, "");
              updateScratchpadMetrics();
              showToast("Scratchpad dibersihkan.");
            }
          });
          break;
        }
        case "copy-text":
          copyText(actBtn.dataset.copyValue || "");
          break;
        case "copy-id": {
          const node = document.getElementById(actBtn.dataset.copyTarget);
          if (node) copyText(node.innerText.trim());
          break;
        }
      }
    });

    /* Konfirmasi proceed button */
    document.getElementById("confirmProceedBtn")?.addEventListener("click", () => {
      const cb = runtime.confirmCallback;
      closeConfirmModal();
      if (cb) cb();
    });

    /* Klik Columbina bubble / gambar */
    document.getElementById("columbinaBubble")?.addEventListener("click", handleBubbleClick);
    document.getElementById("columbinaImg")?.addEventListener("click", handleBubbleClick);

    /* Hover peringatan hati-hati pada kartu Retcon */
    document.getElementById("cycle-retcon")?.addEventListener("mouseenter", triggerRetconCaution);

    /* Checkbox langkah */
    document.getElementById("cyclesContainer")?.addEventListener("change", evt => {
      const cb = evt.target;
      if (!cb.classList || !cb.classList.contains("step-check")) return;

      const state = loadChecklistState();
      state[cb.id] = !!cb.checked;
      writeStorageJson(KEYS.STATE, state);
      runtime.activeCycleId = cb.dataset.cycleId || runtime.activeCycleId;
      refreshChecklistUI();

      if (cb.checked) {
        const elObj = DATA.ELEMENTS.find(e => e.key === cb.dataset.elKey);
        const isGate = cb.dataset.humanGate === "1";
        spawnCheckBurst(cb, elObj ? elObj.color : "#8abac7", isGate);
        if (isGate && DATA.CONTEXTUAL_LINES.humanGate[cb.id]) {
          setColumbinaMessage(DATA.CONTEXTUAL_LINES.humanGate[cb.id]);
        }
      }
    });

    /* Pencarian real-time */
    const searchInput = document.getElementById("searchInput");
    searchInput?.addEventListener("input", e => handleSearch(e.target.value));
    document.getElementById("searchClear")?.addEventListener("click", () => {
      if (searchInput) searchInput.value = "";
      handleSearch("");
    });

    /* Catatan Sesi & Scratchpad autosave */
    document.getElementById("sessionNote")?.addEventListener("input", e => {
      writeStorageText(KEYS.NOTE, e.target.value);
    });
    document.getElementById("scratchpadInput")?.addEventListener("input", e => {
      writeStorageText(KEYS.SCRATCHPAD, e.target.value);
      updateScratchpadMetrics();
    });

    /* Input generator perintah PowerShell */
    ["chapInput", "sceneInput", "recentInput", "minWordsInput"].forEach(id => {
      document.getElementById(id)?.addEventListener("input", updateCommands);
    });

    /* File pickers */
    document.getElementById("gifPicker")?.addEventListener("change", previewPickedGif);
    document.getElementById("importJsonInput")?.addEventListener("change", handleImportFile);

    /* Form Chapter Status Tracker */
    document.getElementById("chapterForm")?.addEventListener("submit", handleChapterSubmit);

    /* Input Command Palette */
    document.getElementById("cmdkInput")?.addEventListener("input", e => {
      runtime.cmdkSelected = 0;
      renderCmdkList(e.target.value);
    });

    /* Shortcut Keyboard Global: Ctrl+K / Cmd+K, Panah & Enter di Command Palette, Escape */
    document.addEventListener("keydown", evt => {
      if ((evt.ctrlKey || evt.metaKey) && evt.key.toLowerCase() === "k") {
        evt.preventDefault();
        const cmdkModal = document.getElementById("cmdkModal");
        if (cmdkModal && !cmdkModal.hidden) closeCmdk();
        else openCmdk();
        return;
      }

      const cmdkModal = document.getElementById("cmdkModal");
      if (cmdkModal && !cmdkModal.hidden) {
        if (evt.key === "Escape") {
          evt.preventDefault();
          closeCmdk();
        } else if (evt.key === "ArrowDown") {
          evt.preventDefault();
          if (runtime.cmdkItems.length) {
            runtime.cmdkSelected = (runtime.cmdkSelected + 1) % runtime.cmdkItems.length;
            renderCmdkList(document.getElementById("cmdkInput")?.value || "");
          }
        } else if (evt.key === "ArrowUp") {
          evt.preventDefault();
          if (runtime.cmdkItems.length) {
            runtime.cmdkSelected = (runtime.cmdkSelected - 1 + runtime.cmdkItems.length) % runtime.cmdkItems.length;
            renderCmdkList(document.getElementById("cmdkInput")?.value || "");
          }
        } else if (evt.key === "Enter") {
          const item = runtime.cmdkItems[runtime.cmdkSelected];
          if (item && item.run) {
            evt.preventDefault();
            closeCmdk();
            item.run();
          }
        }
        return;
      }

      if (evt.key === "Escape") {
        closeConfirmModal();
        const imp = document.getElementById("importModal");
        if (imp && !imp.hidden) {
          imp.hidden = true;
          runtime.pendingImportData = null;
        }
        const ch = document.getElementById("chapterModal");
        if (ch && !ch.hidden) ch.hidden = true;
      }
    });
  }

  /* =====================================================================
     INISIALISASI APLIKASI
     ===================================================================== */
  function init() {
    applyCircadianTheme();
    setInterval(applyCircadianTheme, 300000);

    renderHierarchy();
    renderFlowRibbon();
    renderCycles();
    renderQuickCards();
    renderScriptsTable();
    renderMaintenanceCommands();
    renderBeatModesAndTemplates();
    renderAssetStatusGrid();

    hydrateSavedPreferences();
    bindEvents();
    refreshChecklistUI();
    renderChapterTracker();
    updateScratchpadMetrics();
    updateCommands();
    initColumbinaImage();
    hydrateElementAssets();

    /* Sapaan awal Columbina: deteksi dini hari 00:00–04:59 */
    const hour = new Date().getHours();
    if (hour >= 0 && hour < 5) {
      setColumbinaMessage(DATA.CONTEXTUAL_LINES.lateNight);
    } else {
      runtime.whisperIdx = 0;
      setColumbinaMessage(DATA.WHISPERS[0]);
    }

    scheduleNextMeteor();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();