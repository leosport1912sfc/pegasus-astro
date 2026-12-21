/**
 * engine/classical-catalogs.js
 * Catálogos e cálculos complementares da Astrologia Árabe-Medieval:
 * 1. As 48 Constelações Clássicas (Kitāb Ṣuwar al-Kawākib — al-Ṣūfī / Ptolomeu)
 * 2. Os 36 Decanatos / Faces Caldeias (al-Wujūh — Abū Maʿshar / Ghāyat al-Ḥakīm)
 * 3. Antíscia e Contra-antíscia (Graus Espelho pelo eixo 0° Câncer / 0° Capricórnio)
 */

const { norm360 } = require("./ephemeris");

const SIGN_NAMES = [
    "Áries", "Touro", "Gêmeos", "Câncer", "Leão", "Virgem",
    "Libra", "Escorpião", "Sagitário", "Capricórnio", "Aquário", "Peixes"
];

function fmtLon(lon) {
    const n = norm360(lon);
    const s = Math.floor(n / 30);
    const d = Math.floor(n % 30);
    const m = Math.floor((n % 1) * 60);
    return `${String(d).padStart(2, "0")}°${String(m).padStart(2, "0")}' ${SIGN_NAMES[s]}`;
}

function angularDiff(a, b) {
    let d = Math.abs(norm360(a) - norm360(b));
    return d > 180 ? 360 - d : d;
}

/* ==========================================================================
   1. AS 48 CONSTELAÇÕES CLÁSSICAS (ṢUWAR AL-KAWĀKIB — AL-ṢŪFĪ)
   ========================================================================== */
const CLASSICAL_CONSTELLATIONS = {
    setentrionais: [
        { n: 1, nome: "Ursa Menor", latim: "Ursa Minor", arabe: "al-Dubb al-Aṣghar" },
        { n: 2, nome: "Ursa Maior", latim: "Ursa Major", arabe: "al-Dubb al-Akbar" },
        { n: 3, nome: "Dragão", latim: "Draco", arabe: "al-Tinnīn" },
        { n: 4, nome: "Cefeu", latim: "Cepheus", arabe: "Qīqāwus" },
        { n: 5, nome: "Boieiro", latim: "Boötes", arabe: "al-ʿAwwāʾ" },
        { n: 6, nome: "Coroa Boreal", latim: "Corona Borealis", arabe: "al-Iklīl al-Shamālī / al-Fakka" },
        { n: 7, nome: "Hércules (O Ajoelhado)", latim: "Hercules", arabe: "al-Jāthī ʿalā Rukbatayhi" },
        { n: 8, nome: "Lira", latim: "Lyra", arabe: "al-Shalyāq / al-Nasr al-Wāqiʿ" },
        { n: 9, nome: "Cisne (A Galinha)", latim: "Cygnus", arabe: "al-Ṭāʾir / al-Dajāja" },
        { n: 10, nome: "Cassiopeia", latim: "Cassiopeia", arabe: "Dhāt al-Kursī" },
        { n: 11, nome: "Perseu", latim: "Perseus", arabe: "Barshāwush (Ḥāmil Raʾs al-Ghūl)" },
        { n: 12, nome: "Cocheiro", latim: "Auriga", arabe: "Mumsik al-Aʿinna" },
        { n: 13, nome: "Serpentário (Ofiúco)", latim: "Ophiuchus", arabe: "al-Ḥawwāʾ" },
        { n: 14, nome: "Serpente", latim: "Serpens", arabe: "al-Ḥayya" },
        { n: 15, nome: "Flecha", latim: "Sagitta", arabe: "al-Sahm" },
        { n: 16, nome: "Águia", latim: "Aquila", arabe: "al-ʿUqāb / al-Nasr al-Ṭāʾir" },
        { n: 17, nome: "Delfim", latim: "Delphinus", arabe: "al-Dulfīn" },
        { n: 18, nome: "Cavalo Menor", latim: "Equuleus", arabe: "Qiṭʿat al-Faras" },
        { n: 19, nome: "Pégaso", latim: "Pegasus", arabe: "al-Faras al-Aʿẓam" },
        { n: 20, nome: "Andrômeda", latim: "Andromeda", arabe: "al-Marʾa al-Musalsala" },
        { n: 21, nome: "Triângulo", latim: "Triangulum", arabe: "al-Muthallath" }
    ],
    zodiacais: [
        { n: 22, nome: "Áries (Carneiro)", latim: "Aries", arabe: "al-Ḥamal" },
        { n: 23, nome: "Touro", latim: "Taurus", arabe: "al-Thawr" },
        { n: 24, nome: "Gêmeos", latim: "Gemini", arabe: "al-Tawʾamān / al-Jawzāʾ" },
        { n: 25, nome: "Câncer (Caranguejo)", latim: "Cancer", arabe: "al-Saraṭān" },
        { n: 26, nome: "Leão", latim: "Leo", arabe: "al-Asad" },
        { n: 27, nome: "Virgem", latim: "Virgo", arabe: "al-ʿAdhrāʾ / al-Sunbula" },
        { n: 28, nome: "Libra (Balança)", latim: "Libra", arabe: "al-Mīzān" },
        { n: 29, nome: "Escorpião", latim: "Scorpius", arabe: "al-ʿAqrab" },
        { n: 30, nome: "Sagitário (Arqueiro)", latim: "Sagittarius", arabe: "al-Rāmī / al-Qaws" },
        { n: 31, nome: "Capricórnio", latim: "Capricornus", arabe: "al-Jady" },
        { n: 32, nome: "Aquário (Aguadeiro)", latim: "Aquarius", arabe: "Sākib al-Māʾ / al-Dalw" },
        { n: 33, nome: "Peixes", latim: "Pisces", arabe: "al-Samakatān / al-Ḥūt" }
    ],
    austrais: [
        { n: 34, nome: "Baleia", latim: "Cetus", arabe: "Qīṭus" },
        { n: 35, nome: "Órion (O Gigante)", latim: "Orion", arabe: "al-Jabbār / al-Jawzāʾ" },
        { n: 36, nome: "Erídano (O Rio)", latim: "Eridanus", arabe: "al-Nahr" },
        { n: 37, nome: "Lebre", latim: "Lepus", arabe: "al-Arnab" },
        { n: 38, nome: "Cão Maior", latim: "Canis Major", arabe: "al-Kalb al-Akbar" },
        { n: 39, nome: "Cão Menor", latim: "Canis Minor", arabe: "al-Kalb al-Aṣghar" },
        { n: 40, nome: "Navio Argo", latim: "Argo Navis", arabe: "al-Safīna" },
        { n: 41, nome: "Hidra", latim: "Hydra", arabe: "al-Shujāʿ" },
        { n: 42, nome: "Taça", latim: "Crater", arabe: "al-Bāṭiya" },
        { n: 43, nome: "Corvo", latim: "Corvus", arabe: "al-Ghurāb" },
        { n: 44, nome: "Centauro", latim: "Centaurus", arabe: "Qanṭūrus" },
        { n: 45, nome: "Lobo (A Fera)", latim: "Lupus", arabe: "al-Sabuʿ" },
        { n: 46, nome: "Altar (Turíbulo)", latim: "Ara", arabe: "al-Mijmara" },
        { n: 47, nome: "Coroa Austral", latim: "Corona Australis", arabe: "al-Iklīl al-Janūbī" },
        { n: 48, nome: "Peixe Austral", latim: "Piscis Austrinus", arabe: "al-Ḥūt al-Janūbī" }
    ]
};

/* ==========================================================================
   2. OS 36 DECANATOS / FACES CALDEIAS (AL-WUJŪH)
   Ordem caldeia a partir de 0° Áries: Marte, Sol, Vênus, Mercúrio, Lua, Saturno, Júpiter
   ========================================================================== */
const CHALDEAN_FACES_ORDER = ["Marte", "Sol", "Vênus", "Mercúrio", "Lua", "Saturno", "Júpiter"];

const DECAN_TEXTS = [
    // Áries (0–2)
    "Face de coragem direta, iniciativa pronta e vigor executivo; pede disciplina contra a pressa.",
    "Face de nobreza, honra, desejo de liderança e reconhecimento pelo mérito próprio.",
    "Face de sutileza, sociabilidade, gosto estético e diplomacia aplicada à ação.",
    // Touro (3–5)
    "Face de engenho prático, comércio, agricultura e habilidade manual ou técnica.",
    "Face de força estável, poder de realização, constância e cuidado com bens materiais.",
    "Face de sobriedade, trabalho paciente, resistência e construção de longo prazo.",
    // Gêmeos (6–8)
    "Face de escrita, cálculo, ensino, viagens úteis e amplitude de estudos.",
    "Face de rapidez mental, arrojo nas negociações e energia voltada à conquista.",
    "Face de clareza expressiva, criatividade, boa reputação e trato elegante.",
    // Câncer (9–11)
    "Face de sensibilidade artística, simpatia, acolhimento e afeto protetor.",
    "Face de memória viva, comércio ágil, astúcia prática e adaptação rápida.",
    "Face de movimento constante, viagens, proteção familiar e mudança de ciclos.",
    // Leão (12–14)
    "Face de autoridade firme, perseverança austera e sustentação de grandes obras.",
    "Face de magnanimidade, justiça, prosperidade e liderança respeitada.",
    "Face de bravura, determinação incisiva e vitória obtida por coragem.",
    // Virgem (15–17)
    "Face de organização luminosa, trabalho produtivo e clareza administrativa.",
    "Face de refinamento técnico, senso de proporção, cuidado e bom gosto.",
    "Face de análise profunda, escrita precisa, cálculo e domínio de sistemas.",
    // Libra (18–20)
    "Face de justiça equilibrada, sensibilidade social e proteção aos acordos.",
    "Face de sobriedade diplomática, estabilidade nos contratos e paciência.",
    "Face de concórdia, sabedoria ética, alianças prósperas e boa fortuna.",
    // Escorpião (21–23)
    "Face de determinação intensa, estratégia defensiva e coragem diante de provas.",
    "Face de presença magnética, poder reservado e ambição bem direcionada.",
    "Face de profundidade afetiva, lealdade intensa e atração silenciosa.",
    // Sagitário (24–26)
    "Face de mente rápida, filosofia prática, ensino e viagens instrutivas.",
    "Face de busca por horizontes amplos, intuição e adaptação em terras distantes.",
    "Face de firmeza moral, disciplina nos estudos superiores e constância.",
    // Capricórnio (27–29)
    "Face de expansão estruturada, cargos de confiança e patrimônio bem gerido.",
    "Face de esforço resoluto, superação de obstáculos e conquista prática.",
    "Face de honra conquistada pelo mérito, liderança sóbria e estabilidade.",
    // Aquário (30–32)
    "Face de amizade refinada, sociabilidade seletiva e gosto por ideias harmônicas.",
    "Face de intelecto original, ciência, escrita técnica e visão sistêmica.",
    "Face de sensibilidade coletiva, intuição e capacidade de unir pessoas.",
    // Peixes (33–35)
    "Face de recolhimento sábio, paciência espiritual e resistência silenciosa.",
    "Face de compaixão generosa, proteção, fé elevada e bons frutos discretos.",
    "Face de coragem silenciosa, encerramento de ciclos e força interior."
];

const THIRTY_SIX_DECANS = Array.from({ length: 36 }, (_, idx) => {
    const signIndex = Math.floor(idx / 3);
    const faceNum = (idx % 3) + 1; // 1, 2 ou 3
    const regente = CHALDEAN_FACES_ORDER[idx % 7];
    const inicio = (faceNum - 1) * 10;
    const fim = faceNum * 10;
    return {
        numero: idx + 1,
        signIndex,
        signo: SIGN_NAMES[signIndex],
        face: faceNum,
        faixa: `${inicio}°–${fim}° ${SIGN_NAMES[signIndex]}`,
        regente,
        texto: DECAN_TEXTS[idx]
    };
});

function getDecanByLon(lon) {
    const n = norm360(lon);
    const idx = Math.min(35, Math.floor(n / 10));
    return THIRTY_SIX_DECANS[idx];
}

/* ==========================================================================
   3. ANTÍSCIA E CONTRA-ANTÍSCIA (GRAUS ESPELHO)
   Espelhamento pelo eixo 0° Câncer (90°) / 0° Capricórnio (270°):
   Antíscio(lon) = norm360(180 - lon)
   Contra-antíscio(lon) = norm360(360 - lon)
   ========================================================================== */
function getAntiscion(lon) {
    const antLon = norm360(180 - norm360(lon));
    return {
        lon: Number(antLon.toFixed(4)),
        signIndex: Math.floor(antLon / 30),
        signo: SIGN_NAMES[Math.floor(antLon / 30)],
        formatado: fmtLon(antLon)
    };
}

function getContraAntiscion(lon) {
    const cLon = norm360(360 - norm360(lon));
    return {
        lon: Number(cLon.toFixed(4)),
        signIndex: Math.floor(cLon / 30),
        signo: SIGN_NAMES[Math.floor(cLon / 30)],
        formatado: fmtLon(cLon)
    };
}

/**
 * Mapeia contatos por Antíscia (conjunção oculta) e Contra-antíscia (oposição oculta)
 * entre os 7 planetas clássicos e os ângulos principais (ASC e MC).
 */
function findAntisciaContacts(calculo, maxOrb = 2.0) {
    const points = [
        ...Object.values(calculo.planetas).map((p) => ({ nome: p.nome, lon: p.lon, casa: p.house })),
        { nome: "Ascendente", lon: calculo.angulos.asc.lon, casa: 1 },
        {
            nome: "Meio do Céu",
            lon: calculo.angulos.mc.lon,
            casa: ((calculo.angulos.mc.signIndex - calculo.angulos.asc.signIndex + 12) % 12) + 1
        }
    ];

    const contatos = [];
    for (let i = 0; i < points.length; i++) {
        const ant = getAntiscion(points[i].lon);
        const contra = getContraAntiscion(points[i].lon);

        for (let j = i + 1; j < points.length; j++) {
            const orbAnt = angularDiff(ant.lon, points[j].lon);
            if (orbAnt <= maxOrb) {
                contatos.push({
                    p1: points[i].nome,
                    p2: points[j].nome,
                    tipo: "Antíscia",
                    efeito: "Conjunção oculta (graus de mesma luz)",
                    orb: Number(orbAnt.toFixed(2)),
                    grauEspelho: ant.formatado,
                    texto: `${points[i].nome} e ${points[j].nome} conectam-se por Antíscia (${orbAnt.toFixed(2)}°): atuam como uma conjunção discreta nos bastidores, unindo a Casa ${points[i].casa} à Casa ${points[j].casa}.`
                });
            }

            const orbContra = angularDiff(contra.lon, points[j].lon);
            if (orbContra <= maxOrb) {
                contatos.push({
                    p1: points[i].nome,
                    p2: points[j].nome,
                    tipo: "Contra-antíscia",
                    efeito: "Oposição oculta",
                    orb: Number(orbContra.toFixed(2)),
                    grauEspelho: contra.formatado,
                    texto: `${points[i].nome} e ${points[j].nome} conectam-se por Contra-antíscia (${orbContra.toFixed(2)}°): tensão sutil semelhante a uma oposição entre a Casa ${points[i].casa} e a Casa ${points[j].casa}.`
                });
            }
        }
    }

    return contatos.sort((a, b) => a.orb - b.orb);
}

/* Catálogo Oficial das Partes Árabes (al-Sihām) com nomenclatura técnica padronizada (Sahm) */
const ARABIC_LOTS_CATALOG = {
    Fortuna: { titulo: "Fortuna", arabe: "Sahm al-Saʿāda", definicao: "O Lote da Fortuna (Sahm al-Saʿāda) sintetiza corpo, sustento material e o curso espontâneo dos eventos." },
    Espirito: { titulo: "Espírito", arabe: "Sahm al-Ghayb", definicao: "O Lote do Espírito (Sahm al-Ghayb) representa a mente ativa, a vocação consciente e as ações iniciadas por deliberação própria." },
    Piedade: { titulo: "Piedade", arabe: "Sahm al-Dīn", definicao: "O Lote da Piedade e Religião (Sahm al-Dīn) avalia a retidão ética, a busca por sentido elevado e a conduta moral." },
    Vitoria: { titulo: "Vitória", arabe: "Sahm al-Ghalaba", definicao: "O Lote da Vitória (Sahm al-Ghalaba) combina Júpiter e o Espírito para revelar triunfos legítimos, aprovações em exames e superação de concorrentes." },
    Necessidade: { titulo: "Necessidade", arabe: "Sahm al-Ḍarūra", definicao: "O Lote da Necessidade (Sahm al-Ḍarūra) mostra os compromissos inevitáveis e as exigências que lapidam sua competência prática." },
    Nemesis: { titulo: "Nêmesis", arabe: "Sahm al-Qiṣāṣ", definicao: "O Lote de Nêmesis (Sahm al-Qiṣāṣ) atua na tradição hermética como um radar de prudência diante de desgastes ocultos ou cobranças silenciosas." },
    Coragem: { titulo: "Coragem", arabe: "Sahm al-Shajāʿa", definicao: "O Lote da Coragem e Audácia (Sahm al-Shajāʿa) une Marte e a Fortuna para revelar onde você mobiliza firmeza e iniciativa diante de desafios." },
    Filhos: { titulo: "Filhos", arabe: "Sahm al-Awlād", definicao: "O Lote dos Filhos (Sahm al-Awlād) avalia a descendência, a fertilidade criativa e a continuidade do legado pessoal." },
    CasamentoArabe: { titulo: "Casamento (Árabe)", arabe: "Sahm al-Tazwīj", definicao: "O Lote do Casamento (Tradição Árabe) mede a distância de Vênus ao Descendente (sem inversão noturna) como marcador direto de união formal." },
    CasamentoValens: { titulo: "Casamento (Valens)", arabe: "Sahm al-Tazwīj (Wālīs)", definicao: "O Lote do Casamento (Vettius Valens) relaciona Vênus e Júpiter para avaliar harmonia conjugal, suporte mútuo e formalização duradoura." },
    CasamentoHomens: { titulo: "Casamento (Homens · Hermes)", arabe: "Sahm al-Tazwīj li-l-Rijāl", definicao: "O Lote do Casamento dos Homens (Hermes / Abū Maʿshar) é o principal indicador tradicional de estrutura matrimonial." },
    CasamentoMulheresValens: { titulo: "Casamento (Mulheres · Valens)", arabe: "Sahm al-Tazwīj li-l-Nisāʾ (Wālīs)", definicao: "O Lote do Casamento das Mulheres (Valens / Abū Maʿshar) indica o ritmo dos encontros e a concretização do vínculo conjugal." },
    CasamentoMulheresHermes: { titulo: "Casamento (Mulheres · Hermes)", arabe: "Sahm al-Tazwīj li-l-Nisāʾ", definicao: "O Lote do Casamento das Mulheres (Hermes / Abū Maʿshar) julga a firmeza e a durabilidade do matrimônio a partir da condição de seu dispositor." },
    UniaoEncontro: { titulo: "União / Encontro", arabe: "Sahm al-Ijtimāʿ", definicao: "O Lote da União e do Encontro (Abū Maʿshar) sinaliza o ato de se unir, o primeiro encontro marcante e o início de um laço afetivo." },
    Eros: { titulo: "Eros", arabe: "Sahm al-ʿIshq", definicao: "O Lote Hermético de Eros revela o desejo, a atração mútua e os envolvimentos afetivos que precedem ou definem um relacionamento." },
    AmorPrazer: { titulo: "Amor e Prazer", arabe: "Sahm al-Maḥabba wa-l-Ladhdha", definicao: "O Lote do Amor e Prazer (Abū Maʿshar) conecta o eixo Espírito–Fortuna para descrever o romance, o namoro e o deleite afetivo." },
    FacilidadeCasamento: { titulo: "Facilidade no Casamento", arabe: "Sahm Taysīr al-Tazwīj", definicao: "O Lote da Facilidade no Casamento (Abū Maʿshar) mede a fluidez e a ausência de entraves para encontrar um par e avançar ao compromisso." },
    Nupcias: { titulo: "Núpcias / Celebração", arabe: "Sahm al-ʿUrs", definicao: "O Lote das Núpcias e Celebração (Al-Bīrūnī) rege a cerimônia, a formalização social, o acordo público e a festa de casamento." }
};

module.exports = {
    CLASSICAL_CONSTELLATIONS,
    THIRTY_SIX_DECANS,
    ARABIC_LOTS_CATALOG,
    getDecanByLon,
    getAntiscion,
    getContraAntiscion,
    findAntisciaContacts
};