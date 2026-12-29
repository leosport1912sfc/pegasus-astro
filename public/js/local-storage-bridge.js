(() => {
    const MAPAS_KEY = "pegasus_mapas_v1";
    const CMS_KEY = "pegasus_cms_v1";
    const API_BASE_KEY = "pegasus_api_base";
    const DEFAULT_CAPACITOR_API_BASE = "https://pegasus-astronatal.vercel.app/";

    const nativeFetch = window.fetch.bind(window);
    const nativeOpen = window.open.bind(window);

    function isCapacitorNative() {
        try {
            return Boolean(window.Capacitor && typeof window.Capacitor.isNativePlatform === "function" && window.Capacitor.isNativePlatform());
        } catch (_) {
            return false;
        }
    }

    function getApiBase() {
        if (!isCapacitorNative()) return "";
        const custom = window.PEGASUS_API_BASE || localStorage.getItem(API_BASE_KEY) || DEFAULT_CAPACITOR_API_BASE;
        return String(custom).replace(/\/+$/, "");
    }

    function resolveBackendUrl(urlStr) {
        if (typeof urlStr !== "string") return urlStr;
        const base = getApiBase();
        if (!base) return urlStr;
        if (/^https?:\/\//i.test(urlStr)) return urlStr;
        if (urlStr.startsWith("/api/") || urlStr.startsWith("/relatorio/")) {
            return `${base}${urlStr}`;
        }
        return urlStr;
    }

    let offlineToastTimer = null;
    function showOfflineNotice(msg) {
        try {
            let toast = document.getElementById("pegasus-offline-toast");
            if (!toast) {
                toast = document.createElement("div");
                toast.id = "pegasus-offline-toast";
                toast.setAttribute("role", "status");
                toast.style.cssText = [
                    "position:fixed",
                    "left:50%",
                    "bottom:calc(86px + env(safe-area-inset-bottom, 0px))",
                    "transform:translateX(-50%)",
                    "z-index:10050",
                    "max-width:min(92vw, 440px)",
                    "padding:10px 14px",
                    "border-radius:12px",
                    "background:rgba(15, 23, 42, 0.96)",
                    "color:#f8fafc",
                    "border:1px solid rgba(212, 166, 78, 0.55)",
                    "box-shadow:0 10px 28px rgba(0,0,0,0.4)",
                    "font-size:0.82rem",
                    "line-height:1.4",
                    "text-align:center"
                ].join(";");
                document.body.appendChild(toast);
            }
            toast.textContent = msg || "Sem conexão com a internet. Seus mapas salvos permanecem disponíveis; reconecte para novos cálculos.";
            toast.style.display = "block";
            clearTimeout(offlineToastTimer);
            offlineToastTimer = setTimeout(() => {
                toast.style.display = "none";
            }, 4800);
        } catch (_) { }
    }

    window.addEventListener("offline", () => {
        showOfflineNotice("Você está offline. Mapas salvos continuam acessíveis localmente.");
    });

    function encodeUtf8Base64(obj) {
        const json = JSON.stringify(obj);
        const bytes = new TextEncoder().encode(json);
        let bin = "";
        bytes.forEach((b) => { bin += String.fromCharCode(b); });
        return btoa(bin);
    }

    function readMapas() {
        try {
            const raw = localStorage.getItem(MAPAS_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch (_) {
            return null;
        }
    }

    function writeMapas(lista) {
        localStorage.setItem(MAPAS_KEY, JSON.stringify(lista));
    }

    function readCms() {
        try {
            const raw = localStorage.getItem(CMS_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch (_) {
            return null;
        }
    }

    function writeCms(data) {
        localStorage.setItem(CMS_KEY, JSON.stringify(data));
    }

    function jsonResponse(data, status = 200) {
        return new Response(status === 204 ? null : JSON.stringify(data), {
            status,
            headers: { "Content-Type": "application/json" }
        });
    }

    function deepMergeCms(base, patch) {
        const out = {
            global: { ...(base?.global || {}), ...(patch?.global || {}) },
            styles: { ...(base?.styles || {}), ...(patch?.styles || {}) },
            images: { ...(base?.images || {}), ...(patch?.images || {}) },
            mapas: { ...(base?.mapas || {}) }
        };
        if (patch?.mapas) {
            for (const [id, mPatch] of Object.entries(patch.mapas)) {
                const prev = out.mapas[id] || { texts: {}, images: {} };
                out.mapas[id] = {
                    texts: { ...(prev.texts || {}), ...(mPatch.texts || {}) },
                    images: { ...(prev.images || {}), ...(mPatch.images || {}) }
                };
            }
        }
        return out;
    }

    function encodeStringBase64(str) {
        const bytes = new TextEncoder().encode(str);
        let bin = "";
        for (let i = 0; i < bytes.length; i += 0x8000) {
            bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
        }
        return btoa(bin);
    }

    async function shareOrSaveReportNative(htmlContent, fileName, title) {
        try {
            const fsPlugin = window.Capacitor?.Plugins?.Filesystem;
            const sharePlugin = window.Capacitor?.Plugins?.Share;

            // 1. Caminho nativo Android/iOS (Capacitor Filesystem + Share)
            if (fsPlugin && sharePlugin) {
                const res = await fsPlugin.writeFile({
                    path: fileName,
                    data: encodeStringBase64(htmlContent),
                    directory: "CACHE"
                });
                await sharePlugin.share({
                    title: title || "Relatório Pégasus",
                    text: "Abra o arquivo no Chrome ou leitor HTML e toque em Imprimir → Salvar como PDF.",
                    url: res.uri,
                    dialogTitle: "Salvar ou Compartilhar Relatório"
                });
                return;
            }

            // 2. Fallback Web Share API com arquivo (Android WebView moderno)
            const file = new File([htmlContent], fileName, { type: "text/html;charset=utf-8" });
            if (navigator.canShare && navigator.canShare({ files: [file] })) {
                await navigator.share({ title: title || "Relatório Pégasus", files: [file] });
                return;
            }

            // 3. Fallback universal: download direto do arquivo HTML
            const blob = new Blob([htmlContent], { type: "text/html;charset=utf-8" });
            const objUrl = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = objUrl;
            a.download = fileName;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(objUrl), 2000);
            showOfflineNotice("Relatório baixado. Abra o arquivo no navegador do celular para salvar como PDF.");
        } catch (err) {
            if (err && err.name !== "AbortError") {
                showOfflineNotice("Não foi possível compartilhar o relatório. Tente novamente.");
            }
        }
    }

    async function openNativeReportOverlay(urlStr, mapa, cmsData) {
        const OVERLAY_ID = "pegasus-android-report-overlay";
        let overlay = document.getElementById(OVERLAY_ID);
        if (!overlay) {
            overlay = document.createElement("div");
            overlay.id = OVERLAY_ID;
            overlay.style.cssText = [
                "position:fixed", "inset:0", "z-index:10040",
                "background:#0f172a", "display:flex", "flex-direction:column",
                "padding-top:env(safe-area-inset-top, 0px)",
                "padding-bottom:env(safe-area-inset-bottom, 0px)"
            ].join(";");
            document.body.appendChild(overlay);
        }

        const safeName = String(mapa?.nome || "mapa").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        const fileName = `pegasus-relatorio-${safeName || "natal"}.html`;

        overlay.innerHTML = `
            <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; padding:10px 14px; background:#1b2538; border-bottom:1px solid rgba(224,184,98,0.35); color:#f2ede2;">
                <button type="button" id="pegasus-rep-close" style="background:rgba(42,58,86,0.95); color:#f2ede2; border:1px solid rgba(224,184,98,0.35); border-radius:10px; padding:8px 12px; font-weight:600; min-height:40px;">← Voltar</button>
                <strong style="font-size:0.86rem; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">Relatório · ${mapa?.nome || "Pégasus"}</strong>
                <button type="button" id="pegasus-rep-share" disabled style="background:#d4a64e; color:#161108; border:none; border-radius:10px; padding:8px 12px; font-weight:700; min-height:40px; opacity:0.6;">📤 Salvar / PDF</button>
            </div>
            <div id="pegasus-rep-body" style="flex:1; display:flex; align-items:center; justify-content:center; color:#bcc8dc; font-size:0.9rem; padding:16px; text-align:center;">
                ⏳ Gerando relatório editorial completo...
            </div>
        `;
        overlay.style.display = "flex";

        const closeBtn = overlay.querySelector("#pegasus-rep-close");
        const shareBtn = overlay.querySelector("#pegasus-rep-share");
        const bodyEl = overlay.querySelector("#pegasus-rep-body");
        closeBtn.onclick = () => { overlay.style.display = "none"; };

        try {
            const formBody = new URLSearchParams();
            formBody.set("mapaJson", JSON.stringify(mapa));
            if (cmsData) formBody.set("cmsJson", JSON.stringify(cmsData));

            const res = await nativeFetch(resolveBackendUrl(urlStr), {
                method: "POST",
                headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
                body: formBody.toString()
            });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            let html = await res.text();

            // HTML para compartilhamento/arquivo externo: mantém <base> para imagens/CSS/JS na Vercel
            const baseHref = getApiBase();
            let shareHtml = html;
            if (baseHref && !/<base\s/i.test(shareHtml)) {
                shareHtml = shareHtml.replace(/<head[^>]*>/i, (m) => `${m}\n<base href="${baseHref}/" />`);
            }

            // HTML para pré-visualização no WebView: força o paged.polyfill.js local embutido no APK
            const localPagedUrl = `${window.location.origin}/js/paged.polyfill.js`;
            const previewHtml = shareHtml.replace(
                /script\.src\s*=\s*["']\/js\/paged\.polyfill\.js["']/g,
                `script.src = "${localPagedUrl}"`
            );

            const iframe = document.createElement("iframe");
            iframe.style.cssText = "width:100%; height:100%; border:0; background:#efe5cc;";
            iframe.setAttribute("title", "Pré-visualização do Relatório Pégasus");
            iframe.srcdoc = previewHtml;
            bodyEl.style.padding = "0";
            bodyEl.innerHTML = "";
            bodyEl.appendChild(iframe);

            shareBtn.disabled = false;
            shareBtn.style.opacity = "1";
            shareBtn.onclick = () => shareOrSaveReportNative(shareHtml, fileName, `Relatório Pégasus — ${mapa?.nome || ""}`);
        } catch (err) {
            bodyEl.innerHTML = `<div style="max-width:340px;"><p style="color:#f87878; font-weight:700;">Não foi possível carregar o relatório.</p><p style="font-size:0.84rem; margin-top:6px;">Verifique sua conexão com a internet e tente novamente.</p></div>`;
        }
    }

    function postMapToNewTab(urlStr, mapId, target = "_blank") {
        const mapa = (readMapas() || []).find((x) => x.id === mapId);
        if (!mapa) return false;

        if (!navigator.onLine) {
            showOfflineNotice("Conecte-se à internet para gerar e abrir o relatório em PDF.");
            return true;
        }

        // Em ambiente Android/iOS (Capacitor), abre no visualizador interno com exportação nativa (Filesystem + Share)
        if (isCapacitorNative()) {
            openNativeReportOverlay(urlStr, mapa, readCms());
            return true;
        }

        const form = document.createElement("form");
        form.method = "POST";
        form.action = resolveBackendUrl(urlStr);
        form.target = target || "_blank";
        form.style.display = "none";

        const inMapa = document.createElement("input");
        inMapa.type = "hidden";
        inMapa.name = "mapaJson";
        inMapa.value = JSON.stringify(mapa);
        form.appendChild(inMapa);

        const cmsData = readCms();
        if (cmsData) {
            const inCms = document.createElement("input");
            inCms.type = "hidden";
            inCms.name = "cmsJson";
            inCms.value = JSON.stringify(cmsData);
            form.appendChild(inCms);
        }

        document.body.appendChild(form);
        form.submit();
        form.remove();
        return true;
    }

    function extractPrintableMapId(urlStr) {
        if (typeof urlStr !== "string") return null;
        const mRel = urlStr.match(/^\/relatorio\/([^/?]+)/);
        if (mRel) return decodeURIComponent(mRel[1]);
        const mBol = urlStr.match(/^\/api\/mapas\/([^/?]+)\/(boletim-preditivo|dossie-relacionamentos)/);
        if (mBol) return decodeURIComponent(mBol[1]);
        return null;
    }

    async function safeNetworkFetch(input, init) {
        const resolvedInput = typeof input === "string" ? resolveBackendUrl(input) : input;
        if (!navigator.onLine) {
            showOfflineNotice("Sem conexão com a internet. Reconecte para consultar o servidor de efemérides.");
            return jsonResponse({
                erro: "Sem conexão com a internet. Seus mapas salvos permanecem disponíveis localmente; reconecte para calcular novas cartas ou buscar cidades.",
                offline: true
            }, 503);
        }
        try {
            return await nativeFetch(resolvedInput, init);
        } catch (err) {
            showOfflineNotice("Não foi possível conectar ao servidor do Pégasus. Verifique sua internet.");
            return jsonResponse({
                erro: "Falha de conexão com o servidor. Verifique sua internet e tente novamente.",
                offline: true,
                detalhe: err?.message || ""
            }, 503);
        }
    }

    window.fetch = async (input, init = {}) => {
        const urlStr = typeof input === "string" ? input : input.url;
        const url = new URL(urlStr, window.location.origin);
        const method = (init.method || (typeof input !== "string" && input.method) || "GET").toUpperCase();
        const path = url.pathname;

        // 1. CRUD DE CMS (/api/cms)
        if (path === "/api/cms") {
            let atual = readCms();
            if (method === "GET") {
                if (!atual) {
                    const res = await safeNetworkFetch(input, init);
                    if (res.ok) {
                        atual = await res.json();
                        writeCms(atual);
                        return jsonResponse(atual);
                    }
                    return jsonResponse({ global: {}, styles: {}, images: {}, mapas: {} });
                }
                return jsonResponse(atual);
            }
            if (method === "POST") {
                const body = init.body ? JSON.parse(init.body) : {};
                const merged = deepMergeCms(atual || {}, body);
                writeCms(merged);
                return jsonResponse(merged);
            }
            if (method === "DELETE") {
                const scope = url.searchParams.get("scope") || "all";
                const mapId = url.searchParams.get("mapId");
                if (scope === "mapa" && mapId && atual?.mapas) {
                    delete atual.mapas[mapId];
                    writeCms(atual);
                    return jsonResponse(atual);
                }
                localStorage.removeItem(CMS_KEY);
                return jsonResponse({ global: {}, styles: {}, images: {}, mapas: {} });
            }
        }

        // 2. CRUD DE MAPAS (/api/mapas)
        if (path === "/api/mapas") {
            let lista = readMapas();
            if (method === "GET") {
                if (lista === null) {
                    const res = await safeNetworkFetch(input, init);
                    if (res.ok) {
                        lista = await res.json();
                        writeMapas(lista);
                        return jsonResponse(lista);
                    }
                    return jsonResponse([]);
                }
                return jsonResponse(lista);
            }
            if (method === "POST") {
                lista = lista || [];
                const body = init.body ? JSON.parse(init.body) : {};
                const novo = {
                    ...body,
                    id: body.id || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
                    criadoEm: new Date().toISOString()
                };
                lista.push(novo);
                writeMapas(lista);
                return jsonResponse(novo, 201);
            }
        }

        // 3. OPERAÇÕES DIRETAS EM UM MAPA (/api/mapas/:id e /api/mapas/:id/filtros)
        const matchId = path.match(/^\/api\/mapas\/([^/]+)$/);
        if (matchId) {
            const id = decodeURIComponent(matchId[1]);
            const lista = readMapas() || [];
            const idx = lista.findIndex((m) => m.id === id);

            if (method === "GET") {
                return idx >= 0 ? jsonResponse(lista[idx]) : jsonResponse({ erro: "Mapa não encontrado." }, 404);
            }
            if (method === "PUT") {
                if (idx < 0) return jsonResponse({ erro: "Mapa não encontrado." }, 404);
                const body = init.body ? JSON.parse(init.body) : {};
                lista[idx] = { ...lista[idx], ...body, id };
                writeMapas(lista);
                return jsonResponse(lista[idx]);
            }
            if (method === "DELETE") {
                if (idx < 0) return jsonResponse({ erro: "Mapa não encontrado." }, 404);
                lista.splice(idx, 1);
                writeMapas(lista);
                return jsonResponse(null, 204);
            }
        }

        const matchFiltros = path.match(/^\/api\/mapas\/([^/]+)\/filtros$/);
        if (matchFiltros && method === "PUT") {
            const id = decodeURIComponent(matchFiltros[1]);
            const lista = readMapas() || [];
            const idx = lista.findIndex((m) => m.id === id);
            if (idx < 0) return jsonResponse({ erro: "Mapa não encontrado." }, 404);
            const body = init.body ? JSON.parse(init.body) : {};
            lista[idx].filtros = body?.filtros ?? null;
            writeMapas(lista);
            return jsonResponse(lista[idx]);
        }

        // 4. ROTAS DE CÁLCULO (/api/mapas/:id/...) — anexa o(s) mapa(s) no header e, nas rotas stateless, no body POST
        const matchCalc = path.match(/^\/api\/mapas\/([^/]+)\//);
        if (matchCalc) {
            const lista = readMapas() || [];
            const id1 = decodeURIComponent(matchCalc[1]);
            const matchSin = path.match(/\/(?:sinastria|parcerias\/comparar)\/([^/]+)/);
            const id2 = matchSin ? decodeURIComponent(matchSin[1]) : null;

            const needed = lista.filter((m) => m.id === id1 || (id2 && m.id === id2));
            if (needed.length) {
                const headers = new Headers(init.headers || {});
                headers.set("X-Pegasus-Mapas", encodeUtf8Base64(needed));

                const isStatelessBodyRoute = /\/(revolucao-lunar|carreira-riqueza|parcerias|vitalidade)$/.test(path) || /\/parcerias\/comparar\/[^/]+$/.test(path);
                if (isStatelessBodyRoute) {
                    let bodyObj = {};
                    if (init.body && typeof init.body === "string") {
                        try { bodyObj = JSON.parse(init.body); } catch (_) { }
                    }
                    if (!bodyObj.data && url.searchParams.get("data")) {
                        bodyObj.data = url.searchParams.get("data");
                    }
                    const mapaAObj = lista.find((m) => m.id === id1) || needed[0];
                    const mapaBObj = id2 ? lista.find((m) => m.id === id2) : null;
                    bodyObj.mapaJson = bodyObj.mapaJson || mapaAObj;
                    if (mapaBObj && !bodyObj.mapaBJson) bodyObj.mapaBJson = mapaBObj;
                    headers.set("Content-Type", "application/json");
                    init = { ...init, method: "POST", headers, body: JSON.stringify(bodyObj) };
                } else {
                    init = { ...init, headers };
                }
            }
        }

        return safeNetworkFetch(input, init);
    };

    window.open = (urlStr, target, features) => {
        const id = extractPrintableMapId(urlStr);
        if (id && postMapToNewTab(urlStr, id, target)) {
            return null;
        }
        return nativeOpen(resolveBackendUrl(urlStr), target, features);
    };

    document.addEventListener("click", (e) => {
        const a = e.target.closest("a[href]");
        if (!a) return;
        const href = a.getAttribute("href");
        const id = extractPrintableMapId(href);
        if (id) {
            e.preventDefault();
            postMapToNewTab(href, id, a.getAttribute("target") || "_blank");
        }
    });

    window.PegasusBridge = { getApiBase, resolveBackendUrl, isCapacitorNative, showOfflineNotice };
})();
