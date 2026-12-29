/**
 * public/js/mobile-canopy-ui.js
 * Layout Mobile inspirado no aplicativo Canopy (Bottom Tab Bar, Top App Bar,
 * Bottom Sheet de "Cartões / Seções" e Menu "Mais & Ajustes").
 * Ativo EXCLUSIVAMENTE em telas mobile (<= 820px) — Desktop 100% inalterado.
 */
window.MobileCanopyUI = (() => {
  const MOBILE_BP = 820;
  let initialized = false;
  let currentSheet = null; // "sections" | "more" | "maps" | null

  const SVG_ICONS = {
    hoje: `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M4.93 4.93l1.77 1.77M17.3 17.3l1.77 1.77M2 12h2.5M19.5 12H22M4.93 19.07l1.77-1.77M17.3 6.7l1.77-1.77"/></svg>`,
    natal: `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v5M12 16v5M3 12h5M16 12h5"/></svg>`,
    eleicoes: `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 20 7 20 17 12 22 4 17 4 7 12 2"/><circle cx="12" cy="12" r="2.5"/></svg>`,
    talismas: `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polygon points="12 5 14.2 9.5 19 10.2 15.5 13.6 16.4 18.4 12 16.1 7.6 18.4 8.5 13.6 5 10.2 9.8 9.5 12 5"/></svg>`,
    mais: `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>`,
    cards: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>`
  };

  const NATAL_SECTIONS = [
    { id: "doc-intro", glyph: "✦", label: "Introdução" },
    { id: "doc-visao", glyph: "☉", label: "Visão do Céu" },
    { id: "doc-cap1", glyph: "◈", label: "Pilares & Almuten" },
    { id: "doc-cap2", glyph: "☽", label: "Sol, Lua e ASC" },
    { id: "doc-cap3", glyph: "♀", label: "Mer, Vên e Mar" },
    { id: "doc-cap4", glyph: "♃", label: "Júp, Sat e Nodos" },
    { id: "doc-cap5", glyph: "⌂", label: "12 Casas & Lotes" },
    { id: "doc-cap6", glyph: "△", label: "Aspectos & Luz" },
    { id: "doc-cap7", glyph: "♡", label: "Relac. & Carreira" },
    { id: "doc-cap8", glyph: "⚕", label: "Corpo & Saúde" },
    { id: "doc-cap9", glyph: "☾", label: "Mansões & Talismãs" },
    { id: "doc-cap10", glyph: "♄", label: "Firdaria & Ciclos" },
    { id: "doc-cap11", glyph: "⟳", label: "Profecções & RS" },
    { id: "doc-cap12", glyph: "❖", label: "Conclusão" }
  ];

  const HOJE_SECTIONS = [
    { id: "hoje-areas", glyph: "◈", label: "Áreas da Vida" },
    { id: "hoje-lua", glyph: "☽", label: "Lua & Mansão" },
    { id: "hoje-transitos", glyph: "△", label: "Trânsitos Ativos" },
    { id: "hoje-vertice", glyph: "✦", label: "Vértice Hoje" },
    { id: "hoje-almuten", glyph: "♀", label: "Almuten & Partes" },
    { id: "hoje-estrelas", glyph: "★", label: "Estrelas Fixas" }
  ];

  const EXTRA_TABS = [
    { tab: "previsoes", glyph: "⟳", label: "Previsões", sub: "Firdaria, RS & RL" },
    { tab: "relacionamentos", glyph: "⚖", label: "Sincronia", sub: "Vínculo & Direções" },
    { tab: "carreira", glyph: "♛", label: "Carreira", sub: "Ofício & Riqueza" },
    { tab: "parcerias", glyph: "♡", label: "Parcerias", sub: "Amor & Casamento" },
    { tab: "vitalidade", glyph: "⚕", label: "Vitalidade", sub: "Hyleg & Saúde" },
    { tab: "retificacao", glyph: "⏱", label: "Retificação", sub: "Animodar & Arcos" },
    { tab: "filtros", glyph: "⚙", label: "Filtros do Mapa", sub: "Estrelas & Orbes" }
  ];

  function getActiveTab() {
    if (window.State?.activeTab) return window.State.activeTab;
    const activeBtn = document.querySelector("#top-tabs .tab-btn.active");
    return activeBtn?.dataset?.tab || "natal";
  }

  function switchTab(tabName) {
    if (tabName === "filtros") {
      const btnFiltros = document.getElementById("btn-ir-filtros");
      if (btnFiltros) {
        btnFiltros.click();
      } else if (window.State) {
        window.State.activeTab = "filtros";
        document.querySelectorAll("#top-tabs .tab-btn").forEach((b) => b.classList.remove("active"));
        if (typeof window.render === "function") window.render();
      }
      closeSheet();
      syncUI();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const desktopBtn = document.querySelector(`#top-tabs .tab-btn[data-tab="${tabName}"]`);
    if (desktopBtn) {
      desktopBtn.click();
    } else if (window.State) {
      window.State.activeTab = tabName;
      window.State.detailStack = [];
    }
    closeSheet();
    syncUI();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function getActiveMapInfo() {
    const sel = document.getElementById("select-mapa-ativo");
    const opt = sel?.options?.[sel.selectedIndex];
    const fullText = opt?.textContent?.trim() || "Pégasus";
    const meta = document.getElementById("active-map-meta")?.textContent?.trim() || "Astrologia Árabe & Medieval";
    // Extract clean name and date if format is "Nome (DD-MM-YYYY)"
    const m = fullText.match(/^(.+?)\s*\(([^)]+)\)$/);
    return {
      nome: m ? m[1].trim() : fullText,
      data: m ? m[2].trim() : "",
      meta
    };
  }

  function mountShell() {
    if (document.getElementById("mobile-canopy-topbar")) return;

    // 1. Top App Bar (Mobile-only)
    const navbarInner = document.querySelector(".navbar-inner");
    if (navbarInner) {
      const topbar = document.createElement("div");
      topbar.id = "mobile-canopy-topbar";
      topbar.className = "mobile-canopy-topbar";
      topbar.innerHTML = `
        <button type="button" class="mct-profile-btn" id="mct-btn-maps" aria-label="Trocar ou gerenciar mapa natal">
          <img src="/images/uploads/enif.png" onerror="this.onerror=null;this.src='/enif.png';" alt="Pégasus" class="mct-logo" />
          <div class="mct-title-wrap">
            <span class="mct-kicker" id="mct-kicker">MAPA NATAL</span>
            <div class="mct-name-row">
              <strong id="mct-map-name">Pégasus</strong>
              <span class="mct-chevron">▾</span>
            </div>
          </div>
        </button>
        <div class="mct-right-actions">
          <button type="button" class="mct-pill-btn" id="mct-btn-sections" title="Ir para seção">
            ${SVG_ICONS.cards}
            <span>Cartões</span>
          </button>
        </div>
      `;
      navbarInner.insertBefore(topbar, navbarInner.firstChild);
    }

    // 2. Fixed Bottom Navigation Bar (Canopy 5-slot floating dock)
    const bottomNav = document.createElement("nav");
    bottomNav.id = "mobile-canopy-bottomnav";
    bottomNav.className = "mobile-canopy-bottomnav";
    bottomNav.setAttribute("aria-label", "Navegação principal mobile");
    bottomNav.innerHTML = `
      <div class="mcb-dock">
        <button type="button" class="mcb-item" data-mcb-tab="hoje">
          <span class="mcb-icon">${SVG_ICONS.hoje}</span>
          <span class="mcb-label">Hoje</span>
        </button>
        <button type="button" class="mcb-item active" data-mcb-tab="natal">
          <span class="mcb-icon">${SVG_ICONS.natal}</span>
          <span class="mcb-label">Carta</span>
        </button>
        <button type="button" class="mcb-item" data-mcb-tab="eleicoes">
          <span class="mcb-icon">${SVG_ICONS.eleicoes}</span>
          <span class="mcb-label">Eleições</span>
        </button>
        <button type="button" class="mcb-item" data-mcb-tab="talismas">
          <span class="mcb-icon">${SVG_ICONS.talismas}</span>
          <span class="mcb-label">Talismãs</span>
        </button>
        <button type="button" class="mcb-item" data-mcb-action="more">
          <span class="mcb-icon">${SVG_ICONS.mais}</span>
          <span class="mcb-label">Mais</span>
        </button>
      </div>
    `;
    document.body.appendChild(bottomNav);

    // 3. Bottom Sheet Overlay (Canopy-style modal sheet)
    const sheetOverlay = document.createElement("div");
    sheetOverlay.id = "mobile-canopy-sheet-overlay";
    sheetOverlay.className = "mcs-overlay hidden";
    sheetOverlay.innerHTML = `
      <div class="mcs-sheet" role="dialog" aria-modal="true">
        <div class="mcs-grabber-wrap"><span class="mcs-grabber"></span></div>
        <div class="mcs-header">
          <div>
            <span class="mcs-kicker" id="mcs-kicker">NAVEGAÇÃO</span>
            <h3 class="mcs-title" id="mcs-title">Seções</h3>
          </div>
          <button type="button" class="mcs-close" id="mcs-btn-close" aria-label="Fechar">&times;</button>
        </div>
        <div class="mcs-body" id="mcs-body"></div>
      </div>
    `;
    document.body.appendChild(sheetOverlay);

    bindEvents();
    syncUI();
  }

  function openSheet(kind) {
    currentSheet = kind;
    const overlay = document.getElementById("mobile-canopy-sheet-overlay");
    const elKicker = document.getElementById("mcs-kicker");
    const elTitle = document.getElementById("mcs-title");
    const elBody = document.getElementById("mcs-body");
    if (!overlay || !elBody) return;

    const tab = getActiveTab();
    const mapInfo = getActiveMapInfo();

    if (kind === "sections") {
      if (tab === "natal") {
        elKicker.textContent = "CARTA NATAL · TOQUE PARA IR";
        elTitle.textContent = "Cartões da Carta Natal";
        elBody.innerHTML = `
          <div class="mcs-grid-2">
            ${NATAL_SECTIONS.map((s) => `
              <button type="button" class="mcs-card-tile" data-mcs-scroll="#${s.id}">
                <span class="mcs-tile-glyph">${s.glyph}</span>
                <span class="mcs-tile-label">${s.label}</span>
              </button>`).join("")}
          </div>
          <div class="mcs-divider"></div>
          <button type="button" class="mcs-list-row" data-mcs-tab="filtros">
            <span>⚙ Filtros (Estrelas, Partes &amp; Aspectos)</span>
            <span class="mcs-row-arrow">›</span>
          </button>
        `;
      } else if (tab === "hoje") {
        elKicker.textContent = "CÉU DE HOJE · TOQUE PARA IR";
        elTitle.textContent = "Cartões do Dia";
        elBody.innerHTML = `
          <div class="mcs-grid-2">
            ${HOJE_SECTIONS.map((s) => `
              <button type="button" class="mcs-card-tile" data-mcs-scroll="#${s.id}">
                <span class="mcs-tile-glyph">${s.glyph}</span>
                <span class="mcs-tile-label">${s.label}</span>
              </button>`).join("")}
          </div>
          <div class="mcs-divider"></div>
          <button type="button" class="mcs-list-row" data-mcs-click="#btn-hoje-leitura-completa">
            <span>📖 Ver Leitura Completa de Hoje</span>
            <span class="mcs-row-arrow">›</span>
          </button>
          <button type="button" class="mcs-list-row" data-mcs-click="#btn-hoje-dia-semana">
            <span>📅 O Dia e a Semana pela Frente</span>
            <span class="mcs-row-arrow">›</span>
          </button>
        `;
      } else {
        elKicker.textContent = "NAVEGAÇÃO RÁPIDA";
        elTitle.textContent = "Seções desta Tela";
        const headings = Array.from(document.querySelectorAll("#main-content h2.serif-title, #main-content h3.qe-heading"))
          .filter((el) => el.offsetParent !== null)
          .slice(0, 14);
        elBody.innerHTML = headings.length
          ? `<div class="mcs-list-stack">
              ${headings.map((h, i) => {
                if (!h.id) h.id = `mcs-sec-auto-${i}`;
                return `<button type="button" class="mcs-list-row" data-mcs-scroll="#${h.id}">
                  <span>${h.textContent.trim()}</span>
                  <span class="mcs-row-arrow">›</span>
                </button>`;
              }).join("")}
            </div>`
          : `<p class="muted" style="font-size:0.86rem;">Use a barra inferior ou o menu Mais para alternar entre os módulos.</p>`;
      }
    } else if (kind === "maps") {
      const sel = document.getElementById("select-mapa-ativo");
      const opts = sel ? Array.from(sel.options) : [];
      elKicker.textContent = "NATIVIDADES SALVAS";
      elTitle.textContent = "Selecionar Mapa Natal";
      elBody.innerHTML = `
        <div class="mcs-list-stack">
          ${opts.map((o) => `
            <button type="button" class="mcs-list-row ${o.selected ? "is-active" : ""}" data-mcs-select-map="${o.value}">
              <span>${o.textContent}</span>
              <span class="mcs-row-arrow">${o.selected ? "✓" : "›"}</span>
            </button>`).join("") || `<p class="muted">Nenhum mapa cadastrado.</p>`}
        </div>
        <div class="mcs-divider"></div>
        <div class="mcs-actions-row">
          <button type="button" class="btn btn-primary btn-sm" data-mcs-click="#btn-novo-mapa">+ Novo Mapa</button>
          <button type="button" class="btn btn-ghost btn-sm" data-mcs-click="#btn-editar-mapa">Editar</button>
          <button type="button" class="btn btn-danger-ghost btn-sm" data-mcs-click="#btn-excluir-mapa">Excluir</button>
        </div>
      `;
    } else if (kind === "more") {
      const isDark = document.documentElement.getAttribute("data-theme") !== "light";
      elKicker.textContent = mapInfo.nome.toUpperCase() + (mapInfo.data ? ` · ${mapInfo.data}` : "");
      elTitle.textContent = "Módulos & Ajustes";
      elBody.innerHTML = `
        <div class="mcs-section-lbl">OUTROS MÓDULOS</div>
        <div class="mcs-grid-2">
          ${EXTRA_TABS.map((item) => `
            <button type="button" class="mcs-card-tile ${tab === item.tab ? "is-active" : ""}" data-mcs-tab="${item.tab}">
              <span class="mcs-tile-glyph">${item.glyph}</span>
              <span class="mcs-tile-label">${item.label}</span>
              <span class="mcs-tile-sub">${item.sub}</span>
            </button>`).join("")}
        </div>
        <div class="mcs-divider"></div>
        <div class="mcs-section-lbl">FERRAMENTAS &amp; AJUSTES</div>
        <div class="mcs-list-stack">
          <button type="button" class="mcs-list-row" data-mcs-click="#btn-abrir-horaria-pegasus">
            <span>⏳ Astrologia Horária (al-Masāʾil)</span>
            <span class="mcs-row-arrow">›</span>
          </button>
          <button type="button" class="mcs-list-row" data-mcs-click="#btn-abrir-manual-pegasus">
            <span>📖 Manual Clássico &amp; Glossário</span>
            <span class="mcs-row-arrow">›</span>
          </button>
          <button type="button" class="mcs-list-row" data-mcs-click="#btn-abrir-backup-pegasus">
            <span>💾 Backup Unificado &amp; PDF Modular</span>
            <span class="mcs-row-arrow">›</span>
          </button>
          <button type="button" class="mcs-list-row" data-mcs-click="#btn-abrir-pdf">
            <span>📄 Exportar Relatório em PDF</span>
            <span class="mcs-row-arrow">›</span>
          </button>
        </div>
        <div class="mcs-divider"></div>
        <div class="mcs-section-lbl">TEMAS CELESTES (FUNDO ESTRELADO)</div>
        <div class="mcs-theme-grid">
          ${[
            ["dark", "Noite Clássica", "linear-gradient(135deg,#0a1931 50%,#e5a93c 50%)"],
            ["light", "Pergaminho", "linear-gradient(135deg,#dfd2b6 50%,#b88228 50%)"],
            ["obsidian", "Obsidiana", "linear-gradient(135deg,#07090d 50%,#e0a82e 50%)"],
            ["emerald", "Esmeralda", "linear-gradient(135deg,#061513 50%,#d8b46a 50%)"],
            ["twilight", "Crepúsculo", "linear-gradient(135deg,#100c1e 50%,#c4b5fd 50%)"]
          ].map(([k, lbl, grad]) => {
            const cur = document.documentElement.getAttribute("data-theme") || "dark";
            return `<button type="button" class="mcs-theme-chip ${cur === k ? "is-active" : ""}" data-mcs-theme="${k}"><span class="theme-swatch" style="background:${grad};"></span><span>${lbl}</span></button>`;
          }).join("")}
        </div>
        <div class="mcs-list-stack">
          <button type="button" class="mcs-list-row" data-mcs-click="#btn-toggle-editor">
            <span>✎ Modo Editor (Textos &amp; Fontes)</span>
            <span class="mcs-row-arrow">›</span>
          </button>
        </div>
      `;
    }

    overlay.classList.remove("hidden");
    requestAnimationFrame(() => overlay.classList.add("is-open"));
    document.body.style.overflow = "hidden";
  }

  function closeSheet() {
    const overlay = document.getElementById("mobile-canopy-sheet-overlay");
    if (!overlay) return;
    overlay.classList.remove("is-open");
    setTimeout(() => {
      if (!overlay.classList.contains("is-open")) overlay.classList.add("hidden");
    }, 200);
    document.body.style.overflow = "";
    currentSheet = null;
  }

  function syncUI() {
    const tab = getActiveTab();
    const mapInfo = getActiveMapInfo();

    const elName = document.getElementById("mct-map-name");
    const elKicker = document.getElementById("mct-kicker");
    const elSecBtn = document.getElementById("mct-btn-sections");

    const TAB_LABELS = {
      natal: "CARTA NATAL",
      hoje: "CÉU DE HOJE",
      eleicoes: "ELEIÇÕES",
      talismas: "TALISMÃS",
      previsoes: "PREVISÕES",
      relacionamentos: "SINCRONIA",
      carreira: "CARREIRA",
      parcerias: "PARCERIAS",
      vitalidade: "VITALIDADE",
      retificacao: "RETIFICAÇÃO",
      filtros: "FILTROS",
      gerenciador: "MAPAS"
    };

    if (elName) elName.textContent = mapInfo.nome || "Pégasus";
    if (elKicker) elKicker.textContent = `${TAB_LABELS[tab] || "PÉGASUS"}${mapInfo.data ? ` · ${mapInfo.data}` : ""}`;
    if (elSecBtn) {
      elSecBtn.style.display = (tab === "filtros" || tab === "gerenciador") ? "none" : "inline-flex";
    }

    const primaryTabs = ["hoje", "natal", "eleicoes", "talismas"];
    document.querySelectorAll("#mobile-canopy-bottomnav .mcb-item").forEach((btn) => {
      const t = btn.dataset.mcbTab;
      if (t) {
        btn.classList.toggle("active", t === tab);
      } else if (btn.dataset.mcbAction === "more") {
        btn.classList.toggle("active", !primaryTabs.includes(tab));
      }
    });
  }

  function bindEvents() {
    document.getElementById("mct-btn-maps")?.addEventListener("click", () => openSheet("maps"));
    document.getElementById("mct-btn-sections")?.addEventListener("click", () => openSheet("sections"));

    document.getElementById("mobile-canopy-bottomnav")?.addEventListener("click", (e) => {
      const btn = e.target.closest(".mcb-item");
      if (!btn) return;
      if (btn.dataset.mcbTab) {
        switchTab(btn.dataset.mcbTab);
      } else if (btn.dataset.mcbAction === "more") {
        openSheet("more");
      }
    });

    const overlay = document.getElementById("mobile-canopy-sheet-overlay");
    overlay?.addEventListener("click", (e) => {
      if (e.target === overlay || e.target.id === "mcs-btn-close") {
        closeSheet();
        return;
      }

      const mcsThemeBtn = e.target.closest("[data-mcs-theme]");
      if (mcsThemeBtn) {
        window.PegasusApplyTheme?.(mcsThemeBtn.dataset.mcsTheme);
        closeSheet();
        return;
      }
      const tabBtn = e.target.closest("[data-mcs-tab]");
      if (tabBtn) {
        switchTab(tabBtn.dataset.mcsTab);
        return;
      }

      const scrollBtn = e.target.closest("[data-mcs-scroll]");
      if (scrollBtn) {
        const target = document.querySelector(scrollBtn.dataset.mcsScroll);
        closeSheet();
        if (target) {
          setTimeout(() => {
            target.scrollIntoView({ behavior: "smooth", block: "start" });
          }, 120);
        }
        return;
      }

      const clickBtn = e.target.closest("[data-mcs-click]");
      if (clickBtn) {
        const sel = clickBtn.dataset.mcsClick;
        closeSheet();
        const orig = document.querySelector(sel);
        if (orig) orig.click();
        setTimeout(syncUI, 150);
        return;
      }

      const mapBtn = e.target.closest("[data-mcs-select-map]");
      if (mapBtn) {
        const val = mapBtn.dataset.mcsSelectMap;
        const sel = document.getElementById("select-mapa-ativo");
        if (sel && sel.value !== val) {
          sel.value = val;
          sel.dispatchEvent(new Event("change", { bubbles: true }));
        }
        closeSheet();
        setTimeout(syncUI, 200);
      }
    });

    // Observe changes to active map selector, meta, and top-tabs
    const selMapa = document.getElementById("select-mapa-ativo");
    const metaEl = document.getElementById("active-map-meta");
    const topTabs = document.getElementById("top-tabs");

    const obs = new MutationObserver(() => syncUI());
    if (selMapa) obs.observe(selMapa, { childList: true, attributes: true });
    if (metaEl) obs.observe(metaEl, { childList: true, characterData: true, subtree: true });
    if (topTabs) obs.observe(topTabs, { attributes: true, subtree: true, attributeFilter: ["class"] });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && currentSheet) closeSheet();
    });

    // Suporte ao botão/gesto Voltar nativo do Android (Capacitor)
    const capApp = window.Capacitor?.Plugins?.App;
    if (capApp && typeof capApp.addListener === "function") {
      capApp.addListener("backButton", () => {
        if (currentSheet) {
          closeSheet();
          return;
        }
        const manualOverlay = document.getElementById("pegasus-manual-overlay");
        if (manualOverlay && manualOverlay.style.display !== "none") {
          window.ManualAjudaUI?.close?.();
          return;
        }
        const compModal = document.getElementById("pegasus-complementos-modal");
        if (compModal && compModal.style.display !== "none") {
          compModal.style.display = "none";
          return;
        }
        const openModal = document.querySelector(".modal-backdrop:not(.hidden)");
        if (openModal) {
          openModal.classList.add("hidden");
          return;
        }
        if (getActiveTab() !== "natal") {
          switchTab("natal");
          return;
        }
        if (typeof capApp.exitApp === "function") capApp.exitApp();
      });
    }
  }

  function init() {
    if (initialized) return;
    initialized = true;
    mountShell();
  }

  if (document.readyState === "loading") {
    window.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  return { init, syncUI, openSheet, closeSheet };
})();
