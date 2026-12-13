const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const SOURCE_DIR = path.join(__dirname, "data");
const SOURCE_FILE = path.join(SOURCE_DIR, "mapas.json");
const DATA_FILE = process.env.VERCEL ? "/tmp/mapas.json" : SOURCE_FILE;

function buildSeed() {
    return [
        {
            id: crypto.randomUUID(),
            nome: "Mapa de Exemplo",
            sexo: "masculino",
            seitaModo: "auto",
            dataNascimento: "1995-03-08",
            horaNascimento: "09:05:01",
            cidade: "Belo Horizonte, MG, Brasil",
            latitude: -19.9167,
            longitude: -43.9345,
            fusoHorario: "-03:00",
            notas: "Zodíaco Tropical · Casas de Signo Inteiro",
            filtros: null,
            criadoEm: new Date().toISOString(),
            atualizadoEm: new Date().toISOString()
        }
    ];
}

function ensureStorage() {
    if (!process.env.VERCEL && !fs.existsSync(SOURCE_DIR)) {
        fs.mkdirSync(SOURCE_DIR, { recursive: true });
    }
    if (!fs.existsSync(DATA_FILE)) {
        if (process.env.VERCEL && fs.existsSync(SOURCE_FILE)) {
            fs.copyFileSync(SOURCE_FILE, DATA_FILE);
        } else {
            fs.writeFileSync(DATA_FILE, JSON.stringify(buildSeed(), null, 2), "utf-8");
        }
    }
}

function readAll() {
    ensureStorage();
    try {
        return JSON.parse(fs.readFileSync(DATA_FILE, "utf-8"));
    } catch (_) {
        return buildSeed();
    }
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
        filtros: dados.filtros !== undefined ? dados.filtros : (existing?.filtros ?? null),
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
        const novo = { id: crypto.randomUUID(), ...normalizeRecord(null, dados) };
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
    atualizarFiltros(id, filtros) {
        const mapas = readAll();
        const idx = mapas.findIndex((m) => m.id === id);
        if (idx === -1) return null;
        mapas[idx] = {
            ...mapas[idx],
            filtros: filtros ?? null
        };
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