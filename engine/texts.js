const { buildAngleAspectText } = require("./traditional");
const { norm360 } = require("./ephemeris");
const { findFixedStarConjunctions } = require("./fixed-stars");
const { getLunarMansionByNumber } = require("./lunar-mansions");
const {
    EROS_IN_SIGNS,
    MARRIAGE_IN_SIGNS,
    getFortuneSignDelineation,
    getPlanetHouseDelineation
} = require("./delineations");
function getPredictiveLazy() {
    return require("./predictive");
}
const {
    CLASSICAL_CONSTELLATIONS,
    getDecanByLon
} = require("./classical-catalogs");
const { applyNatalEditorialReform } = require("./natal-prose");

const SIGN_GLYPHS = ["♈︎", "♉︎", "♊︎", "♋︎", "♌︎", "♍︎", "♎︎", "♏︎", "♐︎", "♑︎", "♒︎", "♓︎"];

const SIGNS_META = [
    { nome: "Áries", arabe: "al-Ḥamal", elemento: "Fogo", qualidade: "Cardeal", regente: "Marte", categoriaFisica: "animal (quadrúpede)", resumo: "iniciativa pronta, franqueza, coragem executiva e impulso direto", corpo: "cabeça, rosto, semblante expressivo e vitalidade muscular", saude: "Governa a cabeça, os olhos e o vigor imediato; convém moderar a pressa, o excesso de calor e a tensão nervosa." },
    { nome: "Touro", arabe: "al-Thawr", elemento: "Terra", qualidade: "Fixo", regente: "Vênus", categoriaFisica: "animal (quadrúpede e robusto)", resumo: "constância, prudência prática, senso estético e construção de obras duradouras", corpo: "pescoço, garganta, ombros firmes e constituição sólida e resistente", saude: "Governa o pescoço, a garganta, a tireoide e a região cervical; pede proteção contra o frio e movimento físico regular." },
    { nome: "Gêmeos", arabe: "al-Jawzāʾ", elemento: "Ar", qualidade: "Mutável", regente: "Mercúrio", categoriaFisica: "humano (esguio e ágil)", resumo: "agilidade mental, estudo, diálogo articulado e destreza nas trocas", corpo: "braços, mãos, pulmões, gestos vivos e porte ágil", saude: "Governa os ombros, braços, mãos e vias respiratórias; pede pausas conscientes para descansar o sistema nervoso." },
    { nome: "Câncer", arabe: "al-Saraṭān", elemento: "Água", qualidade: "Cardeal", regente: "Lua", categoriaFisica: "mudo/aquático (receptivo)", resumo: "zelo protetor, memória longa, intuição sensível e apego às raízes", corpo: "peito, estômago, feições acolhedoras e semblante receptivo", saude: "Governa o peito, o estômago e a digestão; refeições leves e ambiente doméstico sereno preservam o equilíbrio." },
    { nome: "Leão", arabe: "al-Asad", elemento: "Fogo", qualidade: "Fixo", regente: "Sol", categoriaFisica: "animal (quadrúpede e vigoroso)", resumo: "nobreza de ânimo, presença calorosa, lealdade firme e senso de honra", corpo: "coração, coluna dorsal, presença marcante e porte ereto", saude: "Governa o coração, as costas e o calor vital; pede equilíbrio entre esforço, descanso e moderação do desgaste." },
    { nome: "Virgem", arabe: "al-Sunbula", elemento: "Terra", qualidade: "Mutável", regente: "Mercúrio", categoriaFisica: "humano (proporcionado e discreto)", resumo: "rigor técnico, método, discernimento prático e organização precisa", corpo: "ventre, intestinos, expressão atenta e traços proporcionados", saude: "Governa o sistema digestivo inferior e a rotina orgânica; alimentação ordenada e menos autocrítica favorecem a saúde." },
    { nome: "Libra", arabe: "al-Mīzān", elemento: "Ar", qualidade: "Cardeal", regente: "Vênus", categoriaFisica: "humano/equilibrado (simétrico)", resumo: "equidade, conciliação diplomática, senso de proporção e apreço pela harmonia", corpo: "rins, região lombar, simetria facial e porte harmonioso", saude: "Governa os rins, a lombar e o equilíbrio hídrico; boa hidratação e alongamento da coluna são essenciais." },
    { nome: "Escorpião", arabe: "al-ʿAqrab", elemento: "Água", qualidade: "Fixo", regente: "Marte", categoriaFisica: "mudo/aquático (denso e intenso)", resumo: "firmeza inabalável, reserva estratégica, profundidade e capacidade de regeneração", corpo: "órgãos pélvicos, constituição densa e olhar penetrante", saude: "Governa o sistema reprodutor e os processos de eliminação; pede moderação emocional e cuidados preventivos." },
    { nome: "Sagitário", arabe: "al-Qaws", elemento: "Fogo", qualidade: "Mutável", regente: "Júpiter", categoriaFisica: "bicorpóreo (1ª metade humana, 2ª animal)", resumo: "visão ampla, franqueza ética, amor pelo saber superior e busca de horizonte", corpo: "quadris, coxas, estatura vigorosa e expressão franca", saude: "Governa os quadris, as coxas, o nervo ciático e o fígado; caminhadas e moderação à mesa sustentam o vigor." },
    { nome: "Capricórnio", arabe: "al-Jady", elemento: "Terra", qualidade: "Cardeal", regente: "Saturno", categoriaFisica: "animal (seco e resistente)", resumo: "sobriedade, disciplina paciente, senso de dever e governo estruturado", corpo: "joelhos, ossos, pele firme e porte sóbrio e resistente", saude: "Governa os joelhos, ossos, dentes e articulações; calor moderado, boa postura e descanso regular evitam rigidez." },
    { nome: "Aquário", arabe: "al-Dalw", elemento: "Ar", qualidade: "Fixo", regente: "Saturno", categoriaFisica: "humano (longilíneo e reflexivo)", resumo: "razão independente, constância nos princípios, visão sistêmica e senso coletivo", corpo: "tornozelos, circulação, estatura longilínea e expressão reflexiva", saude: "Governa as pernas, tornozelos e circulação; atividade física regular e boa oxigenação favorecem o bem-estar." },
    { nome: "Peixes", arabe: "al-Ḥūt", elemento: "Água", qualidade: "Mutável", regente: "Júpiter", categoriaFisica: "mudo/aquático (suave e fluido)", resumo: "empatia, conciliação, imaginação ampla e receptividade espiritual", corpo: "pés, sistema linfático, olhar profundo e semblante sereno", saude: "Governa os pés e a retenção de líquidos; limites claros na rotina e descanso reparador evitam dispersão." }
];

const EGYPTIAN_TERMS = [
    [[6, "Júpiter"], [12, "Vênus"], [20, "Mercúrio"], [25, "Marte"], [30, "Saturno"]],
    [[8, "Vênus"], [14, "Mercúrio"], [22, "Júpiter"], [27, "Saturno"], [30, "Marte"]],
    [[6, "Mercúrio"], [12, "Júpiter"], [17, "Vênus"], [24, "Marte"], [30, "Saturno"]],
    [[7, "Marte"], [13, "Vênus"], [19, "Mercúrio"], [26, "Júpiter"], [30, "Saturno"]],
    [[6, "Júpiter"], [11, "Vênus"], [18, "Saturno"], [24, "Mercúrio"], [30, "Marte"]],
    [[7, "Mercúrio"], [17, "Vênus"], [21, "Júpiter"], [28, "Marte"], [30, "Saturno"]],
    [[6, "Saturno"], [14, "Mercúrio"], [21, "Júpiter"], [28, "Vênus"], [30, "Marte"]],
    [[7, "Marte"], [11, "Vênus"], [19, "Mercúrio"], [24, "Júpiter"], [30, "Saturno"]],
    [[12, "Júpiter"], [17, "Vênus"], [21, "Mercúrio"], [26, "Saturno"], [30, "Marte"]],
    [[7, "Mercúrio"], [14, "Júpiter"], [22, "Vênus"], [26, "Saturno"], [30, "Marte"]],
    [[7, "Mercúrio"], [13, "Vênus"], [20, "Júpiter"], [25, "Marte"], [30, "Saturno"]],
    [[12, "Vênus"], [16, "Júpiter"], [19, "Mercúrio"], [28, "Marte"], [30, "Saturno"]]
];

function getEgyptianTermRuler(lon) {
    const n = norm360(lon);
    const signIdx = Math.floor(n / 30);
    const deg = n % 30;
    const table = EGYPTIAN_TERMS[signIdx] || EGYPTIAN_TERMS[0];
    for (const [limit, ruler] of table) {
        if (deg < limit) return ruler;
    }
    return table[table.length - 1][1];
}


const HOUSE_THEME_VARIANTS = {
    1: ["identidade e iniciativa pessoal", "postura espontânea e vitalidade", "autonomia e presença no mundo"],
    2: ["sustento material e finanças próprias", "recursos pessoais e ganhos do trabalho", "segurança financeira e gestão de bens"],
    3: ["estudos práticos, comunicação e rotina próxima", "trocas cotidianas e aprendizado aplicado", "escrita, deslocamentos e ambiente imediato"],
    4: ["lar, família de origem e patrimônio imóvel", "raízes familiares e base doméstica", "estabilidade privada e bens de raiz"],
    5: ["criatividade, romances e filhos", "expressão autoral e afetos", "projetos criativos, lazer e descendência"],
    6: ["rotina técnica e cuidados com a saúde", "deveres diários e organização do trabalho", "hábitos preventivos e serviço cotidiano"],
    7: ["casamento, sociedades e contratos", "parcerias duradouras e acordos formais", "vida a dois e alianças estratégicas"],
    8: ["recursos compartilhados e transições", "finanças conjuntas e bens de terceiros", "heranças, partilhas e viradas de ciclo"],
    9: ["estudos superiores, fé e horizontes amplos", "conhecimento avançado e princípios éticos", "filosofia de vida, leis e viagens longas"],
    10: ["carreira, ofício e reputação pública", "vocação, autoridade e legado profissional", "vida pública, chefias e reconhecimento"],
    11: ["amizades fiéis, redes e frutos da carreira", "grupos de confiança e alianças coletivas", "projetos futuros, protetores e suporte social"],
    12: ["privacidade, bastidores e vida interior", "recolhimento restaurador e processos ocultos", "descanso, introspecção e vigilância discreta"]
};

function getHouseThemeVariant(houseNum, idx = 0) {
    const arr = HOUSE_THEME_VARIANTS[houseNum] || HOUSE_THEME_VARIANTS[1];
    return arr[Math.abs(Number(idx) || 0) % arr.length];
}

const HOUSE_META = {
    1: { titulo: "O Ascendente", tipo: "Angular (Watad)", tema: "identidade pessoal, vitalidade, aparência física, temperamento e iniciativas próprias" },
    2: { titulo: "Portal dos Bens", tipo: "Sucedente (Mā Yalī al-Watad)", tema: "sustento material, ganhos financeiros, bens móveis, recursos próprios e segurança prática" },
    3: { titulo: "Deusa (O Lugar da Lua)", tipo: "Cadente (Sāqiṭ)", tema: "comunicação, estudos práticos, escrita, irmãos, vizinhos, rotinas de aprendizado e pequenas viagens" },
    4: { titulo: "O Fundo do Céu", tipo: "Angular (Watad)", tema: "lar, família de origem, raízes, figura paterna, patrimônio imóvel e desfecho das coisas" },
    5: { titulo: "Boa Fortuna", tipo: "Sucedente (Mā Yalī al-Watad)", tema: "alegria, criatividade, prazeres honestos, romances, projetos autorais e filhos" },
    6: { titulo: "Má Fortuna", tipo: "Cadente (Sāqiṭ)", tema: "rotina de trabalho, saúde do corpo, organização diária, esforço técnico e serviço útil" },
    7: { titulo: "O Descendente", tipo: "Angular (Watad)", tema: "relacionamento conjugal, parcerias duradouras, contratos, acordos abertos e vida a dois" },
    8: { titulo: "O Portal Inativo", tipo: "Sucedente (Mā Yalī al-Watad)", tema: "recursos compartilhados, bens do cônjuge ou sócios, heranças, impostos e transições profundas" },
    9: { titulo: "Deus (O Lugar do Sol)", tipo: "Cadente (Sāqiṭ)", tema: "estudos superiores, fé, filosofia de vida, leis, concursos, publicações e viagens longas" },
    10: { titulo: "O Meio do Céu", tipo: "Angular (Watad)", tema: "carreira, profissão, reputação pública, autoridade, liderança e legado" },
    11: { titulo: "Bom Daemon", tipo: "Sucedente (Mā Yalī al-Watad)", tema: "amizades fiéis, grupos, alianças profissionais, proteção de contatos e realização de aspirações" },
    12: { titulo: "Mau Daemon", tipo: "Cadente (Sāqiṭ)", tema: "vida interior, privacidade, recolhimento, bastidores, instituições reservadas e superação de limites ocultos" }
};

const PART_TEXTS = {
    Fortuna: { formula: "ASC + Lua − Sol (diurna) / inverso (noturna)", texto: "Indica o corpo, o sustento material e o modo como a prosperidade concreta se movimenta na vida." },
    Espírito: { formula: "ASC + Sol − Lua (diurna) / inverso (noturna)", texto: "Aponta a mente, a vontade ativa, a vocação consciente e o discernimento interior." },
    Piedade: { formula: "ASC + Mercúrio − Lua (diurna) / inverso (noturna)", texto: "Reflete a inclinação devocional, a retidão moral e a relação com o sagrado e a fé." },
    Eros: { formula: "ASC + Vênus − Espírito (diurna) / inverso (noturna)", texto: "Mostra o impulso do desejo, a atração afetiva e as escolhas do coração." },
    Vitória: { formula: "ASC + Júpiter − Espírito (diurna) / inverso (noturna)", texto: "Indica os meios de conquista, superação de obstáculos e êxito nas empresas." },
    Necessidade: { formula: "ASC + Fortuna − Mercúrio (diurna) / inverso (noturna)", texto: "Sinaliza deveres obrigatórios, restrições e responsabilidades que moldam o caráter." },
    Casamento: { formula: "ASC + Vênus − Saturno (diurna) / inverso (noturna)", texto: "Liga-se ao compromisso conjugal, à união a dois e aos pactos duradouros." },
    Nêmesis: { formula: "ASC + Fortuna − Saturno (diurna) / inverso (noturna)", texto: "Aponta desgastes ocultos, ajustes de contas ou temas que exigem vigilância serena." },
    Coragem: { formula: "ASC + Fortuna − Marte (diurna) / inverso (noturna)", texto: "Reflete a ousadia, o arrojo e a disposição para assumir o primeiro passo." },
    Filhos: { formula: "ASC + Saturno − Júpiter (diurna) / inverso (noturna)", texto: "Relaciona-se à descendência, à continuidade geracional e ao legado criativo." }
};

const PLANET_ROLE = {
    Sol: { arabe: "al-Shams", anjo: "Rūqiyāʾīl", dominio: "espírito vital, honra pública, autoridade consciente e propósito central", oficio: "liderança, gestão pública, cargos de direção, coordenação estratégica e representação institucional", corpo: "porte digno, calor vital, olhar firme e presença perceptível" },
    Lua: { arabe: "al-Qamar", anjo: "Jibrāʾīl", dominio: "corpo físico, memória, vida emocional, lar e fluxo cotidiano", oficio: "cuidado, administração doméstica ou comunitária, atendimento ao público, logística e serviços de apoio", corpo: "feições suaves, expressão receptiva e constituição sensível às rotinas" },
    Mercúrio: { arabe: "ʿUṭārid", anjo: "Mīkāʾīl", dominio: "intelecto, escrita, cálculo, comércio e articulação racional", oficio: "análise de dados, sistemas e tecnologia, escrita técnica, administração, ensino, pesquisa e negociação", corpo: "traços ágeis, olhar desperto, silhueta mais esguia e gestos rápidos" },
    Vênus: { arabe: "al-Zuhrah", anjo: "ʿAnyāʾīl", dominio: "afetos, concórdia, estética, diplomacia e alianças", oficio: "design, artes, diplomacia, curadoria, mediação de relações e serviços voltados ao bem-estar e harmonia", corpo: "harmonia de traços, trato agradável, senso estético natural e postura acolhedora" },
    Marte: { arabe: "al-Mirrīkh", anjo: "Samsamāʾīl", dominio: "coragem, iniciativa executiva, defesa de limites e vigor", oficio: "execução técnica, engenharia, auditoria, esportes, segurança e projetos que exigem decisão firme", corpo: "traços angulosos, musculatura definida, vigor físico e eventual propensão a marcas ou cicatrizes" },
    Júpiter: { arabe: "al-Mushtarī", anjo: "Ṣarfiyāʾīl", dominio: "sabedoria ética, justiça, expansão, ensino e proteção", oficio: "direito, ensino superior, consultoria financeira ou institucional, gestão pública e cargos de conselho", corpo: "porte amplo e confiante, estatura generosa ou tendência a ganhar volume com os anos" },
    Saturno: { arabe: "Zuḥal", anjo: "Kasfiyāʾīl", dominio: "estrutura, paciência, disciplina, imóveis e obras de longo prazo", oficio: "engenharia estrutural, gestão patrimonial, direito administrativo, contabilidade, arquivos e planejamento de longo prazo", corpo: "estrutura óssea marcante, tendência à magreza seca, sobriedade no olhar e resistência física" }
};

const TEMPERAMENT_DETAIL = {
    Sanguíneo: {
        subtitulo: "Quente e Úmido",
        resumo: "Traduz-se em agilidade mental, boa memória associativa, facilidade de comunicação e abertura para conectar ideias e pessoas. Aprende e adapta-se com leveza, rendendo muito mais quando alia entusiasmo a rotina clara.",
        saude: "Na medicina humoral árabe (Al-Bīrūnī), o temperamento Sanguíneo possui abundância de calor e umidade (ligado ao Ar). O organismo responde muito bem a exercícios aeróbicos, boa circulação e sono disciplinado; convém evitar excessos à mesa, dispersão mental e sobrecarga por assumir tarefas demais ao mesmo tempo."
    },
    Colérico: {
        subtitulo: "Quente e Seco",
        resumo: "Traduz-se em iniciativa pronta, foco decisivo, coragem executiva e clareza de propósito. Move-se com vigor diante de metas concretas, beneficiando-se de pausas conscientes para dosar a impaciência.",
        saude: "O temperamento Colérico concentra calor e secura (ligado ao Fogo). O corpo tem alta capacidade de resposta, mas desgasta-se quando submetido a irritação prolongada ou falta de hidratação; alimentos frescos, água abundante e pausas restauradoras preservam o vigor."
    },
    Melancólico: {
        subtitulo: "Frio e Seco",
        resumo: "Traduz-se em profundidade analítica, prudência, constância e rigor técnico. Constrói resultados sólidos e duradouros, rendendo melhor quando equilibra o senso crítico com descanso e confiança.",
        saude: "O temperamento Melancólico combina frio e secura (ligado à Terra). Pede atenção a rigidez articular, tensão acumulada e excesso de preocupação; calor moderado, refeições nutritivas, alongamentos e convívio leve restauram a vitalidade."
    },
    Fleumático: {
        subtitulo: "Frio e Úmido",
        resumo: "Traduz-se em serenidade, empatia, diplomacia e resistência paciente. Acolhe ambientes e pessoas com estabilidade, ganhando força quando define prazos e metas objetivas.",
        saude: "O temperamento Fleumático une frio e umidade (ligado à Água). O corpo beneficia-se de movimento físico constante, boa exposição à luz solar, alimentação leve e horários regulares para evitar lentidão metabólica ou retenção de líquidos."
    }
};

const DAEMON_CORRESPONDENCES = {
    Sol: { metal: "Ouro", pedra: "Rubi ou citrino", cor: "Amarelo-ouro", incenso: "Olíbano e açafrão", quadrado: "6×6 (constante 111)" },
    Lua: { metal: "Prata", pedra: "Pérola ou pedra-da-lua", cor: "Branco-prateado", incenso: "Cânfora e sândalo branco", quadrado: "9×9 (constante 369)" },
    Mercúrio: { metal: "Mercúrio / ligas mistas", pedra: "Ágata ou esmeralda", cor: "Tons mesclados", incenso: "Almáciga e estoraque", quadrado: "8×8 (constante 260)" },
    Vênus: { metal: "Cobre", pedra: "Esmeralda ou lápis-lazúli", cor: "Verde e rosa", incenso: "Sândalo vermelho e rosas", quadrado: "7×7 (constante 175)" },
    Marte: { metal: "Ferro", pedra: "Granada ou jaspe vermelho", cor: "Vermelho-escarlate", incenso: "Sangue-de-drago e pimenta", quadrado: "5×5 (constante 65)" },
    Júpiter: { metal: "Estanho", pedra: "Safira azul ou ametista", cor: "Azul-real e púrpura", incenso: "Açafrão e cedro", quadrado: "4×4 (constante 34)" },
    Saturno: { metal: "Chumbo", pedra: "Ônix ou obsidiana", cor: "Preto e índigo escuro", incenso: "Mirra e benjoim", quadrado: "3×3 (constante 15)" }
};

/* Mediedades clássicas (Al-Bīrūnī / Abū Maʿshar) e velocidade média como fallback */
const MOIETIES = { Sol: 7.5, Lua: 6, Saturno: 4.5, Júpiter: 4.5, Marte: 4, Vênus: 3.5, Mercúrio: 3.5 };
const MEAN_SPEED = { Lua: 13.17, Mercúrio: 1.38, Vênus: 1.2, Sol: 0.985, Marte: 0.52, Júpiter: 0.083, Saturno: 0.033 };

const ASPECT_INFO = [
    { angle: 0, nome: "Conjunção", glyph: "☌", arabe: "al-Qirān", tipo: "concentração", desc: "Funde diretamente a força dos dois pontos no mesmo setor, intensificando ambos os significados em união corporal." },
    { angle: 60, nome: "Sextil", glyph: "∗", arabe: "al-Tasdīs", tipo: "harmonia", desc: "Aspecto de amizade menor e oportunidade: favorece acordos, cooperação e bons resultados mediante iniciativa consciente." },
    { angle: 90, nome: "Quadratura", glyph: "□", arabe: "al-Tarbīʿ", tipo: "tensão", desc: "Aspecto de inimizade produtiva e contraste ativo: cria exigência prática e dinamismo, entregando frutos após esforço e ajuste de ritmo." },
    { angle: 120, nome: "Trígono", glyph: "△", arabe: "al-Tathlīth", tipo: "harmonia", desc: "Aspecto de amizade perfeita e afinidade elemental plena: os pontos colaboram com fluidez, estabilidade e proteção mútua." },
    { angle: 180, nome: "Oposição", glyph: "☍", arabe: "al-Muqābala", tipo: "tensão", desc: "Aspecto de inimizade plena que coloca duas áreas frente a frente, exigindo equilíbrio maduro entre polos contrastantes." }
];

function getSignMeta(signIndex) {
    return SIGNS_META[((signIndex % 12) + 12) % 12];
}

function getTemperamentProfile(principal) {
    const key = Object.keys(TEMPERAMENT_DETAIL).find((k) => String(principal || "").includes(k)) || "Sanguíneo";
    return TEMPERAMENT_DETAIL[key];
}

function fmtDegMinOnly(lon) {
    const inS = norm360(lon) % 30;
    const d = Math.floor(inS);
    const m = Math.floor((inS - d) * 60);
    return `${String(d).padStart(2, "0")}°${String(m).padStart(2, "0")}'`;
}

function getHouseSignRelation(fromHouse, toHouse) {
    const diff = ((toHouse - fromHouse) + 12) % 12;
    if (diff === 0) return "está em casa própria, conferindo autonomia, visibilidade direta e firmeza a este setor";
    if (diff === 6) return "forma oposição por signo inteiro à casa que governa, pedindo equilíbrio constante entre interesses contrastantes";
    if ([2, 10].includes(diff)) return "testemunha a própria casa por sextil de signo inteiro, apoiando este setor com cooperação e oportunidades práticas";
    if ([4, 8].includes(diff)) return "testemunha a própria casa por trígono de signo inteiro, derramando forte harmonia, facilidade e proteção sobre este tema";
    if ([3, 9].includes(diff)) return "forma quadratura por signo inteiro com a casa que governa, indicando frutos sólidos conquistados mediante esforço ativo";
    return "situa-se em aversão à própria casa (sem vê-la por aspecto clássico), o que faz os assuntos correrem por caminhos indiretos ou exigir atenção intencional e organização deliberada";
}

function computeQualityAndElementDistribution(calculo) {
    const points = [
        calculo.angulos.asc.signIndex,
        calculo.angulos.mc.signIndex,
        ...Object.values(calculo.planetas).map((p) => p.signIndex)
    ];
    const qual = { Cardeal: 0, Fixo: 0, Mutável: 0 };
    const elem = { Fogo: 0, Terra: 0, Ar: 0, Água: 0 };
    for (const idx of points) {
        const m = getSignMeta(idx);
        qual[m.qualidade]++;
        elem[m.elemento]++;
    }
    const total = points.length;
    return {
        qualidades: Object.fromEntries(Object.entries(qual).map(([k, v]) => [k, Math.round((v / total) * 100)])),
        elementos: Object.fromEntries(Object.entries(elem).map(([k, v]) => [k, Math.round((v / total) * 100)]))
    };
}

function getEffectiveSpeed(planet) {
    if (typeof planet?.speed === "number" && Number.isFinite(planet.speed)) {
        return planet.speed;
    }
    return (MEAN_SPEED[planet?.nome] || 0.5) * (planet?.retrograde ? -1 : 1);
}

function isAspectApplying(lon1, speed1, lon2, speed2, aspectAngle) {
    const diffNow = (() => {
        let d = Math.abs(norm360(lon1) - norm360(lon2));
        if (d > 180) d = 360 - d;
        return Math.abs(d - aspectAngle);
    })();
    const step = 1 / 24; // 1 hora com velocidade diária real (speed / 24)
    const diffNext = (() => {
        let d = Math.abs(norm360(lon1 + speed1 * step) - norm360(lon2 + speed2 * step));
        if (d > 180) d = 360 - d;
        return Math.abs(d - aspectAngle);
    })();
    return diffNext < diffNow;
}

function buildAspectsAndReceptions(calculo) {
    const planets = Object.values(calculo.planetas);
    const lista = [];

    // 1. Planeta ↔ Planeta (usa velocidade real p.speed para Aplic./Separ.)
    for (let i = 0; i < planets.length; i++) {
        for (let j = i + 1; j < planets.length; j++) {
            const p1 = planets[i];
            const p2 = planets[j];
            let diff = Math.abs(p1.lon - p2.lon);
            if (diff > 180) diff = 360 - diff;
            const maxOrb = MOIETIES[p1.nome] + MOIETIES[p2.nome];

            for (const asp of ASPECT_INFO) {
                const orb = Math.abs(diff - asp.angle);
                if (orb <= maxOrb) {
                    const s1 = getEffectiveSpeed(p1);
                    const s2 = getEffectiveSpeed(p2);
                    const applying = isAspectApplying(p1.lon, s1, p2.lon, s2, asp.angle);
                    const partil = orb <= 1.0;

                    const r1 = getSignMeta(p1.signIndex).regente === p2.nome;
                    const r2 = getSignMeta(p2.signIndex).regente === p1.nome;
                    let recepcao = "";
                    if (r1 && r2) recepcao = `Recepção Mútua por Domicílio entre ${p1.nome} e ${p2.nome}: ambos se hospedam e cooperam com elevada eficácia.`;
                    else if (r1) recepcao = `Recepção Unilateral: ${p2.nome} acolhe ${p1.nome} em seu domicílio, suavizando atritos e oferecendo amparo prático.`;
                    else if (r2) recepcao = `Recepção Unilateral: ${p1.nome} acolhe ${p2.nome} em seu domicílio, convertendo o contato em solução construtiva.`;

                    const statusDinamica = applying
                        ? "Por estar em fase aplicativa (aproximando-se da exatidão), este contato atua de forma ativa e crescente ao longo da vida, impulsionando eventos futuros."
                        : "Por estar em fase separativa (afastando-se da exatidão), atua como traço já incorporado à experiência e ao temperamento de base.";
                    const partilTxt = partil ? " Por ser partil (orbe ≤ 1°), sua força manifesta-se com intensidade imediata e nítida." : "";

                    const g1 = SIGN_GLYPHS[p1.signIndex];
                    const g2 = SIGN_GLYPHS[p2.signIndex];
                    const tituloLinha1 = `${p1.nome} em ${g1} (Casa ${p1.house}, ${fmtDegMinOnly(p1.lon)}) ${asp.glyph} ${p2.nome} em ${g2} (Casa ${p2.house}, ${fmtDegMinOnly(p2.lon)}) - Orbe: ${orb.toFixed(2)}°`;
                    const tituloLinha2 = `${asp.nome} (${asp.angle}°) • ${applying ? "Aplic." : "Separ."}${partil ? " • Partil" : ""} • Mediedade ${maxOrb.toFixed(1)}°`;

                    lista.push({
                        p1: p1.nome, p1Casa: p1.house, p1Signo: p1.signo,
                        p2: p2.nome, p2Casa: p2.house, p2Signo: p2.signo,
                        aspecto: asp.nome, angle: asp.angle, glyph: asp.glyph,
                        arabe: asp.arabe, tipo: asp.tipo,
                        orb: Number(orb.toFixed(2)), mediedade: maxOrb,
                        applying, partil, recepcao, isAngle: false,
                        tituloLinha1, tituloLinha2,
                        texto: `${asp.desc}${partilTxt} ${statusDinamica} Na prática, conecta a Casa ${p1.house} (${HOUSE_META[p1.house].tema.split(",")[0]}) com a Casa ${p2.house} (${HOUSE_META[p2.house].tema.split(",")[0]}). ${recepcao}`.trim()
                    });
                    break;
                }
            }
        }
    }

    // 2. Planeta ↔ Ângulos (ASC e MC)
    const mcHouse = ((calculo.angulos.mc.signIndex - calculo.angulos.asc.signIndex + 12) % 12) + 1;
    const angles = [
        { nome: "Ascendente", sig: "ASC", lon: calculo.angulos.asc.lon, signIndex: calculo.angulos.asc.signIndex, casa: 1 },
        { nome: "Meio do Céu", sig: "MC", lon: calculo.angulos.mc.lon, signIndex: calculo.angulos.mc.signIndex, casa: mcHouse }
    ];

    for (const p of planets) {
        for (const ang of angles) {
            let diff = Math.abs(p.lon - ang.lon);
            if (diff > 180) diff = 360 - diff;
            const mediedadePlaneta = MOIETIES[p.nome];

            for (const asp of ASPECT_INFO) {
                const maxOrb = asp.angle === 0 ? Math.max(mediedadePlaneta, 5.0) : mediedadePlaneta;
                const orb = Math.abs(diff - asp.angle);
                if (orb <= maxOrb) {
                    const s1 = getEffectiveSpeed(p);
                    const applying = isAspectApplying(p.lon, s1, ang.lon, 0, asp.angle);
                    const partil = orb <= 1.0;

                    const distFromPToAng = norm360(ang.lon - p.lon);
                    const direcao = (asp.angle === 0 || asp.angle === 180)
                        ? ""
                        : distFromPToAng < 180 ? "Dextro" : "Sinistro";
                    const dirTxt = direcao === "Dextro"
                        ? " Aspecto Dextro (lançado a partir de signos anteriores na ordem zodiacal), considerado mais forte e incisivo na tradição medieval."
                        : direcao === "Sinistro"
                            ? " Aspecto Sinistro (lançado na ordem direta dos signos), atuando de forma cooperativa e gradual."
                            : "";

                    const g1 = SIGN_GLYPHS[p.signIndex];
                    const g2 = SIGN_GLYPHS[ang.signIndex];
                    const tituloLinha1 = `${p.nome} em ${g1} (Casa ${p.house}, ${fmtDegMinOnly(p.lon)}) ${asp.glyph} ${ang.nome} em ${g2} (Casa ${ang.casa}, ${fmtDegMinOnly(ang.lon)}) - Orbe: ${orb.toFixed(2)}°`;
                    const tituloLinha2 = `${asp.nome} (${asp.angle}°) • ${applying ? "Aplic." : "Separ."}${partil ? " • Partil" : ""}${direcao ? ` • ${direcao}` : ""} • Mediedade ${mediedadePlaneta.toFixed(1)}°`;

                    const regra5 = asp.angle === 0 && p.house !== ang.casa
                        ? ` Pela regra medieval dos 5° antes da cúspide, ${p.nome} já projeta sua força diretamente sobre o ${ang.nome}.`
                        : "";

                    lista.push({
                        p1: p.nome, p1Casa: p.house, p1Signo: p.signo,
                        p2: ang.sig, p2Casa: ang.casa, p2Signo: getSignMeta(ang.signIndex).nome,
                        aspecto: asp.nome, angle: asp.angle, glyph: asp.glyph,
                        arabe: asp.arabe, tipo: asp.tipo,
                        orb: Number(orb.toFixed(2)), mediedade: mediedadePlaneta,
                        applying, partil, recepcao: "", isAngle: true, direcao,
                        tituloLinha1, tituloLinha2,
                        texto: `${buildAngleAspectText({ planetName: p.nome, planetHouse: p.house, planetTheme: getHouseThemeVariant(p.house, 0), aspectName: asp.nome, angleName: ang.nome, angleTheme: ang.sig === "ASC" ? "a identidade, o corpo físico e a iniciativa pessoal" : "a carreira, a autoridade e a reputação pública (Meio do Céu)", actualOrb: orb, maxAllowedOrb: mediedadePlaneta })}${dirTxt}${regra5}`.trim()
                    });
                    break;
                }
            }
        }
    }

    return lista.sort((a, b) => a.orb - b.orb);
}

function enrichFixedStarHits(hits) {
    const targetMeaning = {
        Sol: "sobre o Sol, amplifica a visibilidade, o senso de propósito, a honra pública e a vitalidade central",
        Lua: "sobre a Lua, tinge o temperamento instintivo, a memória, a vida doméstica e o ritmo emocional",
        Mercúrio: "sobre Mercúrio, aguça o estilo intelectual, a escrita, os estudos e a forma de negociar",
        Vênus: "sobre Vênus, marca o magnetismo pessoal, as alianças afetivas, o gosto estético e a concórdia",
        Marte: "sobre Marte, intensifica a coragem executiva, o ímpeto de ação e a forma de enfrentar disputas",
        Júpiter: "sobre Júpiter, expande a visão ética, a proteção, o prestígio e a capacidade de multiplicar recursos",
        Saturno: "sobre Saturno, aprofunda a sobriedade, a resistência estrutural e a construção de autoridade duradoura",
        Ascendente: "na cúspide do Ascendente, imprime marca direta sobre a fisionomia, a presença exterior e o rumo de vida",
        "Meio do Céu": "na cúspide do Meio do Céu, destaca a vocação, a projeção profissional e o reconhecimento público"
    };

    return hits.map((s) => {
        const alvoDesc = targetMeaning[s.alvo] || `sobre ${s.alvo}, destaca os assuntos da Casa ${s.casa}`;
        const textoCompleto = `${s.texto} Na tradição clássica (Ptolomeu e al-Ṣūfī), sua natureza de ${s.natureza} atua ${alvoDesc} (Casa ${s.casa}${s.partil ? ", em conjunção partil de alta intensidade" : ""}).`;
        return { ...s, texto: textoCompleto };
    });
}

function enrichChartWithTexts(calculo, mapa, refDate = new Date(), options = {}) {
    const isFem = mapa.sexo === "feminino";
    const nativoArtigo = isFem ? "uma nativa" : "um nativo";
    const ascMeta = getSignMeta(calculo.angulos.asc.signIndex);
    const mcMeta = getSignMeta(calculo.angulos.mc.signIndex);
    const dscMeta = getSignMeta(calculo.angulos.dsc.signIndex);
    const icMeta = getSignMeta(calculo.angulos.ic.signIndex);
    const casa2Meta = getSignMeta((calculo.angulos.asc.signIndex + 1) % 12);
    const sun = calculo.planetas.Sol;
    const moon = calculo.planetas.Lua;
    const ascRuler = calculo.planetas[ascMeta.regente];
    const mcRuler = calculo.planetas[mcMeta.regente];
    const dscRuler = calculo.planetas[dscMeta.regente];
    const icRuler = calculo.planetas[icMeta.regente];
    const almutenPlanet = calculo.planetas[calculo.almuten.vencedor];
    const isDiurna = calculo.seita === "Diurna";

    const estrelasConjuncoes = findFixedStarConjunctions(calculo, mapa.dataNascimento);
    const estrelasAsc = estrelasConjuncoes.filter((s) => s.alvo === "Ascendente");
    const estrelasMc = estrelasConjuncoes.filter((s) => s.alvo === "Meio do Céu");
    const aspectosDetalhados = buildAspectsAndReceptions(calculo);

    // 1. Planetas enriquecidos
    const planetsEnriched = {};
    for (const [key, p] of Object.entries(calculo.planetas)) {
        const sMeta = getSignMeta(p.signIndex);
        const hMeta = HOUSE_META[p.house];
        const role = PLANET_ROLE[p.nome];
        const decanato = getDecanByLon(p.lon);
        const dispositor = calculo.planetas[sMeta.regente];
        const mesmoRegente = sMeta.regente === p.nome;

        const inSect = isDiurna
            ? ["Sol", "Júpiter", "Saturno"].includes(p.nome)
            : ["Lua", "Vênus", "Marte"].includes(p.nome);
        const seitaNota = p.nome === "Mercúrio"
            ? "Como astro versátil, Mercúrio ajusta a sua natureza ao signo e aos planetas que o aspectam."
            : inSect
                ? `Pertencendo à seita ${calculo.seita.toLowerCase()} da figura, ${p.nome} age com medida, juízo reto e proveito constante.`
                : `Atuando fora de seita nesta carta ${calculo.seita.toLowerCase()}, ${p.nome} mostra-se mais exigente e pede maior governo da razão.`;

        const dispRef = mesmoRegente
            ? "por estar no próprio domicílio, dispõe de si mesmo"
            : `apoia-se no seu dispositor (${sMeta.regente}, na Casa ${dispositor?.house || 1})`;

        const digTxt = p.essentialScore >= 4
            ? `${p.nome} está forte em dignidade essencial (${p.dignidades.join(", ")}), dispondo de meios próprios e autonomia.`
            : p.essentialScore < 0
                ? `${p.nome} encontra-se debilitado (${p.dignidades.join(", ")}), pedindo paciência, preparo e amparo — ${dispRef}.`
                : `${p.nome} está em condição moderada (${p.dignidades.join(", ")}), dependendo da força da casa, dos aspectos recebidos e — ${dispRef}.`;

        const condExtra = [
            p.inJoy ? `Encontra-se na sua casa de júbilo (Casa ${p.house}), o que favorece a sua atuação.` : "",
            p.retrograde ? "Em movimento retrógrado (Rājiʿ), volta parte da força para dentro, pedindo revisão e paciência antes de concluir assuntos." : "",
            p.solarCondition === "Cazimi"
                ? "Condição solar: Cazimi (no coração do Sol), condição rara de máxima honra e clareza."
                : String(p.solarCondition || "").includes("em sua carruagem")
                    ? `Condição solar: ${p.solarCondition} (in curru suo), protegido por sua dignidade maior, atuando com discrição estratégica e autonomia nos bastidores.`
                    : p.solarCondition !== "Livre"
                        ? `Condição solar: ${p.solarCondition}, o que reduz a sua visibilidade imediata e pede discrição.`
                        : "",
            p.pitted ? "Situado em Grau Poço (al-Ḥufar), pode encontrar travas no começo, superadas com persistência." : ""
        ].filter(Boolean).join(" ");

        const houseSpec = getPlanetHouseDelineation(p.nome, p.house);
        const duoReg = p.duodecima?.regente || sMeta.regente;
        const duoSigno = p.duodecima?.signo || p.signo;
        const dinamicaDuoFace = `${p.nome} está a ${p.formatado} na Casa ${p.house}, sob a ${decanato.face}ª Face Caldeia de ${p.signo} (regida por ${decanato.regente}) e projeta a sua Duodécima Parte em ${duoSigno} (regida por ${duoReg}). A Face imprime o tom exterior de ${decanato.regente} (${decanato.texto.toLowerCase().replace(/^face de /, "")}), enquanto a Duodécima em ${duoSigno} acrescenta uma inclinação interna governada por ${duoReg}, ligando o modo de agir na Casa ${p.house} à natureza de ${duoSigno}.`;

        planetsEnriched[key] = {
            ...p,
            decanato,
            dispositor: sMeta.regente,
            dispositorCasa: dispositor?.house || 1,
            dinamicaDuoFace,
            textoSigno: `Em ${p.signo} (${sMeta.elemento}, ${sMeta.qualidade}), ${p.nome} (${role.arabe}) governa ${role.dominio} com ${sMeta.resumo}. ${digTxt} ${seitaNota} ${condExtra}`.trim(),
            textoCasa: `${houseSpec ? `Na Casa ${p.house} (${hMeta.titulo} · ${hMeta.tipo}): ${houseSpec}` : `Na Casa ${p.house} (${hMeta.titulo}), volta a sua atuação para ${hMeta.tema}.`} Ocupa a ${decanato.face}ª Face Caldeia (${decanato.regente}): ${decanato.texto}`
        };
    }

    // 2. Partes Árabes enriquecidas
    const partesEnriched = calculo.partes.map((pt) => {
        const house = ((pt.signIndex - calculo.angulos.asc.signIndex + 12) % 12) + 1;
        const sMeta = getSignMeta(pt.signIndex);
        const disp = calculo.planetas[sMeta.regente];
        const pInfo = PART_TEXTS[pt.nome] || { formula: pt.formula || "", texto: "" };

        let textoSignoExtra = "";
        let isIncreasingDegree = false;
        let grausCrescentes = [];

        if (pt.nome === "Fortuna") {
            const fortInfo = getFortuneSignDelineation(pt.signo, norm360(pt.lon) % 30);
            textoSignoExtra = fortInfo.texto ? ` ${fortInfo.texto}` : "";
            isIncreasingDegree = fortInfo.isIncreasingDegree;
            grausCrescentes = fortInfo.grausCrescentes;
        } else if (pt.nome === "Eros" && EROS_IN_SIGNS[pt.signo]) {
            textoSignoExtra = ` ${EROS_IN_SIGNS[pt.signo]}`;
        } else if (String(pt.nome || "").startsWith("Casamento") && MARRIAGE_IN_SIGNS[pt.signo]) {
            textoSignoExtra = ` ${MARRIAGE_IN_SIGNS[pt.signo]}`;
        }

        return {
            ...pt,
            house,
            regente: sMeta.regente,
            regenteCasa: disp?.house || 1,
            formula: pt.formula || pInfo.formula,
            isIncreasingDegree,
            grausCrescentes,
            texto: `${pInfo.texto} Cai na Casa ${house} em ${pt.signo}, sob regência de ${sMeta.regente} (Casa ${disp?.house || 1}), conectando ${HOUSE_META[house].tema.split(",")[0]} a ${HOUSE_META[disp?.house || 1].tema.split(",")[0]}.${textoSignoExtra}`.trim()
        };
    });

    // 3. As 12 Casas
    const dozeCasas = [];
    const ascDegStr = fmtDegMinOnly(calculo.angulos.asc.lon);
    const mcDegStr = fmtDegMinOnly(calculo.angulos.mc.lon);
    const dscDegStr = fmtDegMinOnly(calculo.angulos.dsc.lon);
    const icDegStr = fmtDegMinOnly(calculo.angulos.ic.lon);

    for (let h = 1; h <= 12; h++) {
        const signIdx = (calculo.angulos.asc.signIndex + h - 1) % 12;
        const sMeta = getSignMeta(signIdx);
        const hMeta = HOUSE_META[h];
        const reg = calculo.planetas[sMeta.regente];
        const ocupantes = Object.values(calculo.planetas).filter((p) => p.house === h);
        const lotesNaCasa = partesEnriched.filter((pt) => pt.house === h);
        const relacaoReg = getHouseSignRelation(h, reg.house);

        const grauCuspide = h === 1 ? ascDegStr : h === 4 ? icDegStr : h === 7 ? dscDegStr : h === 10 ? mcDegStr : "00°00'";
        const subtitulo = `Signo: ${sMeta.nome} (${SIGN_GLYPHS[signIdx]}) em ${grauCuspide} • Regente: ${reg.nome} (na Casa ${reg.house})`;

        let estrelaCuspideTxt = "";
        if (h === 1 && estrelasAsc.length) {
            estrelaCuspideTxt = ` Destaque celeste na cúspide do Ascendente: ${estrelasAsc.map((s) => `a estrela fixa ${s.estrela} (${s.posicao}, orbe ${s.orb}°, natureza de ${s.natureza}) projeta diretamente sobre a personalidade e o destino: ${s.texto}`).join(" ")}`;
        } else if (h === 10 && estrelasMc.length) {
            estrelaCuspideTxt = ` Destaque celeste na cúspide do Meio do Céu: ${estrelasMc.map((s) => `a estrela fixa ${s.estrela} (${s.posicao}, orbe ${s.orb}°, natureza de ${s.natureza}) marca a vocação e a reputação pública: ${s.texto}`).join(" ")}`;
        }

        const regDig = reg.dignidades?.join(", ") || "Peregrino";
        const leitura = `Classificada como casa ${hMeta.tipo}, governa ${hMeta.tema}. Com ${sMeta.nome} (${sMeta.elemento}, ${sMeta.qualidade}) neste setor, você tende a conduzir tais assuntos com ${sMeta.resumo}. O governo pertence a ${reg.nome}, posicionado na Casa ${reg.house} em ${reg.signo} (${regDig}), que ${relacaoReg}. ${ocupantes.length
            ? `A presença direta de ${ocupantes.map((o) => `${o.nome} (${o.formatado})`).join(" e ")} traz grande protagonismo a esta área, exigindo que seus temas ocupem lugar central na sua trajetória.`
            : `Sem planetas residentes no signo, o ritmo desta área acompanha diretamente a força, os trânsitos e os ciclos de ${reg.nome} na Casa ${reg.house}.`
            } ${lotesNaCasa.length ? `Recebe ainda o testemunho de ${lotesNaCasa.map((l) => `Lote de ${l.nome} (${l.formatado})`).join(", ")}.` : ""}${estrelaCuspideTxt}`;

        dozeCasas.push({
            numero: h, titulo: hMeta.titulo, subtitulo, tipo: hMeta.tipo,
            signo: sMeta.nome, elemento: sMeta.elemento, qualidade: sMeta.qualidade,
            regente: reg.nome, regenteCasa: reg.house,
            ocupantes: ocupantes.map((o) => `${o.nome} (${o.formatado})`),
            lotes: lotesNaCasa.map((l) => `${l.nome} (${l.formatado})`),
            leitura
        });
    }

    // 4. Mansão Lunar Natal & Distribuição
    const mansionData = getLunarMansionByNumber(calculo.mansaoLunar.numero);
    const mansaoEnriched = {
        ...mansionData, ...calculo.mansaoLunar,
        titulo: mansionData.titulo, anjo: mansionData.anjo,
        faixaTropical: mansionData.faixaTropical, texto: mansionData.natal,
        sad: mansionData.sad, evitar: mansionData.nahs
    };
    const distribuicao = computeQualityAndElementDistribution(calculo);

    // 5. Ângulos & Sizígia (Tabela Cap. 1)
    const angulosTextos = [
        { nome: "Ascendente", pos: calculo.angulos.asc.formatado, regente: `${ascMeta.regente} (C.${ascRuler.house})`, texto: `Sobe em ${ascMeta.nome} (${ascMeta.elemento}, ${ascMeta.qualidade}): constituição física, postura exterior e rumo geral da vida (${ascMeta.resumo}).` },
        { nome: "Meio do Céu", pos: calculo.angulos.mc.formatado, regente: `${mcMeta.regente} (C.${mcRuler.house})`, texto: `Culmina em ${mcMeta.nome}: ofício, reputação pública, autoridade e realizações profissionais (${mcMeta.resumo}).` },
        { nome: "Descendente", pos: calculo.angulos.dsc.formatado, regente: `${dscMeta.regente} (C.${dscRuler.house})`, texto: `Põe-se em ${dscMeta.nome}: cônjuge, sociedades comerciais, contratos e adversários declarados.` },
        { nome: "Fundo do Céu", pos: calculo.angulos.ic.formatado, regente: `${icMeta.regente} (C.${icRuler.house})`, texto: `Firma-se em ${icMeta.nome}: pais, família de origem, bens imóveis e desfecho das coisas.` },
        { nome: "Vértex", pos: calculo.angulos.vertex.formatado, regente: `${getSignMeta(calculo.angulos.vertex.signIndex).regente}`, texto: `Ponto auxiliar ocidental em ${calculo.angulos.vertex.signo}: encontros e acontecimentos marcantes quando ativado por trânsitos.` },
        { nome: `Sizígia Pré-Natal (${calculo.sizigiaPrenatal.type})`, pos: calculo.sizigiaPrenatal.formatado, regente: `${getSignMeta(calculo.sizigiaPrenatal.signIndex).regente}`, texto: `Lunação que precedeu o nascimento em ${calculo.sizigiaPrenatal.signo}; um dos cinco lugares considerados no cálculo do Almuten Figuris.` }
    ];

    // 6. Textos Introdutórios de cada Capítulo
    const chapterIntros = {
        cap1: "Este capítulo reúne a arquitetura mestra da natividade segundo a tradição árabe-medieval: os quatro ângulos que sustentam a carta, a Seita que define a hierarquia dos planetas, o Lote da Fortuna, o Almuten Figuris (comandante supremo dos cinco lugares vitais) e o balanço das qualidades, elementos e temperamento.",
        cap2: "Na astrologia clássica, o Ascendente representa o leme e o corpo da natividade, o Sol expressa o espírito vital, o propósito e a honra pública, e a Lua governa o ritmo cotidiano, a memória, a sensibilidade e a saúde corporal. Juntos, formam o eixo central de leitura do mapa.",
        cap3: "Mercúrio, Vênus e Marte compõem os planetas pessoais inferiores e executivos: revelam como a mente organiza o conhecimento e a comunicação, como o coração constrói alianças e concórdia, e como a vontade age, protege limites e enfrenta desafios.",
        cap4: "Júpiter e Saturno — os dois planetas superiores clássicos — estruturam os grandes ciclos de expansão, justiça, disciplina e amadurecimento. Somados aos Nodos Lunares (Cabeça e Cauda do Dragão), apontam onde a vida tende a se ampliar e onde pede sobriedade.",
        cap5: "As doze casas por Signos Inteiros distribuem a experiência humana em áreas concretas, governadas pelo signo que as ocupa e pela condição de seu regente. Antes da leitura casa por casa, a tabela abaixo sintetiza a força essencial, acidental e as condições de cada um dos sete planetas.",
        estrelas: "Na tradição astrológica árabe, as estrelas fixas em conjunção corporal estreita com planetas ou ângulos conferem brilho, testes ou vocações específicas. As posições abaixo já consideram a precessão exata dos equinócios (50,29''/ano) para o ano do nascimento.",
        partes: "As Partes Árabes são pontos sensíveis calculados pela distância entre dois planetas projetada a partir do Ascendente, com inversão por Seita. Elas funcionam como lentes de precisão sobre temas como prosperidade, vocação, desejo, casamento e conquistas.",
        cap6: "Os aspectos ptolemaicos revelam como os planetas cooperam ou se contrastam na natividade — tanto entre si quanto ao projetar raios sobre o Ascendente e o Meio do Céu. Na tradição árabe-medieval (Al-Bīrūnī, Kitāb al-Tafhīm §492), a validade de um aspecto é medida pela soma das metades de orbe (jirm) dos astros envolvidos (Sol 7,5°; Lua 6°; Saturno e Júpiter 4,5°; Marte 4°; Vênus e Mercúrio 3,5°), razão pela qual contatos com luminares permanecem ativos entre 7° e 10°. Avaliamos aqui a orbe, o movimento aplicativo ou separativo, a direção (Dextro/Sinistro) e a presença de Recepção.",
        cap7: "Este capítulo integra os principais testemunhos clássicos sobre três pilares da vida prática: os relacionamentos afetivos e parcerias (Casa 7, seu regente, Vênus e os Lotes de Eros e do Casamento), a vocação e carreira (Meio do Céu, Almuten e Lote do Espírito) e as raízes familiares e patrimônio imóvel (Casa 4 e seu regente).",
        cap8: "Na astrologia árabe e medieval, a análise da aparência física e da constituição corporal é feita por meio de um conjunto específico de testemunhos ligados à Casa 1, ao Temperamento e aos Planetas que afetam o corpo. Já para questões de Saúde, as partes do corpo que merecem mais atenção são aquelas ligadas ao Ascendente, à Lua e à Sexta Casa. Para manter o vigor, convém equilibrar os excessos contrários ao seu temperamento e pontos vitais do mapa.",
        cap9: "Além das camadas visíveis do mapa, a tradição árabe preservou três instrumentos sutis de refinamento: a Mansão Lunar natal (Manāzil al-Qamar), a Natureza Perfeita ou Daemon (Ghāyat al-Ḥakīm) e o diálogo entre as Duodécimas Partes e as Faces Caldeias de cada planeta."
    };

    // 7. Seita, Almuten, Temperamento e Cap. 7
    const textoSeita = isDiurna
        ? `Natividade Diurna (Sol acima do horizonte): os planetas em seita são Sol, Júpiter e Saturno, que atuam como grandes construtores da trajetória, sendo Júpiter o benéfico mais protetor. Lua, Vênus e Marte operam fora de seita, com Marte na Casa ${calculo.planetas.Marte.house} pedindo serenidade e estratégia para evitar desgastes.`
        : `Natividade Noturna (Sol abaixo do horizonte): os planetas em seita são Lua, Vênus e Marte, sendo Vênus a benéfica mais protetora da carta. Sol, Júpiter e Saturno atuam fora de seita, com Saturno na Casa ${calculo.planetas.Saturno.house} pedindo paciência e método diante de restrições.`;

    const textoAlmuten = `Entre os sete planetas clássicos, ${calculo.almuten.vencedor} vence a pontuação geral dos cinco lugares vitais com ${calculo.almuten.pontos} pontos. Posicionado na Casa ${almutenPlanet.house} em ${almutenPlanet.signo}, ${calculo.almuten.vencedor} atua como comandante da natividade, direcionando os resultados mais consistentes para ${HOUSE_META[almutenPlanet.house].tema}, sob a natureza de ${PLANET_ROLE[calculo.almuten.vencedor].dominio}.`;

    const textoTemperamento = `A soma das qualidades elementares aponta Quente (${calculo.temperamento.contagem.quente}), Frio (${calculo.temperamento.contagem.frio}), Úmido (${calculo.temperamento.contagem.umido}) e Seco (${calculo.temperamento.contagem.seco}), resultando no temperamento ${calculo.temperamento.principal}.`;

    const erosSignoTxt = EROS_IN_SIGNS[partesEnriched[3]?.signo] || "";
    const casamPart = partesEnriched.find((pt) => String(pt.nome || "").startsWith("Casamento")) || partesEnriched[6];
    const casamSignoTxt = MARRIAGE_IN_SIGNS[casamPart?.signo] || "";
    const ven = calculo.planetas.Vênus;

    const capitulo7 = {
        relacionamentos: `A Sétima Casa abre-se em ${dscMeta.nome} (${dscMeta.elemento}, ${dscMeta.qualidade}), governada por ${dscRuler.nome} na Casa ${dscRuler.house} em ${dscRuler.signo} (${dscRuler.dignidades.join(", ")}). Esse eixo descreve um perfil de parceria marcado por ${dscMeta.resumo}, vinculando a vida a dois diretamente aos assuntos de ${HOUSE_META[dscRuler.house].tema}. Somam-se a esse quadro Vênus em ${ven.signo} (Casa ${ven.house}), o Lote de Eros em ${partesEnriched[3].formatado} (Casa ${partesEnriched[3].house}) e o Lote do Casamento em ${casamPart.formatado} (Casa ${casamPart.house}). ${erosSignoTxt} ${casamSignoTxt}`,
        relacionamentosGuia: `O que favorece boas parcerias: vínculos construídos com lealdade comprovada no tempo, clareza de valores, respeito à sua autonomia e projetos concretos em comum — pessoas maduras que saibam dialogar sem jogos emocionais. O que convém evitar (sinais de alerta): relações marcadas por superficialidade, promessas impulsivas sem constância, disputas silenciosas de controle ou idealizações que ignoram incompatibilidades práticas no cotidiano.`,
        carreira: `O Meio do Céu culmina em ${mcMeta.nome} (${calculo.angulos.mc.formatado}), governado por ${mcRuler.nome} na Casa ${mcRuler.house} em ${mcRuler.signo} (${mcRuler.dignidades.join(", ")}). Na tradição de Abū Maʿshar e Al-Bīrūnī, a vocação verdadeira nasce do cruzamento entre o Senhor do Meio do Céu, o Lote do Espírito em ${partesEnriched[1].formatado} (Casa ${partesEnriched[1].house}) e o Almuten da Natividade (${calculo.almuten.vencedor}, na Casa ${almutenPlanet.house}). Essa combinação aponta grande potencial em ofícios ligados a ${PLANET_ROLE[mcRuler.nome].oficio}, enriquecidos pelo talento natural de ${PLANET_ROLE[calculo.almuten.vencedor].oficio}. O reconhecimento tende a consolidar-se de forma mais sólida quando você une método técnico, visão de longo prazo e boas alianças ligadas à Casa ${mcRuler.house} (${HOUSE_META[mcRuler.house].tema.split(",")[0]}).`,
        raizes: `A Quarta Casa — o Fundo do Céu em ${icMeta.nome} (${calculo.angulos.ic.formatado}) — é regida por ${icRuler.nome} na Casa ${icRuler.house} em ${icRuler.signo}. Na astrologia árabe, este setor governa a linhagem paterna, as raízes familiares, a moradia, o patrimônio imóvel e o desfecho dos grandes ciclos da vida (finis rei). A dinâmica doméstica apoia-se em ${icMeta.resumo}, conectando o lar e a construção patrimonial aos temas de ${HOUSE_META[icRuler.house].tema}. Investir em bases sólidas, preservar a paz no ambiente privado e planejar aquisições imobiliárias com prudência fortalecem diretamente toda a estrutura da carta.`
    };

    // 8. Capítulo 8 — Fisionomia e Porte Físico
    const ascTermRuler = getEgyptianTermRuler(calculo.angulos.asc.lon);
    const ascDecan = getDecanByLon(calculo.angulos.asc.lon);
    const tempProf = getTemperamentProfile(calculo.temperamento.principal);
    const casa6Meta = getSignMeta((calculo.angulos.asc.signIndex + 5) % 12);
    const casa6Ruler = calculo.planetas[casa6Meta.regente];

    const PLANET_PHYS = {
        Saturno: { estrutura: "estatura média, corpo seco, magro e frio, com ombros largos", rosto: "rosto comprido e magro, olhos pequenos e escuros, testa larga e sobrancelhas marcadas", tezCabelo: "cabelos pretos ou castanho-escuros, mais secos ou ralos, e pele pálida, terrosa ou oliva" },
        Júpiter: { estrutura: "estatura alta, ereta e bem proporcionada, com tendência a encorpar com a idade", rosto: "rosto oval e cheio, testa alta, olhos grandes e expressivos e dentes bem alinhados", tezCabelo: "cabelos castanhos abundantes e macios e pele corada e saudável" },
        Marte: { estrutura: "estatura média, forte, musculosa e ossuda, com peito largo e postura firme", rosto: "rosto redondo ou anguloso, olhar penetrante e audacioso", tezCabelo: "cabelos avermelhados, ruivos ou castanhos crespos e tez avermelhada ou corada" },
        Sol: { estrutura: "estatura bem formada, nem muito alta nem baixa, com porte nobre e firme", rosto: "rosto grande e arredondado, testa ampla, olhos grandes e brilhantes e expressão digna", tezCabelo: "cabelos loiros, dourados ou castanho-claros e pele clara e corada" },
        Vênus: { estrutura: "estatura mediana ou um pouco abaixo, corpo bem torneado, proporcionado e gracioso", rosto: "rosto oval e harmonioso, olhos expressivos e brilhantes, com propensão a covinhas", tezCabelo: "cabelos abundantes e macios e pele clara, macia e atraente" },
        Mercúrio: { estrutura: "estatura alta, esguia, magra e ágil, com membros compridos e mãos finas", rosto: "rosto oval ou fino, testa alta, nariz longo e reto e olhos vivos e rápidos", tezCabelo: "cabelos castanho-escuros ou pretos, lisos ou finos, e pele oliva, pálida ou morena clara" },
        Lua: { estrutura: "estatura mediana, corpo macio e úmido, com tendência natural à retenção de líquidos", rosto: "rosto redondo e cheio, com olhos grandes, suaves e expressivos", tezCabelo: "cabelos abundantes, castanhos ou claros e finos, e pele muito clara e macia" }
    };

    const SIGN_PHYS = {
        Áries: { estrutura: "corpo seco, enxuto e forte, ombros largos e pescoço comprido", rosto: "rosto alongado e sobrancelhas marcadas", tezCabelo: "cabelos castanhos ou avermelhados e tez morena ou corada" },
        Touro: { estrutura: "estatura mediana, estrutura firme, ombros bem formados e pescoço curto ou forte", rosto: "testa larga, nariz curto e olhos grandes", tezCabelo: "cabelos escuros e grossos e tez firme ou morena" },
        Gêmeos: { estrutura: "estatura alta, ereta e esguia, com braços, pernas e mãos ágeis e expressivas", rosto: "rosto oval e expressivo, com olhar vivo, rápido e curioso", tezCabelo: "cabelos castanho-escuros e tez clara ou levemente corada" },
        Câncer: { estrutura: "estatura baixa ou mediana, parte superior do corpo mais larga que a inferior", rosto: "rosto redondo, feições suaves e olhos arredondados", tezCabelo: "cabelos castanhos ou claros e pele clara e macia" },
        Leão: { estrutura: "estatura grande, ombros largos e tronco forte afinando na cintura", rosto: "cabeça grande e olhos grandes e vivos", tezCabelo: "cabelos loiros ou dourados e pele corada" },
        Virgem: { estrutura: "estatura média e bem proporcionada, corpo magro e ágil", rosto: "rosto oval e agradável, nariz longo e expressão atenta", tezCabelo: "cabelos castanho-escuros ou pretos e pele morena clara ou oliva" },
        Libra: { estrutura: "estatura alta ou mediana, corpo muito bem proporcionado", rosto: "rosto redondo ou oval harmonioso e feições suaves", tezCabelo: "cabelos castanho-claros ou loiros e pele clara e corada" },
        Escorpião: { estrutura: "estatura média, corpo robusto, atarracado e forte", rosto: "rosto largo ou quadrado e feições intensas", tezCabelo: "cabelos escuros e abundantes e tez morena ou oliva" },
        Sagitário: { estrutura: "estatura alta e bem formada", rosto: "rosto um pouco comprido, testa alta, nariz bem delineado e olhos vivos", tezCabelo: "cabelos castanhos e pele corada" },
        Capricórnio: { estrutura: "estatura baixa ou mediana, corpo magro, ossudo e seco", rosto: "rosto fino e alongado e queixo estreito", tezCabelo: "cabelos pretos ou castanho-escuros mais ralos e pele pálida ou escura" },
        Aquário: { estrutura: "estatura mediana, corpo robusto, bem formado, firme e porte elegante", rosto: "rosto comprido e agradável", tezCabelo: "cabelos claros ou castanho-claros e pele clara e corada" },
        Peixes: { estrutura: "estatura baixa ou mediana, tecidos macios e tendência natural a reter líquidos", rosto: "rosto grande e suave, com olhos grandes e úmidos", tezCabelo: "cabelos castanhos macios e pele clara" }
    };

    const ascPhys = SIGN_PHYS[ascMeta.nome];
    const luaPhys = SIGN_PHYS[moon.signo];
    const solPhys = SIGN_PHYS[sun.signo];
    const regPhys = PLANET_PHYS[ascRuler.nome];
    const almPhys = PLANET_PHYS[calculo.almuten.vencedor];
    const segundoAlmuten = calculo.almuten.ranking?.[1]?.planeta || "Júpiter";

    const diffRegSol = norm360(sun.lon - ascRuler.lon);
    const regenteOriental = ascRuler.nome === "Sol" ? true : (diffRegSol > 0 && diffRegSol < 180);
    const regenteQuadranteOriental = [10, 11, 12, 4, 5, 6].includes(ascRuler.house);
    const diffLuaSol = norm360(moon.lon - sun.lon);
    const luaCrescente = diffLuaSol >= 0 && diffLuaSol < 180;
    const ascCurta = ["Capricórnio", "Aquário", "Peixes", "Áries", "Touro", "Gêmeos"].includes(ascMeta.nome);

    const dirTxt = `${ascRuler.nome === "Sol"
        ? "Sendo o Sol o próprio regente do Ascendente, favorece porte firme e estatura média a alta."
        : `${ascRuler.nome} está ${regenteOriental ? "oriental ao Sol" : "ocidental ao Sol"} (${regenteQuadranteOriental ? "quadrante oriental" : "quadrante ocidental"}), o que ${regenteOriental && regenteQuadranteOriental ? "favorece maior estatura" : !regenteOriental && !regenteQuadranteOriental ? "tende a moderar a estatura" : "equilibra a estatura em padrão intermediário"}.`} A Lua em fase ${luaCrescente ? "crescente" : "minguante"} e o Ascendente em signo de ${ascCurta ? "ascensão curta" : "ascensão longa"} complementam esse ajuste.`;

    const planetasCasa1 = Object.values(calculo.planetas).filter((p) => p.house === 1);
    const aspectosAsc = aspectosDetalhados.filter((a) => a.isAngle && a.p2 === "ASC");
    const maleficosNoAscOuTenso = [
        ...planetasCasa1.filter((p) => ["Marte", "Saturno"].includes(p.nome)).map((p) => `${p.nome} na Casa 1`),
        ...aspectosAsc.filter((a) => ["Marte", "Saturno"].includes(a.p1) && [0, 90, 180].includes(a.angle)).map((a) => `${a.p1} ${a.aspecto} ASC (${a.orb}°)`)
    ];

    const notaPlanetasCasa1 = planetasCasa1.length
        ? ` Presença corporal na Casa 1 de ${planetasCasa1.map((p) => `${p.nome} (${PLANET_PHYS[p.nome].estrutura})`).join("; ")}.`
        : "";
    const notaMarcas = maleficosNoAscOuTenso.length
        ? ` Regra de Marcas e Cicatrizes: o contato de ${maleficosNoAscOuTenso.join(" e ")} pode deixar uma marca física, pinta ou cicatriz na região corporal regida pelo signo envolvido.`
        : " Sem maléficos (Marte ou Saturno) afligindo diretamente o grau do Ascendente, o que favorece traços mais íntegros e sem marcas acentuadas.";

    const fisionomiaTabela = [
        {
            dimensao: "Compleição Física e Estatura",
            testemunhos: `ASC em ${ascMeta.nome} (${fmtDegMinOnly(calculo.angulos.asc.lon)}) · Regente ${ascRuler.nome} · Lua em ${moon.signo} · Sol em ${sun.signo}`,
            leitura: `O Ascendente em ${ascMeta.nome} (Termo de ${ascTermRuler}, ${ascDecan.face}ª Face de ${ascDecan.regente}) dá o molde de base: ${ascPhys.estrutura}. Seu regente ${ascRuler.nome} traz ${regPhys.estrutura}. ${dirTxt} A Lua em ${moon.signo} (${luaPhys.estrutura}) e o temperamento ${calculo.temperamento.principal} (${tempProf.subtitulo}) modulam a leveza e o porte, enquanto o Sol em ${sun.signo} acrescenta ${solPhys.estrutura}.${notaPlanetasCasa1}`
        },
        {
            dimensao: "Rosto, Olhos e Expressão",
            testemunhos: `${ascMeta.nome} · ${ascRuler.nome} · Lua em ${moon.signo} · Sol em ${sun.signo}`,
            leitura: `As feições combinam ${ascPhys.rosto} (${ascMeta.nome}) com ${regPhys.rosto} (${ascRuler.nome}). O olhar une a marca do Ascendente à expressividade de ${luaPhys.rosto} (Lua) e ${solPhys.rosto} (Sol).${ascRuler.essentialScore < 0 || ascRuler.retrograde ? ` Como ${ascRuler.nome} está em condição mais exigente, os traços tendem a ser mais marcantes ou levemente assimétricos.` : ""}${notaMarcas}`
        },
        {
            dimensao: "Tez, Cabelos e Vitalidade",
            testemunhos: `Temperamento ${calculo.temperamento.principal} · Seita ${calculo.seita} · Almuten ${calculo.almuten.vencedor}`,
            leitura: `A tez e os cabelos seguem a assinatura de ${ascRuler.nome} e do temperamento ${calculo.temperamento.principal}: ${regPhys.tezCabelo}, com nuances solares de ${solPhys.tezCabelo}. Como Almuten da carta (${calculo.almuten.pontos} pts), ${calculo.almuten.vencedor} atua como temperador final da aparência (${almPhys.estrutura}). ${isDiurna ? `Na Seita Diurna, o Sol na Casa ${sun.house} favorece o calor vital e a resistência física` : `Na Seita Noturna, a Lua na Casa ${moon.house} sustenta o ritmo orgânico e a recuperação diária`}, com apoio de ${segundoAlmuten}.`
        }
    ];

    const capitulo8 = {
        aparencia: fisionomiaTabela.map((r) => `${r.dimensao}: ${r.leitura}`).join(" "),
        fisionomiaTabela,
        eixosSaude: [
            { eixo: `Ascendente (${ascMeta.nome})`, regente: `${ascRuler.nome} (C.${ascRuler.house})`, foco: `${ascMeta.saude} Como regente do corpo, a rotina da Casa ${ascRuler.house} reflete diretamente na vitalidade.` },
            { eixo: `Lua (${moon.signo} · C.${moon.house})`, regente: `${getSignMeta(moon.signIndex).regente}`, foco: `${getSignMeta(moon.signIndex).saude} Governa nutrição, humores, sono e recuperação orgânica.` },
            { eixo: `Casa VI (${casa6Meta.nome})`, regente: `${casa6Ruler.nome} (C.${casa6Ruler.house})`, foco: `${casa6Meta.saude} Indica cuidados preventivos ligados à carga de trabalho e hábitos diários.` },
            { eixo: `Sol (${sun.signo} · C.${sun.house})`, regente: `${getSignMeta(sun.signIndex).regente}`, foco: `${getSignMeta(sun.signIndex).saude} Sustenta o calor vital e a capacidade de recuperação física.` }
        ],
        recomendacoes: `${tempProf.saude} Cultivar constância nos horários de sono, atividade física compatível com o seu porte e moderação nos excessos contrários ao seu humor dominante é o caminho clássico para preservar saúde e longevidade.`
    };

    const daemonInfo = {
        planeta: calculo.almuten.vencedor,
        anjo: PLANET_ROLE[calculo.almuten.vencedor].anjo,
        texto: `Na tradição árabe-medieval (Ghāyat al-Ḥakīm / Picatrix), a Natureza Perfeita (Daemon) vincula-se à esfera do planeta que domina os cinco lugares vitais: ${calculo.almuten.vencedor}, presidido por ${PLANET_ROLE[calculo.almuten.vencedor].anjo}. Atua como princípio orientador do discernimento voltado para ${PLANET_ROLE[calculo.almuten.vencedor].dominio}.`
    };

    const ascGlyph = SIGN_GLYPHS[calculo.angulos.asc.signIndex];
    const sunGlyph = SIGN_GLYPHS[sun.signIndex];
    const moonGlyph = SIGN_GLYPHS[moon.signIndex];

    const triadePessoal = {
        asc: {
            titulo: `ASCENDENTE EM ${ascMeta.nome.toUpperCase()} (${fmtDegMinOnly(calculo.angulos.asc.lon)} ${ascGlyph})`,
            texto: ascRuler.house === 1
                ? `Sobe ${ascMeta.nome}, imprimindo ${ascMeta.resumo}. O seu regente, ${ascRuler.nome}, está na própria Casa 1 (${ascRuler.signo}), o que dá autonomia, firmeza de caráter e iniciativa direta na condução da vida.`
                : `Sobe ${ascMeta.nome}, imprimindo ${ascMeta.resumo}. Como o seu regente (${ascRuler.nome}) ocupa a Casa ${ascRuler.house} em ${ascRuler.signo}, o rumo e os esforços principais voltam-se para ${HOUSE_META[ascRuler.house].tema}.`
        },
        sol: {
            titulo: `SOL EM ${getSignMeta(sun.signIndex).nome.toUpperCase()} (${fmtDegMinOnly(sun.lon)} ${sunGlyph})`,
            texto: `O Sol em ${sun.signo} na Casa ${sun.house} dirige o brio, a palavra e a busca por reconhecimento para ${HOUSE_META[sun.house].tema}, atuando com ${getSignMeta(sun.signIndex).resumo}.`
        },
        lua: {
            titulo: `LUA EM ${getSignMeta(moon.signIndex).nome.toUpperCase()} (${fmtDegMinOnly(moon.lon)} ${moonGlyph})`,
            texto: `A Lua em ${moon.signo} na Casa ${moon.house} governa os humores, a memória e a rotina por meio de ${getSignMeta(moon.signIndex).resumo}, ligando o sustento e o sossego diário a ${HOUSE_META[moon.house].tema}.`
        }
    };

    const temperamentoInfo = {
        principal: calculo.temperamento.principal,
        subtitulo: tempProf.subtitulo,
        resumo: tempProf.resumo,
        contagem: calculo.temperamento.contagem,
        textoDetalhado: `Da mistura do Ascendente (${ascMeta.nome}), do seu regente (${ascRuler.nome}), da Lua (${moon.signo}) e do Almuten (${calculo.almuten.vencedor}), apura-se a constituição humoral de ${mapa.nome}: Quente (${calculo.temperamento.contagem.quente}), Úmido (${calculo.temperamento.contagem.umido}), Frio (${calculo.temperamento.contagem.frio}) e Seco (${calculo.temperamento.contagem.seco}), resultando no temperamento ${calculo.temperamento.principal} (${tempProf.subtitulo}). O calor dá prontidão e coragem; a umidade, boa memória e trato conciliador; o frio, ponderação e paciência; e a secura, rigor e constância.`
    };

    const dCorr = DAEMON_CORRESPONDENCES[calculo.almuten.vencedor] || DAEMON_CORRESPONDENCES.Sol;
    const capitulo9Extras = {
        mansaoExplicacao: `O zodíaco divide-se em 28 Mansões Lunares (Manāzil al-Qamar) de 12°51'26'' cada, correspondendo ao percurso diário da Lua. A mansão ocupada pela Lua no nascimento indica a inclinação natural dos hábitos, as iniciativas naturalmente favorecidas (Saʿd) e os excessos que convém evitar (Naḥs).`,
        daemonExplicacao: `A "Natureza Perfeita" (al-Ṭibāʿ al-Tāmm) representa o princípio orientador do engenho e do discernimento do nativo. Ligada ao Almuten Figuris (${calculo.almuten.vencedor}, sob a regência de ${PLANET_ROLE[calculo.almuten.vencedor].anjo}), associa-se às seguintes correspondências tradicionais (al-Munāsabāt): Metal: ${dCorr.metal} · Pedra: ${dCorr.pedra} · Cor: ${dCorr.cor} · Incenso/Erva: ${dCorr.incenso} · Quadrado Mágico (al-Wafq): ${dCorr.quadrado}.`,
        duodecimasExplicacao: `As Duodécimas Partes (al-Ithnā ʿAshariyyāt) dividem cada signo de 30° em doze fatias de 2°30'. Essa subdivisão mostra uma segunda tonalidade discreta dentro de cada planeta ou ângulo, revelando ligações secundárias entre as casas do mapa.`
    };

    // 9. Técnicas Preditivas + Guia dos 4 Temas
    const {
        calculateFirdaria,
        calculateProfections,
        calculateSolarReturn,
        calculatePlanetaryReturns
    } = getPredictiveLazy();
    const firdaria = calculateFirdaria(calculo, mapa, refDate, options);
    const profeccoes = calculateProfections(calculo, mapa, refDate);
    const revolucaoSolar = calculateSolarReturn(calculo, mapa, profeccoes.atual, refDate);
    const retornosPlanetarios = calculatePlanetaryReturns(calculo, mapa, refDate);

    const guiaQuatroTemas = [
        {
            tema: "Carreira",
            casas: "Casa 10 (ofício e honra) e Casa 6 (serviço diário)",
            significadores: `Regente da 10 (${mcRuler.nome}, C.${mcRuler.house}) · Sol, Saturno, Marte e Vênus`,
            leitura: `Acompanhe como ${mcRuler.nome} se relaciona com os Senhores do Tempo (Firdaria de ${firdaria.ativo.planeta} e Senhor do Ano ${profeccoes.atual.senhorAno}). ${profeccoes.atual.casa === 10 || revolucaoSolar.ascSRNaCasaNatal === 10 ? "A Casa 10 está diretamente ativada neste ano, colocando o ofício, as promoções e o crédito público no centro dos acontecimentos." : "Observe os meses profectados de Casa 10 e Casa 6 no calendário mensal: são os períodos mais propícios para entregas relevantes e avanços profissionais."}`
        },
        {
            tema: "Relacionamentos",
            casas: "Casa 7 (casamento e sociedades) e Casa 5 (afetos)",
            significadores: `Regente da 7 (${dscRuler.nome}, C.${dscRuler.house}) · Vênus, Lua e Marte`,
            leitura: `${profeccoes.atual.casa === 7 || revolucaoSolar.ascSRNaCasaNatal === 7 ? "A Casa 7 recebe destaque direto na Profecção ou no Ascendente da Revolução Solar, indicando um ano decisivo para casamento, sociedades e acordos formais." : `Sendo ${dscRuler.nome} o senhor da Casa 7, acompanhe os trânsitos sobre ${dscRuler.nome} e Vênus e os meses profectados das Casas 7 e 5 para reconhecer os períodos mais favoráveis aos vínculos e contratos.`}`
        },
        {
            tema: "Finanças",
            casas: "Casa 2 (bens próprios) e Casas 8/11 (partilhas e lucros)",
            significadores: `Regente da 2 (${getSignMeta((calculo.angulos.asc.signIndex + 1) % 12).regente}) · Júpiter e Parte da Fortuna (C.${partesEnriched[0].house})`,
            leitura: `${[2, 8, 11].includes(profeccoes.atual.casa) || firdaria.casaFocoAtual === 2 ? "O eixo financeiro está diretamente ativado pelos Senhores do Tempo (Firdaria ou Profecção), favorecendo organização patrimonial, novos ganhos e acertos de bens compartilhados." : "Observe os meses profectados das Casas 2 e 8 e os trânsitos de Júpiter sobre o regente da Casa 2 e sobre a Parte da Fortuna."}`
        },
        {
            tema: "Saúde",
            casas: "Casa 1 (corpo físico) e Casa 6 (enfermidades e rotina)",
            significadores: `Regente do ASC (${ascRuler.nome}, C.${ascRuler.house}) · Lua e Sol`,
            leitura: `${[1, 6].includes(profeccoes.atual.casa) || [1, 6].includes(revolucaoSolar.ascSRNaCasaNatal) ? "O eixo vital (Casas 1 e 6) está em evidência neste ano: momento propício para cuidar do corpo, fazer exames preventivos e ordenar a rotina." : "Redobre a atenção preventiva nos meses em que a profecção mensal ativa a Casa 1 ou a Casa 6, bem como sob quadraturas ou oposições de Marte e Saturno ao Ascendente e à Lua."}`
        }
    ];

    const introducaoParagrafos = {
        abertura: `Este tratado natal foi elaborado pelo Pégasus segundo os critérios da Astrologia Clássica, em especial a tradição árabe e medieval (ʿIlm Aḥkām al-Nujūm — a Ciência dos Juízos das Estrelas). Fundamentado nas obras de Al-Bīrūnī, Abū Maʿshar, Māshāʾallāh, Al-Khayyāṭ, Sahl ibn Bishr e Ibn Ezra, o estudo reúne os testemunhos técnicos do nascimento de ${nativoArtigo} em ordem clara e verificável.`,
        paraQueServe: `Na doutrina clássica, a configuração celeste do nascimento não impõe fatalismo cego: ela delineia o temperamento natural, as aptidões que operam com autonomia, os setores sujeitos a maior esforço e os períodos em que cada assunto ganha peso concreto. Compreender esses testemunhos permite agir com medida nos ciclos exigentes e aproveitar com critério as fases de abertura.`,
        abordado: `A leitura percorre a natividade em camadas complementares: os Pilares Estruturais (Ascendente, Sol, Lua, Seita, Temperamento, Almuten Figuris e Lote da Fortuna), os Sete Planetas Clássicos e os Nodos Lunares, as Doze Casas com seus regentes, as Estrelas Fixas com precessão calculada para o ano do nascimento, as Partes Árabes, Aspectos, Recepção e Contraste de Naturezas, Relacionamentos, Carreira e Raízes, Corpo Físico e Saúde, Mansão Lunar, Daemon, Duodécimas, Firdaria, Retornos Planetários, Profecções, Revolução Solar, Direções e Trânsitos.`,
        encerramento: `Cada capítulo a seguir organiza os dados astronômicos e as regras da tradição em orientações diretas, voltadas ao discernimento prático e ao planejamento dos ciclos de vida.`
    };
    const introducao = `${introducaoParagrafos.abertura}\n\n${introducaoParagrafos.paraQueServe}`;

    const jupHouse = calculo.planetas.Júpiter.house;
    const venHouse = calculo.planetas.Vênus.house;
    const satHouse = calculo.planetas.Saturno.house;
    const marHouse = calculo.planetas.Marte.house;
    const subTxt = firdaria.subAtivo ? `, sob a sub-regência de ${firdaria.subAtivo.subRegente}` : "";
    const casaRelogio = firdaria.casaFocoAtual;
    const temaRelogio = HOUSE_META[casaRelogio]?.tema || firdaria.temaFocoAtual;

    const conclusaoParagrafos = [
        `A leitura íntegra do mapa natal de ${mapa.nome} revela uma estrutura coesa: a constituição e a postura diante do mundo apoiam-se no Ascendente em ${ascMeta.nome}, governado por ${ascRuler.nome} na Casa ${ascRuler.house}; o comando superior do Mapa Natal (Almuten Figuris) pertence a ${calculo.almuten.vencedor} (${calculo.almuten.pontos} pontos); a vocação e projeção profissional manifestam-se pelo Meio do Céu em ${mcMeta.nome}; e o sustento material corre pela Segunda Casa em ${casa2Meta.nome}.`,
        `Nos setores testemunhados pelos benéficos — Júpiter na Casa ${jupHouse} e Vênus na Casa ${venHouse} —, a carta promete amparo, concórdia e caminhos favoráveis. Já onde operam os maléficos — Saturno na Casa ${satHouse} e Marte na Casa ${marHouse} —, o contexto exige aprendizado, prudência nas decisões e postura firme diante das adversidades. Conforme ensinam os autores árabes e medievais, os astros inclinam o temperamento e assinalam as estações do tempo, mas não suprimem o juízo humano: a prudência permite aproveitar os testemunhos favoráveis e moderar com método os períodos mais exigentes.`,
        `Vivendo o ciclo maior da Firdaria de ${firdaria.ativo.planeta} (${firdaria.ativo.anoInicio}–${firdaria.ativo.anoFim})${subTxt}, o relógio celeste convoca a sua atenção para os assuntos da Casa ${casaRelogio} (${temaRelogio}). Conduzir esta etapa com diligência e medida é o caminho seguro para colher os frutos prometidos pela sua raiz natal.`,
        `Que este tratado sirva de guia para o seu autoconhecimento, saúde, prosperidade e paz de espírito.`
    ];

    const conclusao = conclusaoParagrafos.join("\n\n");
    const sinteseGeral = `Ascendente em ${ascMeta.nome}: ${ascMeta.resumo}. Sol em ${sun.signo} (Casa ${sun.house}) e Lua em ${moon.signo} (Casa ${moon.house}). Almuten em ${calculo.almuten.vencedor} (${calculo.almuten.pontos} pts), Temperamento ${calculo.temperamento.principal} e Mansão Lunar ${mansaoEnriched.numero} (${mansaoEnriched.nome}).`;

    const bibliografia = [
        "Al-Bīrūnī (973–1048): Kitāb al-Tafhīm li-Awāʾil Ṣināʿat al-Tanjīm — Fundamentos astronômicos, dignidades, temperamentos, mediedades (jirm) e Lotes Árabes.",
        "Abū Maʿshar (787–886): Kitāb al-Mudkhal al-Kabīr e Taḥāwīl Sinī al-Mawālīd — Naturezas planetárias, seita, Firdaria, profecções e revoluções solares.",
        "ʿUmar ibn al-Farrukhān al-Ṭabarī (c. 762–815): Kitāb al-Mawālīd (Três Livros das Natividades) — Julgamento dos pais, fases da vida pelas triplicidades e casamento.",
        "Abū Bakr al-Khaṣībī / Albubather (séc. IX): Kitāb al-Mawālīd (De Nativitatibus) — Regras sistemáticas casa a casa para irmãos, patrimônio, ofício e saúde.",
        "Al-Khayyāṭ (c. 770–835): Kitāb al-Mawālīd — Delineação prática das doze casas, regentes e eleições financeiras pelo dispositor da Fortuna.",
        "Māshāʾallāh (c. 740–815): Kitāb al-Mawālīd e De Receptione — Regras clássicas de testemunho, aplicação, separação e recepção planetária.",
        "Al-Kindī (c. 801–873): De Radiis e Os Quarenta Capítulos (Risāla fī Aḥkām al-Nujūm) — Ótica física dos raios celestes, Horária e Eleições.",
        "Sahl ibn Bishr (c. 786–845): Kitāb al-Ikhtiyārāt e Kitāb al-Masāʾil — Aforismos de força acidental, eleições, Horária e condições lunares.",
        "ʿAlī ibn Aḥmad al-ʿImrānī (m. 955): Kitāb al-Ikhtiyārāt (De Electionibus) — Regras eletivas clássicas por assunto das doze casas.",
        "Thābit ibn Qurra (c. 836–901): De Imaginibus (Liber Imaginum Astronomicarum) — Metodologia astronômica fundadora da arte talismânica.",
        "Kūshyār ibn Labbān (c. 971–1029): Kitāb al-Mudkhal — Sistematização matemática de dignidades e Tasyīr (Direções Primárias).",
        "Ibn Abī al-Rijāl / Haly Abenragel (c. 965–1037): Kitāb al-Bāriʿ fī Aḥkām al-Nujūm — Síntese enciclopédica árabe de Natal, Horária e Sinastria.",
        "Ibn Ezra (1089–1167): Sefer ha-Moladot e Reshit Ḥokhmah — Sistematização medieval do Almuten Figuris sobre os cinco lugares vitais.",
        "Al-Ṣūfī (903–986): Kitāb Ṣuwar al-Kawākib al-Thābita — Catálogo astronômico, magnitudes e naturezas das estrelas fixas e 48 constelações.",
        "Al-Qurṭubī (906–964): Ghāyat al-Ḥakīm (Picatrix) e O Livro dos Nove Juízes (Liber Novem Iudicum) — 28 Mansões Lunares, Daemon e consenso clássico em Horária."
    ];

    const resultado = {
        ...calculo,
        nomeMapa: mapa.nome,
        planetas: planetsEnriched,
        partes: partesEnriched,
        mansaoLunar: mansaoEnriched,
        estrelasConjuncoes,
        constelacoesClassicas: CLASSICAL_CONSTELLATIONS,
        dozeCasas,
        aspectosDetalhados,
        distribuicao,
        angulosTextos,
        chapterIntros,
        triadePessoal,
        temperamentoInfo,
        capitulo9Extras,
        guiaQuatroTemas,
        textoSeita,
        textoAlmuten,
        textoTemperamento,
        capitulo7,
        capitulo8,
        daemonInfo,
        firdaria,
        profeccoes,
        revolucaoSolar,
        retornosPlanetarios,
        introducao,
        introducaoParagrafos,
        conclusao,
        conclusaoParagrafos,
        sinteseGeral,
        bibliografia
    };

    return applyNatalEditorialReform(resultado, mapa, refDate);
}

function sanitizeAstroText(text) {
    if (!text) return "";
    return String(text)
        // 1. Preposições e artigos definidos obrigatórios antes de Sol, Lua e Ascendente
        .replace(/\ba o Sol\b/g, "ao Sol")
        .replace(/\bcabe a o Sol\b/gi, "cabe ao Sol")
        .replace(/\bpor o Sol\b/gi, "pelo Sol")
        .replace(/\bpor a Lua\b/gi, "pela Lua")
        .replace(/\bde Sol\b/g, "do Sol")
        .replace(/\bem Sol\b/g, "no Sol")
        .replace(/\ba Sol\b/g, "ao Sol")
        .replace(/\bde Lua\b/g, "da Lua")
        .replace(/\bem Lua\b/g, "na Lua")
        .replace(/\bseu regente à Lua\b/g, "seu regente, a Lua")
        .replace(/\bEm complemento, à Lua\b/g, "Em complemento, a Lua")
        .replace(/\b(cabe|vincula-se|liga-se|opõe-se|aplica|chega|atenta) a Lua\b/gi, "$1 à Lua")
        .replace(/\bde Ascendente\b/g, "do Ascendente")
        .replace(/\bem Ascendente\b/g, "no Ascendente")
        .replace(/\b(Na prática, )Sol\b/g, "$1o Sol")
        .replace(/\b(Na prática, )Lua\b/g, "$1a Lua")
        .replace(/\b(O regente d(?:este tema|esta casa) é )Sol\b/g, "$1o Sol")
        .replace(/\b(O regente d(?:este tema|esta casa) é )Lua\b/g, "$1a Lua")
        .replace(/\bAtivar Lua\b/g, "Ativar a Lua")
        .replace(/\b(Em [A-ZÁÉÍÓÚÂÊÔÃÕÇ][a-záéíóúâêôãõç]+ \([^)]+\), )Sol\b/g, "$1o Sol")
        .replace(/\b(Em [A-ZÁÉÍÓÚÂÊÔÃÕÇ][a-záéíóúâêôãõç]+ \([^)]+\), )Lua\b/g, "$1a Lua")
        .replace(/\b(Neste mapa, )Lua\b/g, "$1a Lua")
        .replace(/\b(Neste mapa, )Sol\b/g, "$1o Sol")
        .replace(/\b(Como )Lua\b/g, "$1a Lua")
        .replace(/\b(Como )Sol\b/g, "$1o Sol")
        .replace(/\b(pois )Lua\b/g, "$1a Lua")
        .replace(/\b(pois )Sol\b/g, "$1o Sol")
        .replace(/\b(enquanto )Sol\b/g, "$1o Sol")
        .replace(/\b(enquanto )Lua\b/g, "$1a Lua")
        .replace(/\b(com )Lua\b/g, "$1a Lua")
        .replace(/\b(para )Sol\b/g, "$1o Sol")
        .replace(/\b(para )Lua\b/g, "$1a Lua")
        .replace(/\b(Firdaria de )Lua\b/g, "$1da Lua")
        .replace(/\bFirdaria de da Lua\b/g, "Firdaria da Lua")
        .replace(/\bPeríodo Maior de Lua\b/g, "Período Maior da Lua")
        .replace(/\bregência maior de Lua\b/g, "regência maior da Lua")
        .replace(/\bcomando exclusivo de Lua\b/g, "comando exclusivo da Lua")
        // 2. Próclises, crases, concordância e ortografia
        .replace(/\bonde desenvolve-se\b/gi, "onde se desenvolve")
        .replace(/\bfase que desenvolve-se\b/gi, "fase que se desenvolve")
        .replace(/\brespondendo coerência\b/gi, "respondendo à coerência")
        .replace(/\breforça ao propósito\b/gi, "reforça o propósito")
        .replace(/(:\s*)ciclo maior de Mercúrio/g, "$1O ciclo maior de Mercúrio")
        .replace(/\bse unem\b/g, "se unam")
        .replace(/\bse fundem\b/g, "se fundam")
        .replace(/acordos\. este\b/g, "acordos. Este")
        .replace(/talismās/g, "talismãs")
        // 3. Deduplicação interna e fluidez doutrinária
        .replace(/\bfrente a contrariedades diante de pressões\b/gi, "diante de contrariedades e pressões")
        .replace(/\bdiante de contrariedades diante de pressões\b/gi, "diante de contrariedades e pressões")
        .replace(/\bhesitação prolongada para evitar desconfortos para evitar desgastes\b/gi, "hesitação prolongada e desgastes")
        .replace(/\bevitar desconfortos para evitar desgastes\b/gi, "evitar hesitação prolongada e desgastes")
        .replace(/\bunindo (\w+) e \1\b/gi, "unindo $1")
        .replace(/atua em condição neutra, moldada pelas alianças e pelo contexto da casa\s*·?\s*favorecido pela seita\s*·?\s*combusto/gi, "atua em seita diurna, porém peregrino e combusto (atuando com discrição nos bastidores)")
        .replace(/favorecido pela seita\s*·\s*combusto/gi, "em seita diurna, porém peregrino e combusto (atuando com discrição nos bastidores)")
        .replace(/(,\s*)Sol(\s+(?:manifesta|constrói|atua|habita|orienta))/g, "$1o Sol$2")
        .replace(/(,\s*)Lua(\s+(?:manifesta|estabiliza|atua|habita|governa))/g, "$1a Lua$2")
        // 4. Limpeza final de pontuação e espaços
        .replace(/\s{2,}/g, " ")
        .replace(/\.\./g, ".")
        .trim();
}

module.exports = { enrichChartWithTexts, sanitizeAstroText, HOUSE_THEME_VARIANTS, getHouseThemeVariant };