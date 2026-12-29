const Astronomy = require("astronomy-engine");
const { norm360, getPlanetLon } = require("./ephemeris");
const { SIGNS, TRIPLICITY, getDignityRulersAt } = require("./traditional");
const { angularDiff } = require("./today");
const { MANSION_SPAN, getLunarMansionByLon, getLunarMansionByNumber } = require("./lunar-mansions");
const { LUNAR_MANSIONS_FULL } = require("./eleicoes-talismas-extra");
const {
    createProseLedger,
    getHouseTheme,
    HOUSE_SHORT_LABEL,
    RULER_7_IN_HOUSE,
    RULER_10_IN_HOUSE,
    RULER_4_IN_HOUSE,
    RULER_1_IN_HOUSE,
    RULER_2_IN_HOUSE,
    getPairAspectDynamics,
    buildHouseRulerBridge,
    buildSpecificMultiOccupantsSynthesis,
    getPlanetConditionText,
    buildTransitNarrative
} = require("./contextual-matrices");

/* ==========================================================================
   MOTOR EDITORIAL CLÁSSICO — REFORMA TEXTUAL EM 3 CAMADAS SEMÂNTICAS
   ========================================================================== */
const PLANET_SPEED_RANK = {
    Lua: 1, Mercúrio: 2, Vênus: 3, Sol: 4, Marte: 5, Júpiter: 6, Saturno: 7
};

const BENEFICOS = ["Júpiter", "Vênus"];
const MALEFICOS = ["Marte", "Saturno"];
const CASAS_ANGULARES = [1, 4, 7, 10];
const CASAS_SUCEDENTES = [2, 5, 8, 11];

const SIGN_GLYPHS_PROSE = [
    "♈︎", "♉︎", "♊︎", "♋︎", "♌︎", "♍︎",
    "♎︎", "♏︎", "♐︎", "♑︎", "♒︎", "♓︎"
];

const PLANET_GLYPHS_PROSE = {
    Sol: "☉︎", Lua: "☽︎", Mercúrio: "☿︎", Vênus: "♀︎",
    Marte: "♂︎", Júpiter: "♃︎", Saturno: "♄︎"
};

const ASPECT_GLYPHS_PROSE = {
    Conjunção: "☌", Sextil: "∗", Quadratura: "□", Trígono: "△", Oposição: "☍"
};

/* 3 Camadas Semânticas Anti-Repetição por Signo:
   - estilo_acao: postura / substantivos (Ascendente e Casas)
   - expressao_verbo: verbos / ações práticas (Planetas e Regentes)
   - habilidade_pratica: fechamentos e conselhos
   - valor_central / excesso_negativo: Ascendente, Casas e Nodo Sul */
const SIGN_LAYERS = {
    Áries: {
        elem: "Fogo", mod: "Cardeal", dom: "Marte",
        estilo_acao: "iniciativa direta, franqueza e coragem para abrir caminhos",
        expressao_verbo: "tomar a frente, decidir com rapidez e agir sem rodeios",
        habilidade_pratica: "audácia medida, foco objetivo e prontidão executiva",
        valor_central: "autonomia e sinceridade nas atitudes",
        excesso_negativo: "impaciência e decisões precipitadas"
    },
    Touro: {
        elem: "Terra", mod: "Fixo", dom: "Vênus",
        estilo_acao: "serenidade prática, constância e apreço pelo que é duradouro",
        expressao_verbo: "construir passo a passo, preservar recursos e sustentar compromissos",
        habilidade_pratica: "paciência produtiva, prudência material e firmeza",
        valor_central: "estabilidade concreta e paz no ambiente",
        excesso_negativo: "teimosia e resistência a mudanças necessárias"
    },
    Gêmeos: {
        elem: "Ar", mod: "Mutável", dom: "Mercúrio",
        estilo_acao: "curiosidade viva, boa conversa e flexibilidade diante de cenários novos",
        expressao_verbo: "conectar ideias, negociar com agilidade e aprender pela troca",
        habilidade_pratica: "clareza verbal, versatilidade e raciocínio rápido",
        valor_central: "diálogo aberto e movimento intelectual",
        excesso_negativo: "dispersão de foco em frentes simultâneas"
    },
    Câncer: {
        elem: "Água", mod: "Cardeal", dom: "Lua",
        estilo_acao: "cautela perceptiva, memória longa e zelo protetor",
        expressao_verbo: "cuidar do que importa, resguardar vínculos e ler o clima ao redor",
        habilidade_pratica: "sensibilidade estratégica, lealdade e proteção constante",
        valor_central: "segurança emocional e pertencimento",
        excesso_negativo: "apego excessivo ao passado e defensividade"
    },
    Leão: {
        elem: "Fogo", mod: "Fixo", dom: "Sol",
        estilo_acao: "porte firme, calor humano e senso de honra",
        expressao_verbo: "assumir protagonismo, liderar pelo exemplo e sustentar a palavra dada",
        habilidade_pratica: "generosidade serena, brio pessoal e liderança criativa",
        valor_central: "dignidade, reconhecimento justo e lealdade",
        excesso_negativo: "orgulho rígido frente a contrariedades"
    },
    Virgem: {
        elem: "Terra", mod: "Mutável", dom: "Mercúrio",
        estilo_acao: "rigor técnico, observação minuciosa e senso de ordem",
        expressao_verbo: "analisar detalhes, organizar rotinas e aperfeiçoar processos",
        habilidade_pratica: "método, discernimento prático e eficiência silenciosa",
        valor_central: "utilidade real e precisão no trabalho",
        excesso_negativo: "autocrítica severa e preocupação com detalhes secundários"
    },
    Libra: {
        elem: "Ar", mod: "Cardeal", dom: "Vênus",
        estilo_acao: "diplomacia, senso de medida e busca por acordos justos",
        expressao_verbo: "ponderar os dois lados, conciliar interesses e cultivar harmonia",
        habilidade_pratica: "cortesia estratégica, equilíbrio e habilidade em parcerias",
        valor_central: "equidade, boa convivência e bom gosto",
        excesso_negativo: "hesitação prolongada para evitar desconfortos"
    },
    Escorpião: {
        elem: "Água", mod: "Fixo", dom: "Marte",
        estilo_acao: "profundidade, reserva estratégica e tenacidade",
        expressao_verbo: "investigar até a raiz, manter autocontrole e regenerar situações difíceis",
        habilidade_pratica: "foco concentrado, discrição e resiliência emocional",
        valor_central: "verdade sem máscaras e lealdade absoluta",
        excesso_negativo: "desconfiança prolongada e excesso de controle"
    },
    Sagitário: {
        elem: "Fogo", mod: "Mutável", dom: "Júpiter",
        estilo_acao: "franqueza bem-humorada, visão ampla e amor pela liberdade",
        expressao_verbo: "ampliar horizontes, buscar sentido elevado e inspirar confiança",
        habilidade_pratica: "otimismo realista, ética e capacidade de síntese",
        valor_central: "propósito elevado, justiça e expansão de conhecimento",
        excesso_negativo: "promessas amplas sem checar limites práticos"
    },
    Capricórnio: {
        elem: "Terra", mod: "Cardeal", dom: "Saturno",
        estilo_acao: "sobriedade, senso de responsabilidade e cálculo prudente",
        expressao_verbo: "planejar no longo prazo, estruturar metas e sustentar compromissos sérios",
        habilidade_pratica: "disciplina constante, realismo e paciência construtiva",
        valor_central: "solidez, respeito conquistado e resultados duradouros",
        excesso_negativo: "rigidez excessiva e sobrecarga de deveres"
    },
    Aquário: {
        elem: "Ar", mod: "Fixo", dom: "Saturno",
        estilo_acao: "independência intelectual, visão sistêmica e urbanidade",
        expressao_verbo: "pensar fora do padrão, organizar redes e manter fidelidade aos princípios",
        habilidade_pratica: "lucidez racional, originalidade e constância nas ideias",
        valor_central: "liberdade de pensamento e coerência ética",
        excesso_negativo: "distanciamento emocional e apego rígido às próprias teses"
    },
    Peixes: {
        elem: "Água", mod: "Mutável", dom: "Júpiter",
        estilo_acao: "empatia, flexibilidade e sensibilidade perceptiva",
        expressao_verbo: "acolher nuances, conciliar sem confronto e unir intuição com criação",
        habilidade_pratica: "compaixão lúcida, adaptabilidade e imaginação fértil",
        valor_central: "sintonia interior, bondade e paz de espírito",
        excesso_negativo: "dispersão de limites e idealização excessiva"
    }
};

/* Domínios das 12 Casas */
const HOUSE_THEMES = {
    1: { titulo: "O Ascendente", classif: "Angular", curto: "identidade e iniciativa pessoal", longo: "vida, constituição física, caráter primário, aparência e decisões autônomas", definicao: "Governa o corpo físico, a vitalidade, o temperamento primário e a postura espontânea com que você inicia projetos e se apresenta ao mundo." },
    2: { titulo: "Portal dos Bens", classif: "Sucedente", curto: "sustento material e finanças próprias", longo: "ganhos pelo próprio trabalho, finanças pessoais, bens móveis e gestão de recursos", definicao: "Rege o sustento material, o dinheiro conquistado pelo próprio esforço, os bens móveis e o modo como você constrói segurança financeira." },
    3: { titulo: "Deusa", classif: "Cadente", curto: "estudos práticos, comunicação e rotina próxima", longo: "comunicação cotidiana, escritos, estudos práticos, irmãos, vizinhos e deslocamentos curtos", definicao: "Trata da comunicação diária, dos estudos práticos, da escrita, dos irmãos, dos vizinhos e dos deslocamentos curtos." },
    4: { titulo: "O Fundo do Céu", classif: "Angular", curto: "lar, família de origem e patrimônio imóvel", longo: "família de origem, pais, lar, bens imóveis, raízes e serenidade na maturidade", definicao: "Representa as raízes, a linhagem familiar, os pais, o ambiente doméstico, os imóveis e a base privada que sustenta o seu equilíbrio." },
    5: { titulo: "Boa Fortuna", classif: "Sucedente", curto: "criatividade, romances e filhos", longo: "filhos, obras criativas, romances, prazeres honestos e alegria genuína", definicao: "Governa a criatividade, as obras autorais, os romances, os filhos e tudo aquilo que gera contentamento sincero ao coração." },
    6: { titulo: "Má Fortuna", classif: "Cadente", curto: "rotina técnica e cuidados com a saúde", longo: "rotina de trabalho, disciplina cotidiana, serviço técnico e cuidados preventivos com a saúde", definicao: "Rege o trabalho técnico cotidiano, a organização dos deveres diários e os hábitos preventivos que sustentam a saúde física." },
    7: { titulo: "O Descendente", classif: "Angular", curto: "casamento, sociedades e contratos", longo: "casamento, parcerias duradouras, sociedades comerciais, contratos e negociações abertas", definicao: "Governa o casamento, o perfil do parceiro de longo prazo, as sociedades comerciais, os contratos formais e os acordos abertos." },
    8: { titulo: "O Portal Inativo", classif: "Sucedente", curto: "recursos compartilhados e transições", longo: "finanças compartilhadas, bens do cônjuge ou sócios, heranças, impostos e viradas de ciclo", definicao: "Trata dos recursos compartilhados com parceiros ou sócios, das heranças, das dívidas e das transições profundas que renovam a vida." },
    9: { titulo: "Deus", classif: "Cadente", curto: "estudos superiores, fé e horizontes amplos", longo: "ensino superior, filosofia, leis, fé, livros, mentoria e longas viagens", definicao: "Governa o conhecimento superior, a filosofia, as leis, a fé, o ensino avançado e as viagens que ampliam a visão de mundo." },
    10: { titulo: "O Meio do Céu", classif: "Angular", curto: "carreira, ofício e reputação pública", longo: "carreira, autoridade, reputação pública, chefias e legado profissional", definicao: "É o ponto mais alto do mapa e rege a vocação, o ofício, a autoridade profissional, a reputação social e o legado público." },
    11: { titulo: "Bom Daemon", classif: "Sucedente", curto: "amizades fiéis, redes e frutos da carreira", longo: "amigos fiéis, protetores, alianças em grupo, projetos futuros e lucros do ofício", definicao: "Governa as amizades leais, os protetores, os grupos de confiança, as esperanças de longo prazo e os frutos vindos da carreira." },
    12: { titulo: "Mau Daemon", classif: "Cadente", curto: "vida interior, bastidores e recolhimento", longo: "recolhimento, bastidores, vida interior, estudo reservado e superação de limites ocultos", definicao: "Trata da privacidade, dos bastidores, da vida interior, do recolhimento restaurador e da vigilância prudente contra desgastes ocultos." }
};

const PLANET_MODERN_ROLE = {
    Sol: "O <strong>Sol</strong> representa o seu centro de propósito, a clareza de vontade, o senso de honra e o modo como você busca reconhecimento legítimo pelo que constrói.",
    Lua: "A <strong>Lua</strong> governa o ritmo biológico, a memória afetiva, a rotina cotidiana e aquilo de que você precisa para se sentir seguro e nutrido no dia a dia.",
    Mercúrio: "<strong>Mercúrio</strong> é o astro do raciocínio, da fala, da escrita, dos cálculos e da destreza técnica, mostrando como você aprende, organiza sistemas e negocia.",
    Vênus: "<strong>Vênus</strong> rege a concórdia, o estilo de amar, o bom gosto, as parcerias harmoniosas e a capacidade de atrair boas alianças sem recorrer à força.",
    Marte: "<strong>Marte</strong> expressa a energia executiva, a coragem para sair da inércia, a defesa de limites e o modo como você enfrenta disputas e desafios concretos.",
    Júpiter: "<strong>Júpiter</strong> simboliza o crescimento ordenado, a visão de longo prazo, o senso ético, o apoio de bons conselheiros e a proteção nos momentos decisivos.",
    Saturno: "<strong>Saturno</strong> é o senhor do tempo, da disciplina estrutural e da maturidade: cobra método e paciência no início, mas converte constância em solidez duradoura."
};

const PLANET_SHORT_ROLE = {
    Sol: "propósito e clareza de liderança",
    Lua: "sensibilidade e ritmo cotidiano",
    Mercúrio: "análise, diálogo e técnica",
    Vênus: "diplomacia, afeto e concórdia",
    Marte: "iniciativa direta e defesa",
    Júpiter: "expansão, justiça e proteção",
    Saturno: "método, paciência e estrutura"
};

const TEMPERAMENT_MODERN = {
    Sanguíneo: "Quente e Úmido — combina entusiasmo comunicativo, sociabilidade ágil e boa capacidade de recuperação. Você rende melhor em ambientes dinâmicos e de troca, beneficiando-se de disciplina nos horários para não dispersar energia.",
    Colérico: "Quente e Seco — une iniciativa rápida, determinação firme e alto vigor executivo. Você resolve problemas de frente e tolera bem desafios intensos, mas precisa de pausas conscientes para evitar sobrecarga e impaciência.",
    Fleumático: "Frio e Úmido — expressa calma perceptiva, constância silenciosa e boa memória emocional. Você absorve mudanças com serenidade e acolhe bem as pessoas, beneficiando-se de estímulos físicos regulares para manter o ritmo ativo.",
    Melancólico: "Frio e Seco — traduz profundidade analítica, prudência, foco prolongado e alta exigência técnica. Você constrói com rigor e fidelidade aos detalhes, ganhando leveza ao cultivar momentos de descanso e convívio descontraído."
};

const PLANET_FIRDARIA_TONE = {
    Sol: "clareza pessoal, protagonismo, autonomia e busca por reconhecimento digno",
    Lua: "mudanças concretas, sensibilidade perceptiva e atenção ao lar, à família e aos recursos cotidianos",
    Mercúrio: "estudos aprofundados, conversas decisivas, contratos, escrita, trabalho intelectual e organização da rotina",
    Vênus: "concórdia, favorecimento aos afetos, parcerias justas, boas companhias e bem-estar material",
    Marte: "coragem para mudar de direção, defender interesses e vencer inércias, pedindo cálculo para evitar atritos",
    Júpiter: "abertura de portas, alívio após longos esforços, bons conselhos, estudos elevados e crescimento honrado",
    Saturno: "seriedade, paciência, disciplina estrutural, cuidado com a saúde e decisões realistas de longo prazo",
    "Nodo Norte": "expansão acelerada, abertura de horizontes, ganho material e maior visibilidade pública",
    "Nodo Sul": "depuração, sobriedade, desapego de excessos e fechamento de etapas que já cumpriram seu papel"
};

const PARTNER_SIGN_PROFILE = {
    Áries: "uma pessoa direta, corajosa, independente e de iniciativa pronta, que valoriza franqueza e não aprecia rodeios",
    Touro: "uma pessoa leal, constante, afetuosa e pé no chão, que valoriza estabilidade, conforto e compromissos duradouros",
    Gêmeos: "uma pessoa comunicativa, inteligente, curiosa e versátil, com quem a conversa flui facilmente e mantém o interesse vivo",
    Câncer: "uma pessoa protetora, sensível, dedicada ao lar e de memória afetiva profunda, que constrói vínculos baseados em cuidado e confiança",
    Leão: "uma pessoa calorosa, generosa, leal e de presença marcante, que preza admiração mútua, honra e franqueza de coração",
    Virgem: "uma pessoa atenta, criteriosa, prestativa e organizada, que demonstra afeto por meio de cuidado concreto, método e apoio prático",
    Libra: "uma pessoa elegante, diplomática, justa e de trato agradável, que busca harmonia, diálogo equilibrado e parceria verdadeira",
    Escorpião: "uma pessoa observadora, reservada, protetora e emocionalmente intensa, que preza intimidade verdadeira e confiança sem meias medidas",
    Sagitário: "uma pessoa franca, otimista, generosa e de mente aberta, que amplia horizontes e valoriza liberdade com lealdade",
    Capricórnio: "uma pessoa madura, responsável, reservada e confiável, que demonstra amor por meio de constância, seriedade e construção de futuro",
    Aquário: "uma pessoa independente, lúcida, original e leal aos próprios princípios, com quem o vínculo nasce da afinidade mental e do respeito à liberdade",
    Peixes: "uma pessoa empática, acolhedora, sensível e conciliadora, que oferece ternura, compreensão silenciosa e sintonia profunda"
};

const PARTNER_HOUSE_STRENGTHENING = {
    1: "convivência próxima, alinhamento de identidade e presença mútua no cotidiano",
    2: "construção de segurança financeira, administração conjunta de recursos e apoio material recíproco",
    3: "diálogo constante, estudos em comum, troca intelectual e cumplicidade diária",
    4: "edificação do lar, acolhimento familiar, conquista de patrimônio imóvel e raízes sólidas",
    5: "alegria compartilhada, criatividade, romance vivo e vida afetiva calorosa",
    6: "apoio mútuo na rotina diária, organização prática, cuidado com a saúde e divisão equilibrada de tarefas",
    7: "parceria direta, lealdade nos acordos, convívio social harmonioso e compromisso declarado",
    8: "profundidade emocional, confiança em finanças compartilhadas e travessia conjunta de transformações",
    9: "afinidade de valores, estudos superiores, viagens, fé e expansão conjunta de horizontes",
    10: "carreira, prestígio social, apoio às ambições profissionais e realizações públicas em comum",
    11: "amizade verdadeira como base do amor, projetos de futuro em comum e convívio em círculos de confiança",
    12: "vida interior, cumplicidade reservada, respeito à privacidade e apoio silencioso nos momentos de recolhimento"
};

const PLANET_CONFLICT_STYLE = {
    Sol: "da franqueza, da generosidade e do respeito à dignidade de ambos",
    Lua: "do acolhimento, da escuta sensível e do cuidado com o ambiente doméstico",
    Mercúrio: "do diálogo claro, da negociação inteligente e da disposição para ouvir argumentos",
    Vênus: "da diplomacia, da concórdia, da ternura e do afeto sincero",
    Marte: "da sinceridade direta, da coragem para resolver pendências sem rancor e da proteção mútua",
    Júpiter: "da boa fé, da tolerância, da justiça e da visão ampla sobre o futuro do casal",
    Saturno: "da paciência, da responsabilidade, do cumprimento da palavra e da maturidade ao longo do tempo"
};

const VOCATION_DOMAINS = {
    Sol: "liderança institucional, coordenação de equipes, representação pública, direção criativa e cargos de autoridade",
    Lua: "atendimento ao público, logística, administração cotidiana, cuidados, mediação social e gestão de fluxos",
    Mercúrio: "análise de dados, sistemas e tecnologia, administração, escrita técnica, ensino, contabilidade, pesquisa e mediação de informações",
    Vênus: "artes, diplomacia, estética, relações públicas, arquitetura de ambientes, conciliação, cultura e comércio de alto valor",
    Marte: "execução estratégica, engenharia, liderança em cenários exigentes, segurança, esportes e resolução direta de crises",
    Júpiter: "direito, magistratura, ensino superior, gestão pública, consultoria financeira ou institucional e cargos de conselho",
    Saturno: "planejamento estrutural, gestão de longo prazo, auditoria, administração patrimonial, pesquisa aprofundada e funções de rigor técnico"
};

const ROOTS_SIGN_TONE = {
    Áries: "franqueza, iniciativa e busca precoce por independência",
    Touro: "apego à estabilidade, valorização do patrimônio e busca por um lar pacífico e seguro",
    Gêmeos: "diálogo, curiosidade, movimentação e circulação constante de ideias em família",
    Câncer: "memória afetiva longa, proteção mútua e forte vínculo emocional com a origem",
    Leão: "orgulho familiar, lealdade, senso de honra e presença marcante das figuras de autoridade",
    Virgem: "senso de dever, organização prática, cuidado detalhista e aprendizado pelo serviço",
    Libra: "busca por harmonia, boas maneiras, conciliação e equilíbrio nas relações domésticas",
    Escorpião: "intensidade emocional, reserva, lealdade profunda e vivências familiares transformadoras",
    Sagitário: "visão ampla, apreço pela cultura ou pela fé e desejo de expandir horizontes além da origem",
    Capricórnio: "seriedade, responsabilidades precoces, disciplina e construção paciente de alicerces duradouros",
    Aquário: "independência emocional, originalidade na forma de viver em família e respeito ao espaço individual",
    Peixes: "empatia, sensibilidade silenciosa, conciliação e profunda memória simbólica da linhagem"
};

/* ==========================================================================
   FUNÇÕES AUXILIARES
   ========================================================================== */
/* ==========================================================================
   HELPERS DE REDAÇÃO DIDÁTICA (FASE 1): MATRIZ ESSENCIAL × ACIDENTAL + PICK DETERMINÍSTICO
   ========================================================================== */
function hashSeed(str = "") {
    let h = 2166136261;
    const s = String(str);
    for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
}

function pickDet(options, seedKey) {
    if (!Array.isArray(options) || !options.length) return "";
    return options[hashSeed(seedKey) % options.length];
}

function classifyEssentialAccidental(p) {
    if (!p) return { quad: "equilibrado", label: "Equilibrado", sintese: "atua de modo regular, respondendo com fidelidade à disciplina diária." };
    const digs = (p.dignidades || []).join(" ");
    const essForte = digs.includes("Domicílio") || digs.includes("Exaltação");
    const essFraca = digs.includes("Exílio") || digs.includes("Queda") || digs.includes("Peregrino");
    const casaAlc = p.houseAlcabitius || p.house || 1;
    const acForte = CASAS_ANGULARES.includes(casaAlc) || Boolean(p.promovidaPor5Graus);
    const acFraca = [3, 6, 8, 9, 12].includes(casaAlc) && !p.promovidaPor5Graus;

    if (essForte && acForte) {
        return {
            quad: "forte_forte",
            label: "Forte Essencial × Forte Acidental",
            sintese: "combina talento natural autêntico com alta capacidade prática de execução e reconhecimento visível."
        };
    }
    if (essForte && acFraca) {
        return {
            quad: "forte_fraca",
            label: "Forte Essencial × Atuação Reservada",
            sintese: "possui qualidade genuína, mas tende a operar nos bastidores ou exigir preparo silencioso antes de ganhar visibilidade."
        };
    }
    if (essFraca && acForte) {
        return {
            quad: "fraca_forte",
            label: "Terreno Exigente × Alta Visibilidade",
            sintese: "ocupa posição de grande destaque e responsabilidade prática, mas em terreno que pede adaptação, método extra e boas alianças."
        };
    }
    if (essFraca && acFraca) {
        return {
            quad: "fraca_fraca",
            label: "Área Sensível (Pede Prudência)",
            sintese: "atua em setor delicado que raramente entrega resultados fáceis sozinho; recomenda prudência, apoio externo e foco nos pilares mais fortes do mapa."
        };
    }
    const modByPlanet = {
        Sol: "constrói autoridade e clareza de rumo gradualmente, respondendo à coerência nas escolhas.",
        Lua: "estabiliza hábitos e ritmo cotidiano por meio de rotina bem organizada e constância.",
        Mercúrio: "aprofunda domínio técnico e precisão analítica conforme acumula estudo e prática.",
        Vênus: "consolida acordos, diplomacia e boas parcerias à medida que cultiva constância nos vínculos.",
        Marte: "transforma iniciativa em execução confiável quando dosa ritmo, foco e estratégia.",
        Júpiter: "amplia alcance e credibilidade de forma contínua, colhendo frutos do bom julgamento.",
        Saturno: "estrutura bases firmes passo a passo, convertendo paciência e método em solidez real."
    };
    return {
        quad: "moderado",
        label: "Construção Progressiva",
        sintese: modByPlanet[p.nome] || "amadurece de forma constante, convertendo organização prática em resultados concretos."
    };
}

function buildMultiOccupantsSynthesis(ocupantes, houseNum, signName) {
    if (!Array.isArray(ocupantes) || ocupantes.length < 2) return "";
    const nomes = ocupantes.map((o) => o.nome);
    const temBen = ocupantes.some((o) => BENEFICOS.includes(o.nome));
    const temMal = ocupantes.some((o) => MALEFICOS.includes(o.nome));
    const ht = HOUSE_THEMES[houseNum] || HOUSE_THEMES[1];

    let dinamica = "combinam suas agendas diretamente no mesmo palco, fazendo com que suas decisões neste setor envolvam múltiplas camadas simultâneas";
    if (temBen && temMal) {
        dinamica = "criam uma dinâmica de freio e aceleração na mesma casa: a proteção benéfica amortece a exigência maléfica, produzindo conquistas duradouras após ajustes práticos";
    } else if (temBen && !temMal) {
        dinamica = "somam forças de forma especialmente fértil e protetora, ampliando oportunidades e boa vontade ao redor deste setor";
    } else if (temMal && !temBen) {
        dinamica = "concentram energia intensa e exigente no mesmo ponto, cobrando autocontrole, estratégia e canalização construtiva";
    }
    return `<p style="margin-top:8px; padding:8px 10px; border-left:3px solid var(--accent); background:var(--bg-elevated); border-radius:6px;"><strong>Síntese da Reunião Planetária (${nomes.join(" + ")} em ${signName}):</strong> Quando ${ocupantes.length} planetas dividem a Casa ${houseNum} (${ht.curto}), eles ${dinamica}.</p>`;
}

const PLANET_GRAMMAR = {
    Sol: { artigo: "o", nome: "Sol", prepDe: "do Sol", prepEm: "no Sol", genero: "M" },
    Lua: { artigo: "a", nome: "Lua", prepDe: "da Lua", prepEm: "na Lua", genero: "F" },
    Mercúrio: { artigo: "", nome: "Mercúrio", prepDe: "de Mercúrio", prepEm: "em Mercúrio", genero: "M" },
    Vênus: { artigo: "", nome: "Vênus", prepDe: "de Vênus", prepEm: "em Vênus", genero: "F" },
    Marte: { artigo: "", nome: "Marte", prepDe: "de Marte", prepEm: "em Marte", genero: "M" },
    Júpiter: { artigo: "", nome: "Júpiter", prepDe: "de Júpiter", prepEm: "em Júpiter", genero: "M" },
    Saturno: { artigo: "", nome: "Saturno", prepDe: "de Saturno", prepEm: "em Saturno", genero: "M" }
};

function sanitizeAstroText(text) {
    if (!text) return "";
    return String(text)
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
        .replace(/(,\s*)Sol(\s+(?:manifesta|constrói|atua|habita|orienta))/g, "$1o Sol$2")
        .replace(/(,\s*)Lua(\s+(?:manifesta|estabiliza|atua|habita|governa))/g, "$1a Lua$2")
        .replace(/\b(Firdaria de )Lua\b/g, "$1da Lua")
        .replace(/\bFirdaria de da Lua\b/g, "Firdaria da Lua")
        .replace(/\bPeríodo Maior de Lua\b/g, "Período Maior da Lua")
        .replace(/\bregência maior de Lua\b/g, "regência maior da Lua")
        .replace(/\bcomando exclusivo de Lua\b/g, "comando exclusivo da Lua")
        .replace(/\bonde desenvolve-se\b/gi, "onde se desenvolve")
        .replace(/\bfase que desenvolve-se\b/gi, "fase que se desenvolve")
        .replace(/\brespondendo coerência\b/gi, "respondendo à coerência")
        .replace(/\breforça ao propósito\b/gi, "reforça o propósito")
        .replace(/(:\s*)ciclo maior de Mercúrio/g, "$1O ciclo maior de Mercúrio")
        .replace(/\bse unem\b/g, "se unam")
        .replace(/\bse fundem\b/g, "se fundam")
        .replace(/acordos\. este\b/g, "acordos. Este")
        .replace(/talismās/g, "talismãs")
        .replace(/\bfrente a contrariedades diante de pressões\b/gi, "diante de contrariedades e pressões")
        .replace(/\bdiante de contrariedades diante de pressões\b/gi, "diante de contrariedades e pressões")
        .replace(/\bhesitação prolongada para evitar desconfortos para evitar desgastes\b/gi, "hesitação prolongada e desgastes")
        .replace(/\bevitar desconfortos para evitar desgastes\b/gi, "evitar hesitação prolongada e desgastes")
        .replace(/\bunindo (\w+) e \1\b/gi, "unindo $1")
        .replace(/atua em condição neutra, moldada pelas alianças e pelo contexto da casa\s*·?\s*favorecido pela seita\s*·?\s*combusto/gi, "atua em seita diurna, porém peregrino e combusto (atuando com discrição nos bastidores)")
        .replace(/favorecido pela seita\s*·\s*combusto/gi, "em seita diurna, porém peregrino e combusto (atuando com discrição nos bastidores)")
        .replace(/\s{2,}/g, " ")
        .replace(/\.\./g, ".")
        .trim();
}

function formatMansionPurpose(rawPurpose) {
    if (!rawPurpose) return "";
    let clean = String(rawPurpose).trim()
        .replace(/^Mansão de natureza severa\.\s*Na prática moderna,\s*usa-se apenas para\s+/i, "")
        .replace(/^Tradicionalmente desfavorável para inícios\.\s*Útil exclusivamente para\s+/i, "")
        .replace(/^Situada na Via Combusta;\s*evite para novos começos\.\s*Serve para\s+/i, "")
        .replace(/^Combina proteção e vitória com concórdia\.\s*Excelente para\s+/i, "")
        .replace(/\.\s*O Picatrix recomenda.*$/i, "")
        .replace(/\.$/, "")
        .trim();

    const prefixes = [
        /^clássico absoluto do Picatrix\s*(?:\([^)]*\))?\s*para\s+/i,
        /^clássico do Picatrix\s*(?:\([^)]*\))?\s*para\s+/i,
        /^mansão benéfica de destaque no Picatrix para\s+/i,
        /^uma das mansões mais versáteis do Picatrix para\s+/i,
        /^considerada a mais auspiciosa das 28 mansões para\s+/i,
        /^tradicionalmente usada para\s+/i,
        /^muito valorizada para\s+/i,
        /^muito benéfica para\s+/i,
        /^muito favorável para\s+/i,
        /^benéfica para\s+/i,
        /^favorável para\s+/i,
        /^excelente para\s+/i,
        /^indicada para\s+/i,
        /^voltada para\s+/i,
        /^propícia para\s+/i,
        /^ótima para\s+/i,
        /^ideal para\s+/i,
        /^forte para\s+/i,
        /^útil para\s+/i,
        /^associada à força de [^:]+:\s*confere\s+/i,
        /^ligada à estrela [^,]+,\s*/i,
        /^encerra o ciclo lunar com\s+(?:energia de\s+)?/i,
        /^ajuda a\s+/i,
        /^favorece\s+/i
    ];
    for (const rx of prefixes) {
        clean = clean.replace(rx, "").trim();
    }

    const conjToInf = [
        [/^fortalece\b/i, "fortalecer"],
        [/^equilibra\b/i, "equilibrar"],
        [/^protege\b/i, "proteger"],
        [/^harmoniza\b/i, "harmonizar"],
        [/^desperta\b/i, "despertar"],
        [/^atrai\b/i, "atrair"],
        [/^abre\b/i, "abrir"],
        [/^cria\b/i, "criar"]
    ];
    for (const [rx, rep] of conjToInf) {
        if (rx.test(clean)) {
            clean = clean.replace(rx, rep);
            break;
        }
    }

    clean = clean.trim().replace(/\.$/, "");
    return clean ? clean.charAt(0).toLowerCase() + clean.slice(1) : "";
}

function getSignDistance(signA, signB) {
    const diff = Math.abs(signA - signB);
    return diff > 6 ? 12 - diff : diff;
}

/* Regra Tradicional de Dois Eixos para Partes Árabes (Abū Maʿshar / Al-Bīrūnī / Ibn Ezra):
   1º Eixo: O Regente (Dispositor) vê o signo da Parte?
   2º Eixo: A Casa da Parte vê o Ascendente? */
function buildLotRelationClause({
    lotSignIndex, lotHouse, lotLon,
    rulerName, rulerSignIndex, rulerSignName, rulerHouse, rulerStatusTags, rulerHouseTheme, rulerLon,
    ascSignIndex
}) {
    const rGram = PLANET_GRAMMAR[rulerName] || { artigo: "", nome: rulerName };
    const regenteSujeito = rGram.artigo ? `${rGram.artigo} ${rGram.nome}` : rGram.nome;

    const distRuler = getSignDistance(lotSignIndex, rulerSignIndex);
    const rulerSeesLot = [0, 2, 3, 4, 6].includes(distRuler);

    let textoAspectoRegente = "encontra-se em aversão a este signo";
    if (distRuler === 0) {
        const orb = (lotLon !== undefined && rulerLon !== undefined) ? angularDiff(lotLon, rulerLon) : 99;
        textoAspectoRegente = orb <= 3.0
            ? `está em conjunção partil (${orb.toFixed(2)}°) com o Lote`
            : "ocupa o mesmo signo do Lote (co-presença)";
    } else if (distRuler === 2) textoAspectoRegente = "testemunha o Lote por sextil";
    else if (distRuler === 3) textoAspectoRegente = "testemunha o Lote por quadratura";
    else if (distRuler === 4) textoAspectoRegente = "testemunha o Lote por trígono";
    else if (distRuler === 6) textoAspectoRegente = "testemunha o Lote por oposição";

    const distAsc = getSignDistance(lotSignIndex, ascSignIndex);
    const lotSeesAsc = [0, 2, 3, 4, 6].includes(distAsc);
    const nomesAspectoAsc = {
        0: "ocupa o próprio Ascendente",
        2: "vê o Ascendente por sextil",
        3: "vê o Ascendente por quadratura",
        4: "vê o Ascendente por trígono",
        6: "vê o Ascendente por oposição direta"
    };

    const fichaRegente = `${regenteSujeito} (Casa ${rulerHouse} em ${rulerSignName}${rulerStatusTags ? ` · ${rulerStatusTags}` : ""})`;

    if (rulerSeesLot && lotSeesAsc) {
        return `Relação tradicional: ${fichaRegente} ${textoAspectoRegente} e o Lote ${nomesAspectoAsc[distAsc]}, assegurando respaldo direto do dispositor e integração prática aos temas de ${rulerHouseTheme}.`;
    }
    if (rulerSeesLot && !lotSeesAsc) {
        return `Relação tradicional: ${fichaRegente} ${textoAspectoRegente}, garantindo sustentação ao tema por meio de ${rulerHouseTheme}; contudo, por estar em casa aversa ao Ascendente (Casa ${lotHouse}), pede cultivo intencional e atuação discreta.`;
    }
    if (!rulerSeesLot && lotSeesAsc) {
        return `Relação tradicional: embora o Lote tenha visibilidade por ${nomesAspectoAsc[distAsc].replace("vê", "ver").replace("ocupa", "ocupar")}, seu regente ${fichaRegente} ${textoAspectoRegente}, exigindo mediação consciente e articulação deliberada com os temas de ${rulerHouseTheme}.`;
    }
    return `Relação tradicional: tanto ${fichaRegente} quanto o Ascendente encontram-se em aversão a este Lote (Casa ${lotHouse}), indicando que o assunto amadurece nos bastidores e depende de ativações temporais (profecções ou trânsitos) e dos temas de ${rulerHouseTheme} para se manifestar.`;
}

function getLayer(signo) {
    return SIGN_LAYERS[signo] || SIGN_LAYERS.Áries;
}

function getLifeStageSentence(age) {
    if (age < 13) return "Na infância, esta regência manifesta-se sobretudo no ambiente familiar, no cuidado recebido dos pais e nos primeiros aprendizados.";
    if (age < 21) return "Na juventude, molda as amizades, a formação escolar e os primeiros passos concretos rumo à autonomia pessoal.";
    if (age < 36) return "Na fase jovem-adulta, atua diretamente na construção da carreira, na independência financeira e nas escolhas afetivas mais determinantes.";
    if (age < 55) return "Na maturidade, destaca a consolidação do patrimônio, as responsabilidades familiares e o crédito profissional conquistado.";
    return "Na maturidade avançada, privilegia a colheita do legado, a transmissão de sabedoria e a serenidade na condução dos próprios bens.";
}

function fmtDateShortPT(brOrIso) {
    if (!brOrIso) return "—";
    const MESES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
    let d, m, y;
    if (/^\d{4}-\d{2}-\d{2}/.test(brOrIso)) [y, m, d] = brOrIso.slice(0, 10).split("-");
    else if (/^\d{2}\/\d{2}\/\d{4}/.test(brOrIso)) [d, m, y] = brOrIso.slice(0, 10).split("/");
    else return brOrIso;
    return `${d} ${MESES[Number(m) - 1] || m} ${y}`;
}

function parseBrDateToMs(str) {
    if (!str) return null;
    if (/^\d{4}-\d{2}-\d{2}/.test(str)) return new Date(`${str.slice(0, 10)}T12:00:00Z`).getTime();
    if (/^\d{2}\/\d{2}\/\d{4}/.test(str)) {
        const [d, m, y] = str.slice(0, 10).split("/");
        return new Date(`${y}-${m}-${d}T12:00:00Z`).getTime();
    }
    return null;
}

function fmtDegMin(lon) {
    const n = norm360(lon) % 30;
    const d = Math.floor(n);
    const m = Math.floor((n - d) * 60);
    return `${String(d).padStart(2, "0")}°${String(m).padStart(2, "0")}'`;
}

function parseFormattedLon(str) {
    if (!str) return null;
    const m = String(str).match(/([A-Za-zÀ-ÿ]+)\s+(\d{1,2})°(\d{2})'/);
    if (!m) return null;
    const idx = SIGNS.findIndex((s) => s.nome.toLowerCase() === m[1].toLowerCase());
    if (idx === -1) return null;
    return norm360(idx * 30 + Number(m[2]) + Number(m[3]) / 60);
}

function getMeanNorthNodeLon(dateUtc) {
    const jd = dateUtc.getTime() / 86400000 + 2440587.5;
    const T = (jd - 2451545.0) / 36525.0;
    return norm360(125.04452 - 1934.136261 * T + 0.0020708 * T * T + (T * T * T) / 450000);
}

function calcDodecatemoriaPoint(lon, ascSignIdx) {
    const n = norm360(lon);
    const origSignIdx = Math.floor(n / 30);
    const degInSign = n % 30;
    const dodecLon = norm360(origSignIdx * 30 + degInSign * 12);
    const sIdx = Math.floor(dodecLon / 30);
    const signObj = SIGNS[sIdx];
    const house = ((sIdx - ascSignIdx + 12) % 12) + 1;
    return {
        lon: dodecLon,
        signIndex: sIdx,
        signo: signObj.nome,
        regente: signObj.regente,
        house,
        formatado: `${signObj.nome} ${fmtDegMin(dodecLon)}`
    };
}

function classifyHouseType(h) {
    if (CASAS_ANGULARES.includes(h)) return "angular";
    if (CASAS_SUCEDENTES.includes(h)) return "sucedente";
    return "cadente";
}

function getDignityTier(p) {
    const digs = (p?.dignidades || []).join(" ");
    if (digs.includes("Domicílio") || digs.includes("Exaltação")) return "forte";
    if (digs.includes("Exílio") || digs.includes("Queda")) return "debil";
    return "moderado";
}

function isPlanetInSect(pNome, seitaCarta) {
    if (pNome === "Mercúrio") return null;
    if (seitaCarta === "Diurna") return ["Sol", "Júpiter", "Saturno"].includes(pNome);
    return ["Lua", "Vênus", "Marte"].includes(pNome);
}

function describeNatalPlanetCondition(p, seita, mode = "compact", ledger = null) {
    return getPlanetConditionText(p, seita, mode, ledger);
}

function getAspectBetweenSigns(signIdx1, signIdx2) {
    const d = Math.min((signIdx1 - signIdx2 + 12) % 12, (signIdx2 - signIdx1 + 12) % 12);
    if (d === 0) return "conjunção";
    if (d === 2) return "sextil";
    if (d === 3) return "quadratura";
    if (d === 4) return "trígono";
    if (d === 6) return "oposição";
    return "aversão";
}

function getPointInfo(nome, calculo) {
    if (calculo.planetas?.[nome]) {
        const p = calculo.planetas[nome];
        return { nome: p.nome, signo: p.signo, house: p.house, lon: p.lon, foco: PLANET_SHORT_ROLE[p.nome] || p.nome };
    }
    if (nome === "Ascendente" || nome === "ASC") {
        return { nome: "Ascendente", signo: calculo.angulos.asc.signo, house: 1, lon: calculo.angulos.asc.lon, foco: "constituição física, temperamento e rumo de vida" };
    }
    if (nome === "Meio do Céu" || nome === "MC") {
        return { nome: "Meio do Céu", signo: calculo.angulos.mc.signo, house: 10, lon: calculo.angulos.mc.lon, foco: "carreira, honra pública e legado profissional" };
    }
    return { nome, signo: "", house: 1, lon: 0, foco: nome };
}

/* ==========================================================================
   LOTES DE ENCONTROS, ROMANCE E CASAMENTO + DODECATEMÓRIA + NODOS (UNIFICADOS)
   ========================================================================== */
function syncMarriageAndErosLots(calculo, mapa) {
    const ascLon = norm360(calculo.angulos.asc.lon);
    const dscLon = norm360(calculo.angulos.dsc?.lon ?? calculo.angulos.desc?.lon ?? (ascLon + 180));
    const ascSignIdx = Math.floor(ascLon / 30);
    const dscSignIdx = (ascSignIdx + 6) % 12;
    const regCasa7 = SIGNS[dscSignIdx].regente;
    const isDiurna = (calculo.seita || "Diurna") === "Diurna";
    const seita = calculo.seita || "Diurna";

    const solLon = calculo.planetas.Sol.lon;
    const luaLon = calculo.planetas.Lua.lon;
    const venLon = calculo.planetas.Vênus.lon;
    const marLon = calculo.planetas.Marte.lon;
    const jupLon = calculo.planetas.Júpiter.lon;
    const satLon = calculo.planetas.Saturno.lon;

    const existingFortuna = (calculo.partes || []).find((p) => p.nome === "Fortuna");
    const fortunaLon = existingFortuna?.lon !== undefined
        ? norm360(existingFortuna.lon)
        : (isDiurna ? norm360(ascLon + luaLon - solLon) : norm360(ascLon + solLon - luaLon));

    const existingEspirito = (calculo.partes || []).find((p) => p.nome === "Espírito");
    const espiritoLon = existingEspirito?.lon !== undefined
        ? norm360(existingEspirito.lon)
        : (isDiurna ? norm360(ascLon + solLon - luaLon) : norm360(ascLon + luaLon - solLon));

    const buildLotObj = (nome, arabe, lon, formula, lotCategory, textoBase) => {
        const nLon = norm360(lon);
        const sIdx = Math.floor(nLon / 30);
        const signObj = SIGNS[sIdx];
        const house = ((sIdx - ascSignIdx + 12) % 12) + 1;
        const regP = calculo.planetas[signObj.regente];
        const regCasa = regP?.house || 1;
        const regSigno = regP?.signo || signObj.nome;
        const ht = HOUSE_THEMES[house] || HOUSE_THEMES[7];
        const htReg = HOUSE_THEMES[regCasa] || HOUSE_THEMES[1];
        const regCond = getPlanetConditionText(regP, seita, "short");

        return {
            nome,
            arabe,
            lon: nLon,
            signIndex: sIdx,
            signo: signObj.nome,
            formatado: `${signObj.nome} ${fmtDegMin(nLon)}`,
            house,
            regente: signObj.regente,
            regenteCasa: regCasa,
            regenteSigno: regSigno,
            regenteCondicao: regCond,
            formula,
            lotCategory,
            isRelationshipLot: true,
            texto: sanitizeAstroText(`${textoBase} Posicionado em ${signObj.nome} na Casa ${house} (${ht.curto}), orienta o desenvolvimento prático dessa esfera. ${buildLotRelationClause({
                lotSignIndex: sIdx,
                lotHouse: house,
                lotLon: nLon,
                rulerName: signObj.regente,
                rulerSignIndex: regP?.signIndex ?? sIdx,
                rulerSignName: regSigno,
                rulerHouse: regCasa,
                rulerStatusTags: regCond,
                rulerHouseTheme: htReg.curto,
                rulerLon: regP?.lon,
                ascSignIndex: ascSignIdx
            })}`)
        };
    };

    const sexo = String(mapa?.sexo || "nao_informado").toLowerCase();
    const lotesRelacionamento = [];

    // 1. Casamento (Árabe): ASC + DSC − Vênus (Dia e Noite · sem inversão)
    lotesRelacionamento.push(buildLotObj(
        "Casamento (Árabe)",
        "Sahm al-Tazwīj",
        ascLon + dscLon - venLon,
        "ASC + Cúspide VII − Vênus (Dia e Noite · sem inversão)",
        "casamento",
        "Lote do Casamento (Árabe): mede a distância de Vênus até a Cúspide da Casa 7 sem inversão noturna, servindo como ponto direto de união formal."
    ));

    // 2. Casamento (Vettius Valens, Livro II): Vênus − Júpiter (inverte por seita)
    const casValensLon = isDiurna ? (ascLon + venLon - jupLon) : (ascLon + jupLon - venLon);
    lotesRelacionamento.push(buildLotObj(
        "Casamento (Valens)",
        "Sahm al-Tazwīj (Wālīs)",
        casValensLon,
        isDiurna ? "ASC + Vênus − Júpiter (Diurno)" : "ASC + Júpiter − Vênus (Noturno)",
        "casamento",
        "Lote do Casamento (Vettius Valens, Livro II): conecta os dois benéficos (Vênus e Júpiter) para avaliar harmonia conjugal, suporte mútuo e formalização duradoura."
    ));

    // 3. Lotes de Casamento por Gênero (Hermes / Abū Maʿshar · sem inversão)
    if (sexo === "masculino") {
        lotesRelacionamento.push(buildLotObj(
            "Casamento (Homens · Hermes)",
            "Sahm al-Tazwīj li-l-Rijāl",
            ascLon + venLon - satLon,
            "ASC + Vênus − Saturno (Dia e Noite · Hermes / Abū Maʿshar 7.1)",
            "casamento",
            "Lote do Casamento dos Homens (Hermes / Abū Maʿshar): principal indicador de estabilidade e estrutura matrimonial; ativa-se fortemente quando Júpiter, Saturno ou o Senhor do Ano atingem seu grau ou dispositor."
        ));
    } else if (sexo === "feminino") {
        lotesRelacionamento.push(
            buildLotObj(
                "Casamento (Mulheres · Valens)",
                "Sahm al-Tazwīj li-l-Nisāʾ (Wālīs)",
                ascLon + marLon - luaLon,
                "ASC + Marte − Lua (Dia e Noite · Valens / Abū Maʿshar 7.7)",
                "casamento",
                "Lote do Casamento das Mulheres na tradição persa-árabe (Valens / Abū Maʿshar): indica o ritmo dos encontros e a concretização do vínculo conjugal."
            ),
            buildLotObj(
                "Casamento (Mulheres · Hermes)",
                "Sahm al-Tazwīj li-l-Nisāʾ",
                ascLon + satLon - venLon,
                "ASC + Saturno − Vênus (Dia e Noite · Hermes / Abū Maʿshar 7.6)",
                "casamento",
                "Lote do Casamento das Mulheres (Hermes / Abū Maʿshar): julga a firmeza e a durabilidade do matrimônio a partir da condição de seu dispositor."
            )
        );
    }

    // 4. União/Encontro (Abū Maʿshar): Vênus − Sol (inverte à noite)
    const uniaoLon = isDiurna ? (ascLon + venLon - solLon) : (ascLon + solLon - venLon);
    lotesRelacionamento.push(buildLotObj(
        "União/Encontro (Abū Maʿshar)",
        "Pars Coniunctionis · Sahm al-Ijtimāʿ",
        uniaoLon,
        isDiurna ? "ASC + Vênus − Sol (Diurno)" : "ASC + Sol − Vênus (Noturno)",
        "encontro",
        "Lote da União/Encontro (Abū Maʿshar): mostra o ato de se unir, o primeiro encontro marcante e o início de um namoro ou laço afetivo."
    ));

    // 5. Eros (Paulo de Alexandria): Vênus − Espírito (inverte à noite)
    const erosLon = isDiurna ? (ascLon + venLon - espiritoLon) : (ascLon + espiritoLon - venLon);
    lotesRelacionamento.push(buildLotObj(
        "Eros",
        "Sahm al-ʿIshq",
        erosLon,
        isDiurna ? "ASC + Vênus − Espírito (Diurno)" : "ASC + Espírito − Vênus (Noturno)",
        "romance",
        "Lote Hermético de Eros: revela o desejo, a atração mútua e os envolvimentos afetivos que precedem ou definem um relacionamento."
    ));

    // 6. Amor e Prazer (Abū Maʿshar / Valens / Bonatti): Espírito − Fortuna (inverte à noite)
    const amorPrazerLon = isDiurna ? (ascLon + espiritoLon - fortunaLon) : (ascLon + fortunaLon - espiritoLon);
    lotesRelacionamento.push(buildLotObj(
        "Amor e Prazer (Abū Maʿshar)",
        "Sahm al-Maḥabba wa-l-Ladhdha",
        amorPrazerLon,
        isDiurna ? "ASC + Espírito − Fortuna (Diurno)" : "ASC + Fortuna − Espírito (Noturno)",
        "romance",
        "Lote do Amor e Prazer (Abū Maʿshar): conecta o eixo Espírito–Fortuna para mostrar romance, deleite, namoro e harmonia afetiva."
    ));

    // 7. Facilidade no Casamento (Abū Maʿshar): ASC + Lua − Vênus (sem inversão)
    lotesRelacionamento.push(buildLotObj(
        "Facilidade no Casamento (Abū Maʿshar)",
        "Sahm Taysīr al-Tazwīj",
        ascLon + luaLon - venLon,
        "ASC + Lua − Vênus (Dia e Noite · sem inversão)",
        "encontro",
        "Lote da Facilidade no Casamento (Abū Maʿshar): indica a fluidez e o desimpedimento para encontrar um par e avançar ao compromisso."
    ));

    // 8. Núpcias / Celebração (Al-Bīrūnī): Júpiter − Vênus (inverte à noite)
    const nupciasLon = isDiurna ? (ascLon + jupLon - venLon) : (ascLon + venLon - jupLon);
    lotesRelacionamento.push(buildLotObj(
        "Núpcias / Celebração (Al-Bīrūnī)",
        "Sahm al-ʿUrs",
        nupciasLon,
        isDiurna ? "ASC + Júpiter − Vênus (Diurno)" : "ASC + Vênus − Júpiter (Noturno)",
        "nupcias",
        "Lote das Núpcias e Celebração (Al-Bīrūnī): governa a cerimônia, a formalização social, o acordo público e a festa de casamento."
    ));

    const dodecCasa7 = calcDodecatemoriaPoint(dscLon, ascSignIdx);
    const dodecVenus = calcDodecatemoriaPoint(venLon, ascSignIdx);

    const pontosDodecatemoriaRel = [
        {
            nome: "Dodecatemória da Casa 7",
            ...dodecCasa7,
            regenteCasa: calculo.planetas[dodecCasa7.regente]?.house || 1,
            lotCategory: "dodecatemoria",
            isRelationshipPoint: true,
            descricao: `A 12ª Parte do Descendente cai em ${dodecCasa7.formatado} (Casa ${dodecCasa7.house}, regida por ${dodecCasa7.regente}), revelando traços discretos do cônjuge (${getLayer(dodecCasa7.signo).estilo_acao}) e atuando como grau sensível em trânsitos e profecções.`
        },
        {
            nome: "Dodecatemória de Vênus",
            ...dodecVenus,
            regenteCasa: calculo.planetas[dodecVenus.regente]?.house || 1,
            lotCategory: "dodecatemoria",
            isRelationshipPoint: true,
            descricao: `A 12ª Parte de Vênus cai em ${dodecVenus.formatado} (Casa ${dodecVenus.house}, regida por ${dodecVenus.regente}), matizando o estilo afetivo e a índole íntima da parceria com ${getLayer(dodecVenus.signo).habilidade_pratica}.`
        }
    ];

    const nnLon = norm360(calculo.angulos.nodoNorte.lon);
    const nsLon = norm360(calculo.angulos.nodoSul.lon);
    const nnCasa = ((Math.floor(nnLon / 30) - ascSignIdx + 12) % 12) + 1;
    const nsCasa = ((Math.floor(nsLon / 30) - ascSignIdx + 12) % 12) + 1;
    const reg7P = calculo.planetas[regCasa7];
    const contatosNodosRel = [];

    if (nnCasa === 7) contatosNodosRel.push("O Nodo Norte (Caput Draconis) na Casa 7 natal amplia e acelera as oportunidades de união e conexões destinadas.");
    if (nsCasa === 7) contatosNodosRel.push("O Nodo Sul (Cauda Draconis) na Casa 7 natal traz seletividade elevada, desapego de vínculos superficiais e relacionamentos que exigem maturidade.");
    if (angularDiff(nnLon, venLon) <= 5.0) contatosNodosRel.push(`O Nodo Norte em conjunção natal a Vênus (${angularDiff(nnLon, venLon).toFixed(1)}°) amplifica o magnetismo afetivo e favorece encontros marcantes.`);
    if (angularDiff(nsLon, venLon) <= 5.0) contatosNodosRel.push(`O Nodo Sul em conjunção natal a Vênus (${angularDiff(nsLon, venLon).toFixed(1)}°) inclina à exigência afetiva e à depuração nos relacionamentos.`);
    if (reg7P && reg7P.nome !== "Vênus") {
        if (angularDiff(nnLon, reg7P.lon) <= 5.0) contatosNodosRel.push(`O Nodo Norte conjunto a ${regCasa7}, regente da Casa 7 (${angularDiff(nnLon, reg7P.lon).toFixed(1)}°), multiplica oportunidades de parceria.`);
        if (angularDiff(nsLon, reg7P.lon) <= 5.0) contatosNodosRel.push(`O Nodo Sul conjunto a ${regCasa7}, regente da Casa 7 (${angularDiff(nsLon, reg7P.lon).toFixed(1)}°), pede critério elevado e paciência na consolidação de vínculos.`);
    }
    for (const lr of lotesRelacionamento) {
        if (angularDiff(nnLon, lr.lon) <= 3.5) contatosNodosRel.push(`O Nodo Norte em conjunção ao Lote de ${lr.nome} (${angularDiff(nnLon, lr.lon).toFixed(1)}°) acelera a manifestação deste lote.`);
        else if (angularDiff(nsLon, lr.lon) <= 3.5) contatosNodosRel.push(`O Nodo Sul em conjunção ao Lote de ${lr.nome} (${angularDiff(nsLon, lr.lon).toFixed(1)}°) indica seletividade rigorosa e amadurecimento gradual.`);
    }

    const existentes = Array.isArray(calculo.partes) ? calculo.partes : [];
    const filtradas = existentes.filter((p) => {
        const n = String(p.nome || "").toLowerCase();
        return !n.includes("casamento")
            && n !== "eros"
            && !n.includes("união / encontro")
            && !n.includes("união/encontro")
            && !n.includes("amor e prazer")
            && !n.includes("facilidade no casamento")
            && !n.includes("núpcias / celebração");
    });

    calculo.partes = [...filtradas, ...lotesRelacionamento];
    calculo.lotesRelacionamento = lotesRelacionamento;
    calculo.pontosDodecatemoriaRel = pontosDodecatemoriaRel;
    calculo.nodosRelacionamento = contatosNodosRel;
    return lotesRelacionamento;
}

/* ==========================================================================
   ATIVAÇÃO TEMPORAL DE RELACIONAMENTOS (PROFECÇÕES + REVOLUÇÃO SOLAR)
   ========================================================================== */
function buildRelationshipTimingAnalysis(calculo, mapa, refDate = new Date(), target = null) {
    const lotes = calculo.lotesRelacionamento?.length
        ? calculo.lotesRelacionamento
        : syncMarriageAndErosLots(calculo, mapa);
    const dodecRel = calculo.pontosDodecatemoriaRel || [];

    const ascLon = norm360(calculo.angulos.asc.lon);
    const dscLon = norm360(calculo.angulos.dsc?.lon ?? calculo.angulos.desc?.lon ?? (ascLon + 180));
    const ascSignIdx = Math.floor(ascLon / 30);
    const dscSignIdx = (ascSignIdx + 6) % 12;
    const regCasa7 = SIGNS[dscSignIdx].regente;
    const reg7Planet = calculo.planetas[regCasa7];
    const venusNatal = calculo.planetas.Vênus;

    const [bYear, bMonth, bDay] = String(mapa.dataNascimento).split("-").map(Number);
    const refY = refDate.getUTCFullYear();
    const refM = refDate.getUTCMonth() + 1;
    const refD = refDate.getUTCDate();
    let ageAtual = refY - bYear;
    if (refM < bMonth || (refM === bMonth && refD < bDay)) ageAtual -= 1;
    ageAtual = Math.max(0, ageAtual);

    const evaluateProfectionsForAge = (age) => {
        const profAscCasa = (age % 12) + 1;
        const profAscSignIdx = (ascSignIdx + age) % 12;
        const profAscSigno = SIGNS[profAscSignIdx].nome;
        const senhorAno = SIGNS[profAscSignIdx].regente;

        const ativacoes = [];
        if (profAscCasa === 7) ativacoes.push(`Profecção Anual do Ascendente na Casa 7 (${profAscSigno}), abrindo diretamente o ano para casamento e parcerias sob ${senhorAno}.`);
        if (senhorAno === regCasa7 && profAscCasa !== 7) ativacoes.push(`O Senhor do Ano (${senhorAno}) é o próprio regente da Casa 7 natal, colocando parcerias em evidência.`);
        for (const dd of dodecRel) {
            if (profAscSignIdx === dd.signIndex) ativacoes.push(`A Profecção Anual (${profAscSigno}) ativa diretamente a ${dd.nome} (${dd.formatado}).`);
        }

        let casHermesAtivo = false;
        let casValensAtivo = false;

        const lotesProfectados = lotes.map((l) => {
            const profLotSignIdx = (l.signIndex + age) % 12;
            const profLotSigno = SIGNS[profLotSignIdx].nome;
            const profLotCasaNatal = ((profLotSignIdx - ascSignIdx + 12) % 12) + 1;
            const hits = [];

            if (profAscSignIdx === l.signIndex) hits.push(`Profecção do Ascendente alcança o signo natal deste Lote (${l.signo})`);
            if (senhorAno === l.regente) hits.push(`Senhor do Ano (${senhorAno}) é o dispositor deste Lote (Regra de Ouro)`);
            if (profLotSignIdx === ascSignIdx) hits.push("Profecção do Lote encontra o Ascendente natal (Casa 1)");
            if (profLotSignIdx === dscSignIdx) hits.push("Profecção do Lote encontra a Casa 7 / Descendente natal");
            if (venusNatal && profLotSignIdx === venusNatal.signIndex) hits.push(`Profecção do Lote encontra Vênus natal (${venusNatal.signo})`);
            if (reg7Planet && profLotSignIdx === reg7Planet.signIndex) hits.push(`Profecção do Lote encontra ${regCasa7} (em ${reg7Planet.signo}, Casa ${reg7Planet.house}), regente da Casa 7 natal (${SIGNS[dscSignIdx].nome})`);
            const dispP = calculo.planetas[l.regente];
            if (dispP && profLotSignIdx === dispP.signIndex) hits.push(`Profecção do Lote encontra seu próprio dispositor natal (${l.regente} em ${dispP.signo})`);

            if (hits.length) {
                if (l.nome.includes("Hermes")) casHermesAtivo = true;
                if (l.nome === "Casamento (Valens)") casValensAtivo = true;
                ativacoes.push(`Lote de ${l.nome} (profectado para ${profLotSigno}, Casa ${profLotCasaNatal}): ${hits.join("; ")}.`);
            }
            return { lote: l.nome, lotCategory: l.lotCategory, signoNatal: l.signo, casaNatal: l.house, dispositor: l.regente, profLotSigno, profLotCasaNatal, hits };
        });

        if (casHermesAtivo && casValensAtivo) {
            ativacoes.unshift("Confirmação dupla de casamento neste ano: tanto o Lote do Casamento de Hermes quanto o Lote do Casamento de Valens encontram-se ativados simultaneamente.");
        }
        return { age, profAscCasa, profAscSigno, senhorAno, ativacoes, lotesProfectados };
    };

    const profAtualInfo = evaluateProfectionsForAge(ageAtual);
    const proximosAnosAtivados = [];
    for (let d = 1; d <= 4; d++) {
        const info = evaluateProfectionsForAge(ageAtual + d);
        if (info.ativacoes.length) {
            proximosAnosAtivados.push({ idade: info.age, anoAprox: bYear + info.age, senhorAno: info.senhorAno, resumo: info.ativacoes[0] });
        }
    }

    const rs = target?.revolucaoSolar || calculo.revolucaoSolar;
    const srAtivacoes = [];
    const srLotesCalculados = [];
    if (rs) {
        const ascSRLon = rs.ascLon ?? rs.ascendenteLon ?? parseFormattedLon(rs.ascendenteSR || rs.ascFormatado || rs.asc);
        const listaRS = Array.isArray(rs.planetasSR) ? rs.planetasSR : Array.isArray(rs.planetas) ? rs.planetas : Object.values(rs.planetas || {});
        const lonSRDe = (nomeP) => {
            const found = listaRS.find((p) => p.nome === nomeP || p.planeta === nomeP);
            if (!found) return null;
            return found.lon !== undefined ? norm360(found.lon) : parseFormattedLon(found.formatado);
        };

        const venSR = lonSRDe("Vênus"), satSR = lonSRDe("Saturno"), solSR = lonSRDe("Sol"), marSR = lonSRDe("Marte"), luaSR = lonSRDe("Lua"), jupSR = lonSRDe("Júpiter");
        const isDiurnaSR = String(rs.seitaSR || rs.seita || "Diurna").toLowerCase().includes("diurn");

        if (ascSRLon !== null && venSR !== null) {
            const dscSRLon = norm360(ascSRLon + 180);
            const sexo = String(mapa?.sexo || "nao_informado").toLowerCase();
            const srSpecs = [
                { nome: "Casamento (Árabe) na RS", lon: norm360(ascSRLon + dscSRLon - venSR) }
            ];
            if (jupSR !== null) {
                srSpecs.push({ nome: "Casamento (Valens) na RS", lon: isDiurnaSR ? norm360(ascSRLon + venSR - jupSR) : norm360(ascSRLon + jupSR - venSR) });
            }
            if (sexo === "masculino" && satSR !== null) srSpecs.push({ nome: "Casamento (Homens · Hermes) na RS", lon: norm360(ascSRLon + venSR - satSR) });
            else if (sexo === "feminino") {
                if (marSR !== null && luaSR !== null) srSpecs.push({ nome: "Casamento (Mulheres · Valens) na RS", lon: norm360(ascSRLon + marSR - luaSR) });
                if (satSR !== null) srSpecs.push({ nome: "Casamento (Mulheres · Hermes) na RS", lon: norm360(ascSRLon + satSR - venSR) });
            }
            if (solSR !== null) srSpecs.push({ nome: "União / Encontro na RS", lon: isDiurnaSR ? norm360(ascSRLon + venSR - solSR) : norm360(ascSRLon + solSR - venSR) });
            if (jupSR !== null) srSpecs.push({ nome: "Núpcias / Celebração na RS", lon: isDiurnaSR ? norm360(ascSRLon + jupSR - venSR) : norm360(ascSRLon + venSR - jupSR) });

            for (const sp of srSpecs) {
                const sIdx = Math.floor(sp.lon / 30);
                const sNome = SIGNS[sIdx].nome;
                const casaNatal = ((sIdx - ascSignIdx + 12) % 12) + 1;
                const posFmt = `${sNome} ${fmtDegMin(sp.lon)}`;
                const hits = [];

                if (angularDiff(sp.lon, ascLon) <= 3.0) hits.push("em conjunção exata ao Ascendente natal");
                else if (sIdx === ascSignIdx) hits.push("no signo do Ascendente natal (Casa 1)");
                if (angularDiff(sp.lon, dscLon) <= 3.0) hits.push("em conjunção exata ao Descendente natal");
                else if (sIdx === dscSignIdx) hits.push("na Casa 7 natal");
                if (venusNatal) {
                    if (angularDiff(sp.lon, venusNatal.lon) <= 3.0) hits.push("em conjunção exata a Vênus natal");
                    else if (sIdx === venusNatal.signIndex) hits.push(`no signo de Vênus natal (${venusNatal.signo})`);
                }
                srLotesCalculados.push({ nome: sp.nome, posicao: posFmt, casaNatal, hits });
                if (hits.length) srAtivacoes.push(`${sp.nome} (${posFmt}, Casa ${casaNatal} natal) cai ${hits.join(" e ")}.`);
            }
        }
    }

    const dispositoresUnicos = [...new Set(lotes.map((l) => l.regente))];
    const resumoDispositores = dispositoresUnicos.map((dNome) => {
        const dp = calculo.planetas[dNome];
        const quais = lotes.filter((l) => l.regente === dNome).map((l) => l.nome).slice(0, 2).join(", ");
        return `${dNome} em ${dp?.signo || ""} C.${dp?.house || "—"} (dispositor de ${quais})`;
    }).join("; ");

    const temSincronizacaoAnual = profAtualInfo.ativacoes.length > 0 || srAtivacoes.length > 0;
    const textoResumoCiclo = temSincronizacaoAnual
        ? `No ciclo atual (${ageAtual} anos · Senhor do Ano ${profAtualInfo.senhorAno}), há sincronização direta dos Lotes Afetivos: ${[...profAtualInfo.ativacoes, ...srAtivacoes].slice(0, 3).join(" ")} Pela Regra de Ouro, acompanhe também trânsitos sobre os dispositores natais (${resumoDispositores}).`
        : `No ciclo atual (${ageAtual} anos · Senhor do Ano ${profAtualInfo.senhorAno}), os Lotes Afetivos não recebem ativação angular direta pela profecção anual; eventuais encontros dependem de trânsitos sobre os lotes, Dodecatemórias e seus dispositores (${resumoDispositores}).${proximosAnosAtivados.length ? ` Próxima janela forte por profecção: aos ${proximosAnosAtivados[0].idade} anos (${proximosAnosAtivados[0].anoAprox}).` : ""}`;

    const analysis = {
        idadeAtual: ageAtual,
        senhorAno: profAtualInfo.senhorAno,
        profAscCasa: profAtualInfo.profAscCasa,
        profAscSigno: profAtualInfo.profAscSigno,
        temSincronizacaoAnual,
        ativacoesProfeccao: profAtualInfo.ativacoes,
        lotesProfectados: profAtualInfo.lotesProfectados,
        srLotesCalculados,
        ativacoesRevolucaoSolar: srAtivacoes,
        proximosAnosAtivados,
        resumoDispositores,
        textoResumoCiclo
    };

    const dest = target || calculo;
    dest.ativacaoRelacionamentos = analysis;

    if (Array.isArray(dest.guiaQuatroTemas)) {
        const itemRel = dest.guiaQuatroTemas.find((g) => String(g.tema || "").toLowerCase().includes("relacionamento"));
        if (itemRel && !itemRel.leitura.includes("No ciclo atual")) {
            itemRel.leitura = `${itemRel.leitura} ${textoResumoCiclo}`;
        }
    }

    const profObj = dest.profeccoes?.atual || dest.profeccaoAnual;
    if (profObj && profAtualInfo.ativacoes.length && profObj.leitura && !profObj.leitura.includes("Ativação dos Lotes")) {
        profObj.leitura += ` Ativação dos Lotes de Relacionamento: ${profAtualInfo.ativacoes.slice(0, 2).join(" ")}`;
        profObj.descricao = profObj.leitura;
        profObj.resumo = profObj.leitura;
    }
    if (rs && srAtivacoes.length && rs.leitura && !rs.leitura.includes("Nos Lotes da Revolução Solar")) {
        rs.leitura += ` Nos Lotes da Revolução Solar: ${srAtivacoes.slice(0, 2).join(" ")}`;
        rs.sinteseIntegrada = rs.leitura;
        rs.resumo = rs.leitura;
        rs.interpretacao = rs.leitura;
    }
    return analysis;
}

/* ==========================================================================
   INTRODUÇÃO, TRÍADE PESSOAL E CAPÍTULO 1 (REFORMA DIDÁTICA E FLUIDA)
   ========================================================================== */
function enrichIntroTriadAndCap1(calculo, mapa) {
    const nome = mapa?.nome || "o nativo";
    const seita = calculo.seita || "Diurna";
    const isDiurna = seita === "Diurna";

    const ascSign = calculo.angulos.asc.signo;
    const mcSign = calculo.angulos.mc.signo;
    const dscSign = calculo.angulos.dsc.signo;
    const icSign = calculo.angulos.ic.signo;

    const lAsc = getLayer(ascSign);
    const lMc = getLayer(mcSign);
    const lDsc = getLayer(dscSign);
    const lIc = getLayer(icSign);

    const regAscNome = SIGNS.find((s) => s.nome === ascSign)?.regente || "Sol";
    const regAsc = calculo.planetas[regAscNome];
    const sol = calculo.planetas.Sol;
    const lua = calculo.planetas.Lua;
    const marte = calculo.planetas.Marte;
    const saturno = calculo.planetas.Saturno;

    const almNome = calculo.almuten?.vencedor || regAscNome;
    const almPts = calculo.almuten?.pontos || 0;
    const almP = calculo.planetas[almNome];
    const segundoAlm = calculo.almuten?.ranking?.[1];

    // Introdução por Pégasus
    calculo.introducaoParagrafos = {
        abertura: "Este relatório natal foi elaborado pelo Pégasus segundo os critérios da Astrologia Clássica, em especial a tradição árabe e medieval (ʿIlm Aḥkām al-Nujūm — a Ciência dos Juízos das Estrelas). Fundamentado nas obras de Al-Bīrūnī, Abū Maʿshar, Māshāʾallāh, Al-Khayyāṭ, Sahl ibn Bishr e Ibn Ezra, o tratado organiza os testemunhos do céu de nascimento com método objetivo e transparência técnica.",
        paraQueServe: "Na doutrina tradicional, a figura do nascimento não impõe um destino rígido: ela delineia o temperamento humoral, os setores onde os planetas atuam com autonomia, as áreas que exigem método e paciência, e os ciclos temporais em que cada assunto se ativa. Conhecer esses testemunhos permite planejar decisões com mais critério e conduzir os períodos exigentes com prudência.",
        abordado: "A leitura percorre a natividade em camadas complementares: os Pilares Estruturais, os Sete Planetas Clássicos e os Nodos Lunares, as Doze Casas com seus regentes, as Estrelas Fixas com precessão calculada para o ano do nascimento, as Partes Árabes, Aspectos e Recepção, Relacionamentos, Carreira e Raízes, Corpo Físico e Saúde, Mansão Lunar, Daemon, Duodécimas, Firdaria, Retornos Planetários, Profecções, Revolução Solar, Direções e Trânsitos.",
        encerramento: `Cada seção a seguir traduz os testemunhos técnicos do céu de nascimento de ${nome} em leitura direta, verificável e aplicável às decisões concretas.`
    };

    // Tríade Pessoal (sem repetição mecânica)
    const lSol = getLayer(sol.signo);
    const lLua = getLayer(lua.signo);
    calculo.triadePessoal = {
        asc: {
            titulo: `ASCENDENTE EM ${ascSign.toUpperCase()} (${fmtDegMin(calculo.angulos.asc.lon)})`,
            texto: `Sobe ${ascSign} no horizonte leste, imprimindo ${lAsc.estilo_acao} à sua postura espontânea e ao modo como você abre caminhos. Como o seu regente (${regAscNome}) ocupa a Casa ${regAsc.house} em ${regAsc.signo}, a sua energia vital e os seus esforços principais convergem naturalmente para ${HOUSE_THEMES[regAsc.house].longo}.`
        },
        sol: {
            titulo: `SOL EM ${sol.signo.toUpperCase()} (${fmtDegMin(sol.lon)})`,
            texto: `O Sol em ${sol.signo} na Casa ${sol.house} orienta o seu senso de propósito, a busca por reconhecimento e a direção da sua vontade para ${HOUSE_THEMES[sol.house].longo}, atuando por meio de ${lSol.expressao_verbo}.`
        },
        lua: {
            titulo: `LUA EM ${lua.signo.toUpperCase()} (${fmtDegMin(lua.lon)})`,
            texto: `A Lua em ${lua.signo} na Casa ${lua.house} governa o seu ritmo cotidiano, a memória emocional e o que traz segurança no dia a dia através de ${lLua.expressao_verbo}, conectando a sua rotina prática aos assuntos de ${HOUSE_THEMES[lua.house].curto}.`
        },
        sintese: `Em conjunto, a postura de ${ascSign} no Ascendente (${lAsc.estilo_acao}), o senso de propósito do Sol em ${sol.signo} na Casa ${sol.house} e o ritmo cotidiano da Lua em ${lua.signo} na Casa ${lua.house} compõem uma assinatura voltada a integrar vocação, discernimento e realizações duradouras.`
    };

    // Aberturas didáticas dos capítulos
    if (calculo.chapterIntros) {
        calculo.chapterIntros.cap1 = `Antes de analisar cada planeta ou área específica da sua vida, a astrologia tradicional observa a arquitetura geral do céu no momento em que você nasceu. Pense no mapa natal como uma casa: antes de olhar cada cômodo, avaliamos a solidez das fundações, a iluminação natural e quem administra o conjunto. Nesta etapa, investigamos os pilares que sustentam a história de ${nome}.`;
        calculo.chapterIntros.cap2 = "Na astrologia tradicional, três pontos formam o núcleo central da sua identidade: o Ascendente mostra como você se posiciona e abre caminhos no mundo; o Sol revela o seu propósito, a busca por reconhecimento e a direção da sua vontade; e a Lua governa o ritmo cotidiano, a memória emocional e o que traz segurança para o dia a dia.";
        calculo.chapterIntros.cap3 = "Depois de compreender o núcleo central da carta, passamos para os três planetas que executam as tarefas práticas do cotidiano: Mercúrio mostra como você raciocina, aprende e negocia; Vênus revela como você cria laços, busca harmonia e cultiva o que tem valor; e Marte indica onde você coloca sua energia, defende limites e enfrenta desafios.";
        calculo.chapterIntros.cap4 = "Os dois planetas mais lentos da tradição clássica organizam os grandes ciclos de amadurecimento da vida: Júpiter aponta onde você encontra oportunidades de crescimento, sabedoria e proteção; Saturno mostra onde a vida exige paciência, método e construção de longo prazo. Somados a eles, os Nodos Lunares indicam as áreas de maior expansão e os pontos que pedem equilíbrio e desapego.";
        calculo.chapterIntros.cap5 = "Se os planetas são os atores do mapa natal, as doze casas são os palcos onde a história realmente acontece. Utilizamos o sistema de Signos Inteiros: cada signo ocupa uma casa completa, definindo o clima daquele setor. Para interpretar cada casa com clareza, observamos o signo que abre a porta, onde trabalha o seu regente e se há planetas presentes dentro dela.";
        calculo.chapterIntros.cap6 = "Até aqui, analisamos cada planeta e casa individualmente. Agora, observamos como os planetas conversam entre si por meio dos Aspectos (Conjunção = fusão; Sextil = cooperação por iniciativa; Quadratura = desafio produtivo; Trígono = fluxo natural; Oposição = busca por equilíbrio). Na tradição árabe-medieval (Al-Bīrūnī, Kitāb al-Tafhīm §492), a validade de um aspecto é medida pela soma das metades de orbe (jirm) dos dois astros envolvidos (Sol 7,5°; Lua 6°; Saturno e Júpiter 4,5°; Marte 4°; Vênus e Mercúrio 3,5°), razão pela qual contatos com luminares permanecem ativos mesmo entre 7° e 10°. Mais importante que o ângulo é a Recepção — quando um planeta está hospedado no signo governado pelo outro, criando acordo e ajuda mútua mesmo em aspectos exigentes.";
        calculo.chapterIntros.cap7 = "Reunimos agora os testemunhos das casas, regentes, Lotes Árabes e Duodécimas para responder aos três pilares mais concretos da vida: parcerias, vocação e raízes familiares.";
        calculo.chapterIntros.cap8 = "Na tradição árabe, o corpo físico é o instrumento por meio do qual agimos no mundo. Conhecer sua constituição natural permite respeitar o ritmo do organismo e adotar hábitos preventivos antes que o desgaste apareça.";
        calculo.chapterIntros.cap9 = "Na tradição árabe e medieval (Al-Kindī, Abū Maʿshar, Al-Bīrūnī, Ibn Ezra e o Ghāyat al-Ḥakīm / Picatrix), três camadas refinam a leitura da natividade e a sua aplicação prática: as 28 Mansões Lunares (Manāzil al-Qamar) avaliadas pelos pontos prioritários da carta, os Talismãs de Ressonância Natal com suas eleições periódicas e o Daemon (Natureza Perfeita), e as Duodécimas Partes (al-Ithnā ʿAshariyyāt).";
    }

    // Ângulos-Chave (sem repetição com os textos das casas)
    if (Array.isArray(calculo.angulosTextos)) {
        const mapaAngulos = {
            0: `Sobe em ${ascSign} (${lAsc.elem}), imprimindo ${lAsc.estilo_acao} à postura exterior e ao modo de abrir caminhos.`,
            1: `Culmina em ${mcSign} (${lMc.elem}), mostrando que a vocação e o crédito público firmam-se por meio de ${lMc.habilidade_pratica}.`,
            2: `Põe-se em ${dscSign} (${lDsc.elem}), indicando que o casamento e os contratos pedem ${lDsc.estilo_acao}.`,
            3: `Firma-se em ${icSign} (${lIc.elem}), revelando que o lar e o patrimônio imóvel apoiam-se em ${lIc.valor_central}.`
        };
        Object.entries(mapaAngulos).forEach(([idx, txt]) => {
            if (calculo.angulosTextos[idx]) calculo.angulosTextos[idx].texto = txt;
        });
    }

    // Seita da Carta (Condicional Diurna / Noturna)
    if (isDiurna) {
        calculo.textoSeita = `O primeiro passo de uma leitura tradicional é verificar se você nasceu durante o dia ou à noite. No seu nascimento, o Sol já estava acima da linha do horizonte (na Casa ${sol.house}), o que define uma Carta Diurna. Na prática, os planetas ligados à luz e à ação externa operam com mais equilíbrio: a equipe principal é liderada pelo Sol, com o apoio direto de Júpiter (seu maior fator de proteção) e de Saturno (que, aquecido pela luz do dia, modera sua severidade e converte exigências em disciplina e estabilidade a longo prazo). Já Marte, por operar fora de sua seita noturna, pede planejamento e calma estratégica nos assuntos da Casa ${marte.house}.`;
    } else {
        calculo.textoSeita = `No instante em que você nasceu, o Sol estava abaixo da linha do horizonte (na Casa ${sol.house}), configurando uma Carta Noturna. Nesse cenário, os astros ligados à sensibilidade e à interioridade têm prioridade: a Lua assume o protagonismo, acompanhada por Vênus (que traz concórdia e boas parcerias com fluidez) e por Marte (que, equilibrado pelo frescor da noite, canaliza sua energia com medida). Por outro lado, Saturno atua fora de sua seita diurna, pedindo paciência e organização nos temas da Casa ${saturno.house}.`;
    }

    // Lote da Fortuna (Regra de Dois Eixos + nome técnico Sahm)
    const fort = calculo.partes?.[0];
    if (fort) {
        const ascIdxFort = Math.floor(norm360(calculo.angulos.asc.lon) / 30);
        const regF = calculo.planetas[fort.regente];
        const lFort = getLayer(fort.signo);
        const regFCond = regF ? getPlanetConditionText(regF, seita, "short") : "condição regular";
        fort.arabe = "Sahm al-Saʿāda";
        const relacaoFort = buildLotRelationClause({
            lotSignIndex: fort.signIndex ?? Math.floor(norm360(fort.lon) / 30),
            lotHouse: fort.house,
            lotLon: fort.lon,
            rulerName: fort.regente,
            rulerSignIndex: regF?.signIndex ?? 0,
            rulerSignName: regF?.signo || "",
            rulerHouse: regF?.house || 1,
            rulerStatusTags: regFCond,
            rulerHouseTheme: HOUSE_THEMES[regF?.house || 1].curto,
            rulerLon: regF?.lon,
            ascSignIndex: ascIdxFort
        });
        fort.texto = sanitizeAstroText(`O Lote da Fortuna (Sahm al-Saʿāda) sintetiza corpo, sustento material e o curso espontâneo dos eventos. Em ${fort.formatado} na Casa ${fort.house} (${HOUSE_THEMES[fort.house].curto}), indica que a prosperidade e o bem-estar fluem melhor quando essa esfera é conduzida com ${lFort.habilidade_pratica}. ${relacaoFort}`);
    }

    // Almuten Figuris
    const htAlm = HOUSE_THEMES[almP?.house || 1];
    const lAlm = getLayer(almP?.signo || ascSign);
    const segTxt = segundoAlm
        ? `, tendo ${segundoAlm.planeta} (${segundoAlm.pontos} pontos) como seu principal conselheiro.`
        : ".";
    calculo.textoAlmuten = `Se o mapa natal fosse uma empresa com sete diretores, qual deles teria a palavra final nas decisões estratégicas? Para descobrir isso, a tradição calcula o Almuten Figuris (o "Vencedor"), somando a força de cada planeta nos cinco pontos mais vitais do nascimento: Ascendente, Sol, Lua, Lote da Fortuna e Sizígia Pré-Natal. No mapa de ${nome}, ${almNome} lidera com ${almPts} pontos${segTxt} Estando em ${almP?.signo || ascSign} na Casa ${almP?.house || 1}, onde ${describeNatalPlanetCondition(almP, seita)}, ${almNome} define o estilo predominante da sua personalidade e vocação. Você encontra maior realização quando direciona sua energia para ${htAlm.longo}, agindo com ${lAlm.habilidade_pratica}.`;

    // Temperamento
    if (calculo.temperamentoInfo && calculo.temperamento) {
        const ct = calculo.temperamento.contagem || { quente: 0, umido: 0, frio: 0, seco: 0 };
        const prin = calculo.temperamento.principal || "Equilibrado";
        const quals = [
            ["Quente", ct.quente], ["Frio", ct.frio], ["Úmido", ct.umido], ["Seco", ct.seco]
        ].sort((a, b) => b[1] - a[1]);
        const descMod = TEMPERAMENT_MODERN[prin] || "Equilíbrio dinâmico entre ação, reflexão, adaptação e foco.";
        const distMod = Object.entries(calculo.distribuicao?.qualidades || {}).sort((a, b) => b[1] - a[1])[0];
        const distElem = Object.entries(calculo.distribuicao?.elementos || {}).sort((a, b) => b[1] - a[1])[0];
        const complemento = distMod && distElem
            ? ` Como o mapa concentra ${distMod[1]}% em signos do modo ${distMod[0]} e ${distElem[1]}% no elemento ${distElem[0]}, você possui grande força nesse campo, mas beneficia-se ao cultivar hábitos que estimulem os elementos complementares para manter a energia renovada.`
            : "";

        calculo.temperamentoInfo.textoDetalhado = `Na tradição medieval, o estudo do temperamento (al-Mizāj) revela o ritmo biológico e emocional de cada pessoa, combinando quatro qualidades: Quente (energia e iniciativa), Frio (cautela e reflexão), Úmido (adaptação e sociabilidade) e Seco (foco e rigor). No seu mapa, predominam ${quals[0][0]} (${quals[0][1]} pts) e ${quals[1][0]} (${quals[1][1]} pts), definindo o temperamento ${prin}. Como funciona na prática: ${descMod}${complemento}`;
    }
}

/* ==========================================================================
   CAPÍTULO 2 — ASCENDENTE (TEMPLATE FLUIDO EM CAMADAS)
   ========================================================================== */
function buildAscendantProse(calculo) {
    const ascSign = calculo.angulos.asc.signo;
    const lAsc = getLayer(ascSign);
    const regNome = SIGNS.find((s) => s.nome === ascSign)?.regente || "Sol";
    const regP = calculo.planetas[regNome];
    const lReg = getLayer(regP?.signo || ascSign);
    const regHouse = regP?.house || 1;
    const htReg = HOUSE_THEMES[regHouse] || HOUSE_THEMES[1];
    const ocupantes1 = Object.values(calculo.planetas || {}).filter((p) => p.house === 1);

    const ocupTxt = ocupantes1.length
        ? ` A presença de <strong>${ocupantes1.map((p) => p.nome).join(" e ")}</strong> na Casa 1 reforça ainda mais o seu protagonismo e imprime traços marcantes à sua postura e aparência.`
        : "";

    const p1 = `O <strong>Ascendente</strong> funciona como o leme do seu mapa: define a sua postura espontânea, a vitalidade física e a primeira impressão que você transmite ao chegar em qualquer ambiente. Com <strong>${ascSign}</strong> subindo no horizonte leste, você encara situações novas com <strong>${lAsc.estilo_acao}</strong>, valorizando <strong>${lAsc.valor_central}</strong> antes de dar qualquer passo importante.${ocupTxt}`;

    const p2 = regHouse === 1
        ? `O regente desse signo é <strong>${regNome}</strong>, posicionado na própria <strong>Casa 1</strong> em <strong>${regP.signo}</strong>. Essa configuração reforça a autonomia pessoal: ${RULER_1_IN_HOUSE[1]}, atuando com <strong>${lReg.habilidade_pratica}</strong>.`
        : `O regente do Ascendente é <strong>${regNome}</strong>, posicionado em <strong>${regP.signo}</strong> na <strong>Casa ${regHouse}</strong>. Na prática, ${RULER_1_IN_HOUSE[regHouse] || `seus esforços convergem para ${htReg.longo}`}, conduzidos com <strong>${lReg.habilidade_pratica}</strong>.`;

    const starAscHtml = buildPartileStarComplement("Ascendente", calculo, false);
    return `<p>${p1}</p><p style="margin-top:10px;">${p2}</p>${starAscHtml}`;
}


function _extractConciseStarMeaning(rawTexto = "") {
    let clean = String(rawTexto || "")
        .replace(/Sua natureza de [^.]*atua (?:na cúspide d[oa]|sobre) [^.]+\./gi, "")
        .replace(/Na tradição clássica \(Ptolomeu e al-Ṣūfī\), sua natureza de [^.]+\./gi, "")
        .replace(/Essa combinação projeta sua força diretamente sobre [^.]+\./gi, "")
        .replace(/Por estar em conjunção partil \(orbe ≤ 1°\), essa assinatura atua de forma nítida e recorrente ao longo da trajetória\./gi, "")
        .replace(/\s{2,}/g, " ")
        .trim();
    // Remove prefixo redundante de natureza no início (ex: "Júpiter: ") pois já exibimos a natureza explicitamente
    clean = clean.replace(/^[A-Za-zÁÉÍÓÚÂÊÔÃÕÇ\s\/e]+:\s*/, "").trim();
    if (!clean) return "confere marca simbólica nítida e recorrente neste ponto do mapa.";
    return clean.endsWith(".") ? clean : `${clean}.`;
}

function buildPartileStarComplement(alvoNome, calculo, isAngularHouse = false) {
    const hits = (calculo.estrelasConjuncoes || [])
        .filter((s) => s.alvo === alvoNome && (Boolean(s.partil) || (s.orb !== undefined && s.orb !== null && Number(s.orb) <= 1.0)))
        .sort((a, b) => Number(a.orb ?? 9) - Number(b.orb ?? 9));
    if (!hits.length) return "";

    const seen = new Set();
    const uniqueHits = [];
    for (const h of hits) {
        const key = String(h.estrela || h.nome || "").toLowerCase();
        if (!key || seen.has(key)) continue;
        seen.add(key);
        uniqueHits.push(h);
        if (uniqueHits.length >= 2) break;
    }
    if (!uniqueHits.length) return "";

    const partes = uniqueHits.map((s) => {
        const orbStr = Number(s.orb ?? 0).toFixed(2);
        const natStr = s.natureza ? `natureza de ${s.natureza}` : "assinatura clássica de destaque";
        const resumo = _extractConciseStarMeaning(s.texto);
        return `<strong>${s.estrela}</strong> (${s.posicao}, orbe ${orbStr}°, ${natStr}): ${resumo}`;
    });

    const rotulo = isAngularHouse ? "Estrela Fixa na Cúspide Angular" : "Conjunção Partil com Estrela Fixa";
    const margin = isAngularHouse ? "7px" : "8px";
    return `<p style="margin-top:${margin};"><strong>${rotulo}:</strong> ${sanitizeAstroText(partes.join(" "))}</p>`;
}

function buildPhysicalEmitterMansionComplement(planetName, calculo) {
    const emissores = calculo.mansoesPrioritariasCap9?.pontosPrioritarios || [];
    const em = emissores.find((pt) => pt.nomePlaneta === planetName);
    if (!em) return "";

    const sujeito = planetName === "Sol" ? "o Sol" : planetName === "Lua" ? "a Lua" : planetName;
    const focoLimpo = formatMansionPurpose(em.usoPratico || em.sad || "");
    const transicaoTxt = em.emTransicao
        ? ` (em transição direta a partir da ${em.mansaoExataNum}ª Mansão, ${em.mansaoExataNome})`
        : "";
    const maleficoNota = em.isMalefico
        ? " Por se tratar de um maléfico, essa irradiação atua sobretudo como eixo de firmeza, disciplina e proteção de bases."
        : "";

    const frase = `Por enquadrar-se entre os Emissores Físicos do mapa sob a ótica dos raios de Al-Kindī (${em.papelEstrutural}), ${sujeito} opera sob a <strong>${em.mansaoNum}ª Mansão Lunar (${em.mansaoNome} — ${em.mansaoTitulo})</strong>${transicaoTxt}, direcionando sua atuação para ${focoLimpo || "a consolidação prática deste setor"}.${maleficoNota}`;
    return `<p style="margin-top:8px;"><strong>Mansão Lunar Natal (Emissor Físico · Al-Kindī):</strong> ${sanitizeAstroText(frase)}</p>`;
}

const SPECIFIC_CAREERS_BY_PLANET = {
    Sol: ["direção executiva, gestão institucional e políticas públicas", "coordenação de projetos estratégicos e liderança de Estado", "clínica médica de referência, direção hospitalar ou chefia técnica", "docência de prestígio, representação institucional e consultoria"],
    Lua: ["pediatria, puericultura, saúde preventiva e cuidados clínicos", "psicologia clínica, psicopedagogia e aconselhamento humano", "serviço público social, gestão operacional e logística", "administração comunitária, curadoria de pessoas e atendimento estratégico"],
    Mercúrio: ["análise de dados, Business Intelligence e ciência de dados", "engenharia de software, arquitetura de sistemas e TI", "pesquisa científica, docência superior e escrita técnico-analítica", "auditoria contábil, economia aplicada e consultoria em processos"],
    Vênus: ["design de interfaces (UI/UX), design gráfico, arquitetura e estética", "diplomacia, relações públicas, comunicação estratégica e cultura", "mediação institucional, conciliação e aconselhamento relacional", "gestão cultural, curadoria artística e comércio de alto valor"],
    Marte: ["cirurgia, medicina hospitalar de urgência e clínica intervencionista", "engenharia civil, engenharia de produção e infraestrutura crítica", "auditoria investigativa, segurança estratégica e resolução de crises", "gestão de operações complexas, esportes e liderança técnica"],
    Júpiter: ["Direito público, magistratura, procuradoria e diplomacia", "docência universitária, pesquisa acadêmica e mentoria superior", "economia, finanças corporativas, gestão de políticas públicas e conselhos", "aconselhamento ético, relações internacionais e instituições de Estado"],
    Saturno: ["carreiras de Estado, concursos públicos, governança e instituições", "planejamento estrutural, engenharia de infraestrutura e arquitetura de sistemas", "auditoria fiscal, controladoria, finanças e gestão patrimonial", "pesquisa metodológica de longo prazo, legislação e docência rigorosa"]
};

const SPECIFIC_STUDIES_BY_SIGN = {
    Áries: "Engenharia, Medicina Cirúrgica/Emergência, Gestão de Projetos, Estratégia ou Esportes",
    Touro: "Economia, Finanças Corporativas, Gestão Patrimonial, Arquitetura, Agronomia ou Design",
    Gêmeos: "Ciência de Dados, Sistemas de Informação, Comunicação Estratégica, Letras, Jornalismo ou Docência",
    Câncer: "Medicina (Pediatria/Puericultura), Psicologia Clínica, História, Pedagogia, Nutrição ou Serviço Público Social",
    Leão: "Administração Pública/Executiva, Artes, Direção Criativa, Direito, Liderança ou Medicina Clínica",
    Virgem: "Medicina Clínica e Saúde Preventiva, Estatística, Ciência de Dados, Engenharia de Software, Contabilidade ou Auditoria",
    Libra: "Direito, Diplomacia, Relações Internacionais, Design (UI/UX/Gráfico), Arquitetura ou Mediação Relacional",
    Escorpião: "Medicina/Cirurgia, Psicologia Clínica e Psicoterapia, Ciência de Dados, Perícia, Finanças ou Direito Penal",
    Sagitário: "Direito Público e Magistratura, Docência Superior, Pesquisa Científica, Filosofia, Relações Internacionais ou Políticas Públicas",
    Capricórnio: "Administração Pública e Concursos, Direito Administrativo/Tributário, Engenharia Civil/Produção, Economia, Finanças ou Controladoria",
    Aquário: "Engenharia de Software, Arquitetura de Sistemas, Ciência de Dados, Políticas Coletivas, Pesquisa Científica ou Inovação Institucional",
    Peixes: "Psicologia e Terapias, Medicina/Saúde Hospitalar, Artes e Produção Cultural, Humanidades ou Pesquisa Simbólica"
};

function detectSpecializedVocationalTracks(calculo, mcSign, regMcNome, almNome, ocup10, merc, casa9Sign) {
    const planetas = calculo.planetas || {};
    const ascIdx = Math.floor(norm360(calculo.angulos.asc.lon) / 30);
    const signOfHouse = (h) => SIGNS[(ascIdx + h - 1) % 12]?.nome || "";
    const casa2Sign = signOfHouse(2);
    const casa6Sign = signOfHouse(6);
    const casa7Sign = signOfHouse(7);
    const casa11Sign = signOfHouse(11);
    const casa12Sign = signOfHouse(12);

    const regMc = planetas[regMcNome];
    const lua = planetas.Lua;
    const sol = planetas.Sol;
    const venus = planetas.Vênus;
    const marte = planetas.Marte;
    const jup = planetas.Júpiter;
    const sat = planetas.Saturno;
    const ocup10Nomes = (ocup10 || []).map((p) => p.nome);
    const keySet = new Set([...ocup10Nomes, regMcNome, almNome]);

    const tracks = [
        {
            id: "medicina_saude",
            titulo: "Medicina Clínica, Pediatria & Saúde",
            areas: "clínica geral, pediatria, puericultura, cirurgia e medicina hospitalar",
            score: 0,
            motivos: []
        },
        {
            id: "rede_publica_concursos",
            titulo: "Rede Pública, Instituições & Concursos",
            areas: "serviço público, instituições estatais, políticas coletivas e carreiras concursadas",
            score: 0,
            motivos: []
        },
        {
            id: "engenharia_sistemas",
            titulo: "Engenharia, Sistemas & Infraestrutura",
            areas: "engenharia civil/produção/software, arquitetura de sistemas, ciência de dados e planejamento estrutural",
            score: 0,
            motivos: []
        },
        {
            id: "direito_diplomacia",
            titulo: "Direito, Magistratura & Diplomacia",
            areas: "direito público, magistratura, procuradoria, diplomacia e mediação institucional",
            score: 0,
            motivos: []
        },
        {
            id: "docencia_pesquisa",
            titulo: "Docência Superior & Pesquisa Científica",
            areas: "docência universitária, pesquisa acadêmica e produção técnico-científica",
            score: 0,
            motivos: []
        },
        {
            id: "financas_patrimonio",
            titulo: "Finanças, Economia & Gestão Patrimonial",
            areas: "economia, finanças corporativas, gestão patrimonial, auditoria contábil e investimentos",
            score: 0,
            motivos: []
        },
        {
            id: "psicologia_terapias",
            titulo: "Psicologia, Terapias & Aconselhamento Humano",
            areas: "psicologia clínica, psicoterapia, aconselhamento e mediação relacional",
            score: 0,
            motivos: []
        },
        {
            id: "artes_design_comunicacao",
            titulo: "Artes, Design, Estética & Comunicação",
            areas: "design UI/UX/gráfico/ambientes, comunicação estratégica, produção cultural e escrita",
            score: 0,
            motivos: []
        }
    ];

    const byId = Object.fromEntries(tracks.map((t) => [t.id, t]));
    const addScore = (id, pts, motivo) => {
        byId[id].score += pts;
        if (motivo && !byId[id].motivos.includes(motivo)) byId[id].motivos.push(motivo);
    };

    // 1. Medicina Clínica, Pediatria & Saúde
    if (["Virgem", "Escorpião", "Câncer", "Peixes"].includes(mcSign)) addScore("medicina_saude", 3, `Meio do Céu em ${mcSign}`);
    if (regMc && [6, 12, 1, 8].includes(regMc.house)) addScore("medicina_saude", 3, `regente da Casa 10 na Casa ${regMc.house}`);
    if (ocup10Nomes.some((n) => ["Lua", "Marte", "Sol"].includes(n))) addScore("medicina_saude", 2, "presença de significadores vitais na Casa 10");
    if (lua && [1, 5, 6, 10].includes(lua.house)) addScore("medicina_saude", 2, `Lua na Casa ${lua.house}`);
    if (marte && [1, 6, 8, 10].includes(marte.house)) addScore("medicina_saude", 2, `Marte na Casa ${marte.house}`);
    if (["Virgem", "Câncer", "Escorpião"].includes(casa6Sign) && keySet.has(SIGNS.find((s) => s.nome === casa6Sign)?.regente)) addScore("medicina_saude", 2, "vínculo direto com a Casa 6");

    // 2. Rede Pública, Instituições & Concursos
    if (regMc && [11, 10, 9].includes(regMc.house)) addScore("rede_publica_concursos", 4, `regente da Casa 10 (${regMcNome}) na Casa ${regMc.house}`);
    if (["Aquário", "Capricórnio", "Libra"].includes(mcSign)) addScore("rede_publica_concursos", 3, `Meio do Céu em ${mcSign}`);
    if (keySet.has("Saturno") || keySet.has("Sol") || keySet.has("Júpiter")) addScore("rede_publica_concursos", 2, "força institucional de Saturno/Sol/Júpiter");
    if (sat && [10, 11, 9].includes(sat.house)) addScore("rede_publica_concursos", 2, `Saturno na Casa ${sat.house}`);
    if (sol && [10, 11, 9].includes(sol.house)) addScore("rede_publica_concursos", 2, `Sol na Casa ${sol.house}`);

    // 3. Engenharia, Sistemas & Infraestrutura
    if (["Aquário", "Capricórnio", "Virgem", "Gêmeos"].includes(mcSign)) addScore("engenharia_sistemas", 3, `Meio do Céu em ${mcSign}`);
    if (ocup10Nomes.includes("Mercúrio") || (merc && [10, 1, 9].includes(merc.house))) addScore("engenharia_sistemas", 4, `Mercúrio em ${merc?.signo || ""} na Casa ${merc?.house || 10}`);
    if (keySet.has("Saturno")) addScore("engenharia_sistemas", 3, "rigor estrutural de Saturno");
    if (keySet.has("Marte") || (marte && [1, 4, 10].includes(marte.house))) addScore("engenharia_sistemas", 2, "força executiva de Marte");
    if (["Capricórnio", "Aquário", "Virgem"].includes(casa9Sign)) addScore("engenharia_sistemas", 2, `Casa 9 em ${casa9Sign}`);

    // 4. Direito, Magistratura & Diplomacia
    if (["Libra", "Sagitário", "Capricórnio", "Aquário"].includes(mcSign)) addScore("direito_diplomacia", 3, `Meio do Céu em ${mcSign}`);
    if (keySet.has("Júpiter") || keySet.has("Vênus")) addScore("direito_diplomacia", 3, "perfil diplomático/jurídico de Vênus ou Júpiter");
    if (["Libra", "Sagitário", "Capricórnio"].includes(casa9Sign)) addScore("direito_diplomacia", 2, `Casa 9 em ${casa9Sign}`);
    if (jup && [9, 10, 7, 8, 11].includes(jup.house)) addScore("direito_diplomacia", 2, `Júpiter na Casa ${jup.house}`);
    if (["Libra", "Escorpião", "Capricórnio"].includes(casa7Sign)) addScore("direito_diplomacia", 1, `Casa 7 em ${casa7Sign}`);

    // 5. Docência Superior & Pesquisa Científica
    if (["Sagitário", "Gêmeos", "Virgem", "Aquário", "Escorpião"].includes(mcSign)) addScore("docencia_pesquisa", 2, `Meio do Céu em ${mcSign}`);
    if (merc && [9, 10, 3, 11].includes(merc.house)) addScore("docencia_pesquisa", 3, `Mercúrio na Casa ${merc.house}`);
    if (jup && (jup.essentialScore >= 4 || [9, 10, 11, 3].includes(jup.house))) addScore("docencia_pesquisa", 2, `Júpiter em ${jup.signo}`);
    if (["Sagitário", "Capricórnio", "Aquário", "Virgem", "Gêmeos"].includes(casa9Sign)) addScore("docencia_pesquisa", 2, `Casa 9 em ${casa9Sign}`);
    if (keySet.has("Saturno") && keySet.has("Mercúrio")) addScore("docencia_pesquisa", 2, "aliança analítica Mercúrio–Saturno");

    // 6. Finanças, Economia & Gestão Patrimonial
    if (["Touro", "Capricórnio", "Escorpião", "Virgem"].includes(mcSign)) addScore("financas_patrimonio", 3, `Meio do Céu em ${mcSign}`);
    if (regMc && [2, 8, 11].includes(regMc.house)) addScore("financas_patrimonio", 3, `regente da Casa 10 na Casa ${regMc.house}`);
    if (jup && [2, 8, 10, 11].includes(jup.house)) addScore("financas_patrimonio", 3, `Júpiter forte na Casa ${jup.house}`);
    if (lua && lua.house === 2) addScore("financas_patrimonio", 2, "Lua na Casa 2");
    if (["Touro", "Capricórnio", "Gêmeos", "Virgem"].includes(casa2Sign)) addScore("financas_patrimonio", 1, `Casa 2 em ${casa2Sign}`);

    // 7. Psicologia, Terapias & Aconselhamento Humano
    if (["Peixes", "Escorpião", "Câncer", "Libra"].includes(mcSign)) addScore("psicologia_terapias", 3, `Meio do Céu em ${mcSign}`);
    if (regMc && [12, 8, 7, 4].includes(regMc.house)) addScore("psicologia_terapias", 2, `regente da Casa 10 na Casa ${regMc.house}`);
    if ([lua, venus, sol, jup].filter((p) => p && ["Peixes", "Escorpião", "Câncer"].includes(p.signo)).length >= 2) {
        addScore("psicologia_terapias", 3, "forte acento em signos de Água");
    }
    if (["Peixes", "Escorpião", "Câncer"].includes(casa12Sign) || ["Peixes", "Escorpião", "Câncer"].includes(casa11Sign)) {
        addScore("psicologia_terapias", 1, "sensibilidade relacional e de bastidores");
    }

    // 8. Artes, Design, Estética & Comunicação
    if (["Touro", "Libra", "Gêmeos", "Leão", "Aquário", "Peixes"].includes(mcSign)) addScore("artes_design_comunicacao", 2, `Meio do Céu em ${mcSign}`);
    if (keySet.has("Vênus") || ocup10Nomes.includes("Vênus")) addScore("artes_design_comunicacao", 4, `destaque de Vênus (Casa ${venus?.house || 10})`);
    if (ocup10Nomes.includes("Mercúrio") || (merc && [3, 5, 10].includes(merc.house))) addScore("artes_design_comunicacao", 3, `Mercúrio articulado na Casa ${merc?.house || 10}`);
    if (lua && ["Gêmeos", "Libra", "Touro", "Peixes"].includes(lua.signo)) addScore("artes_design_comunicacao", 2, `Lua em ${lua.signo}`);

    return tracks
        .sort((a, b) => b.score - a.score)
        .slice(0, 3)
        .map((t) => ({
            id: t.id,
            titulo: t.titulo,
            areas: t.areas,
            score: t.score,
            motivo: t.motivos.slice(0, 2).join(" e ")
        }));
}

function buildSpecificCareerRecommendations(calculo, mcSign, regMcNome, almNome, ocup10, merc, casa9Sign) {
    const planetasChave = [];
    const addUnique = (nome) => {
        if (nome && SPECIFIC_CAREERS_BY_PLANET[nome] && !planetasChave.includes(nome)) planetasChave.push(nome);
    };
    for (const op of (ocup10 || [])) addUnique(op.nome);
    addUnique(regMcNome);
    addUnique(almNome);
    addUnique(merc?.nome || "Mercúrio");

    const profissoes = [];
    for (const pNome of planetasChave.slice(0, 3)) {
        const lista = SPECIFIC_CAREERS_BY_PLANET[pNome] || [];
        for (const item of lista.slice(0, 2)) {
            if (!profissoes.includes(item)) profissoes.push(item);
        }
    }

    const trilhas = detectSpecializedVocationalTracks(calculo, mcSign, regMcNome, almNome, ocup10, merc, casa9Sign);
    calculo.trilhasVocacionais = trilhas;

    const trilhasTexto = trilhas.length
        ? ` Trilhas especializadas prioritárias: ${trilhas.map((t) => `<strong>${t.titulo}</strong> (${t.areas})`).join("; ")}.`
        : "";

    const estudoMC = SPECIFIC_STUDIES_BY_SIGN[mcSign] || "Administração, Tecnologia e Gestão";
    const estudoC9 = casa9Sign && casa9Sign !== mcSign ? SPECIFIC_STUDIES_BY_SIGN[casa9Sign] : "";
    const blocoEstudos = estudoC9
        ? `No campo da formação e dos estudos, destacam-se áreas como ${estudoMC}, complementadas pela Casa 9 em ${casa9Sign} (${estudoC9}).`
        : `No campo da formação e dos estudos, destacam-se áreas como ${estudoMC}.`;

    const eixosAtivos = [
        ocup10?.length ? `ocupação da Casa 10 por ${ocup10.map((p) => p.nome).join(" e ")}` : `Meio do Céu em ${mcSign}`,
        `regência de ${regMcNome}`,
        almNome !== regMcNome ? `Almuten em ${almNome}` : null
    ].filter(Boolean).join(", ");

    const texto = `Cruzando ${eixosAtivos}, o perfil mostra forte compatibilidade prática com carreiras em ${profissoes.slice(0, 5).join("; ")}.${trilhasTexto} ${blocoEstudos}`;
    return `<p style="margin-top:8px;"><strong>Exemplos de Profissões, Estudos e Carreiras Compatíveis:</strong> ${sanitizeAstroText(texto)}</p>`;
}

/* ==========================================================================
   CAPÍTULOS 2, 3 E 4 — OS 7 PLANETAS (TEMPLATE EM 4 BLOCOS SEM REPETIÇÃO)
   ========================================================================== */
const PLANET_ELEM_EXPRESSION = {
    Sol: {
        Fogo: "afirmar propósito com brilho próprio, iniciativa calorosa e liderança inspiradora",
        Terra: "construir autoridade passo a passo, sustentando a palavra com resultados concretos",
        Ar: "iluminar projetos coletivos pela clareza de ideias, diálogo aberto e visão ampla",
        Água: "conduzir decisões com sensibilidade protetora, profundidade e forte lealdade"
    },
    Lua: {
        Fogo: "reagir com espontaneidade viva, coragem afetiva e busca por movimento no cotidiano",
        Terra: "nutrir o dia a dia por meio de estabilidade, conforto concreto e rotinas confiáveis",
        Ar: "processar emoções através da conversa, da curiosidade e do convívio intelectual",
        Água: "absorver o ambiente com empatia profunda, memória afetiva longa e intuição apurada"
    },
    Mercúrio: {
        Fogo: "pensar e comunicar com agilidade direta, franqueza e foco em soluções rápidas",
        Terra: "estruturar raciocínios com método técnico, precisão documental e senso prático",
        Ar: "articular sistemas originais, conectar informações complexas e negociar com lucidez",
        Água: "ler entrelinhas, unir análise com percepção sutil e comunicar com tato diplomático"
    },
    Vênus: {
        Fogo: "encantar pela espontaneidade, calor humano, entusiasmo criativo e franqueza no afeto",
        Terra: "cultivar vínculos estáveis, bom gosto duradouro e parcerias apoiadas em confiança real",
        Ar: "atrair alianças pela cortesia elegante, afinidade intelectual, originalidade e respeito à liberdade",
        Água: "criar laços pela ternura acolhedora, sintonia silenciosa e sensibilidade estética"
    },
    Marte: {
        Fogo: "agir com ímpeto destemido, rapidez executiva e disposição para abrir frentes novas",
        Terra: "sustentar esforços prolongados com resistência física, estratégia paciente e disciplina",
        Ar: "defender causas e projetos por meio da argumentação firme, tática mental e articulação",
        Água: "canalizar determinação intensa nos bastidores, protegendo com tenacidade o que valoriza"
    },
    Júpiter: {
        Fogo: "expandir horizontes pela confiança generosa, coragem ética e visão empreendedora",
        Terra: "multiplicar recursos com prudência, solidez institucional e planejamento de longo prazo",
        Ar: "ampliar redes de apoio, ensino, leis e acordos justos pelo poder da síntese intelectual",
        Água: "oferecer amparo compassivo, sabedoria intuitiva e proteção discreta nos momentos decisivos"
    },
    Saturno: {
        Fogo: "converter entusiasmo em disciplina consistente, temperando a pressa com maturidade",
        Terra: "edificar estruturas duradouras com rigor técnico, paciência exemplar e responsabilidade",
        Ar: "organizar sistemas complexos, regras e compromissos de longo prazo com lucidez imparcial",
        Água: "estabelecer limites emocionais saudáveis, transformando cautela em solidez interior"
    }
};

const PLANET_HOUSE_FOCUS = {
    Sol: "imprimindo protagonismo, busca por honra e direção consciente sobre",
    Lua: "moldando os hábitos cotidianos, o ritmo emocional e a busca por segurança em",
    Mercúrio: "aplicando raciocínio analítico, comunicação, técnica e organização prática a",
    Vênus: "levando diplomacia, carisma, senso estético e habilidade para firmar boas alianças a",
    Marte: "injetando iniciativa direta, coragem competitiva e energia executiva em",
    Júpiter: "abrindo portas, trazendo visão de longo prazo, respaldo ético e crescimento para",
    Saturno: "cobrando método rigoroso, paciência construtiva e responsabilidade madura em"
};

const PLANET_PRACTICAL_KEY = {
    Sol: "liderança transparente e coerência com seus valores",
    Lua: "respeito ao seu ritmo interno e cuidado constante com o ambiente",
    Mercúrio: "clareza nos argumentos, domínio técnico e boa organização das ideias",
    Vênus: "trato harmonioso, valorização de parcerias leais e sensibilidade estética",
    Marte: "ação calculada, firmeza de limites e coragem sem precipitação",
    Júpiter: "visão estratégica, boa fé nos acordos e busca por mentoria qualificada",
    Saturno: "constância silenciosa, planejamento realista e cumprimento rigoroso de prazos"
};

const PLANET_SUPPORT_BRIDGE = {
    Sol: "a sua autoridade e visibilidade neste setor ganham lastro firme quando você se apoia em",
    Lua: "o seu equilíbrio cotidiano e o fluxo prático desta área fluem melhor ao cultivar",
    Mercúrio: "as suas análises, comunicações e projetos técnicos rendem muito mais quando conectados a",
    Vênus: "as suas alianças, o prestígio social e a concórdia nesta esfera fortalecem-se através de",
    Marte: "a sua iniciativa executiva e capacidade de superar obstáculos tornam-se mais eficazes ao integrar",
    Júpiter: "as oportunidades de expansão e reconhecimento deste campo multiplicam-se quando unidas a",
    Saturno: "a consolidação de longo prazo e a solidez construída aqui sustentam-se diretamente sobre"
};

function buildPlanetSignAndHouseProse(p, calculo) {
    const lSign = getLayer(p.signo);
    const ht = HOUSE_THEMES[p.house] || HOUSE_THEMES[1];
    const dispNome = SIGNS[p.signIndex]?.regente || p.nome;
    const dispP = calculo.planetas[dispNome];
    const htDisp = HOUSE_THEMES[dispP?.house || 1];

    const papel = `<p><strong>O Papel deste Astro:</strong> ${PLANET_MODERN_ROLE[p.nome]}</p>`;

    const elemExpr = PLANET_ELEM_EXPRESSION[p.nome]?.[lSign.elem] || lSign.expressao_verbo;
    const houseFocus = PLANET_HOUSE_FOCUS[p.nome] || "direcionando sua atuação para";
    const pratKey = PLANET_PRACTICAL_KEY[p.nome] || lSign.habilidade_pratica;

    const atuacao = `<p><strong>Como atua no seu mapa:</strong> Em <strong>${p.signo}</strong> (${lSign.elem} · ${lSign.mod}), ${p.nome} manifesta sua natureza ao <strong>${elemExpr}</strong>. Situado na <strong>Casa ${p.house}</strong>, este astro atua ${houseFocus} <strong>${ht.longo}</strong>. Na prática cotidiana, você extrai o melhor de ${p.nome} ao unir <strong>${pratKey}</strong> ao traço de ${lSign.valor_central}.</p>`;

    // Investigação das Condições (traduzindo termos técnicos em orientação prática)
    const conds = [];
    const digsTxt = (p.dignidades || []).join(", ");
    if (digsTxt.includes("Domicílio") || digsTxt.includes("Exaltação")) {
        conds.push(`<strong>Forte dignidade (${digsTxt})</strong>, atuando com autonomia e recursos próprios`);
    } else if (digsTxt.includes("Exílio") || digsTxt.includes("Queda")) {
        conds.push(`<strong>Dignidade exigente (${digsTxt})</strong>, pedindo preparo e método para amadurecer seus frutos`);
    } else {
        conds.push(`<strong>Condição ${digsTxt}</strong>, respondendo com fidelidade à disciplina e ao esforço consciente`);
    }
    if (CASAS_ANGULARES.includes(p.house)) conds.push("<strong>posição angular</strong> de alta visibilidade e impacto concreto");
    if (p.inJoy) conds.push("<strong>Júbilo (Faraḥ)</strong> na casa de afinidade natural");
    if (p.retrograde) conds.push("<strong>movimento retrógrado</strong>, convidando à revisão cuidadosa antes de fechar compromissos");
    if (p.solarCondition === "Cazimi") conds.push("<strong>Cazimi (no coração do Sol)</strong>, condição rara de máxima honra e clareza");
    else if (String(p.solarCondition || "").includes("em sua carruagem")) conds.push(`<strong>${p.solarCondition} (in curru suo)</strong>, protegido por sua própria dignidade maior, atuando com autonomia e discrição estratégica nos bastidores`);
    else if (p.solarCondition && p.solarCondition !== "Livre") conds.push(`<strong>${p.solarCondition}</strong>, exigindo discrição, prudência diante de autoridades e atuação nos bastidores`);
    if (p.pitted) conds.push("<strong>Grau Poço (al-Ḥufar)</strong>, beneficiando-se de planejamento prévio e boas alianças");
    if (p.estacionario) conds.push("<strong>Estacionário no nascimento</strong> — ênfase intensa e marca duradoura neste tema");
    else if (p.velocidadeStatus && p.velocidadeStatus !== "Médio" && p.velocidadeStatus !== "Retrógrado") conds.push(`<strong>Movimento ${p.velocidadeStatus.toLowerCase()}</strong> (${p.velocidadeNota})`);
    if (p.faseVisibilidade) conds.push(`<strong>${p.faseVisibilidade}</strong> em relação ao Sol`);

    const matrizEA = classifyEssentialAccidental(p);
    const casaAlc = p.houseAlcabitius || p.house;
    const investigacao = `<p style="margin-top:8px;"><strong>Equilíbrio Essencial × Acidental (${matrizEA.label}):</strong> Na prática, ${p.nome} ${matrizEA.sintese}</p>`;

    const bridgeTxt = PLANET_SUPPORT_BRIDGE[p.nome] || "o sucesso das iniciativas desta casa fortalece-se ao integrar";
    const cadeia = dispNome === p.nome
        ? `<p style="margin-top:8px;"><strong>A Cadeia de Apoio:</strong> Por habitar seu próprio domicílio (${p.signo}), ${p.nome} opera com autonomia plena e não depende de terceiros para entregar suas promessas na Casa ${p.house}.</p>`
        : `<p style="margin-top:8px;"><strong>A Cadeia de Apoio:</strong> Como ${p.signo} tem <strong>${dispNome}</strong> como administrador (posicionado na <strong>Casa ${dispP?.house || 1}</strong> em ${dispP?.signo || ""}), ${bridgeTxt} <strong>${htDisp.curto}</strong>.</p>`;

    const detalheTecnico = `<details class="planet-tech-details" style="margin-top:6px; font-size:0.8rem;"><summary style="cursor:pointer; color:var(--accent-strong); font-weight:600;">Ver ficha técnica clássica (${p.nome} · Casa ${p.house} SI / C.${casaAlc} Alc.)</summary><p style="margin-top:4px;"><strong>Ficha técnica (${p.nome} · Casa ${p.house} SI / C.${casaAlc} Alc.):</strong> ${conds.join("; ")}.</p></details>`;

    const starPlanetHtml = buildPartileStarComplement(p.nome, calculo, false);
    const mansionEmitterHtml = buildPhysicalEmitterMansionComplement(p.nome, calculo);

    return {
        textoSigno: sanitizeAstroText(papel),
        textoCasa: sanitizeAstroText(`${atuacao}${investigacao}${cadeia}${starPlanetHtml}${mansionEmitterHtml}${detalheTecnico}`)
    };
}

/* ==========================================================================
   CAPÍTULO 4 — NODOS LUNARES (LENTE DE AUMENTO & FILTRO DE DEPURAÇÃO)
   ========================================================================== */
function buildNodesProse(calculo) {
    const ascSignIdx = Math.floor(norm360(calculo.angulos.asc.lon) / 30);
    const nnSign = calculo.angulos.nodoNorte.signo;
    const nsSign = calculo.angulos.nodoSul.signo;
    const nnCasa = ((Math.floor(norm360(calculo.angulos.nodoNorte.lon) / 30) - ascSignIdx + 12) % 12) + 1;
    const nsCasa = ((Math.floor(norm360(calculo.angulos.nodoSul.lon) / 30) - ascSignIdx + 12) % 12) + 1;

    const lN = getLayer(nnSign);
    const lS = getLayer(nsSign);
    const htN = HOUSE_THEMES[nnCasa];
    const htS = HOUSE_THEMES[nsCasa];

    const norte = [
        `<div style="margin-bottom:8px;"><strong>Nodo Norte ☊︎ em ${nnSign} ${fmtDegMin(calculo.angulos.nodoNorte.lon)} · Casa ${nnCasa}</strong><br><span style="font-size:0.9em;opacity:0.85;">Natureza: Expansiva (Cabeça do Dragão)</span></div>`,
        `<p style="margin-top:8px;">Na tradição árabe e medieval, o <strong>Nodo Norte</strong> funciona como uma lente de aumento: ele amplia e atrai oportunidades de crescimento para a área onde se encontra. Situado na <strong>Casa ${nnCasa}</strong> em <strong>${nnSign}</strong>, ele impulsiona a sua trajetória a expandir horizontes nos temas de <strong>${htN.longo}</strong>, trazendo aprendizado acelerado sempre que você age com <strong>${lN.habilidade_pratica}</strong>.</p>`
    ].join("");

    const sul = [
        `<div style="margin-top:16px;margin-bottom:8px;"><strong>Nodo Sul ☋︎ em ${nsSign} ${fmtDegMin(calculo.angulos.nodoSul.lon)} · Casa ${nsCasa}</strong><br><span style="font-size:0.9em;opacity:0.85;">Natureza: Redutora e Depuradora (Cauda do Dragão)</span></div>`,
        `<p style="margin-top:8px;">Em sentido oposto, o <strong>Nodo Sul</strong> atua como um filtro de depuração: reduz excessos, pede desapego e convida você a manter apenas o que tem valor essencial. Posicionado na <strong>Casa ${nsCasa}</strong> em <strong>${nsSign}</strong>, ele orienta a conduzir os assuntos de <strong>${htS.longo}</strong> com sobriedade, evitando <strong>${lS.excesso_negativo}</strong> e usando sua experiência como base segura sem ficar preso a padrões antigos.</p>`
    ].join("");

    return { norte, sul };
}

/* ==========================================================================
   CAPÍTULO 5 — AS 12 CASAS (LEITURA DIDÁTICA E APROFUNDADA)
   ========================================================================== */

/* Regras objetivas casa a casa — Abū Bakr al-Khaṣībī (Albubather, Kitāb al-Mawālīd) */
const ABU_BAKR_HOUSE_RULES = {
    1: {
        forte: "Segundo Abū Bakr al-Khaṣībī, o regente do Ascendente bem dignificado e livre de aflições sustenta boa vitalidade e autonomia precoce nas decisões.",
        moderado: "Conforme Abū Bakr al-Khaṣībī, a firmeza corporal e a condução autônoma da vida consolidam-se gradualmente pela constância dos hábitos.",
        exigente: "Pela regra de Abū Bakr al-Khaṣībī, um regente do Ascendente em posição exigente pede proteção da saúde e prudência antes de assumir desgastes desnecessários."
    },
    2: {
        forte: "Na tradição de Abū Bakr, o regente da Casa 2 fortalecido em ângulo ou casa sucedente indica capacidade consistente de acumular e preservar bens próprios.",
        moderado: "Na leitura de Abū Bakr, os ganhos materiais crescem de maneira proporcional à organização prática e ao controle das despesas.",
        exigente: "Segundo Abū Bakr, o regente financeiro em casa cadente ou debilitado pede reserva preventiva e cautela contra oscilações de renda."
    },
    3: {
        forte: "Abū Bakr associa o regente da Casa 3 bem posicionado a boa harmonia com irmãos ou parentes próximos e clareza nos escritos e deslocamentos.",
        moderado: "Na regra de Abū Bakr, o convívio com irmãos e o aprendizado prático fluem de modo estável quando mantidos em diálogo objetivo.",
        exigente: "Segundo Abū Bakr, convém evitar ruídos de comunicação com parentes próximos e revisar documentos antes de viagens curtas."
    },
    4: {
        forte: "Para Abū Bakr e ʿUmar al-Ṭabarī, o regente da Casa 4 forte promete aquisição estável de patrimônio imóvel e desfecho sereno das obras de maturidade.",
        moderado: "Na tradição de Abū Bakr, a estabilidade doméstica e os bens de raiz firmam-se passo a passo com planejamento paciente.",
        exigente: "Conforme Abū Bakr, assuntos de moradia ou bens familiares podem exigir reorganização ou mudança de base antes de alcançar estabilidade."
    },
    5: {
        forte: "Segundo Abū Bakr, o regente da Casa 5 dignificado e bem aspectado favorece descendência, projetos criativos frutíferos e contentamento duradouro.",
        moderado: "Na leitura de Abū Bakr, a vida criativa e os afetos amadurecem de forma equilibrada quando conduzidos com constância.",
        exigente: "Pela regra de Abū Bakr, convém dosar riscos especulativos e cultivar paciência na realização de projetos autorais ou temas ligados a filhos."
    },
    6: {
        forte: "Conforme Abū Bakr, o regente da Casa 6 em boa condição facilita o domínio técnico da rotina e a pronta recuperação diante de fadigas físicas.",
        moderado: "Segundo Abū Bakr, disciplina diária e hábitos preventivos sustentam a saúde e o rendimento técnico no trabalho.",
        exigente: "Na cautela de Abū Bakr, convém monitorar a carga de trabalho cotidiano para que o excesso de deveres não sobrecarregue a saúde."
    },
    7: {
        forte: "Para ʿUmar al-Ṭabarī e Abū Bakr, o regente da Casa 7 dignificado e angular favorece alianças leais, contratos vantajosos e parceria conjugal respeitada.",
        moderado: "Na regra de Abū Bakr, os compromissos duradouros consolidam-se pela clareza de acordos e pela convivência constante.",
        exigente: "Conforme ʿUmar al-Ṭabarī, o regente da Casa 7 em condição exigente recomenda critério na escolha de sócios e paciência para firmar o casamento."
    },
    8: {
        forte: "Segundo Abū Bakr, o regente da Casa 8 bem apoiado facilita a administração de bens compartilhados, partilhas justas e crédito ordenado.",
        moderado: "Na leitura de Abū Bakr, recursos de terceiros e finanças conjuntas respondem bem a acordos documentados com clareza.",
        exigente: "Pela prudência de Abū Bakr, convém evitar dívidas arriscadas e formalizar cuidadosamente qualquer contrato de bens compartilhados."
    },
    9: {
        forte: "Abū Bakr associa o regente da Casa 9 fortalecido a êxito em estudos superiores, retidão de princípios e proveito em viagens longas.",
        moderado: "Conforme Abū Bakr, a formação superior e o aprofundamento filosófico rendem frutos contínuos pelo estudo disciplinado.",
        exigente: "Segundo Abū Bakr, viagens longas e processos acadêmicos ou jurídicos pedem planejamento prévio e atenção rigorosa aos prazos."
    },
    10: {
        forte: "Para Abū Bakr, o regente da Casa 10 forte e bem aspectado sustenta ascensão profissional visível, crédito público e autoridade duradoura.",
        moderado: "Na regra de Abū Bakr, a carreira progride de forma firme à medida que o ofício se apoia em competência técnica comprovada.",
        exigente: "Conforme Abū Bakr, o reconhecimento profissional pode exigir etapas intermediárias de preparo e boas alianças antes de se consolidar."
    },
    11: {
        forte: "Segundo Abū Bakr, o regente da Casa 11 dignificado atrai amizades leais, protetores influentes e bom retorno dos frutos da carreira.",
        moderado: "Na leitura de Abū Bakr, as redes de apoio e os projetos de futuro amadurecem por meio de vínculos seletivos e confiáveis.",
        exigente: "Pela regra de Abū Bakr, convém selecionar com critério os grupos de confiança para evitar dispersão de esforços em projetos coletivos."
    },
    12: {
        forte: "Conforme Abū Bakr, o regente da Casa 12 bem disposto converte o trabalho reservado e a vida interior em fonte de lucidez e proteção discreta.",
        moderado: "Segundo Abū Bakr, preservar momentos regulares de recolhimento e vigilância discreta evita desgastes desnecessários.",
        exigente: "Na cautela de Abū Bakr, convém cuidar da clareza nos bastidores e não negligenciar o descanso diante de pressões silenciosas."
    }
};

function buildTwelveHousesProse(calculo, ledger = createProseLedger("houses")) {
    const ascSignIdx = Math.floor(norm360(calculo.angulos.asc.lon) / 30);
    const seita = calculo.seita || "Diurna";
    const todasCasas = [];
    const extrairGrau = (fmt) => (String(fmt || "").match(/\d{1,2}°\d{2}'/) || [""])[0];

    const classifVariants = {
        Angular: [
            "Como casa angular, ocupa posição de destaque direto e efeito concreto na biografia.",
            "Sendo uma das quatro casas angulares, concentra visibilidade e decisões de impacto rápido.",
            "Por estar em um ângulo do céu, os temas deste setor ganham peso visível ao longo da vida."
        ],
        Sucedente: [
            "Como casa sucedente, desenvolve-se por construção contínua e resultados estáveis no médio prazo.",
            "Sendo uma casa sucedente, oferece sustentação gradual aos projetos iniciados nos ângulos.",
            "Por ocupar posição sucedente, seus frutos amadurecem passo a passo com constância."
        ],
        Cadente: [
            "Como casa cadente, opera de modo mais analítico, adaptável ou voltado ao preparo técnico.",
            "Sendo uma casa cadente, seus resultados dependem de estudo, organização silenciosa e flexibilidade.",
            "Por estar em posição cadente, favorece ajustes graduais e trabalho consistente nos bastidores."
        ]
    };

    for (let h = 1; h <= 12; h++) {
        const signIdx = (ascSignIdx + h - 1) % 12;
        const signObj = SIGNS[signIdx];
        const glyph = SIGN_GLYPHS_PROSE[signIdx] || "";
        const lCasa = getLayer(signObj.nome);
        const ht = HOUSE_THEMES[h];
        const htCurto = getHouseTheme(h, ledger);
        const regNome = signObj.regente;
        const regP = calculo.planetas[regNome];
        const regHouse = regP?.house || 1;
        const regHouseAlc = regP?.houseAlcabitius || regHouse;
        const regSign = regP?.signo || signObj.nome;
        const lReg = getLayer(regSign);
        const htReg = HOUSE_THEMES[regHouse] || HOUSE_THEMES[1];
        const htRegCurto = getHouseTheme(regHouse, ledger);
        const regTipoCasa = classifyHouseType(regHouseAlc);
        const ocupantes = Object.values(calculo.planetas || {}).filter((p) => p.house === h);

        const grauAngulo = h === 1 ? extrairGrau(calculo.angulos.asc?.formatado)
            : h === 4 ? extrairGrau(calculo.angulos.ic?.formatado)
                : h === 7 ? extrairGrau(calculo.angulos.dsc?.formatado)
                    : h === 10 ? extrairGrau(calculo.angulos.mc?.formatado) : "";

        const subtitulo = `Signo: ${signObj.nome} (${glyph})${grauAngulo ? ` em ${grauAngulo}` : ""} • Regente: ${regNome} (na Casa ${regHouse}${regHouseAlc !== regHouse ? ` · C.${regHouseAlc} Alc.` : ""}) • ${ht.classif}`;

        const classifTxt = ledger.pick(`classif_${ht.classif}`, classifVariants[ht.classif] || [""]);
        const ato1 = `<p><strong>Escopo do setor:</strong> ${ht.definicao} ${classifTxt}</p>`;

        const alertaSigno = ledger.pick("casa_alerta", [
            `Convém monitorar <strong>${lCasa.excesso_negativo}</strong> para evitar desgastes desnecessários.`,
            `O cuidado principal consiste em moderar <strong>${lCasa.excesso_negativo}</strong> diante de pressões.`,
            `Para manter fluidez, vale evitar excessos ligados a <strong>${lCasa.excesso_negativo}</strong>.`
        ]);

        const ato2 = ledger.pick("casa_clima", [
            `<p style="margin-top:7px;"><strong>Clima de ${signObj.nome} (${lCasa.elem} · ${lCasa.mod}):</strong> Você tende a conduzir ${htCurto} com <strong>${lCasa.estilo_acao}</strong>, priorizando <strong>${lCasa.valor_central}</strong> e agindo melhor quando consegue ${lCasa.expressao_verbo}. ${alertaSigno}</p>`,
            `<p style="margin-top:7px;"><strong>Estilo em ${signObj.nome} (${lCasa.elem} · ${lCasa.mod}):</strong> Este campo expressa-se por meio de <strong>${lCasa.estilo_acao}</strong>, buscando sustentar <strong>${lCasa.valor_central}</strong> ao ${lCasa.expressao_verbo}. ${alertaSigno}</p>`,
            `<p style="margin-top:7px;"><strong>Abordagem de ${signObj.nome} (${lCasa.elem} · ${lCasa.mod}):</strong> Em ${htCurto}, sua postura combina <strong>${lCasa.estilo_acao}</strong> com apreço por <strong>${lCasa.valor_central}</strong>, rendendo mais quando você consegue ${lCasa.expressao_verbo}. ${alertaSigno}</p>`
        ]);

        const regCondMode = ledger.hasDescribedPlanet(regNome) ? "short" : "compact";
        const regCondShort = regP ? getPlanetConditionText(regP, seita, regCondMode, ledger) : "condição regular";
        ledger.markPlanetDescribed(regNome);

        const ondeRegente = buildHouseRulerBridge(h, regHouse, regNome, regSign, regCondShort, regTipoCasa, lReg, ledger);
        const regEA = classifyEssentialAccidental(regP);
        const abTier = (regEA.quad === "forte_forte" || regEA.quad === "forte_fraca") ? "forte" : (regEA.quad === "fraca_fraca" ? "exigente" : "moderado");
        const abuBakrNote = ABU_BAKR_HOUSE_RULES[h]?.[abTier] || "";
        const sinteseMultiOcup = buildSpecificMultiOccupantsSynthesis(ocupantes, h, signObj.nome);

        let ocupHtml = "";
        if (ocupantes.length) {
            const detalhesOcup = ocupantes.map((op, idx) => {
                const lOp = getLayer(op.signo);
                const estiloSufixo = idx === 0 ? ` sob o estilo de ${lOp.habilidade_pratica}` : "";
                return `<strong>${op.nome}</strong> (${op.formatado}, ${op.dignidades.join(", ")}), trazendo ${PLANET_SHORT_ROLE[op.nome]}${estiloSufixo}`;
            }).join("; e ");
            const fechoOcup = ledger.pick("casa_ocup", [
                `A presença direta ${ocupantes.length > 1 ? "desses astros" : "desse astro"} torna ${ht.curto} um tema central e recorrente ao longo da vida.`,
                `Com ocupação natal direta, ${ht.curto} assume protagonismo prático e pede condução deliberada.`,
                `A residência planetária aqui indica que decisões ligadas a ${ht.curto} têm peso real na rotina.`
            ]);
            ocupHtml = `${sinteseMultiOcup}<p style="margin-top:7px;"><strong>Ocupação natal:</strong> ${detalhesOcup}. ${fechoOcup}</p>`;
        } else {
            ocupHtml = ledger.pick("casa_vazia", [
                `<p style="margin-top:7px;"><strong>Casa sem ocupantes:</strong> Sem planetas residentes no nascimento, ${ht.curto} responde diretamente ao estado de <strong>${regNome}</strong> e aos ciclos temporais que ativam <strong>${signObj.nome}</strong>.</p>`,
                `<p style="margin-top:7px;"><strong>Dinâmica da casa:</strong> Sem planetas ocupando este signo, o andamento de ${ht.curto} acompanha a condição de <strong>${regNome}</strong> e as profecções ou trânsitos em <strong>${signObj.nome}</strong>.</p>`
            ]);
        }

        const chavePratica = regHouse === h
            ? `<p style="margin-top:7px;"><strong>Diretriz prática (${regEA.label}):</strong> Confie na sua condução autônoma neste setor: ${regNome} ${regEA.sintese}</p>`
            : ledger.pick("casa_chave", [
                `<p style="margin-top:7px;"><strong>Diretriz prática (${regEA.label}):</strong> Os avanços em ${htCurto} respondem bem quando você coordena esse tema com ${htRegCurto} (Casa ${regHouse}), pois ${regNome} ${regEA.sintese}</p>`,
                `<p style="margin-top:7px;"><strong>Diretriz prática (${regEA.label}):</strong> Para consolidar ${htCurto}, vale alinhar suas escolhas na Casa ${regHouse} (${htRegCurto}) com ${lReg.habilidade_pratica} — ${regNome} ${regEA.sintese}</p>`,
                `<p style="margin-top:7px;"><strong>Diretriz prática (${regEA.label}):</strong> Sempre que precisar destravar ${htCurto}, observe como está organizando ${htRegCurto} (Casa ${regHouse}); ${regNome} ${regEA.sintese}</p>`
            ]);

        const ANGULAR_TARGET_MAP = { 1: "Ascendente", 4: "Fundo do Céu", 7: "Descendente", 10: "Meio do Céu" };
        const starAngularHtml = ANGULAR_TARGET_MAP[h]
            ? buildPartileStarComplement(ANGULAR_TARGET_MAP[h], calculo, true)
            : "";

        todasCasas.push({
            numero: h,
            titulo: ht.titulo,
            classificacao: ht.classif,
            subtitulo,
            leitura: sanitizeAstroText(`${ato1}${ato2}<p style="margin-top:7px;"><strong>Regência e atuação:</strong> ${ondeRegente}</p>${ocupHtml}${starAngularHtml}${chavePratica}${abuBakrNote ? `<p style="margin-top:6px; font-size:0.86em;"><strong>Critério clássico (Abū Bakr al-Khaṣībī):</strong> ${abuBakrNote}</p>` : ""}`)
        });
    }
    return todasCasas;
}

/* ==========================================================================
   CAPÍTULO 5 (FINAL) — CENÁRIO GERAL, PROPÓSITO E TEMAS IMPORTANTES
   ========================================================================== */
function buildCenarioGeralCap5(calculo, mapa) {
    const nome = mapa?.nome || "o nativo";
    const seita = calculo.seita || "Diurna";
    const isDiurna = seita === "Diurna";
    const ascSign = calculo.angulos.asc.signo;
    const lAsc = getLayer(ascSign);
    const regAscNome = SIGNS.find((s) => s.nome === ascSign)?.regente || "Sol";
    const regAsc = calculo.planetas[regAscNome];
    const almNome = calculo.almuten?.vencedor || regAscNome;
    const almPts = calculo.almuten?.pontos || 0;
    const almP = calculo.planetas[almNome];
    const tempPrincipal = calculo.temperamentoInfo?.principal || calculo.temperamento?.principal || "Equilibrado";
    const htRegAsc = HOUSE_THEMES[regAsc?.house || 1];
    const htAlm = HOUSE_THEMES[almP?.house || 1];

    const contextoGeral = `Observando o mapa natal de ${nome} como um organismo integrado, a arquitetura da vida apoia-se em uma carta de seita ${seita.toLowerCase()} e temperamento ${tempPrincipal}, o que define o seu ritmo natural de reação, descanso e tomada de decisão. Com ${ascSign} subindo no Ascendente, você se apresenta ao mundo com ${lAsc.estilo_acao}, guiado por ${lAsc.valor_central}. Dois comandantes dão a direção principal desta natividade: o regente do Ascendente (${regAscNome}, atuando na Casa ${regAsc?.house || 1} em ${regAsc?.signo || ascSign}, voltado para ${htRegAsc.curto}) e o Almuten Figuris (${almNome}, líder com ${almPts} pontos na Casa ${almP?.house || 1} em ${almP?.signo || ascSign}, focado em ${htAlm.curto}). Na prática, quando você alinha o seu temperamento natural às metas desses dois setores, a vida ganha coerência, fluidez e senso de direção.`;

    const contagemCasas = {};
    for (const p of Object.values(calculo.planetas || {})) contagemCasas[p.house] = (contagemCasas[p.house] || 0) + 1;
    const casasOrdenadas = Object.entries(contagemCasas).sort((a, b) => b[1] - a[1]);
    const casaFocoNum = Number(casasOrdenadas[0]?.[0] || almP?.house || 10);
    const qtdCasaFoco = Number(casasOrdenadas[0]?.[1] || 1);
    const ascSignIdx = Math.floor(norm360(calculo.angulos.asc.lon) / 30);
    const casaFocoSigno = SIGNS[(ascSignIdx + casaFocoNum - 1) % 12].nome;
    const nnCasa = ((Math.floor(norm360(calculo.angulos.nodoNorte.lon) / 30) - ascSignIdx + 12) % 12) + 1;
    const nsCasa = ((Math.floor(norm360(calculo.angulos.nodoSul.lon) / 30) - ascSignIdx + 12) % 12) + 1;
    const angularesAlc = Object.values(calculo.planetas || {}).filter((p) => CASAS_ANGULARES.includes(p.houseAlcabitius || p.house));
    const angTxt = angularesAlc.length
        ? ` Além disso, ${angularesAlc.map((p) => `${p.nome} (Casa ${p.houseAlcabitius || p.house} Alc.)`).join(", ")} ocupam ângulos reais do céu, tornando seus temas altamente visíveis e decisivos no cotidiano.`
        : "";

    const topEstrela = (calculo.estrelasConjuncoes || [])[0];
    const estrelaFrase = topEstrela
        ? ` Entre as Estrelas Fixas, merece destaque a conjunção de ${topEstrela.estrela} com ${topEstrela.alvo} na Casa ${topEstrela.casa}, adicionando uma assinatura simbólica de relevo à sua trajetória.`
        : "";

    const temasENodos = `A distribuição dos planetas revela onde a história da sua vida concentra mais energia: a Casa ${casaFocoNum} em ${casaFocoSigno} (${HOUSE_THEMES[casaFocoNum].longo}) reúne ${qtdCasaFoco > 1 ? `${qtdCasaFoco} planetas` : "o foco principal"}, indicando que muitas escolhas importantes orbitam esse campo.${angTxt} Em paralelo, o eixo dos Nodos Lunares indica o equilíbrio entre aumento e contenção: o Nodo Norte na Casa ${nnCasa} amplia e acelera os assuntos de ${HOUSE_THEMES[nnCasa].longo}, enquanto o Nodo Sul na Casa ${nsCasa} recomenda sobriedade e depuração de excessos em ${HOUSE_THEMES[nsCasa].longo}, mantendo apenas o que tem base sólida.${estrelaFrase}`;

    const fortuna = (calculo.partes || []).find((pt) => pt.nome === "Fortuna") || calculo.partes?.[0];
    const espirito = (calculo.partes || []).find((pt) => pt.nome === "Espírito") || calculo.partes?.[1];
    const mcSign = calculo.angulos.mc.signo;
    const regMcNome = SIGNS.find((s) => s.nome === mcSign)?.regente || "Saturno";
    const regMc = calculo.planetas[regMcNome];
    const lMc = getLayer(mcSign);

    const propositoEDirecao = `Na tradição clássica, o senso de propósito e realização prática é lido pela tríade formada pelo Lote do Espírito, pelo Meio do Céu e pelo Lote da Fortuna. O Lote do Espírito na Casa ${espirito?.house || 10} em ${espirito?.signo || mcSign} (${HOUSE_THEMES[espirito?.house || 10].curto}) mostra aquilo que move a sua iniciativa consciente e o que lhe traz sentimento genuíno de utilidade. O Meio do Céu em ${mcSign}, regido por ${regMcNome} na Casa ${regMc?.house || 10}, revela que você conquista respeito público ao ${lMc.expressao_verbo}, construindo autoridade com ${lMc.habilidade_pratica}. Já o Lote da Fortuna na Casa ${fortuna?.house || 1} em ${fortuna?.signo || ascSign} (${HOUSE_THEMES[fortuna?.house || 1].curto}) mostra por onde o sustento material e o retorno concreto chegam com mais consistência. Unir vocação (Espírito e Meio do Céu) com organização material (Fortuna) é a chave para transformar talento em prosperidade duradoura.`;

    const maleficoFora = isDiurna ? calculo.planetas.Marte : calculo.planetas.Saturno;
    const maleficoSeita = isDiurna ? calculo.planetas.Saturno : calculo.planetas.Marte;
    const lMalFora = getLayer(maleficoFora.signo);
    const desafios = `Todo mapa possui pontos de exigência que servem como escola de amadurecimento. Por se tratar de uma carta ${seita.toLowerCase()}, ${maleficoFora.nome} atua fora de sua seita natural na Casa ${maleficoFora.house} em ${maleficoFora.signo} (${HOUSE_THEMES[maleficoFora.house].longo}): é nesse setor que a vida costuma testar sua paciência, pedindo calma estratégica para evitar ${lMalFora.excesso_negativo} e decisões reativas. Em contrapartida, ${maleficoSeita.nome} na Casa ${maleficoSeita.house} em ${maleficoSeita.signo} pertence à sua seita e opera de modo mais construtivo, convertendo esforço contínuo em disciplina, limite saudável e resistência em ${HOUSE_THEMES[maleficoSeita.house].curto}. Quando você antecipa esses testes com planejamento, os obstáculos deixam de ser bloqueios e se tornam degraus de solidez.`;

    const beneficoSeita = isDiurna ? calculo.planetas.Júpiter : calculo.planetas.Vênus;
    const beneficoApoio = isDiurna ? calculo.planetas.Vênus : calculo.planetas.Júpiter;
    const lBenSeita = getLayer(beneficoSeita.signo);
    const dinamicasVida = `Para equilibrar as exigências do caminho, a carta oferece dois grandes polos de proteção e abertura. O principal benéfico da sua seita é ${beneficoSeita.nome} na Casa ${beneficoSeita.house} em ${beneficoSeita.signo} (${HOUSE_THEMES[beneficoSeita.house].longo}), trazendo amparo, alívio e boas oportunidades sempre que você atua com ${lBenSeita.habilidade_pratica}. Em apoio complementar, ${beneficoApoio.nome} na Casa ${beneficoApoio.house} em ${beneficoApoio.signo} favorece ${HOUSE_THEMES[beneficoApoio.house].curto} por meio de concórdia, boas alianças e visão construtiva. Compreender essa balança entre seus pontos de força e seus pontos de cautela permite viver o mapa com lucidez: acelerar onde o terreno é fértil, investir com método onde há cobrança e usar os ciclos de tempo (Firdaria, Profecções e Trânsitos) a seu favor.`;

    return { contextoGeral, temasENodos, propositoEDirecao, desafios, dinamicasVida };
}

/* ==========================================================================
   CAPÍTULO 6 — ASPECTOS, RECEPÇÃO, TRANSLAÇÃO & CONTRASTES (DIDÁTICO)
   ========================================================================== */
function enrichChapter6AspectsProse(calculo, ledger = createProseLedger("aspects")) {
    if (!Array.isArray(calculo.aspectosDetalhados)) return;
    const isDiurna = (calculo.seita || "Diurna") === "Diurna";

    const describeReceptionDetail = (a, p1Obj, p2Obj) => {
        if (!p1Obj || !p2Obj) return "";
        const r1 = getDignityRulersAt(p1Obj.lon, isDiurna);
        const r2 = getDignityRulersAt(p2Obj.lon, isDiurna);

        const p1HostedByP2 = r1.domicilio === p2Obj.nome ? "Domicílio" : r1.exaltacao === p2Obj.nome ? "Exaltação" : null;
        const p2HostedByP1 = r2.domicilio === p1Obj.nome ? "Domicílio" : r2.exaltacao === p1Obj.nome ? "Exaltação" : null;

        if (p1HostedByP2 && p2HostedByP1) {
            return ` Há <strong>Recepção Mútua</strong> (${p1Obj.nome} no ${p1HostedByP2} de ${p2Obj.nome}, e ${p2Obj.nome} no ${p2HostedByP1} de ${p1Obj.nome}): os dois planetas cedem recursos entre si, facilitando a resolução de impasses.`;
        }
        if (p1HostedByP2) {
            return ` Com <strong>Recepção</strong> de ${p2Obj.nome} para ${p1Obj.nome} (por ${p1HostedByP2}), ${p2Obj.nome} acolhe e sustenta as iniciativas de ${p1Obj.nome}, convertendo exigência em apoio prático.`;
        }
        if (p2HostedByP1) {
            return ` Com <strong>Recepção</strong> de ${p1Obj.nome} para ${p2Obj.nome} (por ${p2HostedByP1}), ${p1Obj.nome} oferece base e suporte para que ${p2Obj.nome} cumpra sua função com menos atrito.`;
        }
        if (a.recepcao) {
            return " A <strong>Recepção</strong> por dignidade essencial suaviza eventuais tensões e facilita acordos entre os dois setores.";
        }
        return "";
    };

    calculo.aspectosDetalhados = calculo.aspectosDetalhados.map((a) => {
        const info1 = getPointInfo(a.p1, calculo);
        const info2 = getPointInfo(a.p2, calculo);
        const p1Obj = calculo.planetas?.[a.p1] || null;
        const p2Obj = calculo.planetas?.[a.p2] || null;
        const ht1 = { ...(HOUSE_THEMES[info1.house] || HOUSE_THEMES[1]), curto: getHouseTheme(info1.house, ledger) };
        const ht2 = { ...(HOUSE_THEMES[info2.house] || HOUSE_THEMES[1]), curto: getHouseTheme(info2.house, ledger) };
        const l1 = getLayer(info1.signo);
        const l2 = getLayer(info2.signo);
        const glyph = ASPECT_GLYPHS_PROSE[a.aspecto] || "";
        const orbNum = Number(a.orb || 0);
        const orbStr = `${orbNum.toFixed(2)}°`;

        const movTag = a.applying === true ? "Em aplicação" : a.applying === false ? "Em separação" : "";
        const partilTxt = orbNum <= 1.0
            ? ledger.pick("asp_partil", [
                " Sendo um contato partil (abaixo de 1°), figura entre as marcas mais nítidas deste mapa.",
                " O orbe partil (< 1°) confere alta constância e clareza a essa dinâmica."
            ])
            : "";

        const movTxt = a.applying === true
            ? ledger.pick("asp_app", [
                " Em aplicação, tende a ganhar nitidez e peso prático ao longo dos anos.",
                " Por estar em aplicação, desenvolve-se de maneira crescente com a maturidade."
            ])
            : a.applying === false
                ? ledger.pick("asp_sep", [
                    " Em separação, opera como um padrão já familiar que serve de base para suas escolhas.",
                    " Por estar em separação, manifesta-se como uma inclinação natural desde cedo."
                ])
                : "";

        const recDetail = describeReceptionDetail(a, p1Obj, p2Obj);
        const pairDyn = getPairAspectDynamics(info1.nome, info2.nome, a.aspecto);
        const pairSentence = pairDyn
            ? ` Entre ${info1.nome} e ${info2.nome}, ${pairDyn}.`
            : "";

        let texto = "";
        if (a.aspecto === "Conjunção") {
            texto = `<strong>${info1.nome}</strong> e <strong>${info2.nome}</strong> unem suas agendas em ${info1.signo} na Casa ${info1.house} (${ht1.curto}).${pairSentence}${recDetail}${movTxt} Você aproveita melhor essa concentração ao aplicar ${l1.habilidade_pratica}.`;
        } else if (a.aspecto === "Trígono") {
            texto = `Em <strong>Trígono</strong>, ${info1.nome} na Casa ${info1.house} (${ht1.curto}) e ${info2.nome} na Casa ${info2.house} (${ht2.curto}) trocam suporte fluido.${pairSentence}${recDetail}${movTxt} O que você desenvolve na Casa ${info1.house} reforça diretamente os resultados da Casa ${info2.house}.`;
        } else if (a.aspecto === "Sextil") {
            texto = `O <strong>Sextil</strong> abre uma ponte prática de cooperação entre ${info1.nome} na Casa ${info1.house} (${ht1.curto}) e ${info2.nome} na Casa ${info2.house} (${ht2.curto}).${pairSentence} Diferente do trígono, pede iniciativa deliberada, unindo ${l1.habilidade_pratica} com ${l2.habilidade_pratica}.${recDetail}${movTxt}`;
        } else if (a.aspecto === "Quadratura") {
            const ajuste = recDetail
                ? `${recDetail} Com isso, a cobrança inicial se converte em avanço concreto.`
                : ` Sem recepção direta, convém planejar prioridades para que a demanda da Casa ${info1.house} não sobrecarregue a Casa ${info2.house}.`;
            texto = `A <strong>Quadratura</strong> cria uma tensão ativa entre ${info1.nome} na Casa ${info1.house} (${ht1.curto}) e ${info2.nome} na Casa ${info2.house} (${ht2.curto}), cobrando decisões práticas.${pairSentence}${ajuste}${movTxt}`;
        } else {
            const ajuste = recDetail
                ? `${recDetail} Esse acolhimento ajuda a transformar o contraste em parceria equilibrada.`
                : ` Sem recepção direta, o equilíbrio depende de diálogo consciente para não oscilar entre os extremos da Casa ${info1.house} e da Casa ${info2.house}.`;
            texto = `A <strong>Oposição</strong> coloca ${info1.nome} na Casa ${info1.house} (${ht1.curto}) frente a ${info2.nome} na Casa ${info2.house} (${ht2.curto}), evidenciando escolhas que envolvem negociação e contrapeso.${pairSentence}${ajuste}${movTxt}`;
        }

        return {
            ...a,
            tituloLinha1: `${info1.nome} em ${info1.signo}, Casa ${info1.house} ${glyph} ${info2.nome} em ${info2.signo}, Casa ${info2.house} · Orbe ${orbStr}`,
            tituloLinha2: [a.aspecto + (a.recepcao ? " com Recepção" : ""), movTag, orbNum <= 1.0 ? "Partil" : ""].filter(Boolean).join(" · "),
            texto: `${texto}${partilTxt}`
        };
    });
}

function computeTranslationAndCollection(calculo) {
    const aspectos = (calculo.aspectosDetalhados || []).filter((a) => PLANET_SPEED_RANK[a.p1] && PLANET_SPEED_RANK[a.p2]);
    const hasAspect = (a, b) => aspectos.some((x) => (x.p1 === a && x.p2 === b) || (x.p1 === b && x.p2 === a));
    const resultados = [];
    const planetas = Object.values(calculo.planetas);

    for (const p of planetas) {
        const sepFrom = [], appTo = [];
        for (const a of aspectos) {
            const faster = PLANET_SPEED_RANK[a.p1] < PLANET_SPEED_RANK[a.p2] ? a.p1 : a.p2;
            const slower = faster === a.p1 ? a.p2 : a.p1;
            if (faster !== p.nome) continue;
            if (a.applying) appTo.push({ alvo: slower, asp: a });
            else sepFrom.push({ alvo: slower, asp: a });
        }
        if (sepFrom.length && appTo.length) {
            sepFrom.sort((x, y) => x.asp.orb - y.asp.orb);
            appTo.sort((x, y) => x.asp.orb - y.asp.orb);
            const s = sepFrom[0], ap = appTo[0];
            if (s.alvo !== ap.alvo) {
                const cP = calculo.planetas[p.nome].house, cA = calculo.planetas[s.alvo].house, cB = calculo.planetas[ap.alvo].house;
                const pCond = describeNatalPlanetCondition(p, calculo.seita || "Diurna");
                const aspSepNome = s.asp.aspecto ? s.asp.aspecto.toLowerCase() : "aspecto";
                const aspAppNome = ap.asp.aspecto ? ap.asp.aspecto.toLowerCase() : "aspecto";
                resultados.push({
                    tipo: "Translação de Luz",
                    titulo: `Translação de Luz (Naql al-Nūr) por ${p.nome} na Casa ${cP}`,
                    texto: `Na astrologia clássica, a Translação de Luz ocorre quando um planeta mais veloz atua como mensageiro vivo entre dois outros astros. Neste mapa, <strong>${p.nome}</strong> (em ${p.signo}, Casa ${cP}) acaba de se separar de um contato de ${aspSepNome} com <strong>${s.alvo}</strong> (Casa ${cA} · ${HOUSE_THEMES[cA].curto}) e leva essa carga imediatamente em direção a um contato aplicativo de ${aspAppNome} com <strong>${ap.alvo}</strong> (Casa ${cB} · ${HOUSE_THEMES[cB].curto}). Como ${p.nome} ${pCond}, você consegue destravar e conectar ${HOUSE_THEMES[cA].curto} a ${HOUSE_THEMES[cB].curto} sempre que usa a inteligência prática de ${p.nome} nos assuntos de <strong>${HOUSE_THEMES[cP].longo}</strong>.`
                });
            }
        }
    }

    for (const col of planetas) {
        const aplicantes = [];
        for (const a of aspectos) {
            if (!a.applying) continue;
            const faster = PLANET_SPEED_RANK[a.p1] < PLANET_SPEED_RANK[a.p2] ? a.p1 : a.p2;
            const slower = faster === a.p1 ? a.p2 : a.p1;
            if (slower === col.nome) aplicantes.push({ planeta: faster, asp: a });
        }
        if (aplicantes.length >= 2) {
            for (let i = 0; i < aplicantes.length; i++) {
                for (let j = i + 1; j < aplicantes.length; j++) {
                    const a1 = aplicantes[i], a2 = aplicantes[j];
                    if (!hasAspect(a1.planeta, a2.planeta)) {
                        const cC = col.house, c1 = calculo.planetas[a1.planeta].house, c2 = calculo.planetas[a2.planeta].house;
                        const colCond = describeNatalPlanetCondition(col, calculo.seita || "Diurna");
                        resultados.push({
                            tipo: "Coleção de Luz",
                            titulo: `Coleção de Luz (Jamʿ al-Nūr) por ${col.nome} na Casa ${cC}`,
                            texto: `Na tradição árabe e medieval, a Coleção de Luz acontece quando dois planetas que não se enxergam por aspecto enviam sua luz a um terceiro astro mais lento e mais pesado, que serve como árbitro e ponto de convergência. Aqui, <strong>${a1.planeta}</strong> (Casa ${c1} · ${HOUSE_THEMES[c1].curto}, via ${a1.asp.aspecto.toLowerCase()}) e <strong>${a2.planeta}</strong> (Casa ${c2} · ${HOUSE_THEMES[c2].curto}, via ${a2.asp.aspecto.toLowerCase()}) convergem para <strong>${col.nome}</strong> em ${col.signo} na Casa ${cC}, que ${colCond}. Na vida prática, questões que pareciam desconectadas entre a Casa ${c1} e a Casa ${c2} encontram síntese e solução madura por meio de <strong>${HOUSE_THEMES[cC].longo}</strong>.`
                        });
                    }
                }
            }
        }
    }
    return resultados.slice(0, 6);
}

function computePlanetaryContrasts(calculo) {
    const pares = [
        { p1: "Sol", p2: "Saturno", contraste: "Calor vital luminoso vs. Frio e contenção", equilibrio: "Com o tempo, a cautela saturnina converte-se em autoridade estável e liderança respeitada." },
        { p1: "Marte", p2: "Vênus", contraste: "Corte executivo vs. Conciliação e brandura", equilibrio: "A diplomacia de Vênus tempera o ímpeto de Marte, unindo firmeza e cortesia." },
        { p1: "Mercúrio", p2: "Júpiter", contraste: "Análise minuciosa vs. Visão ampla e ética", equilibrio: "Aliança fértil entre rigor técnico e juízo elevado para administrar, ensinar e decidir." },
        { p1: "Júpiter", p2: "Marte", contraste: "Moderação e lei vs. Audácia e combate", equilibrio: "Júpiter canaliza a coragem de Marte para causas justas e pronta recuperação em crises." },
        { p1: "Lua", p2: "Marte", contraste: "Sensibilidade e nutrição vs. Calor incisivo", equilibrio: "Entrega prontidão e vigor para conquistar resultados, pedindo calma nas conversas domésticas." }
    ];

    const signAspectName = (idx1, idx2) => {
        const d = Math.min((idx1 - idx2 + 12) % 12, (idx2 - idx1 + 12) % 12);
        return d === 0 ? "Conjunção" : d === 2 ? "Sextil" : d === 3 ? "Quadratura" : d === 4 ? "Trígono" : d === 6 ? "Oposição" : null;
    };

    return pares.map((par, i) => {
        const a = calculo.planetas[par.p1], b = calculo.planetas[par.p2];
        const aspAtivo = (calculo.aspectosDetalhados || []).find((x) => (x.p1 === par.p1 && x.p2 === par.p2) || (x.p1 === par.p2 && x.p2 === par.p1));
        const sAsp = signAspectName(a.signIndex, b.signIndex);
        const relacao = aspAtivo ? `${aspAtivo.aspecto} ativo (${aspAtivo.orb.toFixed(2)}°)` : sAsp ? `${sAsp} por signo inteiro` : "em aversão por signo inteiro";
        return {
            numero: i + 1,
            par: `${par.p1} – ${par.p2}`,
            contraste: par.contraste,
            posicao: `${par.p1} na Casa ${a.house} (${a.signo}) e ${par.p2} na Casa ${b.house} (${b.signo}), ${relacao}`,
            equilibrio: par.equilibrio
        };
    });
}

/* ==========================================================================
   CAPÍTULO 7 — RELACIONAMENTOS, CARREIRA E RAÍZES
   ========================================================================== */
function enrichChapter7Prose(calculo, mapa) {
    const isFem = mapa?.sexo === "feminino";
    const isMasc = mapa?.sexo === "masculino";

    const ascSign = calculo.angulos.asc.signo;
    const dscSign = calculo.angulos.dsc.signo;
    const mcSign = calculo.angulos.mc.signo;
    const icSign = calculo.angulos.ic.signo;

    const lAsc = getLayer(ascSign);
    const lDsc = getLayer(dscSign);
    const lMc = getLayer(mcSign);
    const lIc = getLayer(icSign);

    const regDscNome = SIGNS.find((s) => s.nome === dscSign)?.regente || "Vênus";
    const regMcNome = SIGNS.find((s) => s.nome === mcSign)?.regente || "Saturno";
    const regIcNome = SIGNS.find((s) => s.nome === icSign)?.regente || "Sol";

    const regDsc = calculo.planetas[regDscNome];
    const regMc = calculo.planetas[regMcNome];
    const regIc = calculo.planetas[regIcNome];
    const venus = calculo.planetas.Vênus;
    const merc = calculo.planetas.Mercúrio;
    const lua = calculo.planetas.Lua;
    const sol = calculo.planetas.Sol;
    const marte = calculo.planetas.Marte;
    const almNome = calculo.almuten?.vencedor || regMcNome;

    const lRegDsc = getLayer(regDsc.signo);
    const lRegMc = getLayer(regMc.signo);
    const lRegIc = getLayer(regIc.signo);
    const lMerc = getLayer(merc.signo);
    const lLua = getLayer(lua.signo);

    const lotesRel = calculo.lotesRelacionamento || [];
    const loteCasValens = lotesRel.find((pt) => pt.nome === "Casamento (Valens)");
    const lotesCasGenero = lotesRel.filter((pt) => pt.lotCategory === "casamento" && pt.nome !== "Casamento (Valens)");
    const loteCasPrincipal = lotesCasGenero[0] || loteCasValens;
    const loteEros = lotesRel.find((pt) => pt.nome === "Eros") || (calculo.partes || []).find((pt) => pt.nome.toLowerCase() === "eros");
    const loteFortuna = (calculo.partes || []).find((pt) => pt.nome.toLowerCase().includes("fortuna"));
    const loteEspirito = (calculo.partes || []).find((pt) => pt.nome.toLowerCase().includes("espírito"));

    const seitaCarta = calculo.seita || "Diurna";
    const r7Info = RULER_7_IN_HOUSE[regDsc.house] || RULER_7_IN_HOUSE[7];
    const r10Txt = RULER_10_IN_HOUSE[regMc.house] || RULER_10_IN_HOUSE[10];
    const r4Txt = RULER_4_IN_HOUSE[regIc.house] || RULER_4_IN_HOUSE[4];

    /* ----------------------------------------------------------------------
       1. RELACIONAMENTOS E PARCERIAS
       ---------------------------------------------------------------------- */
    const erosTxt = loteEros
        ? ` Como indicador complementar do desejo e da afinidade afetiva, o Lote de Eros em ${loteEros.formatado} na Casa ${loteEros.house} (regido por ${loteEros.regente} na Casa ${loteEros.regenteCasa}) mostra que o envolvimento costuma ganhar profundidade quando respeita a dinâmica da Casa ${loteEros.house} (${HOUSE_SHORT_LABEL[loteEros.house]}).`
        : "";

    const relIntro = `Com ${ascSign} no Ascendente, a Casa 7 — setor que trata do casamento, das parcerias duradouras e dos acordos — abre-se em ${dscSign}, sob a regência de ${regDscNome} na Casa ${regDsc.house} em ${regDsc.signo} (${getPlanetConditionText(regDsc, seitaCarta, "short")}). Você tende a buscar vínculos baseados em ${lDsc.estilo_acao}, priorizando ${lDsc.valor_central}. Com o regente da Casa 7 posicionado na Casa ${regDsc.house}, ${r7Info.dinamica}${erosTxt}`;

    const ocup7 = Object.values(calculo.planetas || {}).filter((p) => p.house === 7);
    const ocup7Perfil = ocup7.length
        ? ` A presença direta de ${ocup7.map((p) => `${p.nome} em ${p.signo}`).join(" e ")} na Casa 7 dá ainda mais peso à vida a dois, fazendo com que o relacionamento ocupe um lugar central na sua rotina e nas suas decisões.`
        : ` Sem planetas residentes na Casa 7, a dinâmica das parcerias responde de maneira direta ao estado de ${regDscNome} e aos significadores naturais do afeto.`;

    const perfilBase = `A Casa 7 em ${dscSign} indica afinidade com ${PARTNER_SIGN_PROFILE[dscSign]}, valorizando ${lDsc.valor_central} na convivência diária. ${regDscNome} em ${regDsc.signo} (${getPlanetConditionText(regDsc, seitaCarta, "compact")}) acrescenta ${lRegDsc.habilidade_pratica} ao jeito como o vínculo se estrutura.${ocup7Perfil}`;

    let perfilSexo = "";
    if (isFem) {
        const comp = getAspectBetweenSigns(sol.signIndex, marte.signIndex);
        const relSM = ["trígono", "sextil", "conjunção"].includes(comp)
            ? "Como Sol e Marte se entendem por signo, admiração pelo caráter e atração prática tendem a seguir a mesma direção, facilitando escolhas afetivas mais coerentes."
            : "Como Sol e Marte operam em registros diferentes, o que desperta interesse inicial pode diferir do que sustenta a rotina longa; o vínculo se firma quando química e afinidade de valores caminham juntas.";
        perfilSexo = `Na leitura clássica para cartas femininas, dois planetas complementam esse quadro: o Sol em ${sol.signo} (Casa ${sol.house}) descreve a postura de caráter que gera respeito, voltada a ${PARTNER_SIGN_PROFILE[sol.signo]}; já Marte em ${marte.signo} (Casa ${marte.house}) traduz a energia de atração e iniciativa, ligada a ${PARTNER_SIGN_PROFILE[marte.signo]}. ${relSM}`;
    } else if (isMasc) {
        const comp = getAspectBetweenSigns(venus.signIndex, lua.signIndex);
        const relVL = ["trígono", "sextil", "conjunção"].includes(comp)
            ? "Como Vênus e Lua formam aspecto harmônico por signo, atração romântica e tranquilidade na convivência diária tendem a se complementar com naturalidade."
            : "Como Vênus e Lua operam em registros distintos, o que gera encantamento inicial pode pedir ajustes práticos para se adaptar ao ritmo do dia a dia; quando afinidade e cuidado cotidiano se alinham, o vínculo ganha estabilidade.";
        perfilSexo = `Na leitura clássica para cartas masculinas, dois planetas detalham esse retrato: Vênus em ${venus.signo} (Casa ${venus.house}) aponta o perfil que desperta interesse e admiração — ligado a ${PARTNER_SIGN_PROFILE[venus.signo]} —, enquanto a Lua em ${lua.signo} (Casa ${lua.house}) mostra com quem você encontra conforto emocional e boa convivência cotidiana, indicando ${PARTNER_SIGN_PROFILE[lua.signo]}. ${relVL}`;
    } else {
        perfilSexo = `Em complemento à Casa 7, Vênus em ${venus.signo} (Casa ${venus.house}) mostra o estilo de afeto e harmonia que você valoriza — inclinado a ${PARTNER_SIGN_PROFILE[venus.signo]} —, enquanto a Lua em ${lua.signo} (Casa ${lua.house}) indica que o bem-estar diário na relação se sustenta junto a ${PARTNER_SIGN_PROFILE[lua.signo]}.`;
    }

    let blocoLoteCas = "";
    if (loteCasPrincipal) {
        const regLote = loteCasPrincipal.regente;
        const regLoteCasa = loteCasPrincipal.regenteCasa;
        const valensTxt = loteCasValens && loteCasValens.nome !== loteCasPrincipal.nome
            ? ` Em confirmação adicional, o Lote do Casamento de Valens ocupa ${loteCasValens.formatado} na Casa ${loteCasValens.house} (dispositor ${loteCasValens.regente} na Casa ${loteCasValens.regenteCasa}), reforçando a busca por acordos consistentes.`
            : "";
        blocoLoteCas = ` O Lote de ${loteCasPrincipal.nome} em ${loteCasPrincipal.formatado} (Casa ${loteCasPrincipal.house}), sob o comando de ${regLote} na Casa ${regLoteCasa}, mostra como o casal lida com divergências: os ajustes fluem melhor por meio ${PLANET_CONFLICT_STYLE[regLote]}.${valensTxt}`;
    }

    const relacionamentos = `<p style="margin-top:6px;">${relIntro}</p><p style="margin-top:9px;"><strong>Perfil da Parceria e Dinâmica do Casal:</strong> ${perfilBase}</p><p style="margin-top:8px;">${perfilSexo}${blocoLoteCas}</p>`;

    const retroNota = regDsc.retrograde
        ? " Como o regente da Casa 7 está retrógrado, o vínculo tende a exigir tempo real de convivência e decisões sem pressa para consolidar confiança mútua."
        : " Com o regente da Casa 7 em movimento direto, os compromissos tendem a avançar de forma objetiva quando há clareza de intenções.";

    const relacionamentosGuia = `<strong>Amadurecimento e Cuidados na Relação:</strong> ${r7Info.amadurecimento.charAt(0).toUpperCase() + r7Info.amadurecimento.slice(1)} O equilíbrio no dia a dia pede atenção para não cair em ${lDsc.excesso_negativo}, e evitar barreiras silenciosas ligadas a ${lAsc.excesso_negativo}.${retroNota} Quando autonomia pessoal e compromisso caminham com transparência, a vida a dois torna-se uma parceria leal e duradoura.`;

    /* ----------------------------------------------------------------------
       2. MENTALIDADE, VOCAÇÃO E CARREIRA
       ---------------------------------------------------------------------- */
    const espCarreiraTxt = loteEspirito
        ? ` acompanhada pelo Lote do Espírito na Casa ${loteEspirito.house} em ${loteEspirito.signo} (que sinaliza o foco da sua iniciativa consciente)`
        : "";
    const fortCarreiraTxt = loteFortuna
        ? ` Já o Lote da Fortuna na Casa ${loteFortuna.house} em ${loteFortuna.signo} mostra que o retorno financeiro ganha tração quando você organiza bem ${HOUSE_SHORT_LABEL[loteFortuna.house]}.`
        : "";

    const carIntro = `A Casa 10 (Meio do Céu) abre-se em ${mcSign}, regida por ${regMcNome} na Casa ${regMc.house} em ${regMc.signo} (${getPlanetConditionText(regMc, seitaCarta, "short")}),${espCarreiraTxt}. Você conquista credibilidade profissional ao ${lMc.expressao_verbo}, priorizando ${lMc.valor_central}. Com o regente da Casa 10 atuando na Casa ${regMc.house}, ${r10Txt}${fortCarreiraTxt}`;

    const ocup10 = Object.values(calculo.planetas || {}).filter((p) => p.house === 10);
    const ocup10Car = ocup10.length
        ? ` A presença de ${ocup10.map((p) => `${p.nome} em ${p.signo}`).join(" e ")} na Casa 10 coloca o seu trabalho em evidência, favorecendo posições de responsabilidade visível e liderança técnica.`
        : ` Sem planetas residentes na Casa 10, a progressão profissional apoia-se sobretudo na consistência de ${regMcNome} e na construção paciente da reputação.`;

    const aliancaVocacao = regMcNome === almNome
        ? `${regMcNome} reúne o governo da carreira e o papel de Almuten da Natividade. Essa convergência direciona sua vocação de maneira clara para áreas ligadas a ${VOCATION_DOMAINS[regMcNome]}.`
        : `A combinação entre ${regMcNome} como regente da carreira (${VOCATION_DOMAINS[regMcNome]}) e ${almNome} como Almuten da Natividade (${VOCATION_DOMAINS[almNome]}) indica um perfil versátil, que rende muito melhor quando integra essas duas frentes em vez de ficar preso a uma função estritamente mecânica.`;

    const excessoCarreira = (mcSign === merc.signo && mcSign === regMc.signo)
        ? lMc.excesso_negativo
        : mcSign === merc.signo
            ? `${lMc.excesso_negativo} ou ${lRegMc.excesso_negativo}`
            : `${lMc.excesso_negativo} ou ${lMerc.excesso_negativo}`;
    const fraseUniaoCarreira = merc.signo === regMc.signo
        ? `unindo ${lMerc.habilidade_pratica} à sensibilidade estratégica da Lua, você consolida autoridade respeitada.`
        : `unindo ${lMerc.habilidade_pratica} com ${lRegMc.habilidade_pratica}, você consolida autoridade respeitada.`;

    const mentalidadeTxt = sanitizeAstroText(`No plano intelectual, Mercúrio em ${merc.signo} na Casa ${merc.house} (${getPlanetConditionText(merc, seitaCarta, "short")}) direciona o raciocínio para ${HOUSE_SHORT_LABEL[merc.house]}, atuando com ${lMerc.habilidade_pratica}. Em complemento, a Lua em ${lua.signo} na Casa ${lua.house} soma memória prática e percepção ágil moldadas por ${lLua.estilo_acao}, facilitando a leitura de pessoas e cenários. O cuidado principal na vida profissional é evitar ${excessoCarreira}; ${fraseUniaoCarreira}`);

    // Triplicidades de Doroteu para Casa 4 e Casa 9 — prosa fluida, interpretativa e sem parênteses excessivos
    const buildDorotheusHouseTriplicity = (houseNum, temaLabel, fechoPratico) => {
        const ascIdx = Math.floor(norm360(calculo.angulos.asc.lon) / 30);
        const sObj = SIGNS[(ascIdx + houseNum - 1) % 12];
        const tr = TRIPLICITY[sObj.elemento];
        if (!tr) return "";
        const isDiurnalChart = (calculo.seita || "Diurna") === "Diurna";
        const r1 = isDiurnalChart ? tr.day : tr.night;
        const r2 = isDiurnalChart ? tr.night : tr.day;
        const r3 = tr.part;
        const p1 = calculo.planetas[r1], p2 = calculo.planetas[r2], p3 = calculo.planetas[r3];

        const artNome = (n) => (n === "Sol" ? "o Sol" : n === "Lua" ? "a Lua" : n);
        const ritmoDe = (px) => {
            const sc = px?.totalScore ?? 0;
            if (sc >= 6) return "encontra terreno fértil e boa capacidade de realização";
            if (sc >= 0) return "desenvolve-se de modo estável e construtivo";
            return "pede método, paciência e preparo gradual para render frutos";
        };
        const estiloDe = (px) => getLayer(px?.signo || sObj.nome).habilidade_pratica;
        const temaCasaDe = (px) => HOUSE_SHORT_LABEL[px?.house || houseNum] || "este setor";

        const s1 = p1?.totalScore ?? 0;
        const s2 = p2?.totalScore ?? 0;
        const arco = s2 > s1
            ? "Esse percurso desenha uma curva ascendente, com maior consolidação e colheita na segunda metade da vida."
            : s1 > s2
                ? "Esse percurso favorece uma base firme construída cedo, que na maturidade pede organização constante para preservar os ganhos."
                : "Esse percurso mantém constância equilibrada entre os primeiros anos e a maturidade.";

        return sanitizeAstroText(
            `Segundo a doutrina das triplicidades de Doroteu de Sídon para a Casa ${houseNum} em ${sObj.nome}, ${temaLabel} amadurecem em três etapas complementares. ` +
            `Na primeira fase da vida, a condução cabe a ${artNome(r1)} na Casa ${p1?.house || "—"} em ${p1?.signo || sObj.nome}, onde ${ritmoDe(p1)}, ligando esses temas a ${temaCasaDe(p1)} por meio de ${estiloDe(p1)}. ` +
            `Na maturidade, o comando passa para ${artNome(r2)} na Casa ${p2?.house || "—"} em ${p2?.signo || sObj.nome}, fase que ${ritmoDe(p2)} e conecta esse campo a ${temaCasaDe(p2)} com ${estiloDe(p2)}. ` +
            `Ao longo de todo o percurso, ${artNome(r3)} na Casa ${p3?.house || "—"} atua como regente participante, oferecendo apoio contínuo em ${temaCasaDe(p3)}. ${arco} ${fechoPratico}`
        );
    };

    const tripCasa9Txt = buildDorotheusHouseTriplicity(
        9,
        "os estudos superiores, a visão filosófica e a ampliação de horizontes",
        "Na prática, o conhecimento aprofundado e as decisões de longo alcance rendem mais quando alinhados ao ofício e à disciplina intelectual."
    );
    const tripCasa4Txt = buildDorotheusHouseTriplicity(
        4,
        "a vida familiar, a moradia e a formação do patrimônio",
        "Assim, a estabilidade doméstica e os bens de raiz fortalecem-se conforme você integra planejamento material e serenidade nas relações familiares."
    );

    const casa9SignObj = SIGNS[(Math.floor(norm360(calculo.angulos.asc.lon) / 30) + 8) % 12];
    const exemplosCarreiraHtml = buildSpecificCareerRecommendations(calculo, mcSign, regMcNome, almNome, ocup10, merc, casa9SignObj?.nome);
    const carreira = `<p style="margin-top:6px;">${carIntro}</p><p style="margin-top:9px;"><strong>Vocação, Mentalidade e Natureza do Ofício:</strong> ${aliancaVocacao}${ocup10Car}</p>${exemplosCarreiraHtml}<p style="margin-top:8px;">${mentalidadeTxt}</p><p style="margin-top:8px;"><strong>Estudos Superiores, Horizontes e Fases da Vida:</strong> ${tripCasa9Txt}</p>`;

    /* ----------------------------------------------------------------------
       3. QUESTÕES FAMILIARES E RAÍZES
       ---------------------------------------------------------------------- */
    const ocup4 = Object.values(calculo.planetas || {}).filter((p) => p.house === 4);
    const ocup4Raizes = ocup4.length
        ? ` A presença de ${ocup4.map((p) => `${p.nome} em ${p.signo}`).join(" e ")} na Casa 4 torna o ambiente familiar e as decisões sobre moradia temas de forte presença na sua formação.`
        : ` Sem planetas residentes na Casa 4, a dinâmica doméstica e o patrimônio acompanham sobretudo a atuação de ${regIcNome} e da Lua.`;

    const raizIntro = `A Casa 4 (Fundo do Céu) abre-se em ${icSign}, indicando que sua história familiar e seu senso de pertencimento refletem ${ROOTS_SIGN_TONE[icSign]}. Governada por ${regIcNome} na Casa ${regIc.house} em ${regIc.signo} (${getPlanetConditionText(regIc, seitaCarta, "short")}), essa estrutura mostra que ${r4Txt}${ocup4Raizes}`;

    const raizProfunda = `Na tradição clássica, a Casa 4 representa tanto a família de origem quanto o padrão de estabilidade que você constrói na vida adulta. A Lua em ${lua.signo} (Casa ${lua.house}) guarda as referências afetivas sob o tom de ${lLua.estilo_acao}, enquanto ${regIcNome} na Casa ${regIc.house} mostra que a serenidade doméstica se consolida ao cultivar ${lRegIc.habilidade_pratica}. O cuidado principal está em evitar ${lIc.excesso_negativo}, preservando o que há de construtivo nas suas origens e estruturando um lar cada vez mais autônomo e equilibrado.`;


    // Julgamento Clássico dos Pais — ʿUmar ibn al-Farrukhān al-Ṭabarī (Kitāb al-Mawālīd, Livro I)
    const isDiurnaCap7 = (calculo.seita || "Diurna") === "Diurna";
    const ascLonCap7 = norm360(calculo.angulos.asc.lon);
    const ascIdxCap7 = Math.floor(ascLonCap7 / 30);
    const satCap7 = calculo.planetas.Saturno;
    const sigPai = isDiurnaCap7 ? sol : satCap7;
    const sigMae = isDiurnaCap7 ? venus : lua;
    const lotePaiLon = isDiurnaCap7 ? norm360(ascLonCap7 + satCap7.lon - sol.lon) : norm360(ascLonCap7 + sol.lon - satCap7.lon);
    const loteMaeLon = isDiurnaCap7 ? norm360(ascLonCap7 + lua.lon - venus.lon) : norm360(ascLonCap7 + venus.lon - lua.lon);
    const lotePaiSign = SIGNS[Math.floor(lotePaiLon / 30)];
    const loteMaeSign = SIGNS[Math.floor(loteMaeLon / 30)];
    const lotePaiCasa = ((Math.floor(lotePaiLon / 30) - ascIdxCap7 + 12) % 12) + 1;
    const loteMaeCasa = ((Math.floor(loteMaeLon / 30) - ascIdxCap7 + 12) % 12) + 1;

    const artSig = (n) => (n === "Sol" ? "o Sol" : n === "Lua" ? "a Lua" : n);
    const lSigPai = getLayer(sigPai.signo);
    const lSigMae = getLayer(sigMae.signo);
    const paiForte = (sigPai.totalScore ?? 0) >= 6;
    const maeForte = (sigMae.totalScore ?? 0) >= 6;
    const paiNota = paiForte
        ? "Essa posição confere presença estruturante e apoio consistente da linhagem paterna."
        : "Essa posição sugere uma referência paterna construída pelo esforço gradual, pedindo diálogo maduro para alinhar expectativas.";
    const maeNota = maeForte
        ? "Essa configuração indica forte respaldo afetivo, visibilidade e influência construtiva da linhagem materna."
        : "Essa configuração aponta um vínculo materno que amadurece com constância prática e respeito aos limites de cada um.";

    const umarPaisTxt = sanitizeAstroText(
        `No método clássico de ʿUmar ibn al-Farrukhān al-Ṭabarī, em uma carta ${seitaCarta.toLowerCase()} a linhagem paterna é avaliada por ${artSig(sigPai.nome)} na Casa ${sigPai.house} em ${sigPai.signo}, ` +
        `associando a figura do pai a ${HOUSE_SHORT_LABEL[sigPai.house]} e ao estilo de ${lSigPai.habilidade_pratica}. ` +
        `Em complemento, o Lote do Pai em ${lotePaiSign.nome} ${fmtDegMin(lotePaiLon)} ocupa a Casa ${lotePaiCasa} sob regência de ${artSig(lotePaiSign.regente)}, conectando essa herança a ${HOUSE_SHORT_LABEL[lotePaiCasa]}. ${paiNota} ` +
        `Já a linhagem materna é representada por ${artSig(sigMae.nome)} na Casa ${sigMae.house} em ${sigMae.signo}, vinculando a figura da mãe a ${HOUSE_SHORT_LABEL[sigMae.house]} com o traço de ${lSigMae.habilidade_pratica}, ` +
        `enquanto o Lote da Mãe em ${loteMaeSign.nome} ${fmtDegMin(loteMaeLon)} na Casa ${loteMaeCasa}, regido por ${artSig(loteMaeSign.regente)}, reforça a ligação com ${HOUSE_SHORT_LABEL[loteMaeCasa]}. ${maeNota}`
    );

    const raizes = `<p style="margin-top:6px;">${raizIntro}</p><p style="margin-top:10px;"><strong>Raízes, Memórias do Passado e Amadurecimento Pessoal:</strong> ${raizProfunda}</p><p style="margin-top:8px;"><strong>Julgamento dos Pais e Linhagem:</strong> ${umarPaisTxt}</p><p style="margin-top:8px;"><strong>Evolução do Lar e Patrimônio por Fases da Vida:</strong> ${tripCasa4Txt}</p>`;

    calculo.capitulo7 = { ...(calculo.capitulo7 || {}), relacionamentos, relacionamentosGuia, carreira, raizes };
}

/* ==========================================================================
   CAPÍTULO 9 — DUODÉCIMAS PARTES
   ========================================================================== */
/* ==========================================================================
   CAPÍTULO 9 — MANSÕES LUNARES (HIERARQUIA NATAL), TALISMÃS & VETOS CLÁSSICOS
   Fontes: Al-Kindī (De Radiis), Al-Bīrūnī (Kitāb al-Tafhīm §164), Abū Maʿshar,
   Ibn Ezra e Ghāyat al-Ḥakīm (Picatrix, Livro I Cap. 4 e Livro IV Cap. 9).
   ========================================================================== */
const MANSION_ELEMENT_AND_ANWA = {
    1:  { elem: "Temperada", anwa: "Sheratan (β Ari) e Mesarthim (γ Ari)" },
    2:  { elem: "Seca", anwa: "Botein (δ Ari), ε Ari e ρ Ari" },
    3:  { elem: "Temperada", anwa: "Alcíone e as Plêiades (η Tau)" },
    4:  { elem: "Seca", anwa: "Aldebarã (α Tau) e as Híades" },
    5:  { elem: "Seca", anwa: "Meissa (λ Ori) e φ1/φ2 Ori" },
    6:  { elem: "Temperada (tend. seca)", anwa: "Alhena (γ Gem) e Tejat (μ Gem)" },
    7:  { elem: "Úmida", anwa: "Castor (α Gem) e Pólux (β Gem)" },
    8:  { elem: "Temperada", anwa: "Praesepe (M44) e os Aselli (γ/δ Cnc)" },
    9:  { elem: "Seca", anwa: "Alterf (λ Leo) e κ Cnc" },
    10: { elem: "Úmida", anwa: "Regulus (α Leo), Algieba (γ Leo) e η/ζ Leo" },
    11: { elem: "Temperada", anwa: "Zosma (δ Leo) e Chertan (θ Leo)" },
    12: { elem: "Úmida", anwa: "Denebola (β Leo)" },
    13: { elem: "Temperada", anwa: "Zavijava (β Vir), Porrima (γ Vir) e Vindemiatrix (ε Vir)" },
    14: { elem: "Temperada", anwa: "Spica (α Vir)" },
    15: { elem: "Úmida", anwa: "Syrma (ι Vir), κ Vir e λ Vir" },
    16: { elem: "Temperada", anwa: "Zuben Elgenubi (α Lib) e Zuben Eschamali (β Lib)" },
    17: { elem: "Úmida", anwa: "Dschubba (δ Sco), Graffias (β Sco) e π Sco" },
    18: { elem: "Seca", anwa: "Antares (α Sco)" },
    19: { elem: "Úmida", anwa: "Shaula (λ Sco) e Lesath (υ Sco)" },
    20: { elem: "Temperada", anwa: "Kaus Australis (ε Sgr), Kaus Media (δ Sgr) e Nunki (σ Sgr)" },
    21: { elem: "Temperada", anwa: "Região sem estrelas brilhantes entre Sagitário e Capricórnio" },
    22: { elem: "Úmida", anwa: "Dabih (β Cap) e Algedi (α Cap)" },
    23: { elem: "Temperada", anwa: "Albali (ε Aqr), μ Aqr e ν Aqr" },
    24: { elem: "Temperada (Benéfica)", anwa: "Sadalsuud (β Aqr) e ξ Aqr" },
    25: { elem: "Temperada", anwa: "Sadachbia (γ Aqr), π Aqr, ζ Aqr e η Aqr" },
    26: { elem: "Seca / Temperada", anwa: "Markab (α Peg) e Scheat (β Peg)" },
    27: { elem: "Úmida", anwa: "Algenib (γ Peg) e Alpheratz (α And)" },
    28: { elem: "Úmida", anwa: "Mirach (β And)" }
};

function isSunHylegInChart(calculo) {
    const isDiurna = (calculo.seita || "Diurna") === "Diurna";
    const HYLEGIACAL_HOUSES = [1, 10, 11, 7, 9];
    const PTOLEMAIC_DEGS = [0, 60, 90, 120, 180];
    const MOIETIES = { Sol: 7.5, Lua: 6.0, Saturno: 4.5, Júpiter: 4.5, Marte: 4.0, Vênus: 3.5, Mercúrio: 3.5 };
    const planetasList = Object.values(calculo.planetas || {});

    const hasDignitaryTestimony = (target) => {
        if (!target) return false;
        const houseAlc = target.houseAlcabitius || target.house;
        if (!HYLEGIACAL_HOUSES.includes(houseAlc)) return false;

        if (target.nome === "Lua" && calculo.planetas?.Sol) {
            const distLS = angularDiff(target.lon, calculo.planetas.Sol.lon);
            if (distLS > (17 / 60) && distLS <= 12.0) return false; // Lua combusta
        }

        const rulers = getDignityRulersAt(target.lon, isDiurna);
        const dignatarios = new Set([
            rulers.domicilio, rulers.exaltacao, rulers.triplicidade, rulers.termo, rulers.face
        ].filter(Boolean));

        for (const p of planetasList) {
            if (!dignatarios.has(p.nome)) continue;
            if (p.nome === target.nome) {
                if (rulers.domicilio === p.nome || rulers.exaltacao === p.nome) return true;
                continue;
            }
            const diff = angularDiff(p.lon, target.lon);
            const med = (MOIETIES[p.nome] || 4) + (MOIETIES[target.nome] || 4);
            for (const deg of PTOLEMAIC_DEGS) {
                if (Math.abs(diff - deg) <= med) return true;
            }
        }
        return false;
    };

    const sol = calculo.planetas?.Sol;
    const lua = calculo.planetas?.Lua;
    if (!sol) return false;

    if (isDiurna) {
        return hasDignitaryTestimony(sol);
    }
    // Carta noturna: Lua é testada primeiro; Sol só é Hyleg se a Lua falhar
    if (hasDignitaryTestimony(lua)) return false;
    return hasDignitaryTestimony(sol);
}

function buildChapter9MansionsAndTalismans(calculo, mapa) {
    const isDiurna = (calculo.seita || "Diurna") === "Diurna";
    const seita = calculo.seita || "Diurna";
    const asc = calculo.angulos.asc;
    const mc = calculo.angulos.mc;
    const ascSignIdx = Math.floor(norm360(asc.lon) / 30);
    const ascSignObj = SIGNS[ascSignIdx];
    const mcSignObj = SIGNS[Math.floor(norm360(mc.lon) / 30)];
    const regAscNome = ascSignObj.regente;
    const regCasa2Nome = SIGNS[(ascSignIdx + 1) % 12].regente;
    const regCasa7Nome = SIGNS[(ascSignIdx + 6) % 12].regente;
    const regMcNome = mcSignObj.regente;
    const almutenNome = calculo.almuten?.vencedor || null;
    const solEhHyleg = isSunHylegInChart(calculo);
    const fortuna = (calculo.partes || []).find((pt) => pt.nome === "Fortuna") || calculo.partes?.[0];
    const dispFortNome = fortuna ? (SIGNS[Math.floor(norm360(fortuna.lon) / 30)].regente) : "Lua";
    const starHits = calculo.estrelasConjuncoes || [];

    const picatrixByNum = new Map((LUNAR_MANSIONS_FULL || []).map((m) => [Number(m.numero), m]));
    const isAngularPlanet = (p) => Boolean(p && ([1, 4, 7, 10].includes(p.house) || [1, 4, 7, 10].includes(p.houseAlcabitius)));

    const buildStructuralRole = (p) => {
        const roles = [];
        if (p.nome === "Lua") roles.push("Significador Primário");
        if (p.nome === regAscNome) roles.push("Regente do Ascendente");
        if (p.nome === almutenNome && isAngularPlanet(p)) roles.push("Almuten do Mapa (Angular)");
        if (p.nome === "Sol" && solEhHyleg) roles.push("Hyleg do Mapa");
        if (isAngularPlanet(p)) roles.push(`Angular na Casa ${p.house}`);
        if (p.nome === dispFortNome) roles.push("Dispositor da Fortuna");
        if (p.nome === regCasa7Nome) roles.push("Regente da Casa 7");
        if (p.nome === regCasa2Nome) roles.push("Regente da Casa 2");
        if (p.nome === regMcNome) roles.push("Regente da Casa 10");
        return [...new Set(roles)].slice(0, 3).join(" / ") || `Casa ${p.house}`;
    };

    const evaluatePhysicalEmitter = (p, prioridade) => {
        const lon = norm360(p.lon);
        const exactM = getLunarMansionByLon(lon);
        const idx = exactM.numero - 1;
        const nextBoundary = (idx + 1) * MANSION_SPAN;
        const distToNext = Number((nextBoundary - lon).toFixed(4));
        const distMinArc = Math.round(distToNext * 60);

        // Regra de proximidade de cúspide (<= 0°30' para planeta direto)
        const emTransicao = !p.retrograde && distToNext <= 0.5 && distToNext >= 0;
        const nextNum = (exactM.numero % 28) + 1;
        const activeM = emTransicao ? getLunarMansionByNumber(nextNum) : exactM;
        const pic = picatrixByNum.get(activeM.numero) || {};
        const extraMeta = MANSION_ELEMENT_AND_ANWA[activeM.numero] || { elem: "Temperada", anwa: "—" };

        const estrelasNoPonto = starHits
            .filter((s) => s.alvo === p.nome && Number(s.orb ?? 99) <= 1.2)
            .map((s) => `${s.estrela} (${s.posicao}${Number(s.orb) <= 1.0 ? ", partil" : ""})`);

        let notaTransicao = "";
        if (emTransicao) {
            const totalSec = Math.round(Math.abs(distToNext) * 3600);
            const dDeg = Math.floor(totalSec / 3600);
            const dMin = Math.floor((totalSec % 3600) / 60);
            const dSec = totalSec % 60;
            const distFmt = dDeg > 0 ? `${dDeg}°${String(dMin).padStart(2, "0")}'` : `${dMin}'${String(dSec).padStart(2, "0")}″`;
            notaTransicao = ` A apenas ${distFmt} da cúspide da ${activeM.numero}ª Mansão (${activeM.nome}), em movimento direto: carrega o método da ${exactM.numero}ª Mansão (${exactM.nome}) e projeta seus resultados externos na ${activeM.numero}ª Mansão (${activeM.nome}).`;
        }

        const estrelaTxt = estrelasNoPonto.length
            ? ` Recebe fisicamente os raios de ${estrelasNoPonto.join(" e ")}, intensificando a atuação desta mansão.`
            : "";

        const isMalefico = ["Marte", "Saturno"].includes(p.nome);
        const foraDeSeita = isPlanetInSect(p.nome, seita) === false;
        const papelEstrutural = buildStructuralRole(p);

        let leitura = "";
        let notaUsoTalisma = "";

        if (p.nome === "Lua") {
            const fortExtra = dispFortNome === "Lua"
                ? " Como dispositora física da Parte da Fortuna (Ṣāḥib al-Sahm), a Lua também governa a entrega concreta dos recursos materiais."
                : "";
            leitura = `Como significador primário do ritmo vital e emocional, a Lua recebe diretamente a irradiação da ${activeM.numero}ª Mansão (${activeM.nome} — ${activeM.titulo}): ${activeM.natal}${fortExtra}${notaTransicao} Favorece: ${activeM.sad} Convém evitar: ${activeM.nahs}${estrelaTxt}`;
        } else if (isMalefico) {
            const condMal = [foraDeSeita ? "fora de seita" : "em seita", p.retrograde ? "retrógrado" : "direto"].join(", ");
            leitura = `Emissor físico ativo na Casa ${p.house} (${papelEstrutural}; ${condMal}), ${p.nome} opera no interior da ${activeM.numero}ª Mansão (${activeM.nome} — ${activeM.titulo}). ${pic.usoPratico || activeM.sad} Como se trata de um maléfico (${condMal}), a mansão canaliza essa força para firmeza e proteção de bases, exigindo controle da impulsividade ou rigidez nos temas da Casa ${p.house}${p.nome === regCasa7Nome ? " e da Casa 7 (parcerias)" : ""}.${notaTransicao}${estrelaTxt}`;
            notaUsoTalisma = `Talismãs vs. Eleições (${p.nome}): por ser um maléfico natural${p.retrograde ? " e retrógrado no mapa natal" : ""}, não é recomendável confeccionar talismãs permanentes sob ${p.nome} para harmonia, finanças ou relacionamentos (o Picatrix reserva esses talismãs a fins defensivos específicos). Para uso prático, utilize a Lua Crescente bem aspectada cruzando a ${activeM.numero}ª Mansão (${activeM.faixaTropical}) — sem aplicação tensa a ${p.nome} em trânsito — quando precisar de firmeza, proteção patrimonial ou decisões que exijam coragem.`;
        } else if (p.nome === regAscNome) {
            leitura = `Substituindo fisicamente o grau matemático do Ascendente, ${p.nome} na Casa ${p.house} recebe e conduz a assinatura da ${activeM.numero}ª Mansão (${activeM.nome} — ${activeM.titulo}): ${pic.usoPratico || activeM.sad}${notaTransicao}${estrelaTxt}`;
        } else if (p.nome === "Sol") {
            const elemNota = extraMeta.elem.toLowerCase().includes("úmida")
                ? " Por ser uma mansão úmida, recomenda equilíbrio físico para evitar dispersão."
                : extraMeta.elem.toLowerCase().includes("seca")
                    ? " Por ser uma mansão seca, recomenda moderação no ritmo e recuperação física."
                    : "";
            leitura = `${isDiurna ? "Atuando como Hyleg diurno e principal fonte de luz, o Sol" : "Como luminar solar, o Sol"} na ${activeM.numero}ª Mansão (${activeM.nome}) orienta vitalidade, honra e fechamento de ciclos: favorece ${activeM.sad.charAt(0).toLowerCase() + activeM.sad.slice(1)}${elemNota}${notaTransicao}${estrelaTxt}`;
        } else {
            leitura = `Atuando na Casa ${p.house} (${papelEstrutural}), ${p.nome} opera sob a ${activeM.numero}ª Mansão (${activeM.nome} — ${activeM.titulo}), direcionando ${PLANET_SHORT_ROLE[p.nome] || "sua atuação"} para ${formatMansionPurpose(pic.usoPratico || activeM.sad)}.${notaTransicao}${estrelaTxt}`;
        }

        const estrelaColuna = estrelasNoPonto.length
            ? estrelasNoPonto.slice(0, 2).join(" / ")
            : `${extraMeta.anwa} (por mansão)`;

        return {
            prioridade,
            ponto: p.nome,
            papelEstrutural,
            nomePlaneta: p.nome,
            house: p.house,
            posicao: `${p.formatado}${p.retrograde ? " (R)" : ""}`,
            retrograde: Boolean(p.retrograde),
            isMalefico,
            mansaoNum: activeM.numero,
            mansaoExataNum: exactM.numero,
            mansaoExataNome: exactM.nome,
            emTransicao,
            distMinArc,
            notaTransicao,
            mansaoNome: activeM.nome,
            mansaoTitulo: activeM.titulo,
            faixaTropical: activeM.faixaTropical,
            natureza: activeM.natureza,
            naturezaElementar: extraMeta.elem,
            anwa: extraMeta.anwa,
            estrelaColuna,
            anjo: pic.anjo || activeM.anjo,
            imagemPicatrix: pic.imagemPicatrix || "",
            incenso: pic.incenso || "",
            material: pic.material || "",
            faseRecomendada: pic.faseRecomendada || "crescente",
            sad: pic.sad || activeM.sad,
            nahs: pic.nahs || activeM.nahs,
            usoPratico: pic.usoPratico || activeM.sad,
            estrelasPartil: estrelasNoPonto,
            leitura,
            notaUsoTalisma
        };
    };

    // Hierarquia estrita de 5 critérios para EMISSORES FÍSICOS (ótica de Al-Kindī / De Radiis):
    // 1. Lua (Significador Primário)
    // 2. Regente do Ascendente
    // 3. Planetas nos Ângulos (Casas 1, 10, 7, 4)
    // 4. Sol (somente se for Hyleg no mapa)
    // 5. Almuten do mapa (somente se estiver angular)
    const emissoresLista = [];
    const jaInclusos = new Set();
    const addPlaneta = (nome, prio) => {
        const p = calculo.planetas?.[nome];
        if (!p || jaInclusos.has(nome)) return;
        jaInclusos.add(nome);
        emissoresLista.push(evaluatePhysicalEmitter(p, prio));
    };

    // 1. Lua (Significador Primário)
    addPlaneta("Lua", "1ª");
    // 2. Regente do Ascendente
    addPlaneta(regAscNome, "2ª");
    // 3. Planetas nos Ângulos (Casas 10, 1, 7, 4 em Signos Inteiros ou Alcabitius)
    const ordemAng = [10, 1, 7, 4];
    const angulares = Object.values(calculo.planetas || {})
        .filter((p) => !jaInclusos.has(p.nome) && isAngularPlanet(p))
        .sort((a, b) => {
            const ia = ordemAng.indexOf(a.house);
            const ib = ordemAng.indexOf(b.house);
            return (ia === -1 ? 9 : ia) - (ib === -1 ? 9 : ib);
        });
    for (const p of angulares) addPlaneta(p.nome, "3ª");

    // 4. Sol (somente se for Hyleg no mapa)
    if (solEhHyleg) {
        addPlaneta("Sol", "4ª");
    }

    // 5. Almuten do mapa (somente se estiver angular)
    if (almutenNome && isAngularPlanet(calculo.planetas?.[almutenNome])) {
        addPlaneta(almutenNome, "5ª");
    }

    // Explicação técnica da substituição de pontos matemáticos e dos 5 critérios adotados
    const ptLua = emissoresLista[0];
    const ptRegAsc = emissoresLista.find((x) => x.nomePlaneta === regAscNome);
    const dispFortP = calculo.planetas?.[dispFortNome];
    const ptDispFort = emissoresLista.find((x) => x.nomePlaneta === dispFortNome) || (dispFortP ? evaluatePhysicalEmitter(dispFortP, "—") : null);
    const fortMansion = fortuna ? getLunarMansionByLon(fortuna.lon) : null;
    const ascMansion = getLunarMansionByLon(asc.lon);

    const statusSol = solEhHyleg
        ? "o Sol entra na lista por cumprir os critérios de Hyleg neste mapa"
        : "o Sol não entra como emissor adicional por não ser o Hyleg deste mapa";
    const almAngular = Boolean(almutenNome && isAngularPlanet(calculo.planetas?.[almutenNome]));
    const statusAlm = almutenNome
        ? (almAngular
            ? `o Almuten do mapa (${almutenNome}) é considerado por estar em posição angular`
            : `o Almuten do mapa (${almutenNome}) não entra na lista por não estar angular`)
        : "";

    const notaPontosMatematicos = [
        `Na ótica rigorosa da recepção física de raios (Al-Kindī, De Radiis), avaliam-se exclusivamente corpos planetários que emitem ou refletem luz, considerando apenas cinco critérios objetivos: Lua (Significador Primário), Regente do Ascendente, Planetas nos Ângulos (Casas 1, 10, 7 e 4), Sol (se for Hyleg) e Almuten do mapa (se estiver angular).`,
        `Pontos matemáticos sem corpo — como o grau do Ascendente (${asc.formatado}, ${ascMansion.numero}ª Mansão ${ascMansion.nome}) e a Parte da Fortuna${fortuna ? ` (${fortuna.formatado}, ${fortMansion.numero}ª Mansão ${fortMansion.nome})` : ""} — são representados fisicamente por seus regentes (${regAscNome} e ${dispFortNome}). Neste mapa, ${statusSol}${statusAlm ? ` e ${statusAlm}` : ""}.`
    ].join(" ");

    // Seleção das 2 melhores Mansões de Ressonância Natal (apenas emissores benéficos/neutros, nunca maléfico para talismã de harmonia)
    const candidatosTalisma = emissoresLista
        .filter((pt) => !pt.isMalefico && pt.natureza !== "Naḥs")
        .sort((a, b) => {
            const score = (x) =>
                (x.house === 10 ? 32 : [1, 7, 4].includes(x.house) ? 20 : 8) +
                (x.nomePlaneta === regAscNome ? 26 : x.nomePlaneta === "Lua" ? 14 : 10) +
                (x.natureza === "Saʿd" ? 20 : 5) +
                (["Vênus", "Júpiter", "Mercúrio", "Sol", "Lua"].includes(x.nomePlaneta) ? 8 : 0);
            return score(b) - score(a);
        });

    const talismasRessonancia = [];
    const numsUsados = new Set();
    for (const pt of candidatosTalisma) {
        if (numsUsados.has(pt.mansaoNum)) continue;
        numsUsados.add(pt.mansaoNum);
        const faseTxt = pt.faseRecomendada === "minguante" ? "Lua Minguante" : "Lua Crescente";
        talismasRessonancia.push({
            mansaoNum: pt.mansaoNum,
            mansaoNome: pt.mansaoNome,
            mansaoTitulo: pt.mansaoTitulo,
            faixaTropical: pt.faixaTropical,
            planetaAtivado: `${pt.nomePlaneta} (${pt.posicao} · Casa ${pt.house})`,
            motivoRessonancia: pt.nomePlaneta === regAscNome
                ? `Mansão ocupada pelo regente físico do Ascendente (${pt.nomePlaneta}) na Casa ${pt.house}, atuando como canal direto de harmonia e projeção.`
                : pt.house === 10
                    ? `Ativada fisicamente na Casa 10 por ${pt.nomePlaneta}${pt.emTransicao ? " (em transição ativa à cúspide)" : ""}${pt.estrelasPartil.length ? ` com ${pt.estrelasPartil[0]}` : ""}, amplificando vocação, alianças e reconhecimento.`
                    : `Ativada no mapa natal por ${pt.nomePlaneta} na Casa ${pt.house}, operando em ressonância natural com a carta.`,
            finalidade: pt.sad,
            imagemMaterial: `${pt.imagemPicatrix} Suporte tradicional: ${pt.material}`,
            fumigacaoAnjo: `Incenso: ${pt.incenso} Anjo regente da mansão: ${pt.anjo}.`,
            eleicaoPeriodica: `A cada ~27,3 dias, quando a Lua transitar por ${pt.faixaTropical} (preferencialmente em ${faseTxt}, livre de aflições de Marte ou Saturno e formando conjunção com ${pt.nomePlaneta} natal), abre-se uma janela propícia para ${formatMansionPurpose(pt.usoPratico)}.`,
            focoCurto: pt.usoPratico,
            melhoresDias: `Lua em ${pt.faixaTropical} (${faseTxt})`
        });
        if (talismasRessonancia.length >= 2) break;
    }

    // Guia Eletivo Financeiro via Senhor da Parte da Fortuna (Ṣāḥib al-Sahm) + Regente da Casa 2
    let guiaFinanceiroFortuna = null;
    if (fortuna && ptDispFort) {
        const fortDeg = Math.floor(norm360(fortuna.lon) % 30);
        const fortSignIdx = Math.floor(norm360(fortuna.lon) / 30);
        const degMin = Math.max(0, fortDeg - 3);
        const degMax = Math.min(29, fortDeg + 1);
        const sextil1 = SIGNS[(fortSignIdx + 2) % 12].nome;
        const sextil2 = SIGNS[(fortSignIdx + 10) % 12].nome;
        const trig1 = SIGNS[(fortSignIdx + 4) % 12].nome;
        const trig2 = SIGNS[(fortSignIdx + 8) % 12].nome;

        const reg2P = calculo.planetas[regCasa2Nome];
        const dispFortP = calculo.planetas[dispFortNome];
        const temRecepcaoCasa2 = dispFortP && reg2P && (SIGNS[dispFortP.signIndex].regente === regCasa2Nome || dispFortNome === regCasa2Nome);
        const ptReg2 = emissoresLista.find((x) => x.nomePlaneta === regCasa2Nome) || (reg2P ? evaluatePhysicalEmitter(reg2P, "4ª") : null);

        const fortExigente = fortMansion && (fortMansion.natureza === "Naḥs" || [4, 9, 18].includes(fortMansion.numero));
        const notaConjFort = fortExigente
            ? `Como essa região cai na ${fortMansion.numero}ª Mansão (${fortMansion.nome}), que pede cautela, a conjunção direta é ideal para auditar gastos, proteger patrimônio, quitar dívidas e reorganizar reservas, evitando riscos financeiros altos.`
            : `Nessa passagem pela ${fortMansion.numero}ª Mansão (${fortMansion.nome}), a Lua acende diretamente o ponto material do mapa, favorecendo iniciativas financeiras concretas.`;

        const reg2Deg = reg2P ? Math.floor(norm360(reg2P.lon) % 30) : 0;
        const reg2Trig1 = reg2P ? SIGNS[(reg2P.signIndex + 4) % 12].nome : "";
        const reg2Trig2 = reg2P ? SIGNS[(reg2P.signIndex + 8) % 12].nome : "";

        guiaFinanceiroFortuna = {
            dispositorNome: dispFortNome,
            dispositorPos: ptDispFort.posicao,
            dispositorMansao: `${ptDispFort.mansaoNum}ª Mansão (${ptDispFort.mansaoNome})`,
            fortunaPos: fortuna.formatado,
            fortunaMansao: fortMansion ? `${fortMansion.numero}ª Mansão (${fortMansion.nome})` : "—",
            regenteCasa2: regCasa2Nome,
            regra1: `Ativar ${dispFortNome} na sua própria Mansão Natal (${ptDispFort.mansaoNum}ª — ${ptDispFort.mansaoNome}): aguarde a Lua em trânsito entrar em ${ptDispFort.faixaTropical}, preferencialmente aplicando à conjunção com ${dispFortNome} natal (${ptDispFort.posicao}). Como ${ptDispFort.mansaoNome} favorece ${ptDispFort.sad.charAt(0).toLowerCase() + ptDispFort.sad.slice(1).replace(/\.$/, "")}, este é o gatilho mais ressonante para propor acordos, negociar remuneração ou apresentar valor.`,
            regra2: `Transferir Luz ao lugar da Parte da Fortuna (${fortuna.formatado}): (a) Conjunção Direta — quando a Lua cruza ${degMin}°–${degMax}° de ${fortuna.signo}. ${notaConjFort} (b) Aspecto Aplicativo Benéfico — eleger a Lua formando sextil exato (${degMin}°–${degMax}° de ${sextil1} ou ${sextil2}) ou trígono exato (${degMin}°–${degMax}° de ${trig1} ou ${trig2}) à Parte da Fortuna natal.`,
            regrasQualidadeLua: [
                { condicao: "Fase Lunar", regra: "Lua Crescente (do 2º dia após a Lua Nova até a Lua Cheia). A Lua minguante tende a reduzir ou atrasar o retorno material." },
                { condicao: "Aspectos de Maléficos", regra: "A Lua não deve aplicar a conjunção, quadratura ou oposição com Marte ou Saturno (salvo recepção mútua forte)." },
                { condicao: "Velocidade e Luz", regra: "Lua rápida (acima de 13°/dia) e livre de combustão ou dos raios do Sol." },
                { condicao: "Angulação", regra: "Posicionar a Lua ou o regente da 2ª casa eletiva nos ângulos (Ascendente ou Meio do Céu) para dar força imediata de execução." }
            ],
            regra4: `Integração com o Regente da 2ª Casa Natal (${regCasa2Nome}${ptReg2 ? ` em ${ptReg2.posicao}, Casa ${ptReg2.house}, ${ptReg2.mansaoNum}ª Mansão ${ptReg2.mansaoNome}` : ""}): ${temRecepcaoCasa2 ? `há ligação direta de domicílio entre o dispositor da Fortuna (${dispFortNome} em ${dispFortP.signo}) e o regente da 2ª Casa (${regCasa2Nome}), conectando os dois pilares financeiros do mapa.` : `acompanhar em conjunto ${dispFortNome} e ${regCasa2Nome} alinha o fluxo da Fortuna com os bens próprios.`} Ao realizar uma eleição financeira, verifique se ${regCasa2Nome} no céu está direto e bem aspectado${reg2P ? ` (especialmente com a Lua em trígono a ${regCasa2Nome} natal em ${Math.max(0, reg2Deg - 3)}°–${Math.min(29, reg2Deg + 1)}° de ${reg2Trig1} ou ${reg2Trig2})` : ""}.`
        };
    }

    const maleficosAtivos = emissoresLista.filter((x) => x.isMalefico && x.notaUsoTalisma);

    const sinteseFinal = talismasRessonancia.length >= 2
        ? `Sob a ótica dos emissores físicos, ${talismasRessonancia[0].planetaAtivado.split(" (")[0]} na ${talismasRessonancia[0].mansaoNum}ª Mansão (${talismasRessonancia[0].mansaoNome}) e ${talismasRessonancia[1].planetaAtivado.split(" (")[0]} na ${talismasRessonancia[1].mansaoNum}ª Mansão (${talismasRessonancia[1].mansaoNome}) formam os principais canais benéficos de ressonância e projeção. A Lua na ${ptLua.mansaoNum}ª Mansão (${ptLua.mansaoNome}) sustenta esse movimento no plano cotidiano${dispFortNome === "Lua" ? " e atua como agente financeiro da Parte da Fortuna" : ""}${maleficosAtivos.length ? `, enquanto ${maleficosAtivos[0].nomePlaneta} na ${maleficosAtivos[0].mansaoNum}ª Mansão (${maleficosAtivos[0].mansaoNome}) opera como eixo de firmeza e proteção de bases` : ""}.`
        : `A Lua na ${ptLua.mansaoNum}ª Mansão (${ptLua.mansaoNome}) conduz a recepção física basal da carta, apoiada por ${regAscNome} na ${ptRegAsc?.mansaoNum || ""}ª Mansão (${ptRegAsc?.mansaoNome || ""}).`;

    const checklistVetos = [
        { titulo: "Sem Grau de Poço (al-Ḥufar)", texto: "A Lua eletiva, o Ascendente eletivo e o planeta regente do al-Wafq não devem ocupar graus de poço." },
        { titulo: "Sem Via Combusta", texto: "Evite a Lua entre 15° de Libra e 15° de Escorpião (salvo exceção rara de conjunção exata a Spica)." },
        { titulo: "Sem Lua Fora de Curso", texto: "A Lua deve formar ao menos um aspecto aplicativo maior (conjunção, sextil ou trígono) antes de deixar o signo." },
        { titulo: "Separar os Maléficos", texto: "Saturno e Marte não devem ocupar os ângulos (Casas 1, 10, 7 ou 4) nem afligir a Lua ou o regente do Ascendente por quadratura ou oposição aplicativa." },
        { titulo: "Dia e Hora Planetária", texto: "O traçado do al-Wafq (preenchido de 1 a n²) e a sufumigação ocorrem estritamente dentro da hora planetária correspondente ao planeta regente da operação." }
    ];

    return {
        notaTradicao: notaPontosMatematicos,
        pontosPrioritarios: emissoresLista,
        sinteseFinal,
        talismasRessonancia,
        maleficosAtivos,
        guiaFinanceiroFortuna,
        notaExecucao: "Na regra de Al-Kindī e do Picatrix, a eficácia da eleição ou do talismã depende de a Lua não estar combusta nem em quadratura ou oposição aplicativa a Saturno ou Marte, e de o regente do signo da mansão não estar debilitado nos ângulos.",
        checklistVetos
    };
}

function buildDuodecimasPure(calculo) {
    const pontos = [
        { nome: "Ascendente", lon: calculo.angulos.asc.lon, signo: calculo.angulos.asc.signo, formatado: calculo.angulos.asc.formatado },
        { nome: "Descendente (Casa 7)", lon: calculo.angulos.dsc?.lon ?? norm360(calculo.angulos.asc.lon + 180), signo: calculo.angulos.dsc?.signo || SIGNS[(Math.floor(norm360(calculo.angulos.asc.lon) / 30) + 6) % 12].nome, formatado: calculo.angulos.dsc?.formatado || "" },
        { nome: "Meio do Céu", lon: calculo.angulos.mc.lon, signo: calculo.angulos.mc.signo, formatado: calculo.angulos.mc.formatado },
        ...Object.values(calculo.planetas).map((p) => ({ nome: p.nome, lon: p.lon, signo: p.signo, formatado: p.formatado }))
    ];

    return pontos.map((pt) => {
        const degInSign = norm360(pt.lon) % 30;
        const porcaoIdx = Math.min(11, Math.floor(degInSign / 2.5));
        const origSignIdx = Math.floor(norm360(pt.lon) / 30);
        const duoSignIdx = (origSignIdx + porcaoIdx) % 12;
        const duoSign = SIGNS[duoSignIdx];
        const regP = calculo.planetas[duoSign.regente];
        const lDuo = getLayer(duoSign.nome);
        const htReg = HOUSE_THEMES[regP?.house || 1];

        const iniMin = porcaoIdx * 150, fimMin = (porcaoIdx + 1) * 150;
        const fmtDM = (m) => `${Math.floor(m / 60)}°${String(m % 60).padStart(2, "0")}'`;
        const faixa = `${porcaoIdx + 1}.ª porção (${fmtDM(iniMin)}–${fmtDM(fimMin)})`;

        const POINT_DUO_CONTEXT = {
            Ascendente: "à postura espontânea e ao modo de abrir caminhos",
            "Descendente (Casa 7)": "ao perfil das parcerias e aos acordos de longo prazo",
            "Meio do Céu": "à reputação pública e à vocação profissional",
            Sol: "ao propósito central e à busca por reconhecimento",
            Lua: "ao ritmo emocional e à rotina cotidiana",
            Mercúrio: "ao estilo de raciocínio, comunicação e estudo",
            Vênus: "ao modo de construir vínculos e ao senso estético",
            Marte: "à iniciativa executiva e à reação diante de desafios",
            Júpiter: "ao critério ético e à expansão de horizontes",
            Saturno: "à disciplina estrutural e aos compromissos de longo prazo"
        };
        const ptCtx = POINT_DUO_CONTEXT[pt.nome] || "à expressão prática deste ponto";
        const regHouse = regP?.house || 1;
        const regCondShort = regP ? getPlanetConditionText(regP, calculo.seita || "Diurna", "short") : "condição regular";

        const ptCtxDir = ptCtx.replace(/^ao\s+/i, "o ").replace(/^à\s+/i, "a ");
        const nuance = duoSign.nome === pt.signo
            ? `Repetindo o signo natal (${pt.signo}), reforça ${ptCtxDir} com ${lDuo.estilo_acao} e foco em ${lDuo.valor_central}. Conecta-se à Casa ${regHouse} (${htReg.curto}) via <strong>${duoSign.regente}</strong> (${regCondShort}).`
            : `Acrescenta um matiz de ${lDuo.estilo_acao} ${ptCtx}, inclinando você a ${lDuo.expressao_verbo}. Liga esse ponto aos temas de <strong>${htReg.curto}</strong> (Casa ${regHouse}) por meio de <strong>${duoSign.regente}</strong> (${regCondShort}).`;

        return { ponto: pt.nome, posicao: pt.formatado, faixa, signo12: duoSign.nome, regente12: `${duoSign.regente} · Casa ${regP?.house || "—"}`, nuance };
    });
}

/* ==========================================================================
   CAPÍTULO 10 & 11 — FIRDARIA, PROFECÇÕES, RS, DIREÇÕES & RETORNOS
   ========================================================================== */
function enrichFirdariaProse(firdariaObj, calculo, mapa) {
    if (!firdariaObj) return firdariaObj;
    const f = firdariaObj;
    const seita = calculo.seita || "Diurna";
    const birthMs = new Date(`${mapa.dataNascimento}T12:00:00Z`).getTime();
    const ascSignIdx = Math.floor(calculo.angulos.asc.lon / 30);

    const casasRegidasPor = (planeta) => {
        const res = [];
        for (let h = 1; h <= 12; h++) if (SIGNS[(ascSignIdx + h - 1) % 12].regente === planeta) res.push(h);
        return res;
    };

    const ageStr = (dateStr) => {
        const ms = parseBrDateToMs(dateStr);
        if (!ms || Number.isNaN(birthMs)) return "";
        return ((ms - birthMs) / (365.2422 * 86400000)).toFixed(1).replace(".", ",");
    };

    const buildMajorText = (per) => {
        if (!per) return "";
        const pNome = per.planeta || per.regente;
        const p = calculo.planetas[pNome];
        const tone = PLANET_FIRDARIA_TONE[pNome] || "amadurecimento e foco prático";
        const idIni = Number(ageStr(per.inicio).replace(",", ".")) || 0;

        if (!p) {
            const isNorte = String(pNome).toLowerCase().includes("norte");
            const nodoLon = isNorte ? calculo.angulos.nodoNorte.lon : calculo.angulos.nodoSul.lon;
            const nodoSign = isNorte ? calculo.angulos.nodoNorte.signo : calculo.angulos.nodoSul.signo;
            const nodoCasa = ((Math.floor(norm360(nodoLon) / 30) - ascSignIdx + 12) % 12) + 1;
            return `O ciclo maior de ${pNome} governa uma etapa voltada para ${tone}. Como cai em ${nodoSign} na Casa ${nodoCasa}, coloca em evidência ${HOUSE_THEMES[nodoCasa].longo}. ${getLifeStageSentence(idIni)}`;
        }

        const lP = getLayer(p.signo);
        const regidas = casasRegidasPor(pNome).filter((h) => h !== p.house);
        const regTxt = regidas.length ? ` Além da Casa ${p.house}, ${pNome} governa ${regidas.length > 1 ? "as Casas" : "a Casa"} ${regidas.join(" e ")}, ativando também ${regidas.map((h) => HOUSE_THEMES[h].curto).join(" e ")}.` : "";
        return `O ciclo maior de ${pNome} abre uma estação dedicada a ${tone}. Na natividade, ${pNome} habita a Casa ${p.house} em ${p.signo}, onde ${describeNatalPlanetCondition(p, seita)}. Os acontecimentos principais desenvolvem-se com ${lP.habilidade_pratica} sobre ${HOUSE_THEMES[p.house].longo}.${regTxt} ${getLifeStageSentence(idIni)}`;
    };

    const buildSubText = (sub) => {
        if (!sub) return "";
        const rMaior = sub.regente || sub.maior;
        const rSub = sub.subRegente || sub.planeta || sub.menor;
        const pM = calculo.planetas[rMaior], pS = calculo.planetas[rSub];
        const idIni = Number(ageStr(sub.inicio).replace(",", ".")) || 0;
        const tM = PLANET_FIRDARIA_TONE[rMaior] || "estruturação", tS = PLANET_FIRDARIA_TONE[rSub] || "foco específico";

        if (rMaior === rSub && pM) {
            return `Abertura sob comando exclusivo de ${rMaior} (Casa ${pM.house} em ${pM.signo}), colocando em destaque direto os assuntos de ${HOUSE_THEMES[pM.house].longo}.`;
        }
        if (pM && pS) {
            const rel = getAspectBetweenSigns(pM.signIndex, pS.signIndex);
            const relTxt = ["trígono", "sextil", "conjunção"].includes(rel)
                ? `Como ${rMaior} e ${rSub} cooperam no mapa natal, a fase tende a avançar com fluidez.`
                : ["quadratura", "oposição"].includes(rel)
                    ? `Como ${rMaior} e ${rSub} formam tensão no mapa natal, o período pede organização para conciliar ritmos distintos.`
                    : `Por ocuparem signos sem aspecto direto, o período rende mais quando você integra essas duas frentes com planejamento.`;
            const ponteCasas = pM.house === pS.house
                ? `reforçando em dose dupla os assuntos da Casa ${pM.house} (${getHouseTheme(pM.house, pM.house + pS.house)})`
                : `conectando ${getHouseTheme(pM.house, pM.house)} aos temas de ${getHouseTheme(pS.house, pS.house + 1)}`;
            return `Sob a regência maior de ${rMaior} (Casa ${pM.house}), ${rSub} conduz a execução prática a partir da Casa ${pS.house} (${pS.signo}), ${ponteCasas}. ${relTxt}`;
        }
        return `Regência maior de ${rMaior} associada à sub-regência de ${rSub}, combinando ${tM} com ${tS}.`;
    };

    const formatRange = (item) => ({
        inicioCurto: fmtDateShortPT(item.inicio),
        fimCurto: fmtDateShortPT(item.fim),
        idadeFaixa: `${ageStr(item.inicio)} a ${ageStr(item.fim)} anos`
    });

    f.explicacaoTecnica = "Na astrologia persa e árabe, a vida é dividida em grandes capítulos de 75 anos governados pelos sete planetas e pelos Nodos Lunares (Firdaria), subdivididos em ciclos menores de 1 a 2 anos (Subfirdarias). Saber quem governa o seu momento atual mostra qual área da vida está em destaque.";

    if (f.anterior) f.anterior = { ...f.anterior, ...formatRange(f.anterior), leitura: buildMajorText(f.anterior) };
    if (f.ultimaSubAnterior) f.ultimaSubAnterior = { ...f.ultimaSubAnterior, ...formatRange(f.ultimaSubAnterior), leitura: buildSubText(f.ultimaSubAnterior) };
    if (f.ativo) {
        f.ativo = { ...f.ativo, ...formatRange(f.ativo), leitura: buildMajorText(f.ativo) };
        f.leituraAtual = buildMajorText(f.ativo);
    }
    if (f.subAtivo) f.subAtivo = { ...f.subAtivo, ...formatRange(f.subAtivo), leitura: buildSubText(f.subAtivo) };
    if (f.proximaSub) f.proximaSub = { ...f.proximaSub, ...formatRange(f.proximaSub), leitura: buildSubText(f.proximaSub) };
    if (f.proximaFirdaria) f.proximaFirdaria = { ...f.proximaFirdaria, ...formatRange(f.proximaFirdaria), leitura: buildMajorText(f.proximaFirdaria) };

    const listaPeriodos = f.periodos || f.ciclos || f.todos || [];
    if (Array.isArray(listaPeriodos)) {
        for (const per of listaPeriodos) {
            per.leitura = buildMajorText(per);
            per.descricao = per.leitura;
            const subs = per.subperiodos || per.subfirdarias || per.subs || [];
            if (Array.isArray(subs)) {
                for (const sub of subs) {
                    const textoSub = buildSubText({ ...sub, regente: sub.regente || per.planeta });
                    sub.leitura = textoSub;
                    sub.leituraNatal = textoSub;
                    sub.descricao = textoSub;
                }
            }
        }
    }
    return f;
}

function enrichPredictiveTexts(target, calculo) {
    if (!target) return;
    const seita = calculo.seita || "Diurna";
    const ascSignIdx = Math.floor(norm360(calculo.angulos.asc.lon) / 30);

    const profAtual = target.profeccoes?.atual || target.profeccaoAnual;
    if (profAtual) {
        const casaProf = Number(profAtual.casa) || 1;
        const signoProf = profAtual.signo || SIGNS[(ascSignIdx + casaProf - 1) % 12].nome;
        const senhorNome = profAtual.senhorAno || SIGNS[(ascSignIdx + casaProf - 1) % 12].regente;
        const senhorP = calculo.planetas[senhorNome];
        const lProf = getLayer(signoProf);
        const htProf = HOUSE_THEMES[casaProf] || HOUSE_THEMES[1];
        const htSenhor = HOUSE_THEMES[senhorP?.house || casaProf] || HOUSE_THEMES[1];
        const ocupProf = Object.values(calculo.planetas || {}).filter((p) => p.house === casaProf);

        const ocupStr = ocupProf.length === 1
            ? ` Como ${ocupProf[0].nome} em ${ocupProf[0].signo} ocupa esta casa no mapa natal, esse astro ganha evidência direta ao longo do ano.`
            : ocupProf.length > 1
                ? ` Como ${ocupProf.map((p) => `${p.nome} em ${p.signo}`).join(" e ")} ocupam esta casa no mapa natal, esses astros ganham evidência direta ao longo do ano.`
                : ` Sem planetas residentes na casa profectada, o andamento do ano responde sobretudo à condição e aos trânsitos sobre ${senhorNome}.`;

        const ligacao = senhorP && senhorP.house === casaProf
            ? `${senhorNome} habita a própria Casa ${casaProf}, conferindo autonomia direta neste setor.`
            : senhorP ? `${senhorNome} atua a partir da Casa ${senhorP.house} (${senhorP.signo}), conectando ${htProf.curto} aos temas de ${htSenhor.curto}.` : "";

        const leituraProf = `Neste ano de vida, a Profecção Anual ativa a Casa ${casaProf} em ${signoProf}, destacando ${htProf.longo} com ${lProf.habilidade_pratica}. O Senhor do Ano é ${senhorNome}: ${ligacao}${senhorP ? ` Na carta natal, ${senhorNome} ${getPlanetConditionText(senhorP, seita, "compact")}.` : ""}${ocupStr}`;
        profAtual.leitura = leituraProf;
        profAtual.descricao = leituraProf;
        profAtual.resumo = leituraProf;
    }

    const rs = target.revolucaoSolar;
    if (rs) {
        const casaProf = Number(profAtual?.casa) || 1;
        const senhorNome = profAtual?.senhorAno || SIGNS[(ascSignIdx + casaProf - 1) % 12].regente;
        const ascSRSigno = rs.ascendenteSigno || rs.ascSigno || String(rs.ascendenteSR || rs.ascFormatado || rs.asc || "").split(" ")[0] || "Áries";
        const ascSRNatalHouse = Number(rs.ascSRNaCasaNatal || rs.casaNatalDoAscSR) || 1;
        const htAscSR = HOUSE_THEMES[ascSRNatalHouse] || HOUSE_THEMES[1];
        const htProf = HOUSE_THEMES[casaProf] || HOUSE_THEMES[1];
        const listaRS = Array.isArray(rs.planetasSR) ? rs.planetasSR : Array.isArray(rs.planetas) ? rs.planetas : Object.values(rs.planetas || {});
        const senhorRS = listaRS.find((p) => p.nome === senhorNome || p.planeta === senhorNome);
        const senhorRSTxt = senhorRS ? ` O Senhor do Ano (${senhorNome}) ocupa a Casa ${senhorRS.casaSR || senhorRS.house || "—"} da Revolução Solar, mostrando onde o esforço anual se converte em obra prática.` : "";
        const leituraRS = `A Revolução Solar traz ${ascSRSigno} ao Ascendente anual, colocando os temas da Casa ${ascSRNatalHouse} natal (${htAscSR.curto}) no centro da rotina, conduzidos com ${getLayer(ascSRSigno).estilo_acao}. Em paralelo, a Profecção Anual mantém em foco a Casa ${casaProf} (${htProf.curto}).${senhorRSTxt}`;
        rs.leitura = leituraRS;
        rs.sinteseIntegrada = leituraRS;
        rs.resumo = leituraRS;
        rs.interpretacao = leituraRS;
    }

    const dir = target.direcoesPrimarias || target.direcoes;
    if (dir) {
        const divNome = dir.divisor || dir.regenteTermo || "Mercúrio";
        const divP = calculo.planetas[divNome];
        const htDiv = HOUSE_THEMES[divP?.house || 1];
        const leituraDir = `Pelas Direções Primárias (~1° equatorial = 1 ano), o Ascendente dirigido alcança ${dir.ascDirigido || "o grau atual do arco vital"}, entregando o comando dos termos ao Divisor ${divNome} (Casa ${divP?.house || 1} em ${divP?.signo || ""}), mantendo em evidência ${htDiv.longo} com ${getLayer(divP?.signo || "Áries").habilidade_pratica}.`;
        dir.leituraAtual = leituraDir;
        dir.leitura = leituraDir;
        dir.descricao = leituraDir;
        dir.resumo = leituraDir;
    }

    const ret = target.retornosPlanetarios || target.retornos;
    if (ret) {
        const satP = calculo.planetas.Saturno, jupP = calculo.planetas.Júpiter;
        ret.explicacaoTecnica = "Os retornos dos planetas lentos marcam grandes viradas de amadurecimento: Júpiter completa seu ciclo a cada 12 anos (expansão e novas oportunidades) e Saturno a cada 29,5 anos (estrutura, responsabilidade e consolidação).";
        if (ret.saturno && satP) {
            ret.saturno.notaSeita = `Com Saturno natal na Casa ${satP.house} em ${satP.signo}, cada retorno consolida os alicerces de ${HOUSE_THEMES[satP.house].longo}.`;
            ret.saturno.leitura = ret.saturno.notaSeita;
        }
        if (ret.jupiter && jupP) {
            ret.jupiter.leitura = `Com Júpiter natal na Casa ${jupP.house} em ${jupP.signo}, cada retorno renova as oportunidades ligadas a ${HOUSE_THEMES[jupP.house].longo}.`;
        }
    }

    const sinObj = target.sintesePreditiva || target.sinteseIntegrada;
    if (sinObj || target.sintese) {
        const fAtivo = target.firdaria?.ativo?.planeta || calculo.firdaria?.ativo?.planeta || "Sol";
        const fSub = target.firdaria?.subAtivo?.subRegente || calculo.firdaria?.subAtivo?.subRegente || fAtivo;
        const casaProf = Number(profAtual?.casa) || 1;
        const senhorAno = profAtual?.senhorAno || "Sol";
        const ascSRNatalHouse = Number(rs?.ascSRNaCasaNatal || rs?.casaNatalDoAscSR) || 1;
        const textoSintese = `No cruzamento dos relógios do tempo, o ciclo amplo corre sob a Firdaria de ${fAtivo}/${fSub}, a Profecção Anual ativa a Casa ${casaProf} sob o Senhor do Ano ${senhorAno} (${HOUSE_THEMES[casaProf].curto}), e a Revolução Solar traz a Casa ${ascSRNatalHouse} natal (${HOUSE_THEMES[ascSRNatalHouse].curto}) para o Ascendente anual. Quando os mesmos planetas ou casas se repetem entre essas camadas, o tema ganha prioridade prática.`;
        if (target.sintesePreditiva && typeof target.sintesePreditiva === "object") target.sintesePreditiva.resumoIntegrado = textoSintese;
        if (typeof target.sinteseIntegrada === "string") target.sinteseIntegrada = textoSintese;
        else if (target.sinteseIntegrada && typeof target.sinteseIntegrada === "object") {
            target.sinteseIntegrada.texto = textoSintese;
            target.sinteseIntegrada.resumo = textoSintese;
        }
        if (typeof target.sintese === "string") target.sintese = textoSintese;
    }
}

/* ==========================================================================
   CAPÍTULO 11 & ABA PREVISÕES — TRÂNSITOS E PROFECÇÕES MENSAIS (12 MESES)
   ========================================================================== */
function buildNext12MonthsTransitsAndProfections(calculo, mapa, refDate = new Date()) {
    const transitLedger = createProseLedger(`tr_${mapa?.id || mapa?.nome || "natal"}`);
    const MESES_FULL = ["JANEIRO", "FEVEREIRO", "MARÇO", "ABRIL", "MAIO", "JUNHO", "JULHO", "AGOSTO", "SETEMBRO", "OUTUBRO", "NOVEMBRO", "DEZEMBRO"];
    const MESES_SHORT = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
    const ascSignIdx = Math.floor(norm360(calculo.angulos.asc.lon) / 30);
    const dscSignIdx = (ascSignIdx + 6) % 12;
    const regCasa7 = SIGNS[dscSignIdx].regente;
    const reg7Planet = calculo.planetas[regCasa7];
    const venusNatal = calculo.planetas.Vênus;

    const [bYear, bMonth, bDay] = String(mapa.dataNascimento).split("-").map(Number);
    const birthMs = Date.UTC(bYear, bMonth - 1, bDay, 12, 0, 0);
    const isDiurna = (calculo.seita || "Diurna") === "Diurna";

    const casaDeLon = (lon) => ((Math.floor(norm360(lon) / 30) - ascSignIdx + 12) % 12) + 1;
    const signoDeLon = (lon) => SIGNS[Math.floor(norm360(lon) / 30)].nome;

    const getProfectionAt = (y, m0, day) => {
        const m1 = m0 + 1;
        let age = y - bYear;
        if (m1 < bMonth || (m1 === bMonth && day < bDay)) age -= 1;
        age = Math.max(0, age);
        let mSince = (m1 - bMonth + 12) % 12;
        if (day < bDay) mSince = (mSince + 11) % 12;

        const profAnualCasa = (age % 12) + 1;
        const profAnualSignIdx = (ascSignIdx + profAnualCasa - 1) % 12;
        const profAnualSign = SIGNS[profAnualSignIdx];
        const profMensalCasa = ((profAnualCasa - 1 + mSince) % 12) + 1;
        const profMensalSign = SIGNS[(ascSignIdx + profMensalCasa - 1) % 12];

        return {
            age, profAnualCasa, profAnualSignIdx, profAnualSigno: profAnualSign.nome, senhorAno: profAnualSign.regente,
            profMensalCasa, profMensalSigno: profMensalSign.nome, regMensal: profMensalSign.regente
        };
    };

    const FIRD_SEQ = isDiurna
        ? [["Sol", 10], ["Vênus", 8], ["Mercúrio", 13], ["Lua", 9], ["Saturno", 11], ["Júpiter", 12], ["Marte", 7], ["Nodo Norte", 3], ["Nodo Sul", 2]]
        : [["Lua", 9], ["Saturno", 11], ["Júpiter", 12], ["Marte", 7], ["Sol", 10], ["Vênus", 8], ["Mercúrio", 13], ["Nodo Norte", 3], ["Nodo Sul", 2]];
    const CHALDEAN_SUB = ["Sol", "Vênus", "Mercúrio", "Lua", "Saturno", "Júpiter", "Marte"];

    const getFirdariaAt = (ms) => {
        const periodos = calculo.firdaria?.periodos || [];
        for (const per of periodos) {
            const pIni = parseBrDateToMs(per.inicio), pFim = parseBrDateToMs(per.fim);
            if (pIni && pFim && ms >= pIni && ms < pFim) {
                for (const sub of (per.subperiodos || [])) {
                    const sIni = parseBrDateToMs(sub.inicio), sFim = parseBrDateToMs(sub.fim);
                    if (sIni && sFim && ms >= sIni && ms < sFim) return { major: per.planeta, sub: sub.subRegente };
                }
                return { major: per.planeta, sub: per.planeta };
            }
        }
        const ageY = (((ms - birthMs) / (365.2422 * 86400000)) % 75 + 75) % 75;
        let acc = 0;
        for (const [planeta, dur] of FIRD_SEQ) {
            if (ageY < acc + dur) {
                if (planeta.startsWith("Nodo")) return { major: planeta, sub: planeta };
                const subIdx = Math.min(6, Math.floor(((ageY - acc) / dur) * 7));
                return { major: planeta, sub: CHALDEAN_SUB[(CHALDEAN_SUB.indexOf(planeta) + subIdx) % 7] };
            }
            acc += dur;
        }
        return { major: calculo.firdaria?.ativo?.planeta || "Sol", sub: calculo.firdaria?.subAtivo?.subRegente || "Sol" };
    };

    const lotesRel = calculo.lotesRelacionamento?.length ? calculo.lotesRelacionamento : syncMarriageAndErosLots(calculo, mapa);
    const dodecRel = calculo.pontosDodecatemoriaRel || [];

    const dispositoresLotesMap = new Map();
    for (const l of lotesRel) {
        if (!dispositoresLotesMap.has(l.regente)) dispositoresLotesMap.set(l.regente, []);
        dispositoresLotesMap.get(l.regente).push(l.nome);
    }

    const pontosNatais = [
        ...Object.values(calculo.planetas).map((p) => ({ nome: p.nome, lon: p.lon, casa: p.house })),
        { nome: "Ascendente", lon: calculo.angulos.asc.lon, casa: 1 },
        { nome: "Descendente", lon: calculo.angulos.dsc?.lon ?? norm360(calculo.angulos.asc.lon + 180), casa: 7, onlyConj: true },
        { nome: "Meio do Céu", lon: calculo.angulos.mc.lon, casa: 10 },
        ...lotesRel.map((l) => ({ nome: `Lote de ${l.nome}`, lon: l.lon, casa: l.house, signIndex: l.signIndex, regenteLote: l.regente, lotCategory: l.lotCategory, isRelationshipLot: true })),
        ...dodecRel.map((d) => ({ nome: d.nome, lon: d.lon, casa: d.house, signIndex: d.signIndex, regenteLote: d.regente, lotCategory: "dodecatemoria", onlyConj: true, isRelationshipLot: true }))
    ];

    const TRANSIT_BODIES = [
        { nome: "Saturno", body: "Saturn", orb: 1.8, isSlow: true },
        { nome: "Júpiter", body: "Jupiter", orb: 2.0, isSlow: true },
        { nome: "Marte", body: "Mars", orb: 2.0, isSlow: false },
        { nome: "Sol", body: "Sun", orb: 1.5, isSlow: false },
        { nome: "Vênus", body: "Venus", orb: 1.5, isSlow: false },
        { nome: "Mercúrio", body: "Mercury", orb: 1.5, isSlow: false }
    ];

    const ASPECTS_DEF = [
        { nome: "Conjunção", glyph: "☌", deg: 0, tipo: "conj" },
        { nome: "Sextil", glyph: "∗", deg: 60, tipo: "harm" },
        { nome: "Quadratura", glyph: "□", deg: 90, tipo: "tens" },
        { nome: "Trígono", glyph: "△", deg: 120, tipo: "harm" },
        { nome: "Oposição", glyph: "☍", deg: 180, tipo: "tens" }
    ];

    const meses = [];
    const baseYear = refDate.getUTCFullYear();
    const baseMonth = refDate.getUTCMonth();

    for (let mOff = 0; mOff < 12; mOff++) {
        const dtFirst = new Date(Date.UTC(baseYear, baseMonth + mOff, 1, 12, 0, 0));
        const y = dtFirst.getUTCFullYear(), m = dtFirst.getUTCMonth();
        const daysInMonth = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
        const dtMid = new Date(Date.UTC(y, m, 15, 12, 0, 0));
        const dtEnd = new Date(Date.UTC(y, m, daysInMonth, 12, 0, 0));

        const profMid = getProfectionAt(y, m, 15);
        const profFim = getProfectionAt(y, m, daysInMonth);
        const firdIni = getFirdariaAt(dtFirst.getTime());
        const firdFim = getFirdariaAt(dtEnd.getTime());

        const notasVirada = [];
        if (m + 1 === bMonth && bDay >= 1 && bDay <= daysInMonth) {
            notasVirada.push(`Virada anual em ${String(bDay).padStart(2, "0")}/${String(bMonth).padStart(2, "0")}/${y} (${profFim.age} anos): a Profecção avança para a Casa ${profFim.profAnualCasa} (${profFim.profAnualSigno}) sob ${profFim.senhorAno}.`);
        }
        if (firdIni.major !== firdFim.major || firdIni.sub !== firdFim.sub) {
            notasVirada.push(`Troca na Firdaria neste mês: de ${firdIni.major}/${firdIni.sub} para ${firdFim.major}/${firdFim.sub}.`);
        }

        const tmMid = Astronomy.MakeTime(dtMid);
        const tmNext = Astronomy.MakeTime(new Date(dtMid.getTime() + 86400000));
        const solLon = getPlanetLon("Sun", tmMid), jupLon = getPlanetLon("Jupiter", tmMid), satLon = getPlanetLon("Saturn", tmMid);
        const venLon = getPlanetLon("Venus", tmMid), marLon = getPlanetLon("Mars", tmMid), merLon = getPlanetLon("Mercury", tmMid);
        const merRetro = (((getPlanetLon("Mercury", tmNext) - merLon + 540) % 360) - 180) < 0;

        const foundMap = new Map();
        for (let day = 1; day <= daysInMonth; day += 2) {
            const dtDay = new Date(Date.UTC(y, m, day, 12, 0, 0));
            const tm = Astronomy.MakeTime(dtDay);
            const pDay = getProfectionAt(y, m, day);

            for (const tb of TRANSIT_BODIES) {
                const tLon = getPlanetLon(tb.body, tm), tCasa = casaDeLon(tLon);
                for (const np of pontosNatais) {
                    const diff = angularDiff(tLon, np.lon);
                    for (const asp of ASPECTS_DEF) {
                        if (np.onlyConj && asp.nome !== "Conjunção") continue;
                        if (np.nome === "Ascendente" && asp.nome === "Oposição") continue;
                        if (np.isRelationshipLot) {
                            if (np.lotCategory === "dodecatemoria") {
                                if (asp.nome !== "Conjunção") continue;
                                if (!["Júpiter", "Saturno", "Vênus", "Sol"].includes(tb.nome) && tb.nome !== pDay.senhorAno) continue;
                            } else {
                                if (!tb.isSlow && asp.nome !== "Conjunção") continue;
                                if (!tb.isSlow && !["Vênus", "Sol"].includes(tb.nome) && tb.nome !== pDay.senhorAno && tb.nome !== np.regenteLote && Math.abs(diff - asp.deg) > 1.2) continue;
                            }
                        }
                        const err = Math.abs(diff - asp.deg);
                        if (err <= tb.orb) {
                            const key = `${tb.nome}_${asp.nome}_${np.nome}`;
                            const prev = foundMap.get(key);
                            if (!prev) {
                                foundMap.set(key, {
                                    transito: tb.nome, natal: np.nome, natalCasa: np.casa, transitoCasa: tCasa,
                                    aspecto: asp.nome, glyph: asp.glyph, tipo: asp.tipo,
                                    isRelationshipLot: Boolean(np.isRelationshipLot), lotCategory: np.lotCategory || null,
                                    lotSignIndex: np.signIndex, regenteLote: np.regenteLote || null,
                                    minOrb: err, picoDia: day, iniDia: day, fimDia: day
                                });
                            } else {
                                prev.fimDia = day;
                                if (err < prev.minOrb) { prev.minOrb = err; prev.picoDia = day; }
                            }
                        }
                    }
                }
            }

            const nnTrLon = getMeanNorthNodeLon(dtDay), nsTrLon = norm360(nnTrLon + 180);
            for (const nb of [{ nome: "Nodo Norte", lon: nnTrLon, casa: casaDeLon(nnTrLon) }, { nome: "Nodo Sul", lon: nsTrLon, casa: casaDeLon(nsTrLon) }]) {
                for (const np of pontosNatais) {
                    if (!(np.isRelationshipLot || np.nome === "Descendente" || np.nome === "Vênus" || np.nome === regCasa7)) continue;
                    const err = angularDiff(nb.lon, np.lon);
                    if (err <= 1.5) {
                        const key = `${nb.nome}_Conjunção_${np.nome}`;
                        const prev = foundMap.get(key);
                        if (!prev) {
                            foundMap.set(key, {
                                transito: nb.nome, natal: np.nome, natalCasa: np.casa, transitoCasa: nb.casa,
                                aspecto: "Conjunção", glyph: "☌", tipo: "conj",
                                isRelationshipLot: true, isNodeTransit: true, lotCategory: np.lotCategory || "nodo",
                                lotSignIndex: np.signIndex ?? Math.floor(norm360(np.lon) / 30), regenteLote: np.regenteLote || null,
                                minOrb: err, picoDia: day, iniDia: day, fimDia: day
                            });
                        } else {
                            prev.fimDia = day;
                            if (err < prev.minOrb) { prev.minOrb = err; prev.picoDia = day; }
                        }
                    }
                }
            }
        }

        const todosEventosMes = [...foundMap.values()].map((ev) => {
            const pDay = getProfectionAt(y, m, ev.picoDia);
            const fDay = getFirdariaAt(Date.UTC(y, m, ev.picoDia, 12, 0, 0));
            const tags = [];
            if (ev.transito === pDay.senhorAno || ev.natal === pDay.senhorAno) tags.push(`Senhor do Ano ${pDay.senhorAno}`);
            if (ev.transito === fDay.major || ev.natal === fDay.major) tags.push(`Firdaria de ${fDay.major}`);
            if (fDay.sub && fDay.sub !== fDay.major && (ev.transito === fDay.sub || ev.natal === fDay.sub)) tags.push(`Subfirdaria de ${fDay.sub}`);
            if (ev.transito === pDay.regMensal || ev.natal === pDay.regMensal) tags.push(`Regente Mensal ${pDay.regMensal}`);

            const dispLotes = dispositoresLotesMap.get(ev.natal) || [];
            const syncMotivos = [];
            if (ev.isRelationshipLot) {
                if (pDay.profAnualCasa === 7) syncMotivos.push("Profecção na Casa 7");
                if (ev.lotSignIndex !== undefined && pDay.profAnualSignIdx === ev.lotSignIndex) syncMotivos.push("Profecção no signo do Lote");
                if (ev.regenteLote && pDay.senhorAno === ev.regenteLote) syncMotivos.push(`Senhor do Ano (${pDay.senhorAno} · ciclo de ${pDay.age}a) rege o ponto`);
                if (ev.transito === pDay.senhorAno) syncMotivos.push("ativado pelo Senhor do Ano");
                if (ev.lotSignIndex !== undefined && !ev.isNodeTransit && ev.lotCategory !== "dodecatemoria") {
                    const profLotIdx = (ev.lotSignIndex + pDay.age) % 12;
                    if (profLotIdx === ascSignIdx || profLotIdx === dscSignIdx || (venusNatal && profLotIdx === venusNatal.signIndex) || (reg7Planet && profLotIdx === reg7Planet.signIndex)) {
                        syncMotivos.push("Profecção do Lote ativa");
                    }
                }
            }

            const isCronocrator = tags.length > 0;
            const pesoPlaneta = ["Saturno", "Júpiter"].includes(ev.transito) ? 12 : ev.isNodeTransit ? 10 : ev.transito === "Marte" ? 8 : ev.transito === "Sol" ? 6 : 4;
            const bonusAlvoNatal = ev.isRelationshipLot ? (["Júpiter", "Saturno"].includes(ev.transito) ? 6 : 4.5) : (["Lua", "Sol", "Ascendente", "Descendente", "Meio do Céu"].includes(ev.natal) ? 2.5 : dispLotes.length ? 3 : 0);
            const prio = (isCronocrator ? 15 : 0) + pesoPlaneta + bonusAlvoNatal + (syncMotivos.length ? 5 : 0) - ev.minOrb;

            const cT = ev.transitoCasa, cN = ev.natalCasa;
            const faixa = ev.iniDia === ev.fimDia
                ? `por volta de ${String(ev.picoDia).padStart(2, "0")} de ${MESES_SHORT[m]}`
                : (ev.iniDia <= 2 && ev.fimDia >= daysInMonth - 2)
                    ? `ao longo do mês, pico em ${String(ev.picoDia).padStart(2, "0")} de ${MESES_SHORT[m]}`
                    : `de ${String(ev.iniDia).padStart(2, "0")} a ${String(ev.fimDia).padStart(2, "0")} de ${MESES_SHORT[m]}, pico em ${String(ev.picoDia).padStart(2, "0")}`;

            const texto = buildTransitNarrative(ev, transitLedger);

            const tagsExtras = [];
            if (isCronocrator) tagsExtras.push(`Cronocrator · ${tags.join(", ")}`);
            if (ev.isRelationshipLot && syncMotivos.length) tagsExtras.push(`Janela Sincronizada · ${syncMotivos[0]}`);
            else if (!ev.isRelationshipLot && dispLotes.length && (["Júpiter", "Saturno", "Vênus", "Sol"].includes(ev.transito) || ev.transito === pDay.senhorAno)) {
                const resumoLotes = dispLotes.slice(0, 2).join(" / ");
                tagsExtras.push(`Dispositor de ${resumoLotes}`);
            }

            return { ...ev, isCronocrator, prio, faixa, cronocratorTag: tagsExtras.length ? `[${tagsExtras.join(" · ")}]` : "", texto };
        });

        const cronoList = todosEventosMes.filter((e) => e.isCronocrator && !e.isRelationshipLot).sort((a, b) => b.prio - a.prio).slice(0, 3);
        const outrosList = todosEventosMes.filter((e) => !e.isCronocrator && !e.isRelationshipLot).sort((a, b) => b.prio - a.prio).slice(0, 3);
        const eventosMes = [...cronoList, ...outrosList];

        if (!eventosMes.some((e) => e.natal === "Lua")) {
            const melhorLua = todosEventosMes.filter((e) => e.natal === "Lua").sort((a, b) => b.prio - a.prio)[0];
            if (melhorLua) { if (eventosMes.length >= 6) eventosMes.pop(); eventosMes.push(melhorLua); }
        }
        const usadosFinal = new Set(eventosMes.map((e) => `${e.transito}_${e.aspecto}_${e.natal}`));
        eventosMes.push(...todosEventosMes.filter((e) => e.isRelationshipLot && !usadosFinal.has(`${e.transito}_${e.aspecto}_${e.natal}`)).sort((a, b) => b.prio - a.prio).slice(0, 4));

        const solCIni = casaDeLon(getPlanetLon("Sun", Astronomy.MakeTime(dtFirst)));
        const solCFim = casaDeLon(getPlanetLon("Sun", Astronomy.MakeTime(dtEnd)));
        const solC = casaDeLon(solLon), jupC = casaDeLon(jupLon), satC = casaDeLon(satLon);
        const venC = casaDeLon(venLon), marC = casaDeLon(marLon), merC = casaDeLon(merLon);
        const solLabelCab = solCIni !== solCFim ? `Sol Casa ${solCIni} → ${solCFim}` : `Sol Casa ${solC}`;
        const viradaTxt = notasVirada.length ? ` ${notasVirada.join(" ")}` : "";

        const HOUSE_SYN = {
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
        const synOf = (cNum, variant) => (HOUSE_SYN[cNum] || [HOUSE_THEMES[cNum].curto])[variant % 3];
        const vIdx = mOff % 4;

        let oportunidadeTxt = "";
        if (venC === jupC) {
            oportunidadeTxt = merRetro
                ? `Vênus e Júpiter somam forças na Casa ${venC} para fortalecer ${synOf(venC, mOff)}, enquanto Mercúrio retrógrado na Casa ${merC} pede revisão cuidadosa de contratos e detalhes.`
                : `Vênus e Júpiter somam forças na Casa ${venC} para abrir caminhos em ${synOf(venC, mOff)}, com Mercúrio direto na Casa ${merC} facilitando acordos claros.`;
        } else if (vIdx === 0) {
            oportunidadeTxt = merRetro
                ? `Aproveitar a passagem de Vênus pela Casa ${venC} e o suporte de Júpiter na Casa ${jupC} para consolidar ${synOf(venC, 0)} e ${synOf(jupC, 1)}, usando Mercúrio retrógrado na Casa ${merC} para revisar cláusulas e renegociar pendências.`
                : `Aproveitar a passagem de Vênus pela Casa ${venC} e o suporte de Júpiter na Casa ${jupC} para consolidar ${synOf(venC, 0)} e ${synOf(jupC, 1)}, contando com Mercúrio direto na Casa ${merC} para destravar conversas e acordos.`;
        } else if (vIdx === 1) {
            oportunidadeTxt = merRetro
                ? `O trânsito de Vênus na Casa ${venC} soma-se à expansão de Júpiter na Casa ${jupC} para fortalecer ${synOf(venC, 1)} e ${synOf(jupC, 2)}; com Mercúrio retrógrado na Casa ${merC}, vale reavaliar propostas antes de assinar.`
                : `O trânsito de Vênus na Casa ${venC} soma-se à expansão de Júpiter na Casa ${jupC} para abrir caminhos em ${synOf(venC, 1)} e ${synOf(jupC, 2)}; Mercúrio direto na Casa ${merC} favorece negociações ágeis.`;
        } else if (vIdx === 2) {
            oportunidadeTxt = merRetro
                ? `Bom momento para unir a diplomacia de Vênus na Casa ${venC} à visão estratégica de Júpiter na Casa ${jupC}, harmonizando ${synOf(venC, 2)} e ${synOf(jupC, 0)} enquanto Mercúrio retrógrado na Casa ${merC} pede ajustes finos nos detalhes.`
                : `Bom momento para unir a diplomacia de Vênus na Casa ${venC} à visão estratégica de Júpiter na Casa ${jupC}, impulsionando ${synOf(venC, 2)} e ${synOf(jupC, 0)} com o apoio de Mercúrio direto na Casa ${merC} na organização prática.`;
        } else {
            oportunidadeTxt = merRetro
                ? `Canalize os benefícios de Vênus na Casa ${venC} e de Júpiter na Casa ${jupC} para amadurecer projetos ligados a ${synOf(venC, 0)} e ${synOf(jupC, 2)}, aproveitando Mercúrio retrógrado na Casa ${merC} para auditar contratos.`
                : `Canalize os benefícios de Vênus na Casa ${venC} e de Júpiter na Casa ${jupC} para gerar avanços tangíveis em ${synOf(venC, 0)} e ${synOf(jupC, 2)}, aproveitando a clareza de Mercúrio direto na Casa ${merC} para formalizar decisões.`;
        }

        let atencaoTxt = "";
        if (marC === jupC) {
            atencaoTxt = `Embora Júpiter abra portas na Casa ${marC}, a presença simultânea de Marte (${signoDeLon(marLon)}) exige dosar o entusiasmo para não agir com precipitação em ${synOf(marC, mOff)}, mantendo a prudência de Saturno na Casa ${satC}.`;
        } else if (vIdx === 0) {
            atencaoTxt = `Com Marte ativando a Casa ${marC} (${signoDeLon(marLon)}), evite agir por impulso em ${synOf(marC, 0)}, respeitando o ritmo mais cauteloso exigido por Saturno na Casa ${satC}.`;
        } else if (vIdx === 1) {
            atencaoTxt = `A presença de Marte na Casa ${marC} (${signoDeLon(marLon)}) pede freio tático para não gerar desgastes desnecessários em ${synOf(marC, 1)}; alinhe suas decisões à disciplina silenciosa de Saturno na Casa ${satC}.`;
        } else if (vIdx === 2) {
            atencaoTxt = `Modere a pressa e o excesso de cobrança nos assuntos de ${synOf(marC, 2)} (Marte na Casa ${marC}), lembrando que Saturno na Casa ${satC} exige preparo antes de qualquer avanço brusco.`;
        } else {
            atencaoTxt = `O calor executivo de Marte na Casa ${marC} (${signoDeLon(marLon)}) pode provocar precipitações em ${synOf(marC, 0)}; use a sobriedade de Saturno na Casa ${satC} como contrapeso para calcular cada passo.`;
        }

        meses.push({
            rotuloMes: `${MESES_FULL[m]} DE ${y}`,
            etiqueta: mOff === 0 ? "MÊS ATUAL" : `MÊS +${mOff}`,
            cabecalhoCurto: `Profecção Casa ${profMid.profMensalCasa} · Regente ${profMid.regMensal} · Senhor do Ano ${profMid.senhorAno} · ${solLabelCab}`,
            resumo: `A Profecção Mensal ativa a Casa ${profMid.profMensalCasa} em ${profMid.profMensalSigno}, sob ${profMid.regMensal}, destacando ${synOf(profMid.profMensalCasa, mOff)}.${viradaTxt} No céu do mês, o Sol percorre a ${solCIni !== solCFim ? `Casa ${solCIni} rumo à Casa ${solCFim}` : `Casa ${solC}`} (${signoDeLon(solLon)}), Júpiter ampara a Casa ${jupC} (${signoDeLon(jupLon)}) e Saturno pede método na Casa ${satC} (${signoDeLon(satLon)}).`,
            aspectos: eventosMes,
            todosAspectos: [...todosEventosMes].sort((a, b) => b.prio - a.prio),
            oportunidade: oportunidadeTxt,
            atencao: atencaoTxt
        });
    }
    return meses;
}

/* ==========================================================================
   CAPÍTULO 12 — CONCLUSÃO E REFLEXÕES FINAIS
   ========================================================================== */
function enrichConclusionProse(calculo, mapa) {
    const nome = mapa?.nome || "o nativo";
    const ascSign = calculo.angulos.asc.signo;
    const sol = calculo.planetas.Sol;
    const lua = calculo.planetas.Lua;
    const almNome = calculo.almuten?.vencedor || "Sol";
    const temp = calculo.temperamento?.principal || "Equilibrado";

    calculo.conclusaoParagrafos = [
        `Reunidos os testemunhos desta natividade, o eixo estrutural do mapa de ${nome} apoia-se na combinação entre o Ascendente em ${ascSign}, o Sol em ${sol.signo} na Casa ${sol.house}, a Lua em ${lua.signo} na Casa ${lua.house}, o comando do Almuten Figuris ${almNome} e o ritmo do temperamento ${temp}. Cada planeta, casa e ciclo temporal indica onde há recursos naturais disponíveis e quais frentes demandam preparo e constância.`,
        `Na tradição árabe e medieval, prevalece a máxima clássica: "Os astros inclinam, mas não obrigam" (Astra inclinant, non necessitant). Conhecendo a força de cada setor e a sucessão dos Senhores do Tempo (Firdaria, Profecções, Revolução Solar e Direções), o estudo serve de base prudente para decidir com clareza, aproveitar os períodos férteis e moderar desgastes nos ciclos mais exigentes.`
    ];
    calculo.conclusao = calculo.conclusaoParagrafos.join(" ");
}

/* ==========================================================================
   ORQUESTRADORES EXPORTADOS
   ========================================================================== */
/* ==========================================================================
   ENRIQUECIMENTO COMPLETO DOS LOTES ÁRABES GERAIS (ESPÍRITO, PIEDADE, VITÓRIA,
   NECESSIDADE, NÊMESIS, CORAGEM E FILHOS) NO MESMO NÍVEL DE FORTUNA & ROMANCE
   ========================================================================== */
function enrichGeneralArabicParts(calculo) {
    if (!Array.isArray(calculo.partes)) return;
    const seita = calculo.seita || "Diurna";
    const isDiurna = seita === "Diurna";

    const ascSignIdx = Math.floor(norm360(calculo.angulos.asc.lon) / 30);
    const LOT_SPECS = {
        "Espírito": {
            arabe: "Sahm al-Ghayb",
            conceito: "O Lote do Espírito (Sahm al-Ghayb — Lote do Oculto e do Intelecto) é o par complementar da Fortuna e representa a mente ativa, a vocação consciente, a autonomia de escolha e as ações que você inicia por vontade própria.",
            formula: isDiurna ? "ASC + Sol − Lua (Diurno)" : "ASC + Lua − Sol (Noturno)",
            acao: "sua iniciativa consciente, seus projetos autorais e o senso de propósito"
        },
        "Piedade": {
            arabe: "Sahm al-Dīn",
            conceito: "O Lote da Piedade e Religião (Sahm al-Dīn) mede a retidão ética, a busca por sentido elevado, a fé, a conduta moral e a relação com estudos filosóficos ou espirituais profundos.",
            formula: isDiurna ? "ASC + Mercúrio − Lua (Diurno)" : "ASC + Lua − Mercúrio (Noturno)",
            acao: "seus princípios éticos, sua busca por sabedoria e sua integridade nas decisões"
        },
        "Vitória": {
            arabe: "Sahm al-Ghalaba",
            conceito: "O Lote da Vitória (Sahm al-Ghalaba) combina Júpiter e o Espírito para revelar por onde chegam triunfos legítimos, aprovações em provas ou concursos, superação de concorrentes e êxito em empreitadas exigentes.",
            formula: isDiurna ? "ASC + Júpiter − Espírito (Diurno)" : "ASC + Espírito − Júpiter (Noturno)",
            acao: "suas conquistas competitivas, aprovações e capacidade de vencer impasses"
        },
        "Necessidade": {
            arabe: "Sahm al-Ḍarūra",
            conceito: "O Lote da Necessidade (Sahm al-Ḍarūra) mostra os compromissos inevitáveis, as pressões que moldam o caráter e os pontos onde a disciplina estratégica transforma limitações externas em competência real.",
            formula: isDiurna ? "ASC + Fortuna − Mercúrio (Diurno)" : "ASC + Mercúrio − Fortuna (Noturno)",
            acao: "a gestão de obrigações práticas e a superação de restrições externas"
        },
        "Nêmesis": {
            arabe: "Sahm al-Qiṣāṣ",
            conceito: "O Lote de Nêmesis (Sahm al-Qiṣāṣ) atua na tradição hermética e árabe como um radar de prudência: aponta áreas sujeitas a testes silenciosos, desgastes ocultos ou cobranças silenciosas que exigem sobriedade e vigilância.",
            formula: isDiurna ? "ASC + Fortuna − Saturno (Diurno)" : "ASC + Saturno − Fortuna (Noturno)",
            acao: "a proteção preventiva contra desgastes e a maturidade diante de testes ocultos"
        },
        "Coragem": {
            arabe: "Sahm al-Shajāʿa",
            conceito: "O Lote da Coragem e Audácia (Sahm al-Shajāʿa) liga Marte e a Fortuna para revelar onde você demonstra bravura prática, prontidão para assumir riscos calculados e força para defender o que construiu.",
            formula: isDiurna ? "ASC + Fortuna − Marte (Diurno)" : "ASC + Marte − Fortuna (Noturno)",
            acao: "sua iniciativa corajosa, firmeza de posicionamento e vigor diante de desafios"
        },
        "Filhos": {
            arabe: "Sahm al-Awlād",
            conceito: "O Lote dos Filhos (Sahm al-Awlād) avalia a relação com a descendência, a fertilidade criativa, a continuidade do legado familiar e o cuidado dedicado às obras ou pessoas que você ajuda a formar.",
            formula: isDiurna ? "ASC + Saturno − Júpiter (Diurno)" : "ASC + Júpiter − Saturno (Noturno)",
            acao: "os temas de descendência, proteção familiar e continuidade do seu legado"
        }
    };

    for (const pt of calculo.partes) {
        const spec = LOT_SPECS[pt.nome];
        if (!spec) continue;
        const lSign = getLayer(pt.signo);
        const ht = HOUSE_THEMES[pt.house] || HOUSE_THEMES[1];
        const regNome = pt.regente || SIGNS[pt.signIndex]?.regente || "Sol";
        const regP = calculo.planetas[regNome];
        const regCasa = regP?.house || pt.regenteCasa || 1;
        const htReg = HOUSE_THEMES[regCasa] || HOUSE_THEMES[1];
        const regCond = regP ? getPlanetConditionText(regP, seita, "short") : "condição regular";
        const relacao = buildLotRelationClause({
            lotSignIndex: pt.signIndex ?? Math.floor(norm360(pt.lon) / 30),
            lotHouse: pt.house,
            lotLon: pt.lon,
            rulerName: regNome,
            rulerSignIndex: regP?.signIndex ?? 0,
            rulerSignName: regP?.signo || pt.signo,
            rulerHouse: regCasa,
            rulerStatusTags: regCond,
            rulerHouseTheme: htReg.curto,
            rulerLon: regP?.lon,
            ascSignIndex: ascSignIdx
        });

        pt.arabe = spec.arabe;
        pt.formula = pt.formula || spec.formula;
        pt.texto = sanitizeAstroText(`${spec.conceito} Em ${pt.formatado} na Casa ${pt.house} (${ht.curto}), orienta ${spec.acao} com ${lSign.habilidade_pratica}. ${relacao}`);
    }
}

function applyNatalEditorialReform(calculo, mapa, refDate = new Date()) {
    const ledger = createProseLedger(`${mapa?.id || mapa?.nome || "natal"}_${mapa?.dataNascimento || ""}`);
    syncMarriageAndErosLots(calculo, mapa);
    enrichIntroTriadAndCap1(calculo, mapa);
    enrichGeneralArabicParts(calculo);

    // Calcula Emissores Físicos (Al-Kindī) antes dos Caps. 2–4 para integrar Mansão Lunar nos planetas emissores
    calculo.mansoesPrioritariasCap9 = buildChapter9MansionsAndTalismans(calculo, mapa);

    const ascIdx = Math.floor(norm360(calculo.angulos.asc.lon) / 30);
    const ascSignObj = SIGNS[ascIdx];
    calculo.ascendenteTitulo = `Ascendente em ${ascSignObj.nome} ${SIGN_GLYPHS_PROSE[ascIdx]} ${fmtDegMin(calculo.angulos.asc.lon)}`;
    calculo.ascendenteSubtitulo = `Regente: ${ascSignObj.regente}`;
    calculo.ascendenteTextoFluido = buildAscendantProse(calculo);

    for (const p of Object.values(calculo.planetas || {})) {
        const { textoSigno, textoCasa } = buildPlanetSignAndHouseProse(p, calculo);
        const sIdx = Math.floor(norm360(p.lon) / 30);
        const sObj = SIGNS[sIdx];
        p.tituloCabecalho = `${p.nome} ${PLANET_GLYPHS_PROSE[p.nome] || ""} em ${sObj.nome} ${SIGN_GLYPHS_PROSE[sIdx] || ""} ${fmtDegMin(p.lon)} · Casa ${p.house}`;
        p.subtituloCabecalho = `Regente: ${sObj.regente}`;
        p.textoSigno = textoSigno;
        p.textoCasa = textoCasa;
    }

    calculo.nodosTextos = buildNodesProse(calculo);
    calculo.dozeCasas = buildTwelveHousesProse(calculo, ledger);
    calculo.cenarioGeralCap5 = buildCenarioGeralCap5(calculo, mapa);

    enrichChapter6AspectsProse(calculo, ledger);
    calculo.dinamicasLuz = computeTranslationAndCollection(calculo);
    calculo.contrastesNatureza = computePlanetaryContrasts(calculo);

    enrichChapter7Prose(calculo, mapa);

    const luaEmissorCap9 = (calculo.mansoesPrioritariasCap9?.pontosPrioritarios || []).find((pt) => pt.nomePlaneta === "Lua");
    if (luaEmissorCap9 && calculo.mansaoLunar && luaEmissorCap9.emTransicao && luaEmissorCap9.mansaoNum !== calculo.mansaoLunar.numero) {
        const activeMansionData = getLunarMansionByNumber(luaEmissorCap9.mansaoNum);
        calculo.mansaoLunar = {
            ...calculo.mansaoLunar,
            ...activeMansionData,
            numero: activeMansionData.numero,
            nome: activeMansionData.nome,
            titulo: activeMansionData.titulo,
            natureza: activeMansionData.natureza,
            anjo: luaEmissorCap9.anjo || activeMansionData.anjo,
            faixaTropical: activeMansionData.faixaTropical,
            texto: `${activeMansionData.natal}${luaEmissorCap9.notaTransicao || ""}`,
            sad: activeMansionData.sad,
            evitar: activeMansionData.nahs,
            emTransicao: true,
            mansaoExataNumero: luaEmissorCap9.mansaoExataNum,
            mansaoExataNome: luaEmissorCap9.mansaoExataNome
        };
    }
    calculo.duodecimasPuras = buildDuodecimasPure(calculo);
    if (calculo.capitulo9Extras) {
        calculo.capitulo9Extras.duodecimasExplicacao = "As Duodécimas Partes dividem cada signo em doze fatias iguais de 2°30', revelando uma tonalidade secundária discreta dentro de cada planeta ou ângulo e suas conexões com outras casas do mapa.";
    }

    enrichFirdariaProse(calculo.firdaria, calculo, mapa);
    enrichPredictiveTexts(calculo, calculo);
    buildRelationshipTimingAnalysis(calculo, mapa, refDate, calculo);
    calculo.proximos12Meses = buildNext12MonthsTransitsAndProfections(calculo, mapa, refDate);
    enrichConclusionProse(calculo, mapa);

    return calculo;
}

function applyPrevisoesEditorialReform(previsoes, calculo, mapa, refDate = new Date()) {
    if (!previsoes) return previsoes;
    syncMarriageAndErosLots(calculo, mapa);
    if (previsoes.firdaria) enrichFirdariaProse(previsoes.firdaria, calculo, mapa);
    enrichPredictiveTexts(previsoes, calculo);
    buildRelationshipTimingAnalysis(calculo, mapa, refDate, previsoes);
    previsoes.proximos12Meses = buildNext12MonthsTransitsAndProfections(calculo, mapa, refDate);
    return previsoes;
}

module.exports = {
    applyNatalEditorialReform,
    applyPrevisoesEditorialReform,
    syncMarriageAndErosLots,
    buildRelationshipTimingAnalysis
};