/* ==========================================================================
   QUADRADOS MÁGICOS PLANETÁRIOS (AL-WAFQ / KAMEAS)
   ========================================================================== */
const KAMEAS = {
    Saturno: {
        ordem: 3,
        constante: 15,
        somaTotal: 45,
        inteligencia: "Agiel",
        espirito: "Zazel",
        diaMetal: "Chumbo (al-Raṣāṣ) na hora planetária de Saturno do sábado",
        uso: "Estrutura, proteção contra perdas, estabilidade em imóveis, disciplina e justiça paciente.",
        matriz: [
            [4, 9, 2],
            [3, 5, 7],
            [8, 1, 6]
        ]
    },
    Júpiter: {
        ordem: 4,
        constante: 34,
        somaTotal: 136,
        inteligencia: "Iophiel",
        espirito: "Hismael",
        diaMetal: "Estanho (al-Qaṣdīr) na hora planetária de Júpiter da quinta-feira",
        uso: "Prosperidade, proteção legal, favor de juízes e autoridades, autoridade espiritual e expansão.",
        matriz: [
            [4, 14, 15, 1],
            [9, 7, 6, 12],
            [5, 11, 10, 8],
            [16, 2, 3, 13]
        ]
    },
    Marte: {
        ordem: 5,
        constante: 65,
        somaTotal: 325,
        inteligencia: "Graphiel",
        espirito: "Bartzabel",
        diaMetal: "Ferro (al-Ḥadīd) na hora planetária de Marte da terça-feira",
        uso: "Coragem em disputas, defesa contra adversários, superação de obstáculos e vigor estratégico.",
        matriz: [
            [11, 24, 7, 20, 3],
            [4, 12, 25, 8, 16],
            [17, 5, 13, 21, 9],
            [10, 18, 1, 14, 22],
            [23, 6, 19, 2, 15]
        ]
    },
    Sol: {
        ordem: 6,
        constante: 111,
        somaTotal: 666,
        inteligencia: "Nakhiel",
        espirito: "Sorath",
        diaMetal: "Ouro (al-Dhahab) na hora planetária do Sol do domingo",
        uso: "Honra pública, liderança, vitalidade, clareza de propósito e favor de figuras de autoridade.",
        matriz: [
            [6, 32, 3, 34, 35, 1],
            [7, 11, 27, 28, 8, 30],
            [19, 14, 16, 15, 23, 24],
            [18, 20, 22, 21, 17, 13],
            [25, 29, 10, 9, 26, 12],
            [36, 5, 33, 4, 2, 31]
        ]
    },
    Vênus: {
        ordem: 7,
        constante: 175,
        somaTotal: 1225,
        inteligencia: "Hagiel",
        espirito: "Kedemel",
        diaMetal: "Cobre (al-Nuḥās) na hora planetária de Vênus da sexta-feira",
        uso: "Atrair amor, reconciliar pessoas distanciadas, inspiração artística, beleza e concórdia.",
        matriz: [
            [22, 47, 16, 41, 10, 35, 4],
            [5, 23, 48, 17, 42, 11, 29],
            [30, 6, 24, 49, 18, 36, 12],
            [13, 31, 7, 25, 43, 19, 37],
            [38, 14, 32, 1, 26, 44, 20],
            [21, 39, 8, 33, 2, 27, 45],
            [46, 15, 40, 9, 34, 3, 28]
        ]
    },
    Mercúrio: {
        ordem: 8,
        constante: 260,
        somaTotal: 2080,
        inteligencia: "Tiriel",
        espirito: "Taphthartharath",
        diaMetal: "Ligas metálicas ou prata na hora planetária de Mercúrio da quarta-feira",
        uso: "Eloquência, memória, comércio, negociações, escrita, contratos e clareza analítica.",
        matriz: [
            [8, 58, 59, 5, 4, 62, 63, 1],
            [49, 15, 14, 52, 53, 11, 10, 56],
            [41, 23, 22, 44, 45, 19, 18, 48],
            [32, 34, 35, 29, 28, 38, 39, 25],
            [40, 26, 27, 37, 36, 30, 31, 33],
            [17, 47, 46, 20, 21, 43, 42, 24],
            [9, 55, 54, 12, 13, 51, 50, 16],
            [64, 2, 3, 61, 60, 6, 7, 57]
        ]
    },
    Lua: {
        ordem: 9,
        constante: 369,
        somaTotal: 3321,
        inteligencia: "Malkah be-Tarshishim",
        espirito: "Chasmodai",
        diaMetal: "Prata (al-Fiḍḍa) na hora planetária da Lua da segunda-feira",
        uso: "Viagens seguras, proteção no lar, receptividade pública, intuição e fluxos favoráveis.",
        matriz: [
            [37, 78, 29, 70, 21, 62, 13, 54, 5],
            [6, 38, 79, 30, 71, 22, 63, 14, 46],
            [47, 7, 39, 80, 31, 72, 23, 55, 15],
            [16, 48, 8, 40, 81, 32, 64, 24, 56],
            [57, 17, 49, 9, 41, 73, 33, 65, 25],
            [26, 58, 18, 50, 1, 42, 74, 34, 66],
            [67, 27, 59, 10, 51, 2, 43, 75, 35],
            [36, 68, 19, 60, 11, 52, 3, 44, 76],
            [77, 28, 69, 20, 61, 12, 53, 4, 45]
        ]
    }
};

module.exports = { KAMEAS };