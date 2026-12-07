const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const DATA_DIR = path.join(__dirname, "data");
const DATA_FILE = path.join(DATA_DIR, "mapas.json");

function ensureStorage() {
    if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DATA_FILE)) {
        const seed = [
            {
                id: crypto.randomUUID(),
                nome: "Mapa de Exemplo",
                sexo: "masculino",
                seitaModo: "auto",
                dataNascimento: "1995-03-08",
                horaNascimento: "09:05",
                cidade: "Belo Horizonte, MG, Brasil",
                latitude: -19.9167,
                longitude: -43.9345,
                fusoHorario: "-03:00",
                notas: "Zodíaco Tropical · Casas de Signo Inteiro",
                criadoEm: new Date().toISOString(),
                atualizadoEm: new Date().toISOString()
            }
        ];
        fs.writeFileSync(DATA_FILE, JSON.stringify(seed, null, 2), "utf-8");
    }
}

function readAll() {
    ensureStorage();
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf-8"));
}

function writeAll(mapas) {
    ensureStorage();
    fs.writeFileSync(DATA_FILE, JSON.stringify(mapas, null, 2), "utf-8");
}

function normalizeRecord(existing, dados) {
    return {
        ...(existing || {}),
        nome: String(dados.nome || "").trim(),
        sexo: dados.sexo || "nao_informado",
        seitaModo: dados.seitaModo || "auto",
        dataNascimento: dados.dataNascimento,
        horaNascimento: (dados.horaNascimento || "").trim(),
        cidade: String(dados.cidade || "").trim(),
        latitude: Number(dados.latitude),
        longitude: Number(dados.longitude),
        fusoHorario: dados.fusoHorario || "-03:00",
        notas: String(dados.notas || "").trim(),
        criadoEm: existing?.criadoEm || new Date().toISOString(),
        atualizadoEm: new Date().toISOString()
    };
}

module.exports = {
    listarMapas() {
        return readAll().sort((a, b) => b.atualizadoEm.localeCompare(a.atualizadoEm));
    },

    buscarPorId(id) {
        return readAll().find((m) => m.id === id) || null;
    },

    criarMapa(dados) {
        const mapas = readAll();
        const novo = {
            id: crypto.randomUUID(),
            ...normalizeRecord(null, dados)
        };
        mapas.push(novo);
        writeAll(mapas);
        return novo;
    },

    atualizarMapa(id, dados) {
        const mapas = readAll();
        const idx = mapas.findIndex((m) => m.id === id);
        if (idx === -1) return null;

        mapas[idx] = normalizeRecord(mapas[idx], dados);
        writeAll(mapas);
        return mapas[idx];
    },

    excluirMapa(id) {
        const mapas = readAll();
        const filtrados = mapas.filter((m) => m.id !== id);
        if (filtrados.length === mapas.length) return false;
        writeAll(filtrados);
        return true;
    }
};