const fs = require("fs");
const path = require("path");

const SOURCE_CMS_PATH = path.join(__dirname, "cms.json");
const CMS_PATH = process.env.VERCEL ? "/tmp/cms.json" : SOURCE_CMS_PATH;

const DEFAULT_CMS = {
    global: {},
    styles: {
        fontHeading: "Georgia, 'Palatino Linotype', 'Book Antiqua', serif",
        fontBody: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
        titleScale: "1",
        baseSize: "16px"
    },
    images: {},
    mapas: {}
};

function ensureCmsFile() {
    if (!fs.existsSync(CMS_PATH)) {
        if (process.env.VERCEL && fs.existsSync(SOURCE_CMS_PATH)) {
            fs.copyFileSync(SOURCE_CMS_PATH, CMS_PATH);
        } else {
            fs.writeFileSync(CMS_PATH, JSON.stringify(DEFAULT_CMS, null, 2), "utf8");
        }
    }
}

function getCms() {
    ensureCmsFile();
    try {
        const raw = fs.readFileSync(CMS_PATH, "utf8");
        const parsed = JSON.parse(raw);
        return {
            global: parsed.global && typeof parsed.global === "object" ? parsed.global : {},
            styles: { ...DEFAULT_CMS.styles, ...(parsed.styles || {}) },
            images: parsed.images && typeof parsed.images === "object" ? parsed.images : {},
            mapas: parsed.mapas && typeof parsed.mapas === "object" ? parsed.mapas : {}
        };
    } catch (_) {
        return JSON.parse(JSON.stringify(DEFAULT_CMS));
    }
}

function saveCms(data = {}) {
    const current = getCms();
    const next = {
        global: { ...current.global, ...(data.global || {}) },
        styles: { ...current.styles, ...(data.styles || {}) },
        images: { ...current.images, ...(data.images || {}) },
        mapas: { ...current.mapas }
    };

    if (data.mapas && typeof data.mapas === "object") {
        for (const [mapId, mapPatch] of Object.entries(data.mapas)) {
            const prevMap = next.mapas[mapId] || { texts: {}, images: {} };
            next.mapas[mapId] = {
                texts: { ...(prevMap.texts || {}), ...(mapPatch.texts || {}) },
                images: { ...(prevMap.images || {}), ...(mapPatch.images || {}) }
            };
        }
    }

    fs.writeFileSync(CMS_PATH, JSON.stringify(next, null, 2), "utf8");
    return next;
}

function resetCms(scope = "all", mapId = null) {
    const current = getCms();
    if (scope === "global") {
        current.global = {};
        current.styles = { ...DEFAULT_CMS.styles };
        current.images = {};
    } else if (scope === "mapa" && mapId) {
        delete current.mapas[mapId];
    } else {
        current.global = {};
        current.styles = { ...DEFAULT_CMS.styles };
        current.images = {};
        current.mapas = {};
    }
    fs.writeFileSync(CMS_PATH, JSON.stringify(current, null, 2), "utf8");
    return current;
}

module.exports = { getCms, saveCms, resetCms, DEFAULT_CMS };