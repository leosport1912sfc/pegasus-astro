const Astronomy = require("astronomy-engine");
const { norm360, getPlanetLon } = require("./ephemeris");
const { SIGNS, getDignityRulersAt } = require("./traditional");
const { angularDiff } = require("./today");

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
        excesso_negativo: "orgulho rígido diante de contrariedades"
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

function describeNatalPlanetCondition(p, seita) {
    if (!p) return "";
    const tier = getDignityTier(p);
    const emSeita = isPlanetInSect(p.nome, seita);
    const partes = [];
    if (tier === "forte") {
        partes.push("encontra-se fortemente dignificado na raiz natal, dispondo de recursos próprios para entregar resultados amplos e consistentes");
    } else if (tier === "debil") {
        partes.push("opera em terreno mais exigente na raiz natal, pedindo preparo, paciência e apoio de boas alianças para amadurecer seus frutos");
    } else {
        partes.push("atua em condição equilibrada na raiz natal, respondendo com fidelidade ao esforço constante e às escolhas conscientes");
    }
    if (emSeita === true) partes.push("favorecido por pertencer à seita da carta");
    else if (emSeita === false) partes.push("atuando fora de seita e pedindo medida nas decisões");
    if (p.retrograde) partes.push("com movimento retrógrado que convida a revisar passos antes de concluir compromissos");
    return partes.join(", ");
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
        const regCond = describeNatalPlanetCondition(regP, seita);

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
            texto: `${textoBase} Cai em ${signObj.nome} na Casa ${house} (${ht.curto}). Pela Regra de Ouro tradicional, seu dispositor é ${signObj.regente} em ${regSigno} na Casa ${regCasa} (${htReg.curto}), que ${regCond}.`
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
            if (reg7Planet && profLotSignIdx === reg7Planet.signIndex) hits.push(`Profecção do Lote encontra ${regCasa7}, regente da Casa 7 natal (${reg7Planet.signo})`);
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
        return `${dNome} (${quais}) em ${dp?.signo || ""} C.${dp?.house || "—"}`;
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
        abertura: "Este conteúdo foi elaborado por Pégasus com base nos fundamentos da Astrologia Clássica, sobretudo na tradição árabe e medieval (ʿIlm Aḥkām al-Nujūm — a Ciência dos Juízos das Estrelas). Inspirado no legado deixado por grandes mestres como Al-Bīrūnī, Abū Maʿshar, Māshāʾallāh, Al-Khayyāṭ, Sahl ibn Bishr e Ibn Ezra, este relatório resgata uma ferramenta atemporal, estruturada e voltada para a compreensão clara e prática da sua trajetória.",
        paraQueServe: "Na visão clássica, o céu no instante exato do nascimento não impõe um destino rígido, mas funciona como uma bússola e uma carta náutica. Ele revela as inclinações do seu temperamento, os talentos que fluem com naturalidade, as áreas da vida que pedem mais paciência e os ciclos de tempo em que cada tema ganha destaque. Conhecer a própria carta é aprender a navegar com mais lucidez: aproveitar os ventos favoráveis e conduzir com prudência as travessias mais exigentes.",
        abordado: "A leitura percorre a natividade em camadas complementares: os Pilares Estruturais, os Sete Planetas Clássicos e os Nodos Lunares, as Doze Casas com seus regentes, as Estrelas Fixas com precessão calculada para o ano do nascimento, as Partes Árabes, Aspectos e Recepção, Relacionamentos, Carreira e Raízes, Corpo Físico e Saúde, Mansão Lunar, Daemon, Duodécimas, Firdaria, Retornos Planetários, Profecções, Revolução Solar, Direções e Trânsitos.",
        encerramento: `Cada seção a seguir foi estruturada para traduzir os testemunhos técnicos do céu de nascimento de ${nome} em orientação clara, objetiva e aplicável às decisões concretas do cotidiano.`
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
        }
    };

    // Aberturas didáticas dos capítulos
    if (calculo.chapterIntros) {
        calculo.chapterIntros.cap1 = `Antes de analisar cada planeta ou área específica da sua vida, a astrologia tradicional observa a arquitetura geral do céu no momento em que você nasceu. Pense no mapa natal como uma casa: antes de olhar cada cômodo, avaliamos a solidez das fundações, a iluminação natural e quem administra o conjunto. Nesta etapa, investigamos os pilares que sustentam a história de ${nome}.`;
        calculo.chapterIntros.cap2 = "Na astrologia tradicional, três pontos formam o núcleo central da sua identidade: o Ascendente mostra como você se posiciona e abre caminhos no mundo; o Sol revela o seu propósito, a busca por reconhecimento e a direção da sua vontade; e a Lua governa o ritmo cotidiano, a memória emocional e o que traz segurança para o dia a dia.";
        calculo.chapterIntros.cap3 = "Depois de compreender o núcleo central da carta, passamos para os três planetas que executam as tarefas práticas do cotidiano: Mercúrio mostra como você raciocina, aprende e negocia; Vênus revela como você cria laços, busca harmonia e cultiva o que tem valor; e Marte indica onde você coloca sua energia, defende limites e enfrenta desafios.";
        calculo.chapterIntros.cap4 = "Os dois planetas mais lentos da tradição clássica organizam os grandes ciclos de amadurecimento da vida: Júpiter aponta onde você encontra oportunidades de crescimento, sabedoria e proteção; Saturno mostra onde a vida exige paciência, método e construção de longo prazo. Somados a eles, os Nodos Lunares indicam as áreas de maior expansão e os pontos que pedem equilíbrio e desapego.";
        calculo.chapterIntros.cap5 = "Se os planetas são os atores do mapa natal, as doze casas são os palcos onde a história realmente acontece. Utilizamos o sistema de Signos Inteiros: cada signo ocupa uma casa completa, definindo o clima daquele setor. Para interpretar cada casa com clareza, observamos o signo que abre a porta, onde trabalha o seu regente e se há planetas presentes dentro dela.";
        calculo.chapterIntros.cap6 = "Até aqui, analisamos cada planeta e casa individualmente. Agora, observamos como os planetas conversam entre si por meio dos Aspectos (Conjunção = fusão; Sextil = cooperação por iniciativa; Quadratura = desafio produtivo; Trígono = fluxo natural; Oposição = busca por equilíbrio). Mais importante que o ângulo é a Recepção — quando um planeta está hospedado no signo governado pelo outro, criando acordo e ajuda mútua mesmo em aspectos exigentes.";
        calculo.chapterIntros.cap7 = "Reunimos agora os testemunhos das casas, regentes, Lotes Árabes e Duodécimas para responder aos três pilares mais concretos da vida: parcerias, vocação e raízes familiares.";
        calculo.chapterIntros.cap8 = "Na tradição árabe, o corpo físico é o instrumento por meio do qual agimos no mundo. Conhecer sua constituição natural permite respeitar o ritmo do organismo e adotar hábitos preventivos antes que o desgaste apareça.";
        calculo.chapterIntros.cap9 = "Além das camadas visíveis do mapa, a tradição árabe preserva três ferramentas de precisão para enxergar as entrelinhas da natividade: a Mansão Lunar (hábitos naturais), a Natureza Perfeita / Daemon (bússola interior ligada ao Almuten) e as Duodécimas Partes (nuances secundárias de cada astro).";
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

    // Lote da Fortuna
    const fort = calculo.partes?.[0];
    if (fort) {
        const regF = calculo.planetas[fort.regente];
        const lFort = getLayer(fort.signo);
        const emAversao = [2, 6, 8, 12].includes(fort.house);
        const fraseTest = emAversao
            ? "Por cair em uma casa sem aspecto direto ao Ascendente, os ganhos tendem a chegar pelo esforço contínuo e pela boa organização, mais do que pelo acaso."
            : "Por formar aspecto direto com o Ascendente, facilita transformar iniciativas pessoais em resultados materiais concretos.";
        fort.texto = `O Lote da Fortuna (Sahm al-Saʿāda) combina Sol, Lua e Ascendente como uma bússola material. No seu mapa, está em ${fort.formatado} na Casa ${fort.house}, sob o governo de ${fort.regente} (Casa ${regF?.house || 1} em ${regF?.signo || ""}). Na prática, a prosperidade e o bem-estar físico fluem melhor quando ${HOUSE_THEMES[fort.house].curto} são conduzidos com ${lFort.habilidade_pratica} e integrados aos temas de ${HOUSE_THEMES[regF?.house || 1].curto}. ${fraseTest}`;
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
        ? `Para saber para onde o leme da sua vida aponta, observamos o regente desse signo: <strong>${regNome}</strong>, que reside na própria <strong>Casa 1</strong> em <strong>${regP.signo}</strong>. Essa posição fortalece a autonomia pessoal e mostra que você constrói o seu rumo pelas próprias mãos, agindo com <strong>${lReg.habilidade_pratica}</strong>.`
        : `Para saber para onde o leme da sua vida aponta, observamos o regente desse signo: <strong>${regNome}</strong>, posicionado em <strong>${regP.signo}</strong> na <strong>Casa ${regHouse}</strong>. Na prática, sua energia vital e suas escolhas mais decisivas convergem naturalmente para os temas de <strong>${htReg.longo}</strong>, conduzidos com <strong>${lReg.habilidade_pratica}</strong>.`;

    return `<p>${p1}</p><p style="margin-top:10px;">${p2}</p>`;
}

/* ==========================================================================
   CAPÍTULOS 2, 3 E 4 — OS 7 PLANETAS (TEMPLATE EM 4 BLOCOS SEM REPETIÇÃO)
   ========================================================================== */
function buildPlanetSignAndHouseProse(p, calculo) {
    const lSign = getLayer(p.signo);
    const ht = HOUSE_THEMES[p.house] || HOUSE_THEMES[1];
    const dispNome = SIGNS[p.signIndex]?.regente || p.nome;
    const dispP = calculo.planetas[dispNome];
    const htDisp = HOUSE_THEMES[dispP?.house || 1];

    const papel = `<p><strong>O Papel deste Astro:</strong> ${PLANET_MODERN_ROLE[p.nome]}</p>`;

    const atuacao = `<p><strong>Como atua no seu mapa:</strong> Posicionado em <strong>${p.signo}</strong>, ${p.nome} expressa essa função ao <strong>${lSign.expressao_verbo}</strong>. Como ocupa a <strong>Casa ${p.house}</strong>, ele direciona essa energia diretamente para <strong>${ht.longo}</strong>. No dia a dia, você conquista os melhores resultados neste setor quando age com <strong>${lSign.habilidade_pratica}</strong>.</p>`;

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
    if (p.solarCondition && p.solarCondition !== "Livre") conds.push(`<strong>${p.solarCondition}</strong>, pedindo atuação mais reservada e paciência`);
    if (p.pitted) conds.push("<strong>Grau Poço (al-Ḥufar)</strong>, beneficiando-se de planejamento prévio e boas alianças");

    const investigacao = `<p style="margin-top:8px;"><strong>A Investigação das Condições:</strong> Neste mapa, ${p.nome} opera com ${conds.join("; ")}.</p>`;

    const cadeia = dispNome === p.nome
        ? `<p style="margin-top:8px;"><strong>A Cadeia de Apoio:</strong> Por estar em seu próprio domicílio (${p.signo}), ${p.nome} não depende de terceiros para entregar suas promessas na Casa ${p.house}.</p>`
        : `<p style="margin-top:8px;"><strong>A Cadeia de Apoio:</strong> Como ${p.signo} é governado por <strong>${dispNome}</strong> (situado na <strong>Casa ${dispP?.house || 1}</strong> em ${dispP?.signo || ""}), o sucesso das iniciativas da Casa ${p.house} fortalece-se quando você integra esse setor aos temas de <strong>${htDisp.curto}</strong>.</p>`;

    return {
        textoSigno: papel,
        textoCasa: `${atuacao}${investigacao}${cadeia}`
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
function buildTwelveHousesProse(calculo) {
    const ascSignIdx = Math.floor(norm360(calculo.angulos.asc.lon) / 30);
    const seita = calculo.seita || "Diurna";
    const todasCasas = [];
    const extrairGrau = (fmt) => (String(fmt || "").match(/\d{1,2}°\d{2}'/) || [""])[0];

    const classifExplain = {
        Angular: "Por ser uma casa angular, é um dos quatro pilares de maior força e visibilidade do mapa: os assuntos deste setor têm impacto direto, rápido e concreto na sua biografia.",
        Sucedente: "Por ser uma casa sucedente, representa uma área de sustentação e amadurecimento gradual: os resultados não costumam ser imediatos, mas tornam-se sólidos e duradouros com constância.",
        Cadente: "Por ser uma casa cadente, atua de maneira mais adaptável, mental ou nos bastidores: seus frutos dependem de aprendizado contínuo, flexibilidade e organização silenciosa."
    };

    for (let h = 1; h <= 12; h++) {
        const signIdx = (ascSignIdx + h - 1) % 12;
        const signObj = SIGNS[signIdx];
        const glyph = SIGN_GLYPHS_PROSE[signIdx] || "";
        const lCasa = getLayer(signObj.nome);
        const ht = HOUSE_THEMES[h];
        const regNome = signObj.regente;
        const regP = calculo.planetas[regNome];
        const regHouse = regP?.house || 1;
        const regHouseAlc = regP?.houseAlcabitius || regHouse;
        const regSign = regP?.signo || signObj.nome;
        const lReg = getLayer(regSign);
        const htReg = HOUSE_THEMES[regHouse] || HOUSE_THEMES[1];
        const regTipoCasa = classifyHouseType(regHouseAlc);
        const ocupantes = Object.values(calculo.planetas || {}).filter((p) => p.house === h);

        const grauAngulo = h === 1 ? extrairGrau(calculo.angulos.asc?.formatado)
            : h === 4 ? extrairGrau(calculo.angulos.ic?.formatado)
                : h === 7 ? extrairGrau(calculo.angulos.dsc?.formatado)
                    : h === 10 ? extrairGrau(calculo.angulos.mc?.formatado) : "";

        const subtitulo = `Signo: ${signObj.nome} (${glyph})${grauAngulo ? ` em ${grauAngulo}` : ""} • Regente: ${regNome} (na Casa ${regHouse}${regHouseAlc !== regHouse ? ` · C.${regHouseAlc} Alc.` : ""}) • ${ht.classif}`;

        const ato1 = `<p><strong>O que este setor governa:</strong> ${ht.definicao} ${classifExplain[ht.classif] || ""}</p>`;

        const ato2 = `<p style="margin-top:8px;"><strong>A postura natural e o clima do signo:</strong> Com <strong>${signObj.nome}</strong> (${lCasa.elem} · ${lCasa.mod}) abrindo esta casa, a sua maneira espontânea de lidar com ${ht.curto} é marcada por <strong>${lCasa.estilo_acao}</strong>. Na prática, você busca preservar <strong>${lCasa.valor_central}</strong> neste campo e sente maior segurança quando consegue ${lCasa.expressao_verbo}. O ponto de atenção aqui é cuidar para que <strong>${lCasa.excesso_negativo}</strong> não atrapalhe o andamento natural das situações.</p>`;

        const regCondTxt = regP ? describeNatalPlanetCondition(regP, seita) : "opera em ritmo estável";
        let ondeRegente = "";
        if (regHouse === h) {
            ondeRegente = `O grande destaque é que o administrador desta área — <strong>${regNome}</strong> — encontra-se hospedado dentro da própria Casa ${h} em <strong>${regSign}</strong>, onde ${regCondTxt}. Na leitura tradicional, ter o regente "em casa" confere autonomia direta: os acontecimentos ligados a ${ht.curto} respondem com clareza às suas próprias escolhas, sem depender excessivamente de fatores externos.`;
        } else if (regTipoCasa === "angular") {
            ondeRegente = `O administrador desta área é <strong>${regNome}</strong>, posicionado em <strong>${regSign}</strong> na <strong>Casa ${regHouse}</strong>${regHouseAlc !== regHouse ? ` (Casa ${regHouseAlc} em Alcabitius)` : ""} — posição angular de forte capacidade executiva —, onde ${regCondTxt}. Isso cria uma ponte muito ativa entre ${ht.curto} e os temas de <strong>${htReg.longo}</strong>: na prática, você movimenta a Casa ${h} ao ${lReg.expressao_verbo} no terreno da Casa ${regHouse}.`;
        } else if (regTipoCasa === "sucedente") {
            ondeRegente = `O administrador desta área é <strong>${regNome}</strong>, posicionado em <strong>${regSign}</strong> na <strong>Casa ${regHouse}</strong>${regHouseAlc !== regHouse ? ` (Casa ${regHouseAlc} em Alcabitius)` : ""} — posição sucedente de construção progressiva —, onde ${regCondTxt}. Isso mostra que os frutos ligados a ${ht.curto} amadurecem passo a passo, ganhando estabilidade à medida que você cultiva <strong>${htReg.longo}</strong> ao ${lReg.expressao_verbo}.`;
        } else {
            ondeRegente = `O administrador desta área é <strong>${regNome}</strong>, posicionado em <strong>${regSign}</strong> na <strong>Casa ${regHouse}</strong>${regHouseAlc !== regHouse ? ` (Casa ${regHouseAlc} em Alcabitius)` : ""} — posição cadente, mais voltada à preparação e ao aprendizado —, onde ${regCondTxt}. Os temas de ${ht.curto} desenvolvem-se melhor quando você estuda o cenário com calma e integra esta área a <strong>${htReg.longo}</strong> ao ${lReg.expressao_verbo}.`;
        }

        let ocupHtml = "";
        if (ocupantes.length) {
            const detalhesOcup = ocupantes.map((op) => {
                const lOp = getLayer(op.signo);
                return `<strong>${op.nome}</strong> (${op.formatado}, ${op.dignidades.join(", ")}), que traz ${PLANET_SHORT_ROLE[op.nome]} e atua com ${lOp.habilidade_pratica}`;
            }).join("; e ");
            ocupHtml = `<p style="margin-top:8px;"><strong>Planetas presentes nesta casa:</strong> A ocupação desta casa por ${detalhesOcup} coloca <strong>${ht.curto}</strong> em forte evidência cotidiana. Sempre que um planeta reside em uma casa, aquele assunto deixa de ser secundário e passa a exigir participação ativa e consciente ao longo da vida.</p>`;
        } else {
            ocupHtml = `<p style="margin-top:8px;"><strong>Dinâmica da casa (sem planetas residentes):</strong> Não há planetas ocupando diretamente esta casa no nascimento. Na astrologia clássica, isso não significa falta de acontecimentos: indica apenas que o setor flui de maneira mais limpa e direta através da condição de <strong>${regNome}</strong> e dos períodos de tempo (profecções e trânsitos) que ativarem <strong>${signObj.nome}</strong>.</p>`;
        }

        const chavePratica = regHouse === h
            ? `<p style="margin-top:8px;"><strong>Chave Prática:</strong> Confie na sua condução pessoal neste setor. Mantendo <strong>${lCasa.habilidade_pratica}</strong> e evitando ${lCasa.excesso_negativo}, você transforma a Casa ${h} em uma fonte consistente de resultados.</p>`
            : `<p style="margin-top:8px;"><strong>Chave Prática:</strong> Sempre que quiser destravar, proteger ou expandir ${ht.curto}, olhe para a Casa ${regHouse} (${htReg.curto}): é aplicando <strong>${lReg.habilidade_pratica}</strong> nesse setor que você fortalece o regente ${regNome} e colhe retornos reais na Casa ${h}.</p>`;

        todasCasas.push({
            numero: h,
            titulo: ht.titulo,
            classificacao: ht.classif,
            subtitulo,
            leitura: `${ato1}${ato2}<p style="margin-top:8px;"><strong>Onde o regente trabalha e sua força real:</strong> ${ondeRegente}</p>${ocupHtml}${chavePratica}`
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

    const contextoGeral = `Observando o mapa natal de ${nome} como um organismo integrado, a arquitetura da vida apoia-se em uma carta de seita ${seita.toLowerCase()} e temperamento ${tempPrincipal}, o que define o seu ritmo natural de reação, descanso e tomada de decisão. Com ${ascSign} subindo no Ascendente, você se apresenta ao mundo com ${lAsc.estilo_acao}, guiado por ${lAsc.valor_central}. Dois comandantes dão a direção principal dessa jornada: o regente do Ascendente (${regAscNome}, atuando na Casa ${regAsc?.house || 1} em ${regAsc?.signo || ascSign}, voltado para ${htRegAsc.curto}) e o Almuten Figuris (${almNome}, líder com ${almPts} pontos na Casa ${almP?.house || 1} em ${almP?.signo || ascSign}, focado em ${htAlm.curto}). Na prática, quando você alinha o seu temperamento natural às metas desses dois setores, a vida ganha coerência, fluidez e senso de direção.`;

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

    const temasENodos = `A distribuição dos planetas revela onde a história da sua vida concentra mais energia: a Casa ${casaFocoNum} em ${casaFocoSigno} (${HOUSE_THEMES[casaFocoNum].longo}) reúne ${qtdCasaFoco > 1 ? `${qtdCasaFoco} planetas` : "o foco principal"}, indicando que muitas escolhas importantes orbitam esse campo.${angTxt} Em paralelo, o eixo dos Nodos Lunares atua como bússola de crescimento: o Nodo Norte na Casa ${nnCasa} funciona como uma porta de expansão em ${HOUSE_THEMES[nnCasa].longo}, enquanto o Nodo Sul na Casa ${nsCasa} convida à sobriedade e ao desapego de excessos em ${HOUSE_THEMES[nsCasa].longo}, ensinando você a aproveitar sua bagagem sem ficar preso a padrões repetitivos.${estrelaFrase}`;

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
function enrichChapter6AspectsProse(calculo) {
    if (!Array.isArray(calculo.aspectosDetalhados)) return;
    const isDiurna = (calculo.seita || "Diurna") === "Diurna";

    const describeReceptionDetail = (a, p1Obj, p2Obj) => {
        if (!p1Obj || !p2Obj) return "";
        const r1 = getDignityRulersAt(p1Obj.lon, isDiurna);
        const r2 = getDignityRulersAt(p2Obj.lon, isDiurna);

        const p1InP2Dom = r1.domicilio === p2Obj.nome;
        const p1InP2Ex = r1.exaltacao === p2Obj.nome;
        const p2InP1Dom = r2.domicilio === p1Obj.nome;
        const p2InP1Ex = r2.exaltacao === p1Obj.nome;

        const p1HostedByP2 = p1InP2Dom ? "Domicílio" : p1InP2Ex ? "Exaltação" : null;
        const p2HostedByP1 = p2InP1Dom ? "Domicílio" : p2InP1Ex ? "Exaltação" : null;

        if (p1HostedByP2 && p2HostedByP1) {
            return ` Há aqui uma <strong>Recepção Mútua</strong> (${p1Obj.nome} hospedado no ${p1HostedByP2} de ${p2Obj.nome}, e ${p2Obj.nome} no ${p2HostedByP1} de ${p1Obj.nome}): na metáfora clássica, cada planeta recebe o outro em sua própria casa com boa vontade e recursos, garantindo cooperação real e capacidade de resolver impasses.`;
        }
        if (p1HostedByP2) {
            return ` Este diálogo conta com <strong>Recepção</strong> de ${p2Obj.nome} para ${p1Obj.nome} (por ${p1HostedByP2}): como ${p1Obj.nome} está no território governado por ${p2Obj.nome}, ${p2Obj.nome} atua como anfitrião disposto a acolher e sustentar as iniciativas de ${p1Obj.nome}.`;
        }
        if (p2HostedByP1) {
            return ` Este diálogo conta com <strong>Recepção</strong> de ${p1Obj.nome} para ${p2Obj.nome} (por ${p2HostedByP1}): como ${p2Obj.nome} está no território governado por ${p1Obj.nome}, ${p1Obj.nome} oferece apoio e estrutura para que ${p2Obj.nome} cumpra seu papel com mais fluidez.`;
        }
        if (a.recepcao) {
            return " Este contato é fortalecido por <strong>Recepção</strong> clássica (acolhimento por dignidade essencial), o que suaviza eventuais atritos e favorece acordos construtivos entre os dois setores.";
        }
        return "";
    };

    calculo.aspectosDetalhados = calculo.aspectosDetalhados.map((a) => {
        const info1 = getPointInfo(a.p1, calculo);
        const info2 = getPointInfo(a.p2, calculo);
        const p1Obj = calculo.planetas?.[a.p1] || null;
        const p2Obj = calculo.planetas?.[a.p2] || null;
        const ht1 = HOUSE_THEMES[info1.house] || HOUSE_THEMES[1];
        const ht2 = HOUSE_THEMES[info2.house] || HOUSE_THEMES[1];
        const l1 = getLayer(info1.signo);
        const l2 = getLayer(info2.signo);
        const glyph = ASPECT_GLYPHS_PROSE[a.aspecto] || "";
        const orbNum = Number(a.orb || 0);
        const orbStr = `${orbNum.toFixed(2)}°`;

        const partilTxt = orbNum <= 1.0
            ? " Por ser um aspecto <strong>partil</strong> (orbe inferior a 1°), essa conexão é uma das assinaturas mais nítidas e constantes da sua carta."
            : orbNum <= 3.0
                ? " Com orbe estreito (até 3°), sua influência é percebida com facilidade nos momentos-chave da vida."
                : "";

        const movTxt = a.applying === true
            ? " Como está em <em>aplicação</em> (os astros se aproximam do grau exato), esse tema tende a ganhar força e clareza à medida que você amadurece."
            : a.applying === false
                ? " Por estar em <em>separação</em>, atua como uma habilidade ou padrão já enraizado desde cedo, servindo de pano de fundo para suas escolhas."
                : "";

        const recDetail = describeReceptionDetail(a, p1Obj, p2Obj);
        const envolveMalefico = MALEFICOS.includes(info1.nome) || MALEFICOS.includes(info2.nome);
        const envolveBenefico = BENEFICOS.includes(info1.nome) || BENEFICOS.includes(info2.nome);

        let texto = "";
        if (a.aspecto === "Conjunção") {
            const din = envolveMalefico && !envolveBenefico
                ? "Por reunir energia intensa e exigente no mesmo grau, este encontro não aceita passividade: recompensa fortemente quem age com autodomínio, foco e disciplina prática."
                : envolveBenefico
                    ? "A presença de um benéfico nesta união traz proteção, carisma e maior facilidade para colher resultados positivos quando você se posiciona com clareza."
                    : "Essa fusão concentra atenção, talento e visibilidade direta neste setor, fazendo com que ambos os temas caminhem sempre de mãos dadas.";
            texto = `Na <strong>Conjunção</strong>, ${info1.nome} (${info1.foco}) e ${info2.nome} (${info2.foco}) unem forças no signo de ${info1.signo} dentro da Casa ${info1.house}, misturando suas agendas diretamente em torno de <strong>${ht1.longo}</strong>. ${din}${recDetail}${movTxt} Na prática, você aproveita melhor essa concentração de energia ao cultivar ${l1.habilidade_pratica}.`;
        } else if (a.aspecto === "Trígono") {
            const din = envolveBenefico
                ? "Com um benéfico participando do trígono, trata-se de um dos fluxos mais protetores do mapa, trazendo recuperação rápida e portas abertas."
                : "Mesmo sem esforço excessivo, essas duas áreas se apoiam com naturalidade, permitindo que um avanço de um lado gere retorno do outro.";
            texto = `O <strong>Trígono</strong> estabelece um diálogo fluido e harmônico entre ${info1.nome} na Casa ${info1.house} (${ht1.curto}) e ${info2.nome} na Casa ${info2.house} (${ht2.curto}). Na prática, ${info1.foco} e ${info2.foco} cooperam sem atrito: o que você constrói com ${l1.habilidade_pratica} na Casa ${info1.house} fortalece diretamente a Casa ${info2.house}. ${din}${recDetail}${movTxt}`;
        } else if (a.aspecto === "Sextil") {
            texto = `O <strong>Sextil</strong> representa uma ponte de cooperação e oportunidade entre ${info1.nome} na Casa ${info1.house} (${ht1.curto}) e ${info2.nome} na Casa ${info2.house} (${ht2.curto}). Diferente do trígono, o sextil pede um passo ativo da sua parte: sempre que você toma a iniciativa ligando ${info1.foco} a ${info2.foco}, surgem acordos úteis, bons contatos e soluções inteligentes.${recDetail}${movTxt} Vale investir deliberadamente nessa parceria usando ${l1.habilidade_pratica} e ${l2.habilidade_pratica}.`;
        } else if (a.aspecto === "Quadratura") {
            const veredito = recDetail
                ? `${recDetail} Assim, apesar de cobrar esforço firme, o atrito inicial transforma-se em conquista sólida e amadurecimento real.`
                : ` Sem recepção direta entre os astros, o segredo é evitar decisões por impulso e organizar bem o tempo, impedindo que a cobrança de ${ht1.curto} atropele ${ht2.curto}.`;
            texto = `A <strong>Quadratura</strong> cria uma tensão dinâmica e produtiva entre ${info1.nome} na Casa ${info1.house} (${ht1.curto}) e ${info2.nome} na Casa ${info2.house} (${ht2.curto}). Na astrologia clássica, a quadratura tira você da zona de conforto e gera movimento concreto: os dois setores disputam prioridade e exigem ajustes práticos entre ${info1.foco} e ${info2.foco}.${veredito}${movTxt}`;
        } else {
            const veredito = recDetail
                ? `${recDetail} Essa boa vontade mútua permite transformar contrastes aparentes em complementaridade madura.`
                : ` Sem recepção direta, a chave prática é cultivar equilíbrio e diálogo consciente, evitando oscilar de um extremo ao outro entre ${ht1.curto} e ${ht2.curto}.`;
            texto = `A <strong>Oposição</strong> coloca ${info1.nome} na Casa ${info1.house} (${ht1.curto}) e ${info2.nome} na Casa ${info2.house} (${ht2.curto}) frente a frente, criando um eixo de polaridade que frequentemente se manifesta por meio de outras pessoas, escolhas decisivas ou negociações abertas. O aprendizado está em integrar ${info1.foco} e ${info2.foco} sem anular nenhum dos lados.${veredito}${movTxt}`;
        }

        return {
            ...a,
            tituloLinha1: `${info1.nome} em ${info1.signo}, Casa ${info1.house} ${glyph} ${info2.nome} em ${info2.signo}, Casa ${info2.house} · Orbe ${orbStr}`,
            tituloLinha2: `${a.aspecto}${a.recepcao ? " com Recepção" : ""}${orbNum <= 1.0 ? " · Partil" : ""}`,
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
                resultados.push({
                    tipo: "Translação de Luz",
                    titulo: `Translação de Luz por ${p.nome} na Casa ${cP}`,
                    texto: `${p.nome} atua como ponte entre ${s.alvo} (Casa ${cA}) e ${ap.alvo} (Casa ${cB}), transportando a influência de um ao outro por meio dos temas da Casa ${cP} (${HOUSE_THEMES[cP].curto}).`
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
                        resultados.push({
                            tipo: "Coleção de Luz",
                            titulo: `Coleção de Luz por ${col.nome} na Casa ${cC}`,
                            texto: `${a1.planeta} (Casa ${c1}) e ${a2.planeta} (Casa ${c2}), que não se enxergam diretamente, enviam seus aspectos a ${col.nome}, que reúne e organiza os interesses de ambos através da Casa ${cC} (${HOUSE_THEMES[cC].curto}).`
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

    const describePlanetCondition = (p) => {
        if (!p) return "em condição equilibrada";
        const digs = (p.dignidades || []).join(", ");
        let ess = "atuando de modo peregrino, o que indica que seus frutos dependem sobretudo de escolhas conscientes e contexto";
        if (digs.includes("Domicílio") || digs.includes("Exaltação")) {
            ess = `com forte dignidade essencial (${digs}), o que lhe confere autonomia, clareza e boa capacidade de realização`;
        } else if (digs.includes("Exílio") || digs.includes("Queda")) {
            ess = `em posição exigente (${digs}), pedindo mais paciência, discernimento e amadurecimento prático`;
        } else if (digs.includes("Triplicidade") || digs.includes("Termo") || digs.includes("Face")) {
            ess = `com apoio essencial moderado (${digs}), capaz de gerar bons resultados quando bem cultivado`;
        }
        const casaAlc = p.houseAlcabitius || p.house;
        const forcaCasa = [1, 4, 7, 10].includes(casaAlc)
            ? "em casa angular (alta visibilidade e força concreta de ação)"
            : [2, 5, 8, 11].includes(casaAlc)
                ? "em casa sucedente (construção gradual e duradoura)"
                : "em casa cadente (atuação mais reservada, reflexiva ou de bastidores)";
        const extra = p.retrograde ? ", além de estar retrógrado, convidando a revisões cuidadosas antes de decisões definitivas" : "";
        return `${ess}, posicionado ${forcaCasa}${extra}`;
    };

    /* ----------------------------------------------------------------------
       1. RELACIONAMENTOS E PARCERIAS
       ---------------------------------------------------------------------- */
    const erosTxt = loteEros
        ? ` No plano da atração espontânea, o Lote de Eros em ${loteEros.formatado} na Casa ${loteEros.house} (sob o governo de ${loteEros.regente} na Casa ${loteEros.regenteCasa}) mostra que a faísca afetiva e o encantamento tendem a despertar em ambientes ligados a ${HOUSE_THEMES[loteEros.house].curto}.`
        : "";

    const relIntro = `Com ${ascSign} no Ascendente, a Sétima Casa — o setor que representa o outro, o casamento e as alianças duradouras — abre-se em ${dscSign}, governada por ${regDscNome} na Casa ${regDsc.house} em ${regDsc.signo}. Na prática, isso significa que você busca parcerias construídas sobre ${lDsc.estilo_acao}, valorizando ${lDsc.valor_central}. Como o regente da Casa 7 atua a partir da Casa ${regDsc.house}, os encontros mais significativos da sua trajetória costumam cruzar diretamente os temas de ${HOUSE_THEMES[regDsc.house].curto}.${erosTxt}`;

    const ocup7 = Object.values(calculo.planetas || {}).filter((p) => p.house === 7);
    const ocup7Perfil = ocup7.length
        ? ` A presença direta de ${ocup7.map((p) => `${p.nome} em ${p.signo}`).join(" e ")} na Casa 7 dá ainda mais peso à vida a dois, fazendo com que o relacionamento ocupe um lugar central na sua rotina e nas suas escolhas de vida.`
        : ` Sem planetas ocupando diretamente a Casa 7, a dinâmica das parcerias é conduzida de forma clara pelo estado de ${regDscNome} e pelos significadores naturais do afeto, sem ruídos excessivos.`;

    const perfilBase = `Ter a Casa 7 em ${dscSign} revela uma inclinação natural para se conectar com ${PARTNER_SIGN_PROFILE[dscSign]}. Em vez de relações superficiais, esse posicionamento pede um par que traga ${lDsc.valor_central} para o cotidiano. A posição de ${regDscNome} em ${regDsc.signo} — ${describePlanetCondition(regDsc)} — acrescenta ${lRegDsc.habilidade_pratica} ao jeito de ser da pessoa com quem você constrói vida em comum.${ocup7Perfil} Na prática do dia a dia, o vínculo ganha estabilidade e profundidade por meio de ${PARTNER_HOUSE_STRENGTHENING[regDsc.house]}, mostrando que o amor amadurece quando ambos compartilham objetivos concretos nessa esfera.`;

    let perfilSexo = "";
    if (isFem) {
        const comp = getAspectBetweenSigns(sol.signIndex, marte.signIndex);
        const relSM = ["trígono", "sextil", "conjunção"].includes(comp)
            ? "Como Sol e Marte dialogam em harmonia por signo, admiração pelo caráter e atração cotidiana tendem a caminhar na mesma direção, facilitando escolhas afetivas mais coerentes."
            : "Como Sol e Marte operam em registros diferentes, o que chama atenção à primeira vista pode ser distinto do que sustenta a convivência longa; a relação floresce quando química e respeito pelos mesmos valores caminham juntos.";
        perfilSexo = `Na leitura clássica para cartas femininas, dois planetas ajudam a detalhar esse retrato: o Sol em ${sol.signo} (Casa ${sol.house}) descreve a postura de caráter que desperta respeito e admiração, inclinada a ${PARTNER_SIGN_PROFILE[sol.signo]}; já Marte em ${marte.signo} (Casa ${marte.house}) traduz a energia de atração e iniciativa, voltada a ${PARTNER_SIGN_PROFILE[marte.signo]}. ${relSM}`;
    } else if (isMasc) {
        const comp = getAspectBetweenSigns(venus.signIndex, lua.signIndex);
        const relVL = ["trígono", "sextil", "conjunção"].includes(comp)
            ? "Como Vênus e Lua conversam de forma harmoniosa por signo, o encanto romântico e a paz doméstica tendem a se complementar com naturalidade, favorecendo vínculos leves e duradouros."
            : "Como Vênus e Lua operam em registros distintos, o que desperta o encantamento inicial pode exigir um ajuste consciente para se encaixar no ritmo da casa e da rotina; quando o casal une afinidade e cuidado diário, o laço torna-se muito sólido.";
        perfilSexo = `Na leitura clássica para cartas masculinas, dois planetas complementam esse retrato: Vênus em ${venus.signo} (Casa ${venus.house}) mostra o tipo de encanto, afeto e admiração que desperta o interesse amoroso — voltado para ${PARTNER_SIGN_PROFILE[venus.signo]} —, enquanto a Lua em ${lua.signo} (Casa ${lua.house}) revela com quem o coração encontra acolhimento e paz na vida doméstica, apontando para ${PARTNER_SIGN_PROFILE[lua.signo]}. ${relVL}`;
    } else {
        perfilSexo = `Complementando a Casa 7, Vênus em ${venus.signo} (Casa ${venus.house}) revela a maneira como você demonstra afeto e o tipo de harmonia que busca — inclinado a ${PARTNER_SIGN_PROFILE[venus.signo]} —, enquanto a Lua em ${lua.signo} (Casa ${lua.house}) indica que o conforto emocional no dia a dia floresce ao lado de ${PARTNER_SIGN_PROFILE[lua.signo]}.`;
    }

    let blocoLoteCas = "";
    if (loteCasPrincipal) {
        const regLote = loteCasPrincipal.regente;
        const regLoteCasa = loteCasPrincipal.regenteCasa;
        const valensTxt = loteCasValens && loteCasValens.nome !== loteCasPrincipal.nome
            ? ` Em confirmação complementar, o Lote do Casamento de Valens ocupa ${loteCasValens.formatado} na Casa ${loteCasValens.house} (dispositor ${loteCasValens.regente} na Casa ${loteCasValens.regenteCasa}), reforçando a importância de escolhas maduras e consistentes.`
            : "";
        blocoLoteCas = ` Além dos planetas, o Lote de ${loteCasPrincipal.nome} em ${loteCasPrincipal.formatado} (Casa ${loteCasPrincipal.house}), regido por ${regLote} na Casa ${regLoteCasa}, mostra como o casal tende a resolver desacordos: as diferenças são superadas com mais facilidade por meio ${PLANET_CONFLICT_STYLE[regLote]}.${valensTxt}`;
    }

    const relacionamentos = `<p style="margin-top:6px;">${relIntro}</p><p style="margin-top:10px;"><strong>Perfil e Características da Parceria Amorosa:</strong> ${perfilBase}</p><p style="margin-top:8px;">${perfilSexo}${blocoLoteCas}</p>`;

    const retroNota = regDsc.retrograde
        ? " Como o regente da parceria está retrógrado, o amadurecimento afetivo pede calma, paciência e tempo real de convivência para consolidar confiança antes de passos definitivos — o que evita escolhas apressadas."
        : " Com o regente da Casa 7 em movimento direto, os aprendizados afetivos tendem a avançar de forma objetiva sempre que há clareza de intenções.";

    const relacionamentosGuia = `<strong>Potencial, Desafio e Propósito na Parceria:</strong> O maior potencial da sua vida amorosa está em construir uma aliança verdadeira, leal e produtiva em torno de ${HOUSE_THEMES[regDsc.house].curto}, unindo o seu jeito natural de agir (${lAsc.valor_central}) à força complementar da Casa 7 (${lDsc.valor_central}). O principal desafio consiste em não cair no excesso de ${lDsc.excesso_negativo}, nem deixar que ${lAsc.excesso_negativo} crie distâncias silenciosas: a relação prospera quando existe transparência emocional, acordos claros e respeito mútuo ao espaço de cada um.${retroNota} Em última análise, o propósito da parceria no seu mapa é servir como espelho de crescimento: ensinar você a equilibrar autonomia pessoal com entrega madura, transformando o vínculo afetivo em uma base segura de companheirismo, apoio prático e evolução compartilhada.`;

    /* ----------------------------------------------------------------------
       2. MENTALIDADE, VOCAÇÃO E CARREIRA
       ---------------------------------------------------------------------- */
    const espCarreiraTxt = loteEspirito
        ? ` e o Lote do Espírito na Casa ${loteEspirito.house} em ${loteEspirito.signo} (que aponta para onde sua iniciativa consciente busca se realizar)`
        : "";
    const fortCarreiraTxt = loteFortuna
        ? ` Já o Lote da Fortuna na Casa ${loteFortuna.house} em ${loteFortuna.signo} mostra que o retorno financeiro e a estabilidade material ganham força quando você organiza bem os assuntos de ${HOUSE_THEMES[loteFortuna.house].curto}.`
        : "";

    const carIntro = `A Décima Casa (Meio do Céu) abre-se em ${mcSign}, governada por ${regMcNome} na Casa ${regMc.house} em ${regMc.signo}${espCarreiraTxt}. Na astrologia clássica, o Meio do Céu mostra como você constrói reputação e reconhecimento no mundo: no seu caso, você conquista respeito e credibilidade ao ${lMc.expressao_verbo}, valorizando ${lMc.valor_central}. Como ${regMcNome} atua na Casa ${regMc.house} — ${describePlanetCondition(regMc)} —, sua trajetória profissional tende a se entrelaçar diretamente com ${HOUSE_THEMES[regMc.house].curto}.${fortCarreiraTxt}`;

    const ocup10 = Object.values(calculo.planetas || {}).filter((p) => p.house === 10);
    const ocup10Car = ocup10.length
        ? ` A presença de ${ocup10.map((p) => `${p.nome} em ${p.signo}`).join(" e ")} na Casa 10 coloca sua carreira em evidência pública, trazendo protagonismo, responsabilidade visível e oportunidades de destaque quando você assume o comando do próprio trabalho.`
        : ` Sem planetas ocupando diretamente a Casa 10, sua ascensão profissional depende sobretudo da consistência de ${regMcNome} e da construção metódica da sua reputação ao longo do tempo.`;

    const aliancaVocacao = regMcNome === almNome
        ? `No seu mapa, ${regMcNome} acumula o governo da carreira e o posto de Almuten da Natividade (o planeta mais forte da carta). Essa convergência rara indica vocação muito bem definida para áreas ligadas a ${VOCATION_DOMAINS[regMcNome]}, onde seu talento natural encontra espaço direto para crescer.`
        : `A combinação entre ${regMcNome} como regente da carreira (${VOCATION_DOMAINS[regMcNome]}) e ${almNome} como Almuten da Natividade (${VOCATION_DOMAINS[almNome]}) revela um perfil versátil: você rende muito melhor quando une essas duas frentes em vez de se limitar a uma função rígida ou repetitiva.`;

    const mentalidadeTxt = `No plano intelectual, a mente tradicional é lida pelo diálogo entre Mercúrio e a Lua. Mercúrio em ${merc.signo} na Casa ${merc.house} (${describePlanetCondition(merc)}) mostra um raciocínio voltado para ${HOUSE_THEMES[merc.house].curto}, operando com ${lMerc.habilidade_pratica} e buscando ${lMerc.valor_central} nas análises e decisões. Em complemento, a Lua em ${lua.signo} na Casa ${lua.house} acrescenta memória prática e percepção sensível moldadas por ${lLua.estilo_acao}, ajudando você a ler pessoas e cenários com rapidez. O ponto de atenção na vida profissional é evitar ${lMc.excesso_negativo} ou ${lMerc.excesso_negativo}; ao unir método, constância e ${lRegMc.habilidade_pratica}, você constrói autoridade sólida e colhe reconhecimento duradouro.`;

    const carreira = `<p style="margin-top:6px;">${carIntro}</p><p style="margin-top:10px;"><strong>Vocação, Mentalidade e Natureza do Ofício:</strong> ${aliancaVocacao}${ocup10Car}</p><p style="margin-top:8px;">${mentalidadeTxt}</p>`;

    /* ----------------------------------------------------------------------
       3. QUESTÕES FAMILIARES E RAÍZES
       ---------------------------------------------------------------------- */
    const ocup4 = Object.values(calculo.planetas || {}).filter((p) => p.house === 4);
    const ocup4Raizes = ocup4.length
        ? ` A presença de ${ocup4.map((p) => `${p.nome} em ${p.signo}`).join(" e ")} na Casa 4 torna o ambiente familiar um espaço muito marcante na formação do seu caráter, nas decisões sobre moradia e na construção de patrimônio.`
        : ` Sem planetas ocupando diretamente a Casa 4, a história familiar e o clima do lar são conduzidos principalmente pela atuação de ${regIcNome} e pela condição da Lua.`;

    const raizIntro = `A Quarta Casa (Fundo do Céu) abre-se em ${icSign}, revelando que sua origem, a dinâmica familiar e o seu senso íntimo de pertencimento são marcados por ${ROOTS_SIGN_TONE[icSign]}. Governada por ${regIcNome} na Casa ${regIc.house} em ${regIc.signo} — ${describePlanetCondition(regIc)} —, essa base conecta a sua história doméstica e o patrimônio diretamente aos assuntos de ${HOUSE_THEMES[regIc.house].curto}.${ocup4Raizes} Na prática, isso mostra que o modo como você busca segurança interior reflete ${lIc.valor_central}, encontrando equilíbrio no lar quando cultiva ${lRegIc.habilidade_pratica}.`;

    const raizProfunda = `Na tradição clássica, a Casa 4 não fala apenas da infância e da família de origem, mas também da base emocional que você constrói para si e da serenidade que colhe na maturidade. Em seu mapa, a Lua em ${lua.signo} (Casa ${lua.house}) guarda as memórias afetivas mais profundas sob o tom de ${lLua.estilo_acao}, enquanto ${regIcNome} na Casa ${regIc.house} mostra que o amadurecimento pessoal passa por transformar experiências passadas em sabedoria prática aplicada a ${HOUSE_THEMES[regIc.house].curto}. O principal aprendizado familiar consiste em não repetir o excesso de ${lIc.excesso_negativo}, aprendendo a honrar o que houve de construtivo na sua origem sem carregar pesos que já não pertencem ao seu presente. Ao integrar a herança de ${regIcNome} com os recursos do seu Almuten ${almNome}, você conquista autonomia emocional, fortalece seu patrimônio com prudência e edifica um lar cada vez mais estável, livre e pacífico ao longo da vida.`;

    const raizes = `<p style="margin-top:6px;">${raizIntro}</p><p style="margin-top:10px;"><strong>Raízes, Memórias do Passado e Amadurecimento Pessoal:</strong> ${raizProfunda}</p>`;

    calculo.capitulo7 = { ...(calculo.capitulo7 || {}), relacionamentos, relacionamentosGuia, carreira, raizes };
}

/* ==========================================================================
   CAPÍTULO 9 — DUODÉCIMAS PARTES
   ========================================================================== */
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

        const nuance = duoSign.nome === pt.signo
            ? `Reforça a natureza pura de ${pt.signo} com ${lDuo.habilidade_pratica}, ligando-se a ${htReg.curto} na Casa ${regP?.house}.`
            : `Traz uma camada discreta de ${duoSign.nome} (${lDuo.habilidade_pratica}), conectando este ponto a ${htReg.curto} na Casa ${regP?.house} via ${duoSign.regente}.`;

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
            return `Abertura sob governo exclusivo de ${rMaior} (Casa ${pM.house} em ${pM.signo}), entregando com clareza a promessa integral deste astro sobre ${HOUSE_THEMES[pM.house].longo}. ${getLifeStageSentence(idIni)}`;
        }
        if (pM && pS) {
            const rel = getAspectBetweenSigns(pM.signIndex, pS.signIndex);
            const relTxt = ["trígono", "sextil", "conjunção"].includes(rel)
                ? `Como ${rMaior} e ${rSub} dialogam em harmonia no mapa natal, o período flui com boa cooperação.`
                : ["quadratura", "oposição"].includes(rel)
                    ? `Como ${rMaior} e ${rSub} formam contraste no mapa natal, o período pede paciência para conciliar ritmos distintos.`
                    : `Por atuarem em setores distintos, pede-se organização deliberada para integrar as duas frentes.`;
            return `Sob o governo maior de ${rMaior} (Casa ${pM.house}), ${rSub} assume a execução prática a partir da Casa ${pS.house} (${pS.signo}), unindo ${HOUSE_THEMES[pM.house].curto} a ${HOUSE_THEMES[pS.house].curto}. ${relTxt} ${getLifeStageSentence(idIni)}`;
        }
        return `Regência maior de ${rMaior} associada à sub-regência de ${rSub}, combinando ${tM} com ${tS}. ${getLifeStageSentence(idIni)}`;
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

        const ocupStr = ocupProf.length
            ? ` Como ${ocupProf.map((p) => `${p.nome} em ${p.signo}`).join(" e ")} ocupam esta casa no mapa natal, esses astros despertam de modo visível ao longo do ano.`
            : ` Sem planetas residentes na casa profectada, o andamento do ano depende diretamente da condição e dos trânsitos sobre ${senhorNome}.`;

        const ligacao = senhorP && senhorP.house === casaProf
            ? `${senhorNome} habita a própria Casa ${casaProf}, trazendo autonomia direta neste setor.`
            : senhorP ? `${senhorNome} atua a partir da Casa ${senhorP.house} (${senhorP.signo}), conectando ${htProf.curto} aos temas de ${htSenhor.curto}.` : "";

        const leituraProf = `Neste ano de vida, a Profecção Anual ativa a Casa ${casaProf} em ${signoProf}, trazendo para o primeiro plano ${htProf.longo}, conduzidos com ${lProf.habilidade_pratica}. O Senhor do Ano é ${senhorNome}: ${ligacao}${senhorP ? ` Na raiz natal, ${senhorNome} ${describeNatalPlanetCondition(senhorP, seita)}.` : ""}${ocupStr}`;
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
                if (ev.regenteLote && pDay.senhorAno === ev.regenteLote) syncMotivos.push(`Senhor do Ano (${pDay.senhorAno}) rege o ponto`);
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

            let texto = "";
            if (ev.isNodeTransit) {
                texto = ev.transito === "Nodo Norte"
                    ? `Passagem do Nodo Norte sobre ${ev.natal}: acelera oportunidades de união e conexões marcantes na Casa ${cN}.`
                    : `Passagem do Nodo Sul sobre ${ev.natal}: pede seletividade, desapego e clareza afetiva na Casa ${cN}.`;
            } else if (ev.isRelationshipLot) {
                const syncNota = syncMotivos.length ? ` Sincronizado ao ciclo anual (${syncMotivos.join(", ")}).` : "";
                texto = ev.lotCategory === "dodecatemoria"
                    ? `${ev.transito} ativa em conjunção exata a ${ev.natal}, despertando afinidade oculta na Casa ${cN}.${syncNota}`
                    : `${ev.transito} em ${ev.aspecto.toLowerCase()} ao ${ev.natal}: movimenta encontros, namoro ou definições afetivas ligadas à Casa ${cN} (${HOUSE_THEMES[cN].curto}).${syncNota}`;
            } else if (ev.transito === "Saturno" && ev.tipo !== "harm") {
                texto = `Prova de constância que cobra método e paciência entre a Casa ${cT} e ${HOUSE_THEMES[cN].curto}.`;
            } else if (ev.transito === "Marte" && ev.tipo !== "harm") {
                texto = `Trânsito incisivo entre ${HOUSE_THEMES[cT].curto} e ${HOUSE_THEMES[cN].curto}; convém agir com calma estratégica.`;
            } else if (["Júpiter", "Vênus"].includes(ev.transito) && ev.tipo !== "tens") {
                texto = `Passagem benéfica de ${ev.transito} favorecendo ${HOUSE_THEMES[cN].curto} a partir da Casa ${cT}.`;
            } else if (ev.tipo === "tens") {
                texto = `Aspecto de ajuste de ${ev.transito} pedindo equilíbrio entre ${HOUSE_THEMES[cT].curto} e ${HOUSE_THEMES[cN].curto}.`;
            } else {
                texto = `Fluxo produtivo de ${ev.transito} conectando ${HOUSE_THEMES[cT].curto} aos temas de ${HOUSE_THEMES[cN].curto}.`;
            }

            const tagsExtras = [];
            if (isCronocrator) tagsExtras.push(`Cronocrator · ${tags.join(", ")}`);
            if (ev.isRelationshipLot && syncMotivos.length) tagsExtras.push(`Janela Sincronizada · ${syncMotivos[0]}`);
            else if (!ev.isRelationshipLot && dispLotes.length && (["Júpiter", "Saturno", "Vênus", "Sol"].includes(ev.transito) || ev.transito === pDay.senhorAno)) {
                const resumoLotes = dispLotes.slice(0, 2).join(" / ");
                tagsExtras.push(`Dispositor de ${resumoLotes}`);
                texto += ` Pela Regra de Ouro, ativar ${ev.natal} (dispositor de ${resumoLotes}) movimenta diretamente relacionamentos.`;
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

        const solC = casaDeLon(solLon), jupC = casaDeLon(jupLon), satC = casaDeLon(satLon);
        const venC = casaDeLon(venLon), marC = casaDeLon(marLon), merC = casaDeLon(merLon);
        const viradaTxt = notasVirada.length ? ` ${notasVirada.join(" ")}` : "";

        meses.push({
            rotuloMes: `${MESES_FULL[m]} DE ${y}`,
            etiqueta: mOff === 0 ? "MÊS ATUAL" : `MÊS +${mOff}`,
            cabecalhoCurto: `Profecção Casa ${profMid.profMensalCasa} · Regente ${profMid.regMensal} · Senhor do Ano ${profMid.senhorAno} · Sol Casa ${solC}`,
            resumo: `A Profecção Mensal ativa a Casa ${profMid.profMensalCasa} em ${profMid.profMensalSigno}, sob ${profMid.regMensal}, destacando ${HOUSE_THEMES[profMid.profMensalCasa].curto}.${viradaTxt} No céu do mês, o Sol percorre a Casa ${solC} (${signoDeLon(solLon)}), Júpiter ampara a Casa ${jupC} (${signoDeLon(jupLon)}) e Saturno pede método na Casa ${satC} (${signoDeLon(satLon)}).`,
            aspectos: eventosMes,
            todosAspectos: [...todosEventosMes].sort((a, b) => b.prio - a.prio),
            oportunidade: `Aproveitar Vênus na Casa ${venC} e Júpiter na Casa ${jupC} para consolidar ${HOUSE_THEMES[venC].curto} e ${HOUSE_THEMES[jupC].curto}, ${merRetro ? `revisando contratos com Mercúrio retrógrado na Casa ${merC}.` : `com Mercúrio direto na Casa ${merC} facilitando acordos.`}`,
            atencao: `Com Marte na Casa ${marC} (${signoDeLon(marLon)}), evitar pressa em ${HOUSE_THEMES[marC].curto}, respeitando o ritmo de Saturno na Casa ${satC}.`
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
        `Ao reunir todos os fios desta leitura, o eixo central da natividade de ${nome} revela-se na integração entre o Ascendente em ${ascSign}, o Sol em ${sol.signo} na Casa ${sol.house}, a Lua em ${lua.signo} na Casa ${lua.house}, o comando do Almuten Figuris ${almNome} e o ritmo do temperamento ${temp}. Cada planeta, casa e ciclo temporal trabalha em conjunto para mostrar onde a sua energia rende mais e quais caminhos pedem paciência e estratégia.`,
        `Na sabedoria dos antigos mestres árabes e medievais, vale sempre a máxima clássica: "Os astros inclinam, mas não obrigam" (Astra inclinant, non necessitant). Este mapa natal não é uma sentença imutável, mas uma carta náutica: conhecendo o terreno, os ventos e as estações do tempo, você ganha lucidez para fazer escolhas mais conscientes, honrar os seus talentos e conduzir a própria história com firmeza.`
    ];
    calculo.conclusao = calculo.conclusaoParagrafos.join(" ");
}

/* ==========================================================================
   ORQUESTRADORES EXPORTADOS
   ========================================================================== */
function applyNatalEditorialReform(calculo, mapa, refDate = new Date()) {
    syncMarriageAndErosLots(calculo, mapa);
    enrichIntroTriadAndCap1(calculo, mapa);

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
    calculo.dozeCasas = buildTwelveHousesProse(calculo);
    calculo.cenarioGeralCap5 = buildCenarioGeralCap5(calculo, mapa);

    enrichChapter6AspectsProse(calculo);
    calculo.dinamicasLuz = computeTranslationAndCollection(calculo);
    calculo.contrastesNatureza = computePlanetaryContrasts(calculo);

    enrichChapter7Prose(calculo, mapa);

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