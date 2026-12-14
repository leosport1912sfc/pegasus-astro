(() => {
    const MAPAS_KEY = "pegasus_mapas_v1";
    const CMS_KEY = "pegasus_cms_v1";
    const nativeFetch = window.fetch.bind(window);
    const nativeOpen = window.open.bind(window);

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

    function postMapToNewTab(urlStr, mapId, target = "_blank") {
        const mapa = (readMapas() || []).find((x) => x.id === mapId);
        if (!mapa) return false;

        const form = document.createElement("form");
        form.method = "POST";
        form.action = urlStr;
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
        const mBol = urlStr.match(/^\/api\/mapas\/([^/?]+)\/boletim-preditivo/);
        if (mBol) return decodeURIComponent(mBol[1]);
        return null;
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
                    const res = await nativeFetch(input, init);
                    if (res.ok) {
                        atual = await res.json();
                        writeCms(atual);
                        return jsonResponse(atual);
                    }
                    return res;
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
                    const res = await nativeFetch(input, init);
                    if (res.ok) {
                        lista = await res.json();
                        writeMapas(lista);
                        return jsonResponse(lista);
                    }
                    return res;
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

        // 4. ROTAS DE CÁLCULO (/api/mapas/:id/...) — anexa o(s) mapa(s) no header X-Pegasus-Mapas
        const matchCalc = path.match(/^\/api\/mapas\/([^/]+)\//);
        if (matchCalc) {
            const lista = readMapas() || [];
            const id1 = decodeURIComponent(matchCalc[1]);
            const matchSin = path.match(/\/sinastria\/([^/]+)/);
            const id2 = matchSin ? decodeURIComponent(matchSin[1]) : null;

            const needed = lista.filter((m) => m.id === id1 || (id2 && m.id === id2));
            if (needed.length) {
                const headers = new Headers(init.headers || {});
                headers.set("X-Pegasus-Mapas", encodeUtf8Base64(needed));
                init = { ...init, headers };
            }
        }

        return nativeFetch(input, init);
    };

    window.open = (urlStr, target, features) => {
        const id = extractPrintableMapId(urlStr);
        if (id && postMapToNewTab(urlStr, id, target)) {
            return null;
        }
        return nativeOpen(urlStr, target, features);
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
})();