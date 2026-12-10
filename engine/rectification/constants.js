const OBLIQUITY_DEG = 23.4392911;
const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

const EXALTATIONS = {
    0: "Sol", 1: "Lua", 3: "Júpiter", 5: "Mercúrio",
    6: "Saturno", 9: "Marte", 11: "Vênus"
};

// Triplicidades de Doroteu: [Diurno, Noturno, Participante]
const DOROTHEAN_TRIPLICITY = {
    Fogo: ["Sol", "Júpiter", "Saturno"],
    Terra: ["Vênus", "Lua", "Marte"],
    Ar: ["Saturno", "Mercúrio", "Júpiter"],
    Água: ["Vênus", "Marte", "Lua"]
};

const SIGN_ELEMENT = [
    "Fogo", "Terra", "Ar", "Água",
    "Fogo", "Terra", "Ar", "Água",
    "Fogo", "Terra", "Ar", "Água"
];

// Termos Egípcios (al-Ḥudūd) — limites cumulativos de 0° a 30°
const EGYPTIAN_TERMS = [
    [["Júpiter", 6], ["Vênus", 12], ["Mercúrio", 20], ["Marte", 25], ["Saturno", 30]],
    [["Vênus", 8], ["Mercúrio", 14], ["Júpiter", 22], ["Saturno", 27], ["Marte", 30]],
    [["Mercúrio", 6], ["Júpiter", 12], ["Vênus", 17], ["Marte", 24], ["Saturno", 30]],
    [["Marte", 7], ["Vênus", 13], ["Mercúrio", 19], ["Júpiter", 26], ["Saturno", 30]],
    [["Júpiter", 6], ["Vênus", 11], ["Saturno", 18], ["Mercúrio", 24], ["Marte", 30]],
    [["Mercúrio", 7], ["Vênus", 17], ["Júpiter", 21], ["Marte", 28], ["Saturno", 30]],
    [["Saturno", 6], ["Mercúrio", 14], ["Júpiter", 21], ["Vênus", 28], ["Marte", 30]],
    [["Marte", 7], ["Vênus", 11], ["Mercúrio", 19], ["Júpiter", 24], ["Saturno", 30]],
    [["Júpiter", 12], ["Vênus", 17], ["Mercúrio", 21], ["Saturno", 26], ["Marte", 30]],
    [["Mercúrio", 7], ["Júpiter", 14], ["Vênus", 22], ["Saturno", 26], ["Marte", 30]],
    [["Mercúrio", 7], ["Vênus", 13], ["Júpiter", 20], ["Marte", 25], ["Saturno", 30]],
    [["Vênus", 12], ["Júpiter", 16], ["Mercúrio", 19], ["Marte", 28], ["Saturno", 30]]
];

const CHALDEAN_FACE_CYCLE = ["Marte", "Sol", "Vênus", "Mercúrio", "Lua", "Saturno", "Júpiter"];
const CHALDEAN_SUB_ORDER = ["Sol", "Vênus", "Mercúrio", "Lua", "Saturno", "Júpiter", "Marte"];

const FIRDARIA_DIURNA = [
    ["Sol", 10], ["Vênus", 8], ["Mercúrio", 13], ["Lua", 9],
    ["Saturno", 11], ["Júpiter", 12], ["Marte", 7],
    ["Nodo Norte", 3], ["Nodo Sul", 2]
];

const FIRDARIA_NOTURNA = [
    ["Lua", 9], ["Saturno", 11], ["Júpiter", 12], ["Marte", 7],
    ["Sol", 10], ["Vênus", 8], ["Mercúrio", 13],
    ["Nodo Norte", 3], ["Nodo Sul", 2]
];

// Anos menores dos signos (Vettius Valens — Aphesis / Liberação Zodiacal)
const VALENS_SIGN_YEARS = [15, 8, 20, 25, 19, 20, 8, 15, 12, 27, 30, 12];

const PLANET_NATURE = {
    Sol: { seita: "diurna", quente: true },
    Júpiter: { seita: "diurna", quente: true },
    Saturno: { seita: "diurna", quente: false },
    Lua: { seita: "noturna", quente: false },
    Vênus: { seita: "noturna", quente: false },
    Marte: { seita: "noturna", quente: true },
    Mercúrio: { seita: "mista", quente: false }
};

const EVENT_CATEGORIES = {
    carreira: {
        id: "carreira",
        label: "Carreira, Promoção, Concurso ou Honras",
        casas: [10, 6, 11],
        significadores: ["Sol", "Júpiter", "Saturno", "Mercúrio"],
        angulosChave: ["mc", "asc"],
        loteZR: "espirito",
        peso: 1.25
    },
    casamento: {
        id: "casamento",
        label: "Casamento, Noivado ou Relacionamento Marcante",
        casas: [7, 5, 1],
        significadores: ["Vênus", "Lua", "Júpiter"],
        angulosChave: ["asc", "dsc", "mc"],
        loteZR: "fortuna",
        peso: 1.25
    },
    lar_mudanca: {
        id: "lar_mudanca",
        label: "Mudança de Cidade/Casa, Imóveis ou Pais",
        casas: [4, 9, 3],
        significadores: ["Lua", "Saturno", "Júpiter"],
        angulosChave: ["ic", "mc", "asc"],
        loteZR: "fortuna",
        peso: 1.15
    },
    saude_acidente: {
        id: "saude_acidente",
        label: "Cirurgia, Acidente, Crise Física ou Recuperação",
        casas: [1, 6, 8, 12],
        significadores: ["Marte", "Saturno", "Lua", "Sol"],
        angulosChave: ["asc", "dsc"],
        loteZR: "fortuna",
        peso: 1.3
    },
    financas: {
        id: "financas",
        label: "Grande Ganho, Negócio, Herança ou Perda Financeira",
        casas: [2, 8, 11],
        significadores: ["Júpiter", "Vênus", "Saturno", "Mercúrio"],
        angulosChave: ["mc", "asc", "fortuna"],
        loteZR: "fortuna",
        peso: 1.1
    },
    estudos_viagem: {
        id: "estudos_viagem",
        label: "Faculdade, Formatura, Viagem Longa ou Questão Jurídica",
        casas: [9, 3, 10],
        significadores: ["Mercúrio", "Júpiter", "Lua"],
        angulosChave: ["mc", "asc"],
        loteZR: "espirito",
        peso: 1.05
    },
    filhos_romance: {
        id: "filhos_romance",
        label: "Nascimento de Filho, Conquista Criativa ou Afetiva",
        casas: [5, 1, 11],
        significadores: ["Vênus", "Júpiter", "Lua"],
        angulosChave: ["asc", "mc"],
        loteZR: "fortuna",
        peso: 1.15
    },
    perda_luto: {
        id: "perda_luto",
        label: "Luto Familiar, Separação ou Encerramento Profundo",
        casas: [4, 8, 12, 7],
        significadores: ["Saturno", "Marte", "Lua"],
        angulosChave: ["ic", "asc", "dsc"],
        loteZR: "fortuna",
        peso: 1.2
    }
};

module.exports = {
    OBLIQUITY_DEG,
    DEG2RAD,
    RAD2DEG,
    EXALTATIONS,
    DOROTHEAN_TRIPLICITY,
    SIGN_ELEMENT,
    EGYPTIAN_TERMS,
    CHALDEAN_FACE_CYCLE,
    CHALDEAN_SUB_ORDER,
    FIRDARIA_DIURNA,
    FIRDARIA_NOTURNA,
    VALENS_SIGN_YEARS,
    PLANET_NATURE,
    EVENT_CATEGORIES
};