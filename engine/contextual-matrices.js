/* ==========================================================================
   PÉGASUS — MATRIZES CONTEXTUAIS, PARES PLANETÁRIOS & MOTOR ANTI-REPETIÇÃO
   Arquitetura interpretativa fundamentada na tradição Árabe e Medieval
   (Al-Khayyāṭ, Abū Maʿshar, Al-Bīrūnī, Māshāʾallāh, Sahl ibn Bishr, Ibn Ezra)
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

/**
 * Controla o histórico de frases já utilizadas durante a montagem de um relatório
 * para evitar repetições mecânicas de condições planetárias, conectores e fechamentos.
 */
function createProseLedger(baseSeed = "pegasus") {
    const usedCounts = new Map();
    const describedPlanets = new Set();

    function pick(key, variants) {
        if (!Array.isArray(variants) || !variants.length) return "";
        const n = usedCounts.get(key) || 0;
        usedCounts.set(key, n + 1);
        const start = hashSeed(`${baseSeed}_${key}`) % variants.length;
        return variants[(start + n) % variants.length];
    }

    function hasDescribedPlanet(planetName) {
        return describedPlanets.has(planetName);
    }

    function markPlanetDescribed(planetName) {
        describedPlanets.add(planetName);
    }

    return { pick, hasDescribedPlanet, markPlanetDescribed };
}

/* ==========================================================================
   1. MATRIZES CONTEXTUAIS DE REGENTE DA CASA X NA CASA Y (SEM SUPOSIÇÕES)
   Cada texto explica a dinâmica funcional entre os dois temas dentro do assunto
   analisado, em português direto e natural.
   ========================================================================== */

const HOUSE_SYNONYMS = {
    1: ["identidade e iniciativa pessoal", "postura espontânea e vitalidade", "autonomia e presença pessoal"],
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

function getHouseTheme(houseNum, ledgerOrVariant = null) {
    const arr = HOUSE_SYNONYMS[Number(houseNum)] || [HOUSE_SHORT_LABEL[Number(houseNum)] || `Casa ${houseNum}`];
    if (ledgerOrVariant && typeof ledgerOrVariant.pick === "function") {
        return ledgerOrVariant.pick(`house_syn_${houseNum}`, arr);
    }
    if (typeof ledgerOrVariant === "number") {
        return arr[Math.abs(ledgerOrVariant) % arr.length];
    }
    return arr[0];
}

const HOUSE_SHORT_LABEL = {
    1: "identidade, postura pessoal e vitalidade",
    2: "finanças próprias, recursos e sustento",
    3: "comunicação, estudos práticos e cotidiano próximo",
    4: "lar, família de origem, moradia e patrimônio imóvel",
    5: "criatividade, lazer, romances e filhos",
    6: "rotina de trabalho, deveres diários e saúde",
    7: "casamento, parcerias duradouras e contratos",
    8: "recursos compartilhados, finanças conjuntas e transições",
    9: "estudos superiores, princípios, leis e viagens longas",
    10: "carreira, ofício e reputação profissional",
    11: "amizades, redes de confiança e frutos da carreira",
    12: "privacidade, bastidores, vida interior e descanso"
};

/**
 * Domínio Relacionamentos (Regente da Casa 7 nas Casas 1 a 12)
 * Sem supor onde o nativo vai conhecer o parceiro; foca na dinâmica real do vínculo.
 */
const RULER_7_IN_HOUSE = {
    1: {
        dinamica: "a parceria acompanha de perto o seu ritmo pessoal e as suas decisões de vida. O relacionamento funciona melhor quando existe autonomia preservada para ambos, com o parceiro participando ativamente dos seus planos sem anular a sua individualidade.",
        amadurecimento: "a relação ganha firmeza à medida que você equilibra iniciativa própria com abertura real para decisões conjuntas, construindo um acordo transparente sobre prioridades."
    },
    2: {
        dinamica: "questões de estabilidade material, organização financeira e valores práticos têm peso direto na vida a dois. A segurança no vínculo passa por alinhar expectativas sobre gastos, metas de sustento e padrão de vida compartilhado.",
        amadurecimento: "o relacionamento amadurece quando o casal combina afeto com responsabilidade financeira, tratando recursos e planos materiais com clareza e senso de justiça."
    },
    3: {
        dinamica: "o diálogo frequente, a troca de ideias e o entendimento no dia a dia são os pilares centrais da convivência. A relação tende a ser movimentada por conversas francas, interesses intelectuais em comum e boa coordenação nas tarefas rotineiras.",
        amadurecimento: "o vínculo fortalece-se quando a comunicação permanece aberta e objetiva, evitando ruídos por mal-entendidos e valorizando a escuta mútua nos detalhes cotidianos."
    },
    4: {
        dinamica: "a convivência tende a se estruturar em torno de um ambiente íntimo e familiar, valorizando estabilidade doméstica, rotina compartilhada e construção gradual de moradia ou patrimônio comum, sem abrir mão do respeito ao espaço e à liberdade de cada um.",
        amadurecimento: "a relação amadurece na medida em que o casal une forças para construir um lar acolhedor e funcional, com acordos saudáveis sobre privacidade e uma dinâmica própria que amadureça ou ressignifique referências do ambiente familiar de origem."
    },
    5: {
        dinamica: "o vínculo preserva um componente forte de companheirismo, prazer na convivência, projetos criativos e leveza afetiva. Para que o relacionamento se sustente no longo prazo, é importante que a afinidade romântica caminhe junto com compromissos claros.",
        amadurecimento: "a parceria consolida-se quando o casal protege o tempo de lazer e a espontaneidade na rotina, mantendo o entusiasmo vivo mesmo diante das responsabilidades práticas."
    },
    6: {
        dinamica: "o cuidado prático, a cooperação na rotina e a divisão justa das responsabilidades diárias ocupam papel central na relação. O afeto costuma se expressar mais em gestos concretos de apoio e lealdade cotidiana do que em grandes declarações.",
        amadurecimento: "a convivência melhora quando ambos evitam sobrecarga unilateral ou críticas excessivas aos hábitos do outro, equilibrando organização prática com tempo real de descanso."
    },
    7: {
        dinamica: "há foco direto e autônomo nos assuntos de parceria e casamento, com boa clareza sobre o que se espera de um compromisso duradouro. A vida a dois assume papel relevante na biografia e tende a responder com transparência aos acordos firmados.",
        amadurecimento: "o vínculo prospera quando ambos sustentam reciprocidade real nas escolhas, preservando o respeito mútuo tanto nos momentos de harmonia quanto nas negociações difíceis."
    },
    8: {
        dinamica: "a vida a dois envolve forte grau de confiança, administração conjunta de recursos e disposição para atravessar mudanças importantes lado a lado. Acordos claros sobre finanças compartilhadas e expectativas de longo prazo são essenciais desde cedo.",
        amadurecimento: "a relação aprofunda-se quando existe transparência sobre bens, vulnerabilidades e decisões sensíveis, transformando crises ou transições externas em maior união."
    },
    9: {
        dinamica: "afinidade de valores, visão de mundo, interesse por estudos e abertura para ampliar horizontes sustentam o respeito mútuo no casal. A relação tende a crescer quando ambos estimulam o desenvolvimento intelectual, cultural ou ético um do outro.",
        amadurecimento: "o compromisso consolida-se quando princípios compartilhados se traduzem em planos viáveis no dia a dia, unindo admiração intelectual com presença concreta."
    },
    10: {
        dinamica: "a parceria dialoga de perto com as metas profissionais, a reputação e o projeto de vida pública. O casal costuma valorizar respeito mútuo pela carreira de cada um, apoio nas ambições legítimas e alinhamento quanto aos objetivos de longo prazo.",
        amadurecimento: "a relação ganha solidez quando o sucesso profissional não consome todo o tempo de convivência, preservando o companheirismo privado junto às conquistas externas."
    },
    11: {
        dinamica: "amizade genuína, confiança intelectual, projetos de futuro em comum e boa convivência com círculos sociais formam a base do relacionamento. O parceiro tende a atuar também como aliado confiável nos planos de longo prazo.",
        amadurecimento: "o vínculo fortalece-se quando a leveza da amizade se soma à constância emocional, mantendo espaço tanto para a vida social quanto para os compromissos exclusivos do casal."
    },
    12: {
        dinamica: "o relacionamento pede discrição, proteção da privacidade e cuidado especial contra expectativas silenciosas ou mal-entendidos não verbalizados. A vida a dois rende melhor longe da exposição excessiva e com diálogo sincero sobre limites emocionais.",
        amadurecimento: "a parceria amadurece quando ambos cultivam confiança sem isolamento, trazendo para a conversa clara aquilo que normalmente ficaria guardado nos bastidores."
    }
};

/**
 * Domínio Carreira & Ofício (Regente da Casa 10 nas Casas 1 a 12)
 */
const RULER_10_IN_HOUSE = {
    1: "a carreira é fortemente moldada pela sua autonomia e iniciativa pessoal: você tende a construir reputação quando imprime sua própria marca técnica e assume responsabilidade direta pelos resultados.",
    2: "o desenvolvimento profissional vincula-se de modo objetivo à geração de renda, gestão de recursos e entregas com valor prático mensurável; resultados financeiros estáveis acompanham a constância no ofício.",
    3: "comunicação clara, análise de informações, escrita, ensino prático e coordenação de equipes ou contratos curtos são alavancas diretas para o seu crescimento profissional.",
    4: "o ofício se beneficia de bases estruturadas, gestão patrimonial, trabalho com foco em estabilidade de longo prazo ou ambientes em que você possa atuar com privacidade e controle sobre o próprio espaço.",
    5: "projetos autorais, soluções criativas, capacidade de apresentar ideias com clareza e iniciativas que permitam expressar talento próprio ampliam o seu reconhecimento profissional.",
    6: "sua reputação se constrói pelo domínio técnico, disciplina na rotina, resolução eficiente de problemas operacionais e confiabilidade na entrega dos deveres diários.",
    7: "parcerias profissionais, atendimento qualificado, negociações, consultoria e contratos bem estruturados funcionam como pontes diretas para o avanço da sua carreira.",
    8: "gestão de recursos de terceiros, auditoria, finanças estruturadas, investigação técnica ou atuação em momentos de reorganização institucional tendem a destacar sua competência.",
    9: "qualificação acadêmica, domínio de normas e leis, pesquisa aprofundada, docência ou atuação conectada a instituições amplas e outras cidades fortalecem a sua autoridade profissional.",
    10: "há autonomia direta na construção da vocação: o reconhecimento público responde de maneira visível à consistência da sua postura, à qualidade do seu ofício e às decisões de liderança.",
    11: "o crescimento profissional se fortalece por meio de redes de confiança, trabalho em instituições ou grupos estruturados, boas indicações e projetos coletivos com visão de longo prazo.",
    12: "sua competência rende muito em planejamento de bastidores, pesquisa reservada, funções estratégicas ou técnicas que exigem concentração silenciosa antes da exposição pública."
};

/**
 * Domínio Lar, Família & Patrimônio (Regente da Casa 4 nas Casas 1 a 12)
 */
const RULER_4_IN_HOUSE = {
    1: "as referências familiares e o senso de estabilidade pessoal caminham lado a lado com a sua independência; construir um lar sob suas próprias regras é passo importante para o seu equilíbrio.",
    2: "a segurança doméstica e a formação de patrimônio estão diretamente ligadas à disciplina financeira e à capacidade de construir reservas sólidas pelo próprio esforço.",
    3: "a dinâmica familiar e o cotidiano doméstico são marcados por troca constante de informações, proximidade com parentes ou vizinhança e organização prática da rotina.",
    4: "há forte autonomia para conduzir a vida doméstica e o patrimônio imóvel; suas decisões sobre moradia e estabilidade familiar respondem de forma direta à sua própria condução.",
    5: "a vida em casa ganha leveza quando incorpora convivência afetiva, atividades criativas, acolhimento genuíno e espaço para lazer sem excesso de rigidez.",
    6: "a harmonia doméstica depende de rotina organizada, cuidado prático com a manutenção da casa e atenção equilibrada às responsabilidades cotidianas.",
    7: "decisões sobre moradia, patrimônio e estrutura familiar entrelaçam-se de modo marcante com as parcerias e os acordos de longo prazo construídos ao longo da vida.",
    8: "assuntos familiares e patrimoniais podem envolver bens compartilhados, reorganizações financeiras ou heranças que pedem planejamento prudente e documentação clara.",
    9: "a visão de lar e pertencimento tende a se ampliar por meio de estudos, mudanças de horizonte ou valores culturais e éticos que renovam o que foi herdado na origem.",
    10: "estabilidade doméstica e realização profissional se sustentam mutuamente: consolidar sua posição no trabalho traz segurança direta para o lar e para o patrimônio.",
    11: "as raízes familiares e a construção de moradia ou patrimônio recebem apoio importante por meio de amizades confiáveis, redes de suporte e dos frutos colhidos na carreira.",
    12: "a vida doméstica valoriza silêncio, privacidade e descanso restaurador; cuidar do equilíbrio emocional nos bastidores evita que tensões não ditas pesem no ambiente familiar."
};

/**
 * Domínio Identidade & Direção (Regente da Casa 1 nas Casas 1 a 12)
 */
const RULER_1_IN_HOUSE = {
    1: "sua iniciativa concentra-se em autonomia pessoal, autodesenvolvimento e condução independente das próprias escolhas",
    2: "seus esforços convergem para construir segurança material, administrar recursos próprios e consolidar estabilidade financeira",
    3: "sua energia direciona-se para estudos práticos, comunicação, escrita, negociações cotidianas e circulação de ideias",
    4: "suas prioridades ligam-se à estruturação do lar, ao cuidado com as raízes familiares e à formação de uma base patrimonial segura",
    5: "seu impulso vital busca expressão por meio de projetos autorais, criatividade, afetos e atividades que geram realização pessoal",
    6: "sua postura orienta-se pela utilidade prática, domínio técnico na rotina de trabalho e atenção disciplinada à saúde",
    7: "suas escolhas mais importantes passam pela qualidade das parcerias, dos contratos e da convivência em relacionamentos sérios",
    8: "sua trajetória envolve capacidade de lidar com mudanças profundas, planejamento de recursos compartilhados e reorganizações estratégicas",
    9: "sua direção de vida se expande por meio de estudos superiores, aprofundamento intelectual, princípios sólidos e ampliação de horizontes",
    10: "sua energia vital e seus esforços principais convergem para a carreira, a construção de autoridade técnica e a reputação profissional",
    11: "suas iniciativas ganham força quando integradas a projetos de longo prazo, grupos de confiança, amizades leais e resultados da carreira",
    12: "seu percurso valoriza autonomia silenciosa, preparo nos bastidores, pesquisa reservada e proteção do próprio equilíbrio interior"
};

/**
 * Domínio Finanças & Recursos (Regente da Casa 2 nas Casas 1 a 12)
 */
const RULER_2_IN_HOUSE = {
    1: "o sustento material depende diretamente da sua iniciativa pessoal, autonomia de decisão e capacidade de transformar esforço próprio em resultado",
    2: "há clareza e autonomia na gestão financeira, favorecendo a construção consistente de reservas e controle direto sobre os próprios ganhos",
    3: "habilidades de comunicação, organização de dados, escrita, contratos ágeis e trabalho intelectual são vias diretas para gerar renda",
    4: "a estabilidade financeira se fortalece por meio de planejamento patrimonial, imóveis, organização doméstica e bases familiares bem estruturadas",
    5: "projetos autorais, iniciativas criativas e investimentos bem calculados podem complementar e dinamizar os ganhos materiais",
    6: "a renda acompanha a constância na rotina técnica, a entrega confiável no trabalho diário e a disciplina na administração dos gastos",
    7: "parcerias comerciais, contratos claros, prestação de serviços qualificados e acordos bem negociados impulsionam a vida financeira",
    8: "a gestão de finanças compartilhadas, crédito, impostos ou recursos administrados em conjunto exige critério técnico e reserva preventiva",
    9: "formação especializada, ensino, qualificação superior ou atuação voltada a mercados e instituições mais amplos ampliam o potencial de ganho",
    10: "os ganhos materiais estão diretamente vinculados à progressão de carreira, à responsabilidade assumida no ofício e ao reconhecimento profissional",
    11: "redes de contato qualificadas, projetos coletivos e o amadurecimento dos resultados da carreira favorecem a expansão financeira",
    12: "a preservação de recursos pede discrição, controle preventivo de despesas ocultas e planejamento silencioso de reservas de longo prazo"
};

/**
 * Conector contextual genérico para qualquer Regente da Casa H atuando na Casa R (Capítulo 5)
 */
function buildHouseRulerBridge(houseFrom, houseTo, regNome, regSign, regCondShort, regTipoCasa, lReg, ledger) {
    if (houseFrom === houseTo) {
        return ledger.pick(`ruler_self_${houseFrom}`, [
            `O administrador desta área, <strong>${regNome}</strong>, ocupa a própria Casa ${houseFrom} em <strong>${regSign}</strong> (${regCondShort}). Ter o regente na própria casa garante autonomia direta: os avanços em ${HOUSE_SHORT_LABEL[houseFrom]} dependem sobretudo das suas próprias decisões.`,
            `<strong>${regNome}</strong> governa e habita simultaneamente a Casa ${houseFrom} em <strong>${regSign}</strong> (${regCondShort}). Na leitura clássica, essa configuração fortalece o controle pessoal sobre ${HOUSE_SHORT_LABEL[houseFrom]}, reduzindo a dependência de fatores externos.`
        ]);
    }

    if (houseFrom === 7 && RULER_7_IN_HOUSE[houseTo]) {
        return `O regente desta casa é <strong>${regNome}</strong>, situado em <strong>${regSign}</strong> na <strong>Casa ${houseTo}</strong> (${regCondShort}). Na prática, ${RULER_7_IN_HOUSE[houseTo].dinamica}`;
    }
    if (houseFrom === 10 && RULER_10_IN_HOUSE[houseTo]) {
        return `O regente desta casa é <strong>${regNome}</strong>, posicionado em <strong>${regSign}</strong> na <strong>Casa ${houseTo}</strong> (${regCondShort}). Isso indica que ${RULER_10_IN_HOUSE[houseTo]}`;
    }
    if (houseFrom === 4 && RULER_4_IN_HOUSE[houseTo]) {
        return `O regente desta casa é <strong>${regNome}</strong>, posicionado em <strong>${regSign}</strong> na <strong>Casa ${houseTo}</strong> (${regCondShort}). Na prática, ${RULER_4_IN_HOUSE[houseTo]}`;
    }
    if (houseFrom === 1 && RULER_1_IN_HOUSE[houseTo]) {
        return `O regente do Ascendente é <strong>${regNome}</strong>, atuando em <strong>${regSign}</strong> na <strong>Casa ${houseTo}</strong> (${regCondShort}). Isso mostra que ${RULER_1_IN_HOUSE[houseTo]}.`;
    }
    if (houseFrom === 2 && RULER_2_IN_HOUSE[houseTo]) {
        return `O regente financeiro é <strong>${regNome}</strong>, atuando em <strong>${regSign}</strong> na <strong>Casa ${houseTo}</strong> (${regCondShort}). Na prática, ${RULER_2_IN_HOUSE[houseTo]}.`;
    }

    const cadenciaNota = regTipoCasa === "angular"
        ? "posição angular, que confere visibilidade e efeito concreto"
        : regTipoCasa === "sucedente"
            ? "posição sucedente, de desenvolvimento gradual e estável"
            : "posição cadente, mais voltada a preparo técnico e atuação reservada";

    return ledger.pick(`ruler_bridge_${houseFrom}_${houseTo}`, [
        `A condução deste setor cabe a <strong>${regNome}</strong>, situado em <strong>${regSign}</strong> na <strong>Casa ${houseTo}</strong> (${cadenciaNota}; ${regCondShort}). Isso liga diretamente ${HOUSE_SHORT_LABEL[houseFrom]} aos assuntos de <strong>${HOUSE_SHORT_LABEL[houseTo]}</strong>: os avanços na Casa ${houseFrom} ganham consistência quando você atua com ${lReg.habilidade_pratica} na esfera da Casa ${houseTo}.`,
        `<strong>${regNome}</strong> administra esta casa a partir de <strong>${regSign}</strong> na <strong>Casa ${houseTo}</strong> (${cadenciaNota}; ${regCondShort}). Na prática, as escolhas ligadas a ${HOUSE_SHORT_LABEL[houseFrom]} repercutem diretamente em <strong>${HOUSE_SHORT_LABEL[houseTo]}</strong>, respondendo bem quando conduzidas com ${lReg.habilidade_pratica}.`,
        `O regente deste tema é <strong>${regNome}</strong>, posicionado em <strong>${regSign}</strong> na <strong>Casa ${houseTo}</strong> (${cadenciaNota}; ${regCondShort}). Esse vínculo integra ${HOUSE_SHORT_LABEL[houseFrom]} a <strong>${HOUSE_SHORT_LABEL[houseTo]}</strong>, mostrando que resultados duradouros surgem ao aplicar ${lReg.habilidade_pratica} nesse segundo campo.`
    ]);
}

/* ==========================================================================
   2. MATRIZ DOS 21 PARES PLANETÁRIOS CLÁSSICOS (ASPECTOS & REUNIÃO EM CASA)
   ========================================================================== */
function pairKey(a, b) {
    const order = ["Sol", "Lua", "Mercúrio", "Vênus", "Marte", "Júpiter", "Saturno"];
    const ia = order.indexOf(a), ib = order.indexOf(b);
    if (ia === -1 || ib === -1) return [a, b].sort().join("|");
    return ia <= ib ? `${a}|${b}` : `${b}|${a}`;
}

const PLANET_PAIR_ASPECTS = {
    "Sol|Lua": {
        conj: "propósito central e ritmo cotidiano caminham na mesma direção, concentrando foco e coerência entre vontade e necessidade prática",
        harm: "há boa sintonia entre suas metas conscientes e o seu equilíbrio cotidiano, facilitando decisões coerentes e boa vitalidade",
        tens: "propósito externo e necessidades emocionais do dia a dia puxam em direções diferentes, pedindo ajuste entre ambição e descanso"
    },
    "Sol|Mercúrio": {
        conj: "clareza mental e senso de identidade atuam em conjunto, reforçando capacidade de síntese, expressão firme e pensamento autoral",
        harm: "raciocínio e vontade cooperam bem, favorecendo comunicação clara e objetividade nas decisões",
        tens: "pede cuidado para não confundir opinião pessoal com análise imparcial"
    },
    "Sol|Vênus": {
        conj: "carisma, senso estético e diplomacia somam-se à postura pessoal, facilitando boa aceitação social e acordos cordiais",
        harm: "postura respeitosa e habilidade relacional caminham juntas, abrindo espaço para boas parcerias",
        tens: "convém equilibrar busca por aprovação com fidelidade às próprias prioridades"
    },
    "Sol|Marte": {
        conj: "vontade e iniciativa executiva operam em alta intensidade, entregando coragem para agir desde que a pressa seja controlada",
        harm: "coragem e senso de direção se reforçam mutuamente, favorecendo liderança prática e capacidade de resolver impasses",
        tens: "o atrito entre firmeza de propósito e reação impulsiva exige estratégia, evitando disputas desnecessárias por controle"
    },
    "Sol|Júpiter": {
        conj: "confiança, visão de longo prazo e senso ético ampliam o alcance das suas iniciativas, favorecendo credibilidade e apoio",
        harm: "vontade e discernimento cooperam de modo natural, trazendo boas oportunidades de crescimento e recuperação diante de imprevistos",
        tens: "o entusiasmo e a ambição de expandir pedem cálculo realista para não assumir compromissos acima da capacidade prática"
    },
    "Sol|Saturno": {
        conj: "propósito pessoal e senso de responsabilidade se fundem, cobrando método e paciência no início para consolidar autoridade duradoura",
        harm: "clareza de metas e disciplina trabalham a favor uma da outra, permitindo construir resultados sólidos sem desperdício de energia",
        tens: "exigências estruturais e cobranças externas testam a confiança pessoal, pedindo constância planejada em vez de rigidez ou desânimo"
    },
    "Lua|Mercúrio": {
        conj: "percepção intuitiva e raciocínio verbal trabalham juntos, dando agilidade para aprender, explicar ideias e ler o clima das conversas",
        harm: "memória prática e clareza na fala se apoiam, facilitando negociações, escrita e organização do cotidiano",
        tens: "oscilações emocionais podem interferir na objetividade da análise; organizar fatos por escrito ajuda a decidir com serenidade"
    },
    "Lua|Vênus": {
        conj: "sensibilidade cotidiana e apreço pela harmonia criam trato agradável, hospitalidade e busca por ambientes tranquilos",
        harm: "rotina prática e senso estético cooperam com leveza, favorecendo convivência agradável, diplomacia e boa receptividade social",
        tens: "a vontade de agradar ou buscar conforto imediato pode gerar indecisão; limites claros preservam o equilíbrio"
    },
    "Lua|Marte": {
        conj: "reações rápidas e forte disposição prática trazem prontidão para agir, pedindo cuidado com respostas impacientes",
        harm: "coragem e percepção do momento trabalham em sintonia, entregando energia para tirar planos do papel com eficiência",
        tens: "o choque entre ritmo emocional e urgência executiva pode gerar desgaste ou irritabilidade; pausar antes de responder faz diferença"
    },
    "Lua|Júpiter": {
        conj: "generosidade, bom senso prático e capacidade de acolher pessoas criam um clima de confiança e proteção ao redor",
        harm: "intuição cotidiana e visão estratégica se complementam, favorecendo boas escolhas materiais, apoio de aliados e equilíbrio emocional",
        tens: "o otimismo no dia a dia pede medida para evitar excessos de confiança, gastos impulsivos ou promessas difíceis de sustentar"
    },
    "Lua|Saturno": {
        conj: "sobriedade emocional e senso de dever moldam hábitos resilientes, embora peçam atenção para não carregar responsabilidades em silêncio",
        harm: "constância prática e prudência sustentam a rotina com firmeza, trazendo estabilidade financeira e emocional ao longo do tempo",
        tens: "cobranças cotidianas e cautela excessiva podem pesar sobre o descanso e o ânimo; organizar prioridades reduz a sobrecarga"
    },
    "Mercúrio|Vênus": {
        conj: "raciocínio articulado e trato diplomático se unam, favorecendo comunicação persuasiva, bom gosto e acordos bem conduzidos",
        harm: "clareza intelectual e gentileza no diálogo abrem portas em negociações, estudos e parcerias",
        tens: "equilibrar franqueza técnica com tato evita desgastes desnecessários nas conversas"
    },
    "Mercúrio|Marte": {
        conj: "mente ágil, argumentação direta e rapidez para resolver problemas técnicos, exigindo atenção ao tom das palavras",
        harm: "análise objetiva e execução firme se somam, acelerando projetos, estudos aplicados e decisões estratégicas",
        tens: "a velocidade do raciocínio pode vir acompanhada de impaciência no debate; revisar detalhes antes de responder evita ruídos"
    },
    "Mercúrio|Júpiter": {
        conj: "detalhe técnico e visão de conjunto operam juntos, favorecendo planejamento amplo, estudos superiores e decisões bem fundamentadas",
        harm: "análise precisa e bom julgamento cooperam de forma produtiva, fortalecendo ensino, gestão, escrita e negociações",
        tens: "o contraste entre foco nos detalhes e vontade de expandir rápido pede verificação cuidadosa de prazos e cláusulas"
    },
    "Mercúrio|Saturno": {
        conj: "concentração profunda, rigor lógico e método investigativo sustentam trabalhos técnicos e pesquisas de longo prazo",
        harm: "organização mental e disciplina dão clareza a planejamentos complexos, auditorias e compromissos duradouros",
        tens: "a exigência de precisão pode gerar excesso de autocrítica ou hesitação; avançar por etapas concretas destrava a execução"
    },
    "Vênus|Marte": {
        conj: "magnetismo, iniciativa afetiva e criatividade prática atuam juntos, combinando encanto com disposição para agir",
        harm: "diplomacia e firmeza se equilibram bem, facilitando tanto a vida afetiva quanto parcerias produtivas",
        tens: "o ritmo entre conciliação e imposição de vontade pede diálogo franco para transformar diferenças de temperamento em parceria madura"
    },
    "Vênus|Júpiter": {
        conj: "os dois benéficos somam concórdia, generosidade e boa fortuna, favorecendo alianças, proteção social e ganhos consistentes",
        harm: "diplomacia e visão ética cooperam com naturalidade, abrindo portas por meio de boas relações e reputação favorável",
        tens: "a busca por conforto e facilidade pede moderação para não adiar decisões práticas ou extrapolar limites materiais"
    },
    "Vênus|Saturno": {
        conj: "lealdade, seletividade e compromisso sério marcam os vínculos e o trabalho estético, priorizando solidez sobre aparências",
        harm: "harmonia relacional e constância estrutural sustentam parcerias duradouras e finanças bem administradas",
        tens: "cautela afetiva e senso de dever podem criar reserva excessiva; cultivar confiança gradual ajuda a equilibrar afeto e responsabilidade"
    },
    "Marte|Júpiter": {
        conj: "iniciativa vigorosa e confiança estratégica impulsionam grandes empreitadas, rendendo melhor quando guiadas por critério ético",
        harm: "coragem executiva e bom discernimento se apoiam, favorecendo decisões firmes, superação de obstáculos e resultados expressivos",
        tens: "impulso para agir rápido e desejo de crescer em grande escala pedem freio tático para evitar riscos mal calculados"
    },
    "Marte|Saturno": {
        conj: "força de ação e resistência estrutural concentram-se juntas, exigindo autocontrole para canalizar energia com precisão",
        harm: "disciplina e execução firme criam alta capacidade de trabalho sustentado, vencendo tarefas exigentes com constância",
        tens: "aceleração e freio atuam ao mesmo tempo, gerando testes de paciência; planejar cada passo evita desgaste e frustração"
    },
    "Júpiter|Saturno": {
        conj: "expansão e estrutura caminham lado a lado, favorecendo projetos de longo prazo construídos com realismo e visão institucional",
        harm: "crescimento ordenado e método convertem oportunidades em patrimônio, estabilidade e autoridade duradoura",
        tens: "o ajuste entre vontade de ampliar horizontes e necessidade de cautela pede decisões graduais, equilibrando ambição com recursos reais"
    }
};

function getPairAspectDynamics(p1Name, p2Name, aspectName) {
    const entry = PLANET_PAIR_ASPECTS[pairKey(p1Name, p2Name)];
    if (!entry) return null;
    if (aspectName === "Conjunção") return entry.conj;
    if (aspectName === "Trígono" || aspectName === "Sextil") return entry.harm;
    return entry.tens;
}

/**
 * Síntese específica para dois ou mais planetas residindo na mesma casa (Capítulo 5)
 */
function buildSpecificMultiOccupantsSynthesis(ocupantes, houseNum, signName) {
    if (!Array.isArray(ocupantes) || ocupantes.length < 2) return "";
    const nomes = ocupantes.map((o) => o.nome);
    const tema = HOUSE_SHORT_LABEL[houseNum] || "este setor";

    if (ocupantes.length === 2) {
        const pairTxt = getPairAspectDynamics(nomes[0], nomes[1], "Conjunção");
        if (pairTxt) {
            return `<p style="margin-top:8px; padding:8px 11px; border-left:3px solid var(--accent); background:var(--bg-elevated); border-radius:6px;"><strong>Dinâmica Conjunta (${nomes[0]} + ${nomes[1]} em ${signName}):</strong> Dividindo a Casa ${houseNum} (${tema}), ${nomes[0]} e ${nomes[1]} fazem com que ${pairTxt}.</p>`;
        }
    }

    const temBen = ocupantes.some((o) => ["Júpiter", "Vênus"].includes(o.nome));
    const temMal = ocupantes.some((o) => ["Marte", "Saturno"].includes(o.nome));
    const dinamica = temBen && temMal
        ? "combinam estímulo e exigência na mesma casa: o apoio dos benéficos equilibra a cobrança prática, gerando solidez após ajustes conscientes"
        : temBen
            ? "somam fatores de cooperação e boa receptividade, ampliando o alcance prático deste setor"
            : temMal
                ? "concentram demandas intensas no mesmo campo, pedindo planejamento frio e canalização construtiva"
                : "concentram atenção e decisões recorrentes sobre este setor ao longo da vida";

    return `<p style="margin-top:8px; padding:8px 11px; border-left:3px solid var(--accent); background:var(--bg-elevated); border-radius:6px;"><strong>Reunião Planetária (${nomes.join(" + ")} em ${signName}):</strong> Com ${ocupantes.length} astros reunidos na Casa ${houseNum} (${tema}), eles ${dinamica}.</p>`;
}

/* ==========================================================================
   3. DESCRIÇÃO DE CONDIÇÃO PLANETÁRIA ADAPTÁVEL (CURTA VS. COMPLETA)
   Evita repetir a mesma oração 20x ao longo do relatório.
   ========================================================================== */
function getPlanetConditionText(p, seita, mode = "compact", ledger = null) {
    if (!p) return "em condição regular";
    const digs = (p.dignidades || []).join(", ");
    const essForte = digs.includes("Domicílio") || digs.includes("Exaltação");
    const essDebil = digs.includes("Exílio") || digs.includes("Queda");
    const emSeita = p.nome === "Mercúrio"
        ? null
        : (seita === "Diurna" ? ["Sol", "Júpiter", "Saturno"].includes(p.nome) : ["Lua", "Vênus", "Marte"].includes(p.nome));
    const casaAlc = p.houseAlcabitius || p.house || 1;
    const angular = [1, 4, 7, 10].includes(casaAlc) || Boolean(p.promovidaPor5Graus);
    const cadente = [3, 6, 9, 12].includes(casaAlc) && !angular;

    const pick = (k, arr) => (ledger ? ledger.pick(k, arr) : arr[hashSeed(`${p.nome}_${k}`) % arr.length]);

    if (mode === "short") {
        const bits = [];
        if (essForte) bits.push(`em ${digs.includes("Domicílio") ? "domicílio" : "exaltação"}`);
        else if (essDebil) bits.push(`em ${digs.includes("Exílio") ? "exílio" : "queda"}`);
        else if (digs && digs !== "Peregrino") bits.push(`com dignidade menor (${digs})`);
        else bits.push("peregrino");

        if (angular) bits.push("angular");
        else if (cadente) bits.push("cadente");
        if (emSeita === true) bits.push("em seita");
        else if (emSeita === false) bits.push("fora de seita");
        if (p.retrograde) bits.push("retrógrado");
        if (p.solarCondition && p.solarCondition !== "Livre") bits.push(p.solarCondition.toLowerCase());
        return bits.join(", ");
    }

    if (mode === "compact") {
        let base = "";
        if (essForte) {
            base = pick(`cond_forte_${p.nome}`, [
                "opera com forte autonomia e recursos próprios",
                "conta com dignidade essencial sólida para sustentar resultados",
                "atua com independência e boa capacidade de entrega"
            ]);
        } else if (essDebil) {
            base = pick(`cond_debil_${p.nome}`, [
                "opera em terreno exigente, pedindo método e paciência",
                "enfrenta mais resistência estrutural e rende melhor com planejamento",
                "cobra adaptação consciente e apoio de boas escolhas"
            ]);
        } else if (digs && /Face|Termo/i.test(digs)) {
            base = `atua com dignidade menor de ${digs}, contando com recursos discretos e apoio contextual`;
        } else {
            base = pick(`cond_mod_${p.nome}`, [
                "responde de forma proporcional à constância e ao critério nas escolhas",
                "entrega resultados consistentes quando guiado por método prático",
                "atua em condição peregrina, moldada pelas alianças e pelo contexto da casa"
            ]);
        }
        const extras = [];
        const isCombustOnly = p.solarCondition === "Combusto";
        const isChariot = String(p.solarCondition || "").includes("em sua carruagem");
        if (emSeita === true && isCombustOnly && !essForte) {
            const seitaLabel = String(seita || "Diurna").toLowerCase();
            extras.push(`em seita ${seitaLabel}, porém peregrino e combusto (atuando com discrição nos bastidores)`);
        } else {
            if (emSeita === true) extras.push("em seita");
            else if (emSeita === false) extras.push("fora de seita, pedindo medida");
            if (isChariot) extras.push(`${p.solarCondition.toLowerCase()} — protegido por sua dignidade maior`);
            else if (p.solarCondition && p.solarCondition !== "Livre") extras.push(p.solarCondition.toLowerCase());
        }
        if (p.retrograde) extras.push("retrógrado, exigindo revisão antes de concluir");
        return extras.length ? `${base} · ${extras.join(" · ")}` : base;
    }

    // mode === "full" (primeira aparição ou seções principais)
    const partes = [];
    if (essForte) {
        partes.push(pick(`full_f_${p.nome}`, [
            `dispõe de forte dignidade (${digs}), atuando com autonomia para entregar resultados consistentes`,
            `encontra-se fortalecido por ${digs}, com recursos próprios para conduzir seus temas com clareza`
        ]));
    } else if (essDebil) {
        partes.push(pick(`full_d_${p.nome}`, [
            `atua em posição exigente (${digs}), pedindo preparo prévio, paciência e apoio de boas alianças`,
            `opera sob a exigência de ${digs}, o que recomenda método cuidadoso para amadurecer seus resultados`
        ]));
    } else {
        partes.push(pick(`full_m_${p.nome}`, [
            `atua em condição ${digs || "peregrina"}, respondendo com fidelidade à disciplina e às escolhas conscientes`,
            `opera em terreno intermediário (${digs || "peregrino"}), convertendo organização prática em avanços concretos`
        ]));
    }
    if (emSeita === true) partes.push("apoiado por pertencer à seita da carta");
    else if (emSeita === false) partes.push("fora de seita, o que pede moderação nas decisões");
    if (p.retrograde) partes.push("em movimento retrógrado, favorecendo revisões cuidadosas antes de passos definitivos");
    if (p.solarCondition && p.solarCondition !== "Livre") partes.push(`em condição de ${p.solarCondition.toLowerCase()}`);
    return partes.join(", ");
}

/**
 * Descrição contextual variada para trânsitos mensais (Capítulo 11 & Boletim Preditivo)
 */
const TRANSIT_PLANET_ACTION = {
    Saturno: {
        harm: "consolida compromissos, traz seriedade e estrutura resultados duradouros",
        tens: "cobra paciência, revisão realista e limites claros antes de avançar",
        conj: "exige maturidade, definição concreta e responsabilidade de longo prazo"
    },
    Júpiter: {
        harm: "abre portas, favorece acordos generosos e amplia oportunidades",
        tens: "pede moderação para evitar excesso de otimismo ou promessas amplas demais",
        conj: "expande horizontes, traz proteção e favorece crescimento visível"
    },
    Marte: {
        harm: "entrega iniciativa direta, coragem prática e agilidade para decidir",
        tens: "eleva a pressa e o risco de atrito; pede calma estratégica antes de agir",
        conj: "injeta energia executiva imediata e pede ação focada sem precipitação"
    },
    Sol: {
        harm: "traz clareza, boa visibilidade e alinhamento de propósitos",
        tens: "expõe divergências de vontade e pede equilíbrio entre orgulho e diálogo",
        conj: "ilumina o tema em destaque, favorecendo decisões conscientes e transparência"
    },
    Vênus: {
        harm: "favorece concórdia, encontros agradáveis, diplomacia e boa receptividade",
        tens: "pede cuidado com expectativas afetivas ou gastos por impulso",
        conj: "atrai harmonia, simpatia e boa vontade para acordos e aproximações"
    },
    Mercúrio: {
        harm: "destrava conversas, mensagens, estudos e negociações objetivas",
        tens: "pede atenção redobrada a mal-entendidos, prazos e cláusulas",
        conj: "coloca o tema em pauta por meio de diálogos, documentos ou decisões rápidas"
    }
};

function describeLotTarget(natalName = "") {
    const n = String(natalName).toLowerCase();
    if (n.includes("eros")) return "atração, química afetiva e início de namoro";
    if (n.includes("casamento")) return "compromisso formal, estabilidade e definição de parceria";
    if (n.includes("união") || n.includes("encontro")) return "reaproximação, primeiro encontro ou início de vínculo";
    if (n.includes("amor e prazer")) return "romance, afinidade afetiva e momentos de harmonia";
    if (n.includes("facilidade")) return "fluidez prática para avançar no relacionamento";
    if (n.includes("núpcias") || n.includes("celebração")) return "formalização social, acordos públicos e celebrações";
    return "assuntos afetivos e parcerias";
}

function describeAngleTarget(natalName = "") {
    if (natalName === "Ascendente") return "sua postura pessoal, vitalidade física e iniciativas próprias (Casa 1)";
    if (natalName === "Descendente") return "parcerias, casamento, contratos e o diálogo com o outro (Casa 7)";
    if (natalName === "Meio do Céu") return "carreira, visibilidade pública, chefias e reputação profissional (Casa 10)";
    return "";
}

function buildTransitNarrative(ev, ledger) {
    const cT = ev.transitoCasa, cN = ev.natalCasa;
    const tT = getHouseTheme(cT, ledger);
    const tN = getHouseTheme(cN, ledger);
    const pAct = TRANSIT_PLANET_ACTION[ev.transito];
    const tipoKey = ev.tipo === "tens" ? "tens" : ev.tipo === "harm" ? "harm" : "conj";
    const acaoPlaneta = pAct ? pAct[tipoKey] : "ativa movimentação prática";

    if (ev.isNodeTransit) {
        return ev.transito === "Nodo Norte"
            ? `Passagem do Nodo Norte sobre ${ev.natal}: acelera contatos, amplia a visibilidade e abre novos desdobramentos em ${tN}.`
            : `Passagem do Nodo Sul sobre ${ev.natal}: convida a depurar excessos, simplificar expectativas e preservar apenas o essencial em ${tN}.`;
    }

    if (ev.isRelationshipLot) {
        if (ev.lotCategory === "dodecatemoria") {
            return `Ativação sutil (complementar): ${ev.transito} em conjunção à ${ev.natal} — ${acaoPlaneta}, despertando nuances discretas nos bastidores ligadas a ${tN}.`;
        }
        const temaLote = describeLotTarget(ev.natal);
        return `${ev.transito} em ${ev.aspecto.toLowerCase()} ao ${ev.natal} (${temaLote}): ${acaoPlaneta}, refletindo diretamente em ${tN}.`;
    }

    const angleDesc = describeAngleTarget(ev.natal);
    if (angleDesc) {
        return `Contato angular de alta relevância: ${ev.transito} (Casa ${cT}) em ${ev.aspecto.toLowerCase()} ao ${ev.natal} — ${acaoPlaneta}, impactando diretamente ${angleDesc}.`;
    }

    const pairDyn = getPairAspectDynamics(ev.transito, ev.natal, ev.aspecto);
    if (pairDyn && cT !== cN) {
        if (ev.tipo === "tens") {
            return ledger.pick(`tr_t_${ev.transito}_${ev.natal}`, [
                `Exige equilíbrio entre ${tT} e ${tN}: ${pairDyn}.`,
                `Pede ajuste prático conectando ${tT} a ${tN} — ${pairDyn}.`
            ]);
        }
        return ledger.pick(`tr_h_${ev.transito}_${ev.natal}`, [
            `Conecta ${tT} a ${tN}: ${pairDyn}.`,
            `Articula ${tT} com ${tN} — ${pairDyn}.`
        ]);
    }

    if (cT === cN) {
        return `Ativação direta em ${tN}: ${ev.transito} ${acaoPlaneta}.`;
    }

    return `Conecta ${tT} a ${tN}: ${ev.transito} ${acaoPlaneta}.`;
}

module.exports = {
    createProseLedger,
    HOUSE_SYNONYMS,
    getHouseTheme,
    HOUSE_SHORT_LABEL,
    RULER_7_IN_HOUSE,
    RULER_10_IN_HOUSE,
    RULER_4_IN_HOUSE,
    RULER_1_IN_HOUSE,
    RULER_2_IN_HOUSE,
    PLANET_PAIR_ASPECTS,
    getPairAspectDynamics,
    buildHouseRulerBridge,
    buildSpecificMultiOccupantsSynthesis,
    getPlanetConditionText,
    buildTransitNarrative
};
