const fs = require("fs");
const path = require("path");
const { EVENT_CATEGORIES } = require("./constants");

const RETIF_DB_PATH = path.join(__dirname, "..", "..", "db", "retificacao.json");

function readRetifDb() {
    try {
        if (!fs.existsSync(RETIF_DB_PATH)) return {};
        return JSON.parse(fs.readFileSync(RETIF_DB_PATH, "utf8")) || {};
    } catch (_) {
        return {};
    }
}

function writeRetifDb(data) {
    const dir = path.dirname(RETIF_DB_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(RETIF_DB_PATH, JSON.stringify(data, null, 2), "utf8");
}

function getEventosRetificacao(mapaId) {
    const db = readRetifDb();
    return Array.isArray(db[mapaId]) ? db[mapaId] : [];
}

function saveEventosRetificacao(mapaId, eventos) {
    const db = readRetifDb();
    const limpos = (Array.isArray(eventos) ? eventos : [])
        .filter((ev) => ev && ev.data && ev.titulo)
        .map((ev, i) => ({
            id: ev.id || `ev_${Date.now()}_${i}`,
            data: String(ev.data).slice(0, 10),
            titulo: String(ev.titulo).trim(),
            categoria: EVENT_CATEGORIES[ev.categoria] ? ev.categoria : "carreira",
            peso: Math.max(1, Math.min(3, Number(ev.peso) || 2)),
            notas: ev.notas ? String(ev.notas).trim() : ""
        }))
        .sort((a, b) => a.data.localeCompare(b.data));
    db[mapaId] = limpos;
    writeRetifDb(db);
    return limpos;
}

module.exports = {
    getEventosRetificacao,
    saveEventosRetificacao
};