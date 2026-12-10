const Astronomy = require("astronomy-engine");
const { norm360, getPlanetLon } = require("./ephemeris");
const { SIGNS } = require("./traditional");
const { angularDiff } = require("./today");

/* ==========================================================================
   MATRIZ CLÁSSICA (MĀSHĀʾALLĀH · ABŪ MAʿSHAR · IBN EZRA · SAHL IBN BISHR)
   ========================================================================== */
const PLANET_SPEED_RANK = {
    Lua: 1, Mercúrio: 2, Vênus: 3, Sol: 4, Marte: 5, Júpiter: 6, Saturno: 7
};

const BENEFICOS = ["Júpiter", "Vênus"];
const MALEFICOS = ["Marte", "Saturno"];
const SIGNOS_FERTEIS = ["Câncer", "Escorpião", "Peixes"];
const SIGNOS_ESTEREIS = ["Gêmeos", "Leão", "Virgem"];
const CASAS_ANGULARES = [1, 4, 7, 10];
const CASAS_SUCEDENTES = [2, 5, 8, 11];
const CASAS_CADENTES = [3, 6, 9, 12];

const SIGN_PROSE = {
    Áries: {
        elem: "Fogo", mod: "Cardeal", dom: "Marte",
        clima: "iniciativa pronta, franqueza direta, calor combativo e coragem executiva",
        asc: (f) => `Áries é um signo de Fogo, Cardeal e domicílio diurno de Marte. Na constituição vital e no temperamento, imprime calor, prontidão e espírito desbravador, tornando você ${f ? "decidida, franca e impulsionada" : "decidido, franco e impulsionado"} a abrir caminhos, agir com independência e assumir a dianteira diante dos desafios.`
    },
    Touro: {
        elem: "Terra", mod: "Fixo", dom: "Vênus",
        clima: "constância, prudência prática, senso estético e construção de obras duradouras",
        asc: (f) => `Touro é um signo de Terra, Fixo e domicílio noturno de Vênus. Na constituição física e no caráter, confere resistência, serenidade e apego ao concreto, tornando você ${f ? "constante, ponderada e voltada" : "constante, ponderado e voltado"} para construir segurança material, apreciar a beleza duradoura e sustentar compromissos com firmeza.`
    },
    Gêmeos: {
        elem: "Ar", mod: "Mutável", dom: "Mercúrio",
        clima: "agilidade mental, estudo, diálogo articulado e destreza nas negociações",
        asc: (f) => `Gêmeos é um signo de Ar, Mutável e domicílio diurno de Mercúrio. Imprime leveza à constituição, vivacidade nos gestos e mente inquieta, tornando você ${f ? "curiosa, articulada e hábil" : "curioso, articulado e hábil"} para conectar ideias, circular por diferentes ambientes e resolver situações pelo raciocínio ágil e pela palavra.`
    },
    Câncer: {
        elem: "Água", mod: "Cardeal", dom: "Lua",
        clima: "zelo protetor, memória longa, intuição sensível e cuidado com as raízes",
        asc: (f) => `Câncer é um signo de Água, Cardeal e domicílio da Lua. Molda a constituição com sensibilidade receptiva e forte instinto de preservação, tornando você ${f ? "perceptiva, protetora e ligada" : "perceptivo, protetor e ligado"} às raízes, à memória afetiva, ao lar e à criação de ambientes seguros para si e para os seus.`
    },
    Leão: {
        elem: "Fogo", mod: "Fixo", dom: "Sol",
        clima: "nobreza de ânimo, presença calorosa, lealdade firme e senso de honra",
        asc: (f) => `Leão é um signo de Fogo, Fixo e domicílio do Sol. Confere porte firme, calor vital e expressão digna, tornando você ${f ? "altiva, generosa e dotada" : "altivo, generoso e dotado"} de presença marcante, lealdade aos amigos e disposição natural para assumir responsabilidades de destaque e autoridade.`
    },
    Virgem: {
        elem: "Terra", mod: "Mutável", dom: "Mercúrio",
        clima: "rigor técnico, método, estudo atento e discernimento prático",
        asc: (f) => `Virgem é um signo de Terra, Mutável e domicílio noturno de Mercúrio. Dá sobriedade à postura, olhar analítico e atenção aos detalhes, tornando você ${f ? "observadora, metódica e criteriosa" : "observador, metódico e criterioso"}, com facilidade para organizar sistemas, dominar ofícios técnicos e aperfeiçoar a rotina.`
    },
    Libra: {
        elem: "Ar", mod: "Cardeal", dom: "Vênus",
        clima: "equidade, conciliação diplomática, senso de proporção e apreço pela harmonia",
        asc: (f) => `Libra é um signo de Ar, Cardeal e domicílio diurno de Vênus. Imprime graça ao porte, civilidade no trato e senso de medida, tornando você ${f ? "cortês, diplomática e sensível" : "cortês, diplomático e sensível"} ao equilíbrio, buscando acordos justos, relações harmoniosas e refinamento nas escolhas.`
    },
    Escorpião: {
        elem: "Água", mod: "Fixo", dom: "Marte",
        clima: "firmeza inabalável, reserva estratégica, profundidade e capacidade de investigação",
        asc: (f) => `Escorpião é um signo de Água, Fixo e domicílio noturno de Marte. Confere olhar penetrante, resistência interior e domínio de si, tornando você ${f ? "reservada, perspicaz e dotada" : "reservado, perspicaz e dotado"} de grande tenacidade, lealdade profunda e capacidade de atravessar crises com lucidez estratégica.`
    },
    Sagitário: {
        elem: "Fogo", mod: "Mutável", dom: "Júpiter",
        clima: "franqueza ética, visão ampla, amor pelo saber superior e busca de horizonte",
        asc: (f) => `Sagitário é um signo de Fogo, Mutável e domicílio diurno de Júpiter. Confere vitalidade expansiva, porte franco e espírito elevado, tornando você ${f ? "franca, generosa com os amigos e inclinada" : "franco, generoso com os amigos e inclinado"} a estudos superiores, viagens, ensino, leis ou cargos de confiança.`
    },
    Capricórnio: {
        elem: "Terra", mod: "Cardeal", dom: "Saturno",
        clima: "sobriedade, disciplina paciente, senso de dever e governo estruturado",
        asc: (f) => `Capricórnio é um signo de Terra, Cardeal e domicílio noturno de Saturno. Imprime compostura sóbria, resistência ao tempo e senso de realidade, tornando você ${f ? "madura, perseverante e comprometida" : "maduro, perseverante e comprometido"} com metas de longo prazo, responsabilidade prática e autoridade conquistada pelo mérito.`
    },
    Aquário: {
        elem: "Ar", mod: "Fixo", dom: "Saturno",
        clima: "razão independente, constância nos princípios, visão sistêmica e senso coletivo",
        asc: (f) => `Aquário é um signo de Ar, Fixo e domicílio diurno de Saturno. Molda a postura com sobriedade racional e independência de julgamento, tornando você ${f ? "observadora, fiel aos próprios princípios e voltada" : "observador, fiel aos próprios princípios e voltado"} para compreender sistemas amplos, cultivar amizades seletivas e preservar autonomia intelectual.`
    },
    Peixes: {
        elem: "Água", mod: "Mutável", dom: "Júpiter",
        clima: "empatia profunda, conciliação, imaginação ampla e receptividade espiritual",
        asc: (f) => `Peixes é um signo de Água, Mutável e domicílio noturno de Júpiter. Confere suavidade à constituição, percepção sutil e disposição compassiva, tornando você ${f ? "sensível, acolhedora e dotada" : "sensível, acolhedor e dotado"} de intuição ampla, flexibilidade e vocação para conciliar pessoas e ambientes.`
    }
};

/* Matriz Universal dos 7 Planetas Clássicos */
const PLANET_MATRIX = {
    Sol: {
        seitaIdeal: "Diurna",
        natureza: "O Sol (al-Shams) representa o espírito vital, a autoridade legítima, a honra, a figura paterna, chefes e figuras de poder, o propósito consciente e a clareza de direção.",
        forte: "Em dignidade essencial elevada (Domicílio ou Exaltação), o Sol expressa liderança legítima, vitalidade robusta, autonomia e facilidade para receber apoio de figuras influentes ou instituições respeitadas.",
        debil: "Em estado de debilidade essencial (Exílio ou Queda), o Sol exige esforço extra e maturidade para conquistar reconhecimento, podendo indicar fases em que a autoridade é contestada ou depende de negociação, alianças e validação de terceiros antes de se firmar.",
        moderado: "Em condição moderada ou peregrina, o Sol não dispõe de recursos próprios plenos no signo e apoia-se diretamente na força do seu dispositor, na casa que ocupa e nos aspectos que recebe para afirmar seu brilho e propósito.",
        casaIntro: "Na casa onde se aloja, o Sol indica a área concreta em que você busca brilho, reconhecimento, protagonismo e autonomia, e onde a figura paterna, chefes ou mentores exercem influência marcante."
    },
    Lua: {
        seitaIdeal: "Noturna",
        natureza: "A Lua (al-Qamar) governa o corpo físico, a alma sensitiva, a figura materna, a fortuna material, o público, a infância e o fluxo contínuo dos acontecimentos cotidianos.",
        forte: "Em dignidade essencial elevada (Domicílio em Câncer ou Exaltação em Touro), a Lua confere estabilidade emocional e física, boa nutrição, memória longa, popularidade natural e fluidez na condução dos assuntos materiais e domésticos.",
        debil: "Em estado de debilidade essencial (Exílio em Capricórnio ou Queda em Escorpião), a Lua aponta maior sensibilidade a oscilações de humor ou de saúde, responsabilidades precoces ou desafios na infância e a necessidade de superar carências materiais pela disciplina.",
        moderado: "Em condição moderada ou peregrina, a Lua adapta seu ritmo cotidiano ao temperamento do signo e depende do estado do seu dispositor e dos aspectos recebidos para estabilizar emoções, rotina e sustento.",
        casaIntro: "Na casa onde se posiciona, a Lua mostra o setor em que ocorrem as maiores mudanças, ciclos e flutuações da vida, bem como o terreno onde você busca acolhimento, segurança prática e conexão com o público."
    },
    Mercúrio: {
        seitaIdeal: "Versátil",
        natureza: "Mercúrio (ʿUṭārid) rege o intelecto, a razão, a fala, a escrita, o comércio, os cálculos, as viagens curtas, os irmãos e as habilidades técnicas. Na tradição árabe, assume a coloração dos planetas com quem faz aspecto e do signo que ocupa.",
        forte: "Em dignidade essencial elevada (Domicílio ou Exaltação em Gêmeos ou Virgem), Mercúrio entrega mente ágil, discernimento preciso, excelente capacidade de comunicação, domínio técnico e grande habilidade nos estudos e nos negócios.",
        debil: "Em estado de debilidade essencial (Exílio ou Queda em Sagitário ou Peixes), Mercúrio tende a um pensamento mais disperso ou excessivamente abstrato, exigindo método consciente para evitar falhas de comunicação, mal-entendidos ou erros de cálculo prático.",
        moderado: "Em condição moderada ou peregrina, Mercúrio opera como instrumento versátil que rende muito mais quando apoiado por rotina de estudo, revisão atenta e boa recepção do seu dispositor.",
        casaIntro: "Na casa onde reside, Mercúrio define o campo em que a mente permanece mais ativa — onde você estuda, analisa, negocia, escreve, organiza informações e estabelece trocas cotidianas."
    },
    Vênus: {
        seitaIdeal: "Noturna",
        natureza: "Vênus (al-Zuhrah) é o Benéfico Menor. Governa a harmonia, o amor, o casamento, os prazeres honestos, as artes, a beleza, a sociabilidade, a diplomacia e os bens móveis.",
        forte: "Em dignidade essencial elevada (Domicílio em Touro ou Libra, ou Exaltação em Peixes), Vênus manifesta afetividade generosa, facilidade social, bom gosto apurado, sorte nos relacionamentos e ganhos materiais obtidos sem desgaste extremo.",
        debil: "Em estado de debilidade essencial (Exílio em Áries ou Escorpião, ou Queda em Virgem), Vênus opera em terreno diferente da sua brandura natural, podendo gerar atritos afetivos, pragmatismo excessivo no amor ou paixões intensas e turbulentas que pedem maturidade e jogo de cintura.",
        moderado: "Em condição moderada ou peregrina, Vênus conserva sua inclinação conciliadora, mas depende dos aspectos e do dispositor para traduzir simpatia e estética em resultados concretos e duradouros.",
        casaIntro: "Na casa onde se encontra, Vênus indica onde você encontra prazer, concórdia, apoio feminino, alianças harmoniosas, facilidades materiais e espaço para expressão estética."
    },
    Marte: {
        seitaIdeal: "Noturna",
        natureza: "Marte (al-Mirrīkh) é o Maléfico Menor. Rege a ação executiva, a coragem, o corte, a separação, o conflito, o calor, cirurgias, irmãos homens e o esforço físico vigoroso.",
        forte: "Em dignidade essencial elevada (Domicílio em Áries ou Escorpião, ou Exaltação em Capricórnio), Marte canaliza sua força com iniciativa firme, excelente capacidade de defesa, sangue-frio estratégico e vitória sobre obstáculos exigentes.",
        debil: "Em estado de debilidade essencial (Exílio em Libra ou Touro, ou Queda em Câncer), Marte tende a ações impulsivas ou mal direcionadas, desgaste energético, irritabilidade ou conflitos domésticos e relacionais, exigindo autodomínio e cálculo antes de agir.",
        moderado: "Em condição moderada ou peregrina, Marte atua com ímpeto variável, precisando de metas bem definidas e apoio do seu dispositor para converter ardor combativo em conquistas reais sem desgastes desnecessários.",
        casaIntro: "Na casa onde cai, Marte aponta o terreno de maior gasto de energia, disputa, urgência ou risco de cortes e atritos, mas também a área em que você luta, defende seus limites e conquista resultados pela própria força."
    },
    Júpiter: {
        seitaIdeal: "Diurna",
        natureza: "Júpiter (al-Mushtarī) é o Benéfico Maior. Representa a expansão ordenada, a sabedoria, a justiça, a religião e a filosofia, os filhos, a riqueza, a abundância e a proteção providencial.",
        forte: "Em dignidade essencial elevada (Domicílio em Sagitário ou Peixes, ou Exaltação em Câncer), Júpiter promete prosperidade duradoura, ética elevada, apoio institucional, livramentos em momentos críticos e grande facilidade de crescimento.",
        debil: "Em estado de debilidade essencial (Exílio em Gêmeos ou Virgem, ou Queda em Capricórnio), Júpiter encontra limites para sua amplitude natural, podendo manifestar excesso de detalhes que bloqueiam a visão de conjunto, promessas que demoram a se cumprir ou crescimento mais lento e restrito.",
        moderado: "Em condição moderada ou peregrina, Júpiter mantém sua índole benévola e protetora, entregando frutos consistentes à medida que se apoia em estudo sério, honestidade e boa recepção do seu dispositor.",
        casaIntro: "Na casa onde se posiciona, Júpiter revela uma das áreas mais protegidas do mapa — fonte natural de crescimento, oportunidades, fé, conselhos sábios, boas alianças e ampliação de recursos."
    },
    Saturno: {
        seitaIdeal: "Diurna",
        natureza: "Saturno (Zuḥal) é o Maléfico Maior. Governa a restrição, o tempo, o frio, a estrutura, o trabalho árduo, o isolamento, a velhice, as perdas necessárias e o peso das responsabilidades.",
        forte: "Em dignidade essencial elevada (Domicílio em Capricórnio ou Aquário, ou Exaltação em Libra), Saturno converte rigor em disciplina inabalável, prudência administrativa, construção sólida de longo prazo e autoridade respeitada com o passar dos anos.",
        debil: "Em estado de debilidade essencial (Exílio em Câncer ou Leão, ou Queda em Áries), Saturno pode acentuar medos profundos, atrasos severos, rigidez, pessimismo ou bloqueios impostos por circunstâncias externas, exigindo resiliência e paciência estratégica.",
        moderado: "Em condição moderada ou peregrina, Saturno cobra seriedade, economia de esforços e planejamento realista, recompensando a constância somente após testes de perseverança.",
        casaIntro: "Na casa onde reside, Saturno revela exatamente onde a vida exige paciência, maturidade e trabalho duro — um setor sujeito a atrasos ou privações iniciais, mas capaz de gerar grande solidez e estabilidade na maturidade."
    }
};

const HOUSE_THEMES = {
    1: {
        titulo: "O Ascendente", classif: "Angular",
        curto: "identidade pessoal",
        longo: "corpo físico, mente, caráter, saúde geral, aparência, início da vida e temperamento",
        notaBase: "Na tradição clássica, a Primeira Casa é a âncora da encarnação e o leme de toda a carta. Planetas aqui presentes marcam profundamente a fisionomia e a personalidade."
    },
    2: {
        titulo: "Portal dos Bens", classif: "Sucedente",
        curto: "sustento material",
        longo: "recursos financeiros, bens móveis, dinheiro ganho pelo próprio esforço, sustento e aliados financeiros",
        notaBase: "A Segunda Casa mede a capacidade de gerar, conservar e administrar o próprio sustento ao longo da vida."
    },
    3: {
        titulo: "Deusa (O Lugar da Lua)", classif: "Cadente",
        curto: "comunicação",
        longo: "irmãos, vizinhos, parentes próximos, viagens curtas, comunicação cotidiana, ensino básico e práticas espirituais diárias",
        notaBase: "Tradicionalmente chamada de Deusa por abrigar o júbilo da Lua, a Terceira Casa governa o entorno imediato, os deslocamentos breves e o aprendizado prático."
    },
    4: {
        titulo: "O Fundo do Céu", classif: "Angular",
        curto: "lar e raízes",
        longo: "pai, ancestralidade, família de origem, imóveis, terras, patrimônio oculto, cidade natal e o desfecho da vida",
        notaBase: "A Quarta Casa é a raiz subterrânea do mapa (al-Watad al-Arḍ): sustenta a linhagem, os bens imóveis e a qualidade da velhice."
    },
    5: {
        titulo: "Boa Fortuna", classif: "Sucedente",
        curto: "alegria e filhos",
        longo: "filhos, gestação, prazeres honestos, festas, romances, jogos, criatividade e presentes",
        notaBase: "Sede do júbilo de Vênus, a Quinta Casa trata da fecundidade, da alegria de viver e dos frutos criativos e afetivos."
    },
    6: {
        titulo: "Má Fortuna", classif: "Cadente",
        curto: "rotina e saúde",
        longo: "doenças físicas, trabalho árduo ou subordinado, empregados, animais de pequeno porte e rotinas cansativas",
        notaBase: "Casa cadente e avessa ao Ascendente, tradicionalmente associada às exigências do corpo, aos desgastes da rotina e ao serviço disciplinado."
    },
    7: {
        titulo: "O Descendente", classif: "Angular",
        curto: "relacionamentos",
        longo: "casamento, cônjuge, parcerias comerciais, contratos, processos judiciais e inimigos declarados",
        notaBase: "A Sétima Casa representa o outro em todas as suas formas: o cônjuge, os sócios, os pactos formais e eventuais opositores abertos."
    },
    8: {
        titulo: "O Portal Inativo", classif: "Sucedente",
        curto: "recursos compartilhados",
        longo: "heranças, dinheiro do cônjuge ou de sócios, dívidas, impostos, angústia mental, medos e transições profundas",
        notaBase: "Por ser uma casa avessa ao Ascendente (sem aspecto ptolemaico com a Casa 1), seus temas envolvem recursos que dependem de terceiros, partilhas e encerramentos de ciclo."
    },
    9: {
        titulo: "Deus (O Lugar do Sol)", classif: "Cadente",
        curto: "estudos superiores",
        longo: "religião, filosofia, ensino superior, sabedoria, viagens longas, estrangeiro, leis e sonhos proféticos",
        notaBase: "Sede do júbilo do Sol, a Nona Casa é o domínio da elevação intelectual, da ética, do saber superior e dos horizontes distantes."
    },
    10: {
        titulo: "O Meio do Céu", classif: "Angular",
        curto: "carreira",
        longo: "carreira, profissão, honra, reputação pública, autoridade, chefes e projeção social",
        notaBase: "O ponto mais alto e visível do céu natal (Wasaṭ al-Samāʾ): revela o ofício, o prestígio público e a marca concreta deixada no mundo."
    },
    11: {
        titulo: "Bom Daemon", classif: "Sucedente",
        curto: "amizades e alianças",
        longo: "amigos, protetores, benfeitores, esperanças, desejos realizados e lucros provenientes da carreira",
        notaBase: "Uma das casas mais afortunadas da carta — júbilo de Júpiter e 2ª casa a partir da 10ª — ligada aos ganhos do trabalho e ao amparo de boas companhias."
    },
    12: {
        titulo: "Mau Daemon", classif: "Cadente",
        curto: "vida interior",
        longo: "inimigos ocultos, isolamento, recolhimento, hospitais, autossabotagem, tristeza, exílio e animais de grande porte",
        notaBase: "Casa cadente e avessa ao Ascendente, onde as forças operam nos bastidores — pedindo vigilância contra desgastes silenciosos, mas podendo favorecer pesquisa reservada e vida contemplativa."
    }
};

const PLANET_FIRDARIA_TONE = {
    Sol: "um tempo de maior clareza pessoal, protagonismo e busca por reconhecimento digno",
    Lua: "um ciclo de mudanças importantes, maior sensibilidade emocional e atenção redobrada ao lar, à família e aos recursos diários",
    Mercúrio: "um período movimentado, voltado para estudos, conversas decisivas, contratos, trabalho intelectual e ajustes de rotina",
    Vênus: "uma fase mais leve e favorável aos afetos, à concórdia, às boas companhias e ao bem-estar material",
    Marte: "um período dinâmico e decisivo, que desperta coragem para mudar de direção, defender interesses e superar inércias, pedindo calma contra atritos",
    Júpiter: "uma fase de abertura de portas, alívio após esforços anteriores, bons conselhos, estudos elevados e crescimento honrado",
    Saturno: "uma etapa mais séria e estruturante, que pede paciência, organização, cuidado com a saúde e decisões realistas de longo prazo",
    "Nodo Norte": "um ciclo de expansão acelerada, abertura de novos horizontes e maior visibilidade pública",
    "Nodo Sul": "um ciclo de depuração, sobriedade e fechamento de etapas que já cumpriram seu papel"
};

function getLifeStageSentence(age) {
    if (age < 13) return "Na infância, este ciclo reflete-se sobretudo no ambiente familiar, no cuidado dos pais e nos primeiros passos da escola.";
    if (age < 21) return "Na adolescência e início da juventude, este ciclo molda as amizades, os estudos e as primeiras escolhas de autonomia.";
    if (age < 36) return "Na fase jovem-adulta, este período atua diretamente sobre a construção da carreira, a independência financeira e as decisões afetivas.";
    if (age < 55) return "Na maturidade, este ciclo destaca a consolidação do patrimônio, as responsabilidades familiares e o reconhecimento profissional.";
    return "Na maturidade avançada, este período privilegia a colheita do legado, a transmissão de sabedoria e a serenidade na condução da vida.";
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

function getAspectBetweenSigns(signIdx1, signIdx2) {
    const d = Math.min((signIdx1 - signIdx2 + 12) % 12, (signIdx2 - signIdx1 + 12) % 12);
    if (d === 0) return "conjunção (em casa própria)";
    if (d === 2) return "sextil";
    if (d === 3) return "quadratura";
    if (d === 4) return "trígono";
    if (d === 6) return "oposição";
    return "aversão";
}

function summarizePlanetAspects(pNome, calculo) {
    const lista = (calculo.aspectosDetalhados || []).filter((a) => a.p1 === pNome || a.p2 === pNome);
    if (!lista.length) return "";
    const harm = lista.filter((a) => ["Trígono", "Sextil"].includes(a.aspecto));
    const tens = lista.filter((a) => ["Quadratura", "Oposição"].includes(a.aspecto));
    const conj = lista.filter((a) => a.aspecto === "Conjunção");
    const partes = [];
    if (conj.length) {
        partes.push(`une-se corporalmente a ${conj.map((a) => (a.p1 === pNome ? a.p2 : a.p1)).join(" e ")}`);
    }
    if (harm.length) {
        partes.push(`recebe apoio harmônico (${harm.map((a) => `${a.aspecto.toLowerCase()} de ${a.p1 === pNome ? a.p2 : a.p1}${a.recepcao ? " com recepção" : ""}`).slice(0, 2).join(" e ")})`);
    }
    if (tens.length) {
        partes.push(`enfrenta contraste ativo (${tens.map((a) => `${a.aspecto.toLowerCase()} com ${a.p1 === pNome ? a.p2 : a.p1}${a.recepcao ? " amenizada por recepção" : ""}`).slice(0, 2).join(" e ")})`);
    }
    return partes.length ? ` No diálogo dos aspectos, ${partes.join("; ")}.` : "";
}

/* ==========================================================================
   1. CAPÍTULO 2 — ASCENDENTE (AL-ṬĀLIʿ) EM PROSA CLÁSSICA LONGA
   ========================================================================== */
function buildAscendantProse(calculo, isFem) {
    const ascSign = calculo.angulos.asc.signo;
    const sp = SIGN_PROSE[ascSign] || SIGN_PROSE.Áries;
    const regNome = SIGNS.find((s) => s.nome === ascSign)?.regente || "Sol";
    const regP = calculo.planetas[regNome];
    const regHouse = regP?.house || 1;
    const htReg = HOUSE_THEMES[regHouse] || HOUSE_THEMES[1];
    const tipoCasaReg = classifyHouseType(regHouse);

    const ocupantes1 = Object.values(calculo.planetas || {}).filter((p) => p.house === 1);
    const ocupTxt = ocupantes1.length
        ? ` A presença direta de ${ocupantes1.map((p) => `${p.nome} (${p.formatado})`).join(" e ")} na Casa 1 modifica de forma visível a aparência física, o temperamento e o modo como você se impõe ao mundo.`
        : ` Sem planetas residentes na Casa 1, a fisionomia e o rumo pessoal seguem com pureza a qualidade de ${ascSign} (${sp.elem}, ${sp.mod}) e a condição do seu regente.`;

    const forcaCasaReg = tipoCasaReg === "angular"
        ? `Por ocupar uma casa angular (Casa ${regHouse}), o regente do Ascendente dispõe de grande protagonismo, visibilidade e capacidade concreta de conduzir o próprio destino.`
        : tipoCasaReg === "sucedente"
            ? `Por ocupar uma casa sucedente (Casa ${regHouse}), o regente do Ascendente constrói estabilidade de forma gradual, consolidando frutos consistentes ao longo do tempo.`
            : `Por ocupar uma casa cadente (Casa ${regHouse}), o regente do Ascendente indica uma trajetória mais voltada ao aprendizado, aos bastidores ou à adaptação às circunstâncias externas, exigindo direcionamento consciente.`;

    const tierReg = getDignityTier(regP);
    const digRegTxt = tierReg === "forte"
        ? `${regNome} possui dignidade essencial elevada em ${regP.signo}, garantindo autonomia e recursos próprios ao leme da natividade.`
        : tierReg === "debil"
            ? `${regNome} encontra-se debilitado em ${regP.signo}, o que pede paciência, amadurecimento e alianças sábias para que o seu potencial se firme plenamente.`
            : `${regNome} atua em condição moderada em ${regP.signo} (${(regP.dignidades || []).join(", ")}), apoiando-se na casa que ocupa e nos aspectos recebidos.`;

    return `${sp.asc(isFem)}${ocupTxt} O regente do Ascendente (Al-Ṭāliʿ) é ${regNome}, posicionado na Casa ${regHouse} em ${regP?.signo || ascSign}. Na prática, isso direciona grande parte da sua energia vital, das suas escolhas e do seu rumo de vida para os temas de ${htReg.longo}. ${forcaCasaReg} ${digRegTxt}${summarizePlanetAspects(regNome, calculo)}`;
}

/* ==========================================================================
   2. CAPÍTULOS 2, 3 E 4 — PLANETAS (NATUREZA + SIGNO + SEITA + CASA)
   ========================================================================== */
function buildPlanetSignAndHouseProse(p, calculo, isFem) {
    const sp = SIGN_PROSE[p.signo] || SIGN_PROSE.Áries;
    const pm = PLANET_MATRIX[p.nome];
    const ht = HOUSE_THEMES[p.house] || HOUSE_THEMES[1];
    const seita = calculo.seita || "Diurna";
    const tier = getDignityTier(p);
    const emSeita = isPlanetInSect(p.nome, seita);

    const dispNome = SIGNS.find((s) => s.nome === p.signo)?.regente;
    const dispP = calculo.planetas[dispNome];

    // 1. Bloco No Signo (Natureza Universal + Condição no Signo + Seita + Acidentais)
    const digLabel = (p.dignidades || []).join(", ") || "Peregrino";
    let blocoSigno = `${pm.natureza} Posicionado em ${p.signo} (signo de ${sp.elem}, ${sp.mod}), ${p.nome} expressa sua força por meio de ${sp.clima}. `;

    if (tier === "forte") blocoSigno += `${pm.forte} (${digLabel}). `;
    else if (tier === "debil") blocoSigno += `${pm.debil} (${digLabel}). `;
    else blocoSigno += `${pm.moderado} (${digLabel}). `;

    if (emSeita === true) {
        blocoSigno += `Por se tratar de uma natividade ${seita.toLowerCase()}, ${p.nome} atua em seita (favorecido pela luz da carta), operando de maneira mais ordenada, construtiva e cooperativa com o conjunto da sua trajetória.`;
    } else if (emSeita === false) {
        blocoSigno += `Atuando fora de seita nesta carta ${seita.toLowerCase()}, ${p.nome} pede maior vigilância, moderação e consciência prática para que seus impulsos não gerem excessos ou desgastes desnecessários.`;
    } else {
        blocoSigno += `Como astro versátil quanto à seita, ${p.nome} ajusta seu temperamento ao signo de ${p.signo} e aos planetas que o testemunham por aspecto.`;
    }

    if (p.retrograde) {
        blocoSigno += " Por estar em movimento retrógrado (Rājiʿ), volta parte da sua energia para dentro, exigindo revisão cuidadosa, vagar e amadurecimento antes de decisões definitivas.";
    }
    if (p.solarCondition && p.solarCondition !== "Livre") {
        blocoSigno += ` Quanto à relação solar, encontra-se ${p.solarCondition.toLowerCase()}, o que reduz sua visibilidade imediata e pede paciência até que seus frutos ganhem clareza plena.`;
    }
    if (p.pitted) {
        blocoSigno += " Ocupando um Grau Poço (al-Ḥufar), pode enfrentar travas pontuais no arranque, beneficiando-se de persistência metódica e apoio externo.";
    }
    if (dispP && dispNome !== p.nome) {
        blocoSigno += ` Seu dispositor é ${dispNome} (na Casa ${dispP.house} em ${dispP.signo}), que fornece o suporte prático para a realização dessas promessas.`;
    }

    // 2. Bloco Na Casa (Assuntos da Casa + Tipo de Casa + Aspectos)
    const tipoCasa = classifyHouseType(p.house);
    const forcaLocal = tipoCasa === "angular"
        ? `Por estar em uma casa angular (Watad), ${p.nome} atua com máxima visibilidade, vigor e impacto direto sobre os eventos concretos da sua vida.`
        : tipoCasa === "sucedente"
            ? `Por ocupar uma casa sucedente, ${p.nome} desenvolve seus resultados de modo contínuo e sustentável, ganhando firmeza com o amadurecimento.`
            : `Por situar-se em uma casa cadente, ${p.nome} tende a manifestar-se de maneira mais reservada, preparatória ou voltada ao aprendizado, pedindo iniciativa deliberada.`;

    const aspResumo = summarizePlanetAspects(p.nome, calculo);
    const blocoCasa = `${pm.casaIntro} Na ${p.house}.ª Casa (${ht.titulo}), ${p.nome} concentra sua atuação diretamente sobre ${ht.longo}. ${forcaLocal}${aspResumo}`;

    return { textoSigno: blocoSigno.trim(), textoCasa: blocoCasa.trim() };
}

/* ==========================================================================
   3. CAPÍTULO 4 — NODOS LUNARES (CABEÇA E CAUDA DO DRAGÃO)
   ========================================================================== */
function buildNodesProse(calculo) {
    const ascSignIdx = Math.floor(norm360(calculo.angulos.asc.lon) / 30);
    const nnCasa = ((Math.floor(norm360(calculo.angulos.nodoNorte.lon) / 30) - ascSignIdx + 12) % 12) + 1;
    const nsCasa = ((Math.floor(norm360(calculo.angulos.nodoSul.lon) / 30) - ascSignIdx + 12) % 12) + 1;

    const htN = HOUSE_THEMES[nnCasa];
    const htS = HOUSE_THEMES[nsCasa];

    const planetasN = Object.values(calculo.planetas || {}).filter((p) => p.house === nnCasa);
    const planetasS = Object.values(calculo.planetas || {}).filter((p) => p.house === nsCasa);

    let extraN = "";
    if (planetasN.length) {
        const temBen = planetasN.some((p) => BENEFICOS.includes(p.nome));
        const temMal = planetasN.some((p) => MALEFICOS.includes(p.nome));
        extraN = ` Compartilhando a casa com ${planetasN.map((p) => p.nome).join(" e ")}, ${temBen && !temMal
            ? "multiplica as benesses, o amparo e o potencial de ganho desse testemunho benéfico"
            : temMal
                ? "amplia a intensidade dessa atuação, podendo exagerar desafios embora ainda abra margem para ganhos materiais concretos"
                : "eleva a visibilidade e o alcance prático dessa posição natal"
            }.`;
    }

    let extraS = "";
    if (planetasS.length) {
        const temMal = planetasS.some((p) => MALEFICOS.includes(p.nome));
        extraS = ` Dividindo a casa com ${planetasS.map((p) => p.nome).join(" e ")}, ${temMal
            ? "exige cautela redobrada, sobriedade e proteção contra desgastes ou perdas nos assuntos desse setor"
            : "convida a depurar expectativas, soltar excessos e conservar apenas o que possui valor sólido e espiritual"
            }.`;
    }

    return {
        norte: `Nodo Norte (Caput Draconis / Cabeça do Dragão) em ${calculo.angulos.nodoNorte.signo} (${calculo.angulos.nodoNorte.formatado} · Casa ${nnCasa}): Na tradição medieval (Māshāʾallāh, Abū Maʿshar e Ibn Ezra), a Cabeça do Dragão possui natureza benéfica, semelhante à de Júpiter e Vênus. Ela aumenta, expande e traz ganho material ou destaque ao planeta e ao setor que toca. Alojada na Casa ${nnCasa} (${htN.titulo}), amplifica as oportunidades, o volume e a projeção ligados a ${htN.longo}.${extraN}`,
        sul: `Nodo Sul (Cauda Draconis / Cauda do Dragão) em ${calculo.angulos.nodoSul.signo} (${calculo.angulos.nodoSul.formatado} · Casa ${nsCasa}): Na tradição clássica, a Cauda do Dragão possui natureza maléfica e redutora, análoga à de Saturno e Marte. Ela diminui, esvazia, dispersa ou espiritualiza os assuntos onde cai, assinalando áreas de desapego, redução de excessos ou circunstâncias que escapam ao controle estritamente mundano. Situada na Casa ${nsCasa} (${htS.titulo}), pede discernimento e medida nos temas de ${htS.longo}.${extraS}`
    };
}

/* ==========================================================================
   4. CAPÍTULO 5 — AS 12 CASAS (ROTEIRO CLÁSSICO DE 4 PASSOS)
   ========================================================================== */
function buildTwelveHousesProse(calculo, mapa) {
    const ascSignIdx = Math.floor(norm360(calculo.angulos.asc.lon) / 30);
    const seita = calculo.seita || "Diurna";
    const todasCasas = [];

    for (let h = 1; h <= 12; h++) {
        const signIdx = (ascSignIdx + h - 1) % 12;
        const signObj = SIGNS[signIdx];
        const sp = SIGN_PROSE[signObj.nome];
        const ht = HOUSE_THEMES[h];
        const regNome = signObj.regente;
        const regP = calculo.planetas[regNome];
        const regHouse = regP?.house || 1;
        const htReg = HOUSE_THEMES[regHouse];
        const regTipoCasa = classifyHouseType(regHouse);
        const regTier = getDignityTier(regP);

        const ocupantes = Object.values(calculo.planetas || {}).filter((p) => p.house === h);

        // Passo 1: Signo na Casa (Clima, Elemento e notas específicas clássicas)
        let p1 = `Classificada como casa ${ht.classif}, a ${h}.ª Casa governa ${ht.longo}. ${ht.notaBase} Com ${signObj.nome} (${sp.elem}, ${sp.mod}) neste setor, o "clima" que orienta estes assuntos é marcado por ${sp.clima}.`;

        if (h === 5) {
            if (SIGNOS_FERTEIS.includes(signObj.nome)) {
                p1 += ` Por ser ${signObj.nome} um signo tradicionalmente fértil, favorece a fecundidade, a criatividade abundante e alegrias afetivas.`;
            } else if (SIGNOS_ESTEREIS.includes(signObj.nome)) {
                p1 += ` Por ser ${signObj.nome} um signo tradicionalmente considerado estéril ou restrito em fertilidade, indica critério mais seletivo, atrasos ou maior ponderação nos assuntos ligados a filhos e romances.`;
            }
        }
        if (h === 6) {
            const natDoenca = ["Marte", "Sol"].includes(regNome)
                ? "tendências de natureza quente ou inflamatória"
                : ["Saturno", "Lua"].includes(regNome)
                    ? "tendências de natureza fria, úmida ou de evolução mais lenta e crônica"
                    : "desequilíbrios ligados à rotina, ao sistema nervoso ou aos excessos";
            p1 += ` Como regente da Casa 6, ${regNome} sinaliza atenção preventiva sobretudo a ${natDoenca}.`;
        }

        // Passo 2: Planetas Presentes na Casa
        let p2 = "";
        if (ocupantes.length) {
            const descOcup = ocupantes.map((op) => {
                const tierOp = getDignityTier(op);
                const emSeitaOp = isPlanetInSect(op.nome, seita);
                if (BENEFICOS.includes(op.nome)) {
                    return `${op.nome} (${op.formatado}, ${(op.dignidades || []).join(", ")}), um benéfico que traz amparo, proteção e fluidez direta a este setor`;
                }
                if (MALEFICOS.includes(op.nome)) {
                    const amenizado = tierOp === "forte" || emSeitaOp === true;
                    return `${op.nome} (${op.formatado}, ${(op.dignidades || []).join(", ")}), um maléfico que impõe testes, exigências ou necessidade de firmeza${amenizado ? " — porém amenizado por sua condição favorável de dignidade ou seita, convertendo esforço em solidez" : " — exigindo prudência estratégica e autocontrole para evitar desgastes ou atrasos"}`;
                }
                return `${op.nome} (${op.formatado}, ${(op.dignidades || []).join(", ")}), que coloca protagonismo direto e atividade constante nesta área`;
            }).join("; além de ");
            p2 = ` Como ocupante direto da casa, destaca-se ${descOcup}.`;
        } else {
            p2 = ` Sem planetas residentes neste signo, o ritmo concreto desta área acompanha de perto o estado, os aspectos e os ciclos temporais do seu regente (${regNome} na Casa ${regHouse}).`;
        }

        // Passo 3: O Regente da Casa (Dispositor / "Dono do Imóvel")
        const relSigno = getAspectBetweenSigns(signIdx, regP.signIndex);
        let relTxt = "";
        if (relSigno === "conjunção (em casa própria)") {
            relTxt = `${regNome} está instalado na própria casa que governa, conferindo autonomia direta, firmeza e capacidade de resolver estes assuntos pelas próprias mãos.`;
        } else if (relSigno === "aversão") {
            relTxt = `${regNome} situa-se em aversão à própria casa (sem enxergá-la por aspecto clássico), o que faz com que os temas corram por caminhos indiretos ou peçam atenção deliberada e organização consciente.`;
        } else if (relSigno === "trígono" || relSigno === "sextil") {
            relTxt = `${regNome} testemunha a própria casa por ${relSigno} de signo inteiro, derramando cooperação, harmonia e facilidade prática sobre este setor.`;
        } else {
            relTxt = `${regNome} forma ${relSigno} por signo inteiro com a casa que governa, indicando resultados conquistados mediante esforço ativo, equilíbrio de contrastes e superação de resistências.`;
        }

        const condReg = regTier === "forte"
            ? `Com dignidade essencial elevada (${(regP.dignidades || []).join(", ")}), o dispositor possui recursos plenos para entregar frutos sólidos.`
            : regTier === "debil"
                ? `Por encontrar-se debilitado (${(regP.dignidades || []).join(", ")}), o dispositor pede paciência, amadurecimento e cuidado contra entraves iniciais.`
                : `Atuando em condição moderada (${(regP.dignidades || []).join(", ")}), concretiza seus resultados por meio de método e constância.`;

        const p3 = ` O regente da casa é ${regNome}, posicionado na Casa ${regHouse} em ${regP.signo} (casa ${regTipoCasa}). Na prática, isso conecta diretamente os assuntos de ${ht.curto} (Casa ${h}) a ${htReg.longo} (Casa ${regHouse}). ${relTxt} ${condReg}`;

        // Passo 4: Aspectos ao Regente, Partes Árabes e Estrelas Fixas
        const aspReg = summarizePlanetAspects(regNome, calculo);

        const angSub = h === 1
            ? calculo.angulos.asc.formatado
            : h === 4
                ? calculo.angulos.ic?.formatado || `${signObj.nome} 00°00'`
                : h === 7
                    ? calculo.angulos.dsc?.formatado || `${signObj.nome} 00°00'`
                    : h === 10
                        ? calculo.angulos.mc.formatado
                        : `${signObj.nome} 00°00'`;

        todasCasas.push({
            numero: h,
            titulo: ht.titulo,
            classificacao: ht.classif,
            subtitulo: `Signo: ${signObj.nome} (${sp.elem}, ${sp.mod}) · Referência: ${angSub} · Regente: ${regNome} (na Casa ${regHouse})`,
            leitura: `${p1}${p2}${p3}${aspReg}`.trim()
        });
    }

    return todasCasas;
}

/* ==========================================================================
   5. CAPÍTULO 5 (FINAL) — O CENÁRIO GERAL, PROPÓSITO E TEMAS IMPORTANTES
   ========================================================================== */
function buildCenarioGeralCap5(calculo, mapa) {
    const nome = mapa?.nome || "o nativo";
    const seita = calculo.seita || "Diurna";
    const ascSign = calculo.angulos.asc.signo;
    const spAsc = SIGN_PROSE[ascSign] || SIGN_PROSE.Áries;
    const regAscNome = SIGNS.find((s) => s.nome === ascSign)?.regente || "Sol";
    const regAsc = calculo.planetas[regAscNome];

    const almNome = calculo.almuten?.vencedor || regAscNome;
    const almPts = calculo.almuten?.pontos || 0;
    const almP = calculo.planetas[almNome];

    const tempPrincipal = calculo.temperamentoInfo?.principal || calculo.temperamento?.principal || "Equilibrado";
    const tempSub = calculo.temperamentoInfo?.subtitulo ? ` (${calculo.temperamentoInfo.subtitulo})` : "";

    // 1. Contexto Geral, Seita, Temperamento e Almuten
    const contextoGeral = `Observando a natividade de ${nome} em conjunto, a estrutura da vida apoia-se em uma carta ${seita}, de temperamento ${tempPrincipal}${tempSub}, com Ascendente em ${ascSign} (${spAsc.clima}). O regente do Ascendente (${regAscNome} na Casa ${regAsc?.house || 1}) e o comandante geral da figura (Almuten Figuris: ${almNome}, na Casa ${almP?.house || 1} com ${almPts} pontos) mostram que a sua trajetória se constrói pela coerência entre a sua base pessoal e a dedicação constante às metas concretas que você escolhe abraçar.`;

    // 2. Temas Mais Importantes e Eixo dos Nodos (+ Estrela Fixa mais estreita)
    const contagemCasas = {};
    for (const p of Object.values(calculo.planetas || {})) {
        contagemCasas[p.house] = (contagemCasas[p.house] || 0) + 1;
    }
    const casaFocoNum = Number(
        Object.entries(contagemCasas).sort((a, b) => b[1] - a[1])[0]?.[0] || almP?.house || 10
    );
    const ascSignIdx = Math.floor(norm360(calculo.angulos.asc.lon) / 30);
    const casaFocoSigno = SIGNS[(ascSignIdx + casaFocoNum - 1) % 12].nome;
    const nnCasa = ((Math.floor(norm360(calculo.angulos.nodoNorte.lon) / 30) - ascSignIdx + 12) % 12) + 1;
    const nsCasa = ((Math.floor(norm360(calculo.angulos.nodoSul.lon) / 30) - ascSignIdx + 12) % 12) + 1;

    const topEstrela = (calculo.estrelasConjuncoes || [])[0];
    const estrelaFrase = topEstrela
        ? ` No plano das Estrelas Fixas, destaca-se o contato estreito de ${topEstrela.estrela} sobre ${topEstrela.alvo} (Casa ${topEstrela.casa}), acrescentando projeção e relevo especial aos temas dessa casa.`
        : "";

    const temasENodos = `A concentração planetária indica que os capítulos mais decisivos da sua história giram em torno da Casa ${casaFocoNum} (${casaFocoSigno}) — voltada para ${HOUSE_THEMES[casaFocoNum].longo}. Somado a isso, o eixo dos Nodos Lunares aponta onde a vida pede expansão e onde pede medida: o Nodo Norte na Casa ${nnCasa} (${calculo.angulos.nodoNorte.signo}) amplia oportunidades e aprendizado ligados a ${HOUSE_THEMES[nnCasa].longo}, enquanto o Nodo Sul na Casa ${nsCasa} (${calculo.angulos.nodoSul.signo}) convida você a evitar excessos ou teimosias em ${HOUSE_THEMES[nsCasa].longo}.${estrelaFrase}`;

    // 3. Propósito e Direção (Espírito, Fortuna e Meio do Céu)
    const fortuna = (calculo.partes || []).find((pt) => pt.nome === "Fortuna") || calculo.partes?.[0];
    const espirito = (calculo.partes || []).find((pt) => pt.nome === "Espírito") || calculo.partes?.[1];
    const mcSign = calculo.angulos.mc.signo;
    const spMc = SIGN_PROSE[mcSign] || SIGN_PROSE.Áries;

    const propositoEDirecao = `Na tradição árabe, o propósito consciente lê-se na aliança entre o Lote do Espírito (na Casa ${espirito?.house || 10} em ${espirito?.signo || mcSign}), o Meio do Céu (em ${mcSign}, marcado por ${spMc.clima}) e o Lote da Fortuna (na Casa ${fortuna?.house || 1} em ${fortuna?.signo || ascSign}). Na prática, você sente plenitude e direção clara quando une a vocação intencional ligada a ${HOUSE_THEMES[espirito?.house || 10].curto} com a base prática e material de ${HOUSE_THEMES[fortuna?.house || 1].curto}, construindo um legado sólido através do seu trabalho.`;

    // 4. Desafios e Pontos de Amadurecimento (Maléfico fora de seita)
    const maleficoFora = seita === "Diurna" ? calculo.planetas.Marte : calculo.planetas.Saturno;
    const desafios = `Pela condição da Seita (${seita.toLowerCase()}), o ponto que mais testa o seu equilíbrio e exige paciência estratégica é ${maleficoFora.nome} na Casa ${maleficoFora.house} (${maleficoFora.signo}), ligado a ${HOUSE_THEMES[maleficoFora.house].longo}. Longe de ser um obstáculo intransponível, esse setor funciona como escola de disciplina, autocontrole e maturidade.`;

    // 5. Compreensão das Dinâmicas da Vida (Aspecto mais estreito + Benéfico de seita)
    const topAsp = (calculo.aspectosDetalhados || [])[0];
    const beneficoSeita = seita === "Diurna" ? calculo.planetas.Júpiter : calculo.planetas.Vênus;
    const beneficoApoio = seita === "Diurna" ? calculo.planetas.Vênus : calculo.planetas.Júpiter;

    const aspFrase = topAsp
        ? `No diálogo entre os planetas, o aspecto mais estreito da carta é ${topAsp.tituloLinha1} (${topAsp.tituloLinha2}), atuando como um fio condutor constante: ${topAsp.texto}`
        : "No diálogo entre os planetas, o equilíbrio das casas e dos dispositores conduz o ritmo dos acontecimentos de forma gradual e estruturada.";

    const dinamicasVida = `${aspFrase} Como contrapeso protetor, o seu maior amparo natural encontra-se em ${beneficoSeita.nome} na Casa ${beneficoSeita.house} (${beneficoSeita.signo}) — apoiado por ${beneficoApoio.nome} na Casa ${beneficoApoio.house}. Compreender o seu mapa é reconhecer onde avançar com confiança e onde agir com método e serenidade para colher frutos duradouros.`;

    return {
        contextoGeral,
        temasENodos,
        propositoEDirecao,
        desafios,
        dinamicasVida
    };
}

/* ==========================================================================
   6. CAPÍTULO 6 — TRANSLAÇÃO E COLEÇÃO DE LUZ + CONTRASTE DE NATUREZAS
   ========================================================================== */
function computeTranslationAndCollection(calculo) {
    const aspectos = (calculo.aspectosDetalhados || []).filter(
        (a) => PLANET_SPEED_RANK[a.p1] && PLANET_SPEED_RANK[a.p2]
    );
    const hasAspect = (a, b) =>
        aspectos.some((x) => (x.p1 === a && x.p2 === b) || (x.p1 === b && x.p2 === a));

    const resultados = [];
    const planetas = Object.values(calculo.planetas);

    for (const p of planetas) {
        const sepFrom = [];
        const appTo = [];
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
            const s = sepFrom[0];
            const ap = appTo[0];
            if (s.alvo !== ap.alvo) {
                const cP = calculo.planetas[p.nome].house;
                const cA = calculo.planetas[s.alvo].house;
                const cB = calculo.planetas[ap.alvo].house;
                resultados.push({
                    tipo: "Translação de Luz",
                    titulo: `Translação de Luz por ${p.nome} (Casa ${cP})`,
                    texto: `${p.nome} acabou de se separar de ${s.asp.aspecto.toLowerCase()} com ${s.alvo} (Casa ${cA}, orbe ${s.asp.orb.toFixed(2)}°) e aplica diretamente a ${ap.alvo} (${ap.asp.aspecto.toLowerCase()} aplicativo, Casa ${cB}). Na doutrina árabe (Māshāʾallāh e Sahl ibn Bishr), ${p.nome} atua como mensageiro que transporta a virtude de ${s.alvo} para ${ap.alvo}, usando os assuntos da Casa ${cP} (${HOUSE_THEMES[cP].curto}) como ponte concreta entre a Casa ${cA} e a Casa ${cB}.`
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
                    const a1 = aplicantes[i];
                    const a2 = aplicantes[j];
                    if (!hasAspect(a1.planeta, a2.planeta)) {
                        const cC = col.house;
                        const c1 = calculo.planetas[a1.planeta].house;
                        const c2 = calculo.planetas[a2.planeta].house;
                        resultados.push({
                            tipo: "Coleção de Luz",
                            titulo: `Coleção de Luz por ${col.nome} (Casa ${cC})`,
                            texto: `${a1.planeta} (Casa ${c1}) e ${a2.planeta} (Casa ${c2}), que não se comunicam diretamente por orbe, aplicam ambos a ${col.nome}. Desse modo, ${col.nome} reúne e media os interesses dessas duas áreas por intermédio da Casa ${cC} (${HOUSE_THEMES[cC].curto}).`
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
        { p1: "Sol", p2: "Saturno", contraste: "Calor vital luminoso vs. Frio e contenção", equilibrio: "O amadurecimento dos anos converte a cautela saturnina em autoridade estável, senso de medida e liderança respeitada." },
        { p1: "Marte", p2: "Vênus", contraste: "Corte executivo vs. Conciliação e brandura", equilibrio: "A cortesia de Vênus tempera o ímpeto de Marte, permitindo agir com firmeza e determinação sem perder a diplomacia no trato social." },
        { p1: "Mercúrio", p2: "Júpiter", contraste: "Análise minuciosa vs. Visão geral e ética", equilibrio: "Boa aliança entre o cálculo técnico e o saber superior, favorecendo administração, ensino, conselho e decisões ponderadas." },
        { p1: "Júpiter", p2: "Marte", contraste: "A lei e a moderação vs. A audácia e o combate", equilibrio: "Júpiter orienta o ímpeto de Marte para obras justas, defesa do patrimônio e rápida recuperação diante das crises." },
        { p1: "Lua", p2: "Marte", contraste: "Sensibilidade e nutrição vs. Calor incisivo", equilibrio: "Dá prontidão de ânimo e coragem para conquistar bens pelo próprio esforço, pedindo apenas serenidade nas discussões domésticas." }
    ];

    const signAspectName = (idx1, idx2) => {
        const d = Math.min((idx1 - idx2 + 12) % 12, (idx2 - idx1 + 12) % 12);
        if (d === 0) return "Conjunção";
        if (d === 2) return "Sextil";
        if (d === 3) return "Quadratura";
        if (d === 4) return "Trígono";
        if (d === 6) return "Oposição";
        return null;
    };

    return pares.map((par, i) => {
        const a = calculo.planetas[par.p1];
        const b = calculo.planetas[par.p2];
        const aspAtivo = (calculo.aspectosDetalhados || []).find(
            (x) => (x.p1 === par.p1 && x.p2 === par.p2) || (x.p1 === par.p2 && x.p2 === par.p1)
        );
        const sAsp = signAspectName(a.signIndex, b.signIndex);
        let relacao = "em aversão por signo inteiro";
        if (aspAtivo) relacao = `${aspAtivo.aspecto} ativo por orbe: ${aspAtivo.orb.toFixed(2)}°`;
        else if (sAsp) relacao = `${sAsp} apenas por signo inteiro (${angularDiff(a.lon, b.lon).toFixed(1)}°, fora da mediedade por orbe)`;

        return {
            numero: i + 1,
            par: `${par.p1} – ${par.p2}`,
            contraste: par.contraste,
            posicao: `${par.p1} na Casa ${a.house} (${a.signo}) e ${par.p2} na Casa ${b.house} (${b.signo}) (${relacao})`,
            equilibrio: par.equilibrio
        };
    });
}

/* ==========================================================================
   7. CAPÍTULO 9 — DUODÉCIMAS PARTES (SEM FACES CALDEIAS)
   ========================================================================== */
function buildDuodecimasPure(calculo) {
    const pontos = [
        { nome: "Ascendente", lon: calculo.angulos.asc.lon, signo: calculo.angulos.asc.signo, formatado: calculo.angulos.asc.formatado },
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
        const spDuo = SIGN_PROSE[duoSign.nome];
        const htReg = HOUSE_THEMES[regP?.house || 1];

        const iniMin = porcaoIdx * 150;
        const fimMin = (porcaoIdx + 1) * 150;
        const fmtDM = (m) => `${Math.floor(m / 60)}°${String(m % 60).padStart(2, "0")}'`;
        const faixa = `${porcaoIdx + 1}.ª porção (${fmtDM(iniMin)}–${fmtDM(fimMin)})`;

        const nuance = duoSign.nome === pt.signo
            ? `Pureza de expressão: ${pt.nome} mantém a natureza integral de ${pt.signo}, reforçando ${spDuo.clima} e ligando-se diretamente a ${htReg.longo} (Casa ${regP?.house}, onde está ${duoSign.regente}).`
            : `Sob a superfície de ${pt.signo}, ${pt.nome} guarda uma tonalidade interna de ${duoSign.nome} (${spDuo.clima}), conectando discretamente este ponto a ${htReg.longo} (Casa ${regP?.house}, por meio de ${duoSign.regente}).`;

        return {
            ponto: pt.nome,
            posicao: pt.formatado,
            faixa,
            signo12: duoSign.nome,
            regente12: `${duoSign.regente} (Casa ${regP?.house || "—"})`,
            nuance
        };
    });
}

/* ==========================================================================
   8. CAPÍTULO 10 — FIRDARIA EXPANDIDA
   ========================================================================== */
function enrichFirdariaProse(calculo, mapa) {
    const f = calculo.firdaria;
    if (!f) return f;
    const birthMs = new Date(`${mapa.dataNascimento}T12:00:00Z`).getTime();
    const ascSignIdx = Math.floor(calculo.angulos.asc.lon / 30);

    const casasRegidasPor = (planeta) => {
        const res = [];
        for (let h = 1; h <= 12; h++) {
            if (SIGNS[(ascSignIdx + h - 1) % 12].regente === planeta) res.push(h);
        }
        return res;
    };

    const ageStr = (dateStr) => {
        const ms = parseBrDateToMs(dateStr);
        if (!ms || Number.isNaN(birthMs)) return "";
        return ((ms - birthMs) / (365.2422 * 86400000)).toFixed(1).replace(".", ",");
    };

    const buildMajorText = (per) => {
        if (!per) return "";
        const p = calculo.planetas[per.planeta];
        const casa = p?.house;
        const tone = PLANET_FIRDARIA_TONE[per.planeta] || "um ciclo de amadurecimento e foco";
        const regidas = casasRegidasPor(per.planeta).filter((h) => h !== casa);
        const regTxt = regidas.length
            ? ` Por também reger ${regidas.length > 1 ? "as Casas" : "a Casa"} ${regidas.join(" e ")} (${regidas.map((h) => HOUSE_THEMES[h].curto).join(" e ")}), esses temas caminham em destaque durante todo o período.`
            : "";
        const idIni = Number(ageStr(per.inicio).replace(",", ".")) || 0;
        const ativCasa = casa ? ` Ativa diretamente a Casa ${casa} (${HOUSE_THEMES[casa].longo}).` : "";
        return `Início do ciclo maior de ${per.planeta}, trazendo com força pura ${tone}.${ativCasa}${regTxt} ${getLifeStageSentence(idIni)}`;
    };

    const buildSubText = (sub) => {
        if (!sub) return "";
        const pM = calculo.planetas[sub.regente];
        const pS = calculo.planetas[sub.subRegente];
        const cM = pM?.house;
        const cS = pS?.house;
        const idIni = Number(ageStr(sub.inicio).replace(",", ".")) || 0;
        const tM = PLANET_FIRDARIA_TONE[sub.regente] || "um ciclo estruturante";
        const tS = PLANET_FIRDARIA_TONE[sub.subRegente] || "um tempo de foco específico";

        if (sub.regente === sub.subRegente) {
            return `Sob o ciclo maior de ${sub.regente} (Casa ${cM || "—"}), com sub-regência de ${sub.subRegente} (Casa ${cS || "—"}), trazendo com força pura ${tM}.${cM ? ` Ativa diretamente a Casa ${cM} (${HOUSE_THEMES[cM].longo}).` : ""} ${getLifeStageSentence(idIni)}`;
        }
        return `Sob o ciclo maior de ${sub.regente} (Casa ${cM || "—"}) com sub-regência de ${sub.subRegente} (Casa ${cS || "—"}), combina-se ${tM} com ${tS}.${cM && cS ? ` Na prática, os assuntos de ${HOUSE_THEMES[cM].curto} conectam-se diretamente a ${HOUSE_THEMES[cS].longo}.` : ""} ${getLifeStageSentence(idIni)}`;
    };

    const formatRange = (item) => ({
        inicioCurto: fmtDateShortPT(item.inicio),
        fimCurto: fmtDateShortPT(item.fim),
        idadeFaixa: `${ageStr(item.inicio)} a ${ageStr(item.fim)} anos`
    });

    if (f.anterior) f.anterior = { ...f.anterior, ...formatRange(f.anterior), leitura: buildMajorText(f.anterior) };
    if (f.ultimaSubAnterior) f.ultimaSubAnterior = { ...f.ultimaSubAnterior, ...formatRange(f.ultimaSubAnterior), leitura: buildSubText(f.ultimaSubAnterior) };
    if (f.ativo) {
        f.ativo = { ...f.ativo, ...formatRange(f.ativo), leitura: buildMajorText(f.ativo) };
        f.leituraAtual = buildMajorText(f.ativo);
    }
    if (f.subAtivo) f.subAtivo = { ...f.subAtivo, ...formatRange(f.subAtivo), leitura: buildSubText(f.subAtivo) };
    if (f.proximaSub) f.proximaSub = { ...f.proximaSub, ...formatRange(f.proximaSub), leitura: buildSubText(f.proximaSub) };
    if (f.proximaFirdaria) f.proximaFirdaria = { ...f.proximaFirdaria, ...formatRange(f.proximaFirdaria), leitura: buildMajorText(f.proximaFirdaria) };
    return f;
}

/* ==========================================================================
   9. CAPÍTULO 11 — TRÂNSITOS E PROFECÇÕES MENSAIS (PRÓXIMOS 12 MESES)
   ========================================================================== */
function buildNext12MonthsTransitsAndProfections(calculo, mapa, refDate = new Date()) {
    const MESES_FULL = ["JANEIRO", "FEVEREIRO", "MARÇO", "ABRIL", "MAIO", "JUNHO", "JULHO", "AGOSTO", "SETEMBRO", "OUTUBRO", "NOVEMBRO", "DEZEMBRO"];
    const MESES_SHORT = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
    const ascSignIdx = Math.floor(calculo.angulos.asc.lon / 30);
    const [, bMonth, bDay] = String(mapa.dataNascimento).split("-").map(Number);

    const casaDeLon = (lon) => ((Math.floor(norm360(lon) / 30) - ascSignIdx + 12) % 12) + 1;
    const signoDeLon = (lon) => SIGNS[Math.floor(norm360(lon) / 30)].nome;

    const senhorAno = calculo.profeccoes?.atual?.senhorAno;
    const firdMaior = calculo.firdaria?.ativo?.planeta;
    const firdSub = calculo.firdaria?.subAtivo?.subRegente;

    const pontosNatais = [
        ...Object.values(calculo.planetas).map((p) => ({ nome: p.nome, lon: p.lon, casa: p.house })),
        { nome: "Ascendente", lon: calculo.angulos.asc.lon, casa: 1 },
        { nome: "Meio do Céu", lon: calculo.angulos.mc.lon, casa: 10 }
    ];

    const TRANSIT_BODIES = [
        { nome: "Saturno", body: "Saturn", orb: 1.8 },
        { nome: "Júpiter", body: "Jupiter", orb: 2.0 },
        { nome: "Marte", body: "Mars", orb: 2.0 },
        { nome: "Sol", body: "Sun", orb: 1.5 },
        { nome: "Vênus", body: "Venus", orb: 1.5 }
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
        const y = dtFirst.getUTCFullYear();
        const m = dtFirst.getUTCMonth();
        const daysInMonth = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
        const dtMid = new Date(Date.UTC(y, m, 15, 12, 0, 0));

        let age = y - Number(String(mapa.dataNascimento).slice(0, 4));
        if (m + 1 < bMonth || (m + 1 === bMonth && 15 < bDay)) age -= 1;
        age = Math.max(0, age);
        let mSince = ((m + 1) - bMonth + 12) % 12;
        if (15 < bDay) mSince = (mSince + 11) % 12;
        const profAnualCasa = (age % 12) + 1;
        const profMensalCasa = ((profAnualCasa - 1 + mSince) % 12) + 1;
        const profSign = SIGNS[(ascSignIdx + profMensalCasa - 1) % 12];
        const regMensal = profSign.regente;

        const tmMid = Astronomy.MakeTime(dtMid);
        const tmNext = Astronomy.MakeTime(new Date(dtMid.getTime() + 86400000));
        const solLon = getPlanetLon("Sun", tmMid);
        const jupLon = getPlanetLon("Jupiter", tmMid);
        const satLon = getPlanetLon("Saturn", tmMid);
        const venLon = getPlanetLon("Venus", tmMid);
        const marLon = getPlanetLon("Mars", tmMid);
        const merLon = getPlanetLon("Mercury", tmMid);
        const merRetro = (((getPlanetLon("Mercury", tmNext) - merLon + 540) % 360) - 180) < 0;

        const foundMap = new Map();
        for (let day = 1; day <= daysInMonth; day += 2) {
            const tm = Astronomy.MakeTime(new Date(Date.UTC(y, m, day, 12, 0, 0)));
            for (const tb of TRANSIT_BODIES) {
                const tLon = getPlanetLon(tb.body, tm);
                const tCasa = casaDeLon(tLon);
                for (const np of pontosNatais) {
                    const diff = angularDiff(tLon, np.lon);
                    for (const asp of ASPECTS_DEF) {
                        const err = Math.abs(diff - asp.deg);
                        if (err <= tb.orb) {
                            const key = `${tb.nome}_${asp.nome}_${np.nome}`;
                            const prev = foundMap.get(key);
                            if (!prev) {
                                foundMap.set(key, {
                                    transito: tb.nome, natal: np.nome, natalCasa: np.casa, transitoCasa: tCasa,
                                    aspecto: asp.nome, glyph: asp.glyph, tipo: asp.tipo,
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
        }

        const cronoTags = (tr, nat) => {
            const tags = [];
            if (tr === senhorAno || nat === senhorAno) tags.push(`Senhor do Ano (${senhorAno})`);
            if (tr === firdMaior || nat === firdMaior) tags.push(`Firdaria de ${firdMaior}`);
            if (firdSub && firdSub !== firdMaior && (tr === firdSub || nat === firdSub)) tags.push(`Subfirdaria de ${firdSub}`);
            if (tr === regMensal || nat === regMensal) tags.push(`Regente Mensal (${regMensal})`);
            return tags;
        };

        const eventosMes = [...foundMap.values()]
            .map((ev) => {
                const tags = cronoTags(ev.transito, ev.natal);
                const prio = (tags.length ? 20 : 0) + (["Saturno", "Júpiter"].includes(ev.transito) ? 10 : ev.transito === "Marte" ? 7 : 4) - ev.minOrb;
                const cT = ev.transitoCasa;
                const cN = ev.natalCasa;
                const faixa = ev.iniDia === ev.fimDia
                    ? `em torno de ${String(ev.picoDia).padStart(2, "0")} de ${MESES_SHORT[m]}`
                    : (ev.iniDia <= 2 && ev.fimDia >= daysInMonth - 2)
                        ? `ao longo do mês · pico por volta de ${String(ev.picoDia).padStart(2, "0")} de ${MESES_SHORT[m]}`
                        : `de ${String(ev.iniDia).padStart(2, "0")} a ${String(ev.fimDia).padStart(2, "0")} de ${MESES_SHORT[m]} · pico em ${String(ev.picoDia).padStart(2, "0")} de ${MESES_SHORT[m]}`;

                let texto = "";
                if (ev.transito === "Saturno" && ev.tipo !== "harm") {
                    texto = `Um período de peso e prova de constância que impõe limites ou deveres acrescidos sobre ${HOUSE_THEMES[cN].curto}, cobrando estruturação realista entre a Casa ${cT} (${HOUSE_THEMES[cT].curto}) e a Casa ${cN} (${HOUSE_THEMES[cN].curto}) sem riscos precipitados.`;
                } else if (ev.transito === "Marte" && ev.tipo !== "harm") {
                    texto = `Um trânsito incisivo que eleva o risco de pressa, atrito ou desgaste por precipitação; convém agir com cálculo estratégico entre a Casa ${cT} (${HOUSE_THEMES[cT].curto}) e a Casa ${cN} (${HOUSE_THEMES[cN].curto}).`;
                } else if (ev.transito === "Júpiter" && ev.tipo === "tens") {
                    texto = `A ${ev.aspecto.toLowerCase()} de Júpiter exige ajuste de ritmo entre a Casa ${cT} (${HOUSE_THEMES[cT].curto}) e a Casa ${cN} (${HOUSE_THEMES[cN].curto}): os frutos existem, mas chegam após moderar excessos e impaciência.`;
                } else if (["Júpiter", "Vênus"].includes(ev.transito) && ev.tipo === "conj") {
                    texto = `A passagem direta de ${ev.transito} derrama favor e proteção na Casa ${cN} (${HOUSE_THEMES[cN].curto}), facilitando acordos honestos, bons aliados e avanço seguro neste setor.`;
                } else if (ev.transito === "Sol" && ev.tipo === "tens") {
                    texto = `A passagem solar evidencia contrastes entre deveres e vontades entre a Casa ${cT} (${HOUSE_THEMES[cT].curto}) e a Casa ${cN} (${HOUSE_THEMES[cN].curto}), pedindo discernimento para decidir sem pressa.`;
                } else if (ev.transito === "Sol") {
                    texto = `A passagem solar ilumina os assuntos de ${HOUSE_THEMES[cN].curto}, favorecendo clareza, autoridade e decisões lúcidas entre a Casa ${cT} (${HOUSE_THEMES[cT].curto}) e a Casa ${cN} (${HOUSE_THEMES[cN].curto}).`;
                } else if (ev.transito === "Marte") {
                    texto = `O calor e a firmeza de Marte atuam de forma ordenada, concedendo iniciativa e resolução rápida em ${HOUSE_THEMES[cN].curto} através da Casa ${cT} (${HOUSE_THEMES[cT].curto}).`;
                } else {
                    texto = `Um testemunho de concórdia que favorece ${HOUSE_THEMES[cN].curto} por meio das circunstâncias da Casa ${cT} (${HOUSE_THEMES[cT].curto}), abrindo boas oportunidades entre esses dois setores.`;
                }

                return { ...ev, prio, faixa, cronocratorTag: tags.length ? `[Cronocrator — ${tags.join(" e ")}]` : "", texto };
            })
            .sort((a, b) => b.prio - a.prio)
            .slice(0, 5);

        const solC = casaDeLon(solLon), jupC = casaDeLon(jupLon), satC = casaDeLon(satLon);
        const venC = casaDeLon(venLon), marC = casaDeLon(marLon), merC = casaDeLon(merLon);

        meses.push({
            rotuloMes: `${MESES_FULL[m]} DE ${y}`,
            etiqueta: mOff === 0 ? "MÊS ATUAL" : `MÊS +${mOff}`,
            cabecalhoCurto: `Prof. C.${profMensalCasa} (${regMensal}) · Sol C.${solC} · Júp. C.${jupC}`,
            resumo: `Profecção Mensal na Casa ${profMensalCasa} (${profSign.nome}, regida por ${regMensal}): coloca em evidência ${HOUSE_THEMES[profMensalCasa].curto}. No céu do mês, o Sol percorre a Casa ${solC} (${signoDeLon(solLon)}) destacando ${HOUSE_THEMES[solC].curto}, enquanto Júpiter na Casa ${jupC} (${signoDeLon(jupLon)}) favorece ${HOUSE_THEMES[jupC].curto} e Saturno na Casa ${satC} (${signoDeLon(satLon)}) pede método em ${HOUSE_THEMES[satC].curto}.`,
            aspectos: eventosMes,
            oportunidade: `Apoiar-se na passagem de Vênus pela Casa ${venC} (${signoDeLon(venLon)}) e no trânsito de Júpiter na Casa ${jupC} para consolidar assuntos de ${HOUSE_THEMES[venC].curto} e ${HOUSE_THEMES[jupC].curto}, ${merRetro ? `usando Mercúrio retrógrado na Casa ${merC} para revisar contratos e escritos antes de concluí-los.` : `com Mercúrio direto na Casa ${merC} favorecendo acordos claros.`}`,
            atencao: `Com Marte na Casa ${marC} (${signoDeLon(marLon)}), moderar a pressa e evitar atritos ligados a ${HOUSE_THEMES[marC].curto}, respeitando a cadência exigida por Saturno na Casa ${satC}.`
        });
    }

    return meses;
}

/* ==========================================================================
   ORQUESTRADOR DA REFORMA EDITORIAL DO MAPA NATAL
   ========================================================================== */
function applyNatalEditorialReform(calculo, mapa, refDate = new Date()) {
    const isFem = mapa?.sexo === "feminino";

    // Capítulo 2: Ascendente (texto longo)
    calculo.ascendenteTextoFluido = buildAscendantProse(calculo, isFem);

    // Capítulo 1 (tabela Ângulos-Chave): apenas 1 frase curta
    if (calculo.angulosTextos?.[0]) {
        const ascSign = calculo.angulos.asc.signo;
        const spAsc = SIGN_PROSE[ascSign] || SIGN_PROSE.Áries;
        calculo.angulosTextos[0].texto = `Sobe em ${ascSign} (${spAsc.elem}, ${spAsc.mod}): constituição vital, postura exterior e rumo pessoal (${spAsc.clima}).`;
    }

    // Capítulos 2, 3 e 4: 7 Planetas Clássicos
    for (const p of Object.values(calculo.planetas || {})) {
        const { textoSigno, textoCasa } = buildPlanetSignAndHouseProse(p, calculo, isFem);
        p.textoSigno = textoSigno;
        p.textoCasa = textoCasa;
    }

    // Capítulo 4: Nodos Lunares
    calculo.nodosTextos = buildNodesProse(calculo);

    // Capítulo 5: 12 Casas (Roteiro de 4 passos) + O Cenário Geral, Propósito e Temas Importantes
    calculo.dozeCasas = buildTwelveHousesProse(calculo, mapa);
    calculo.cenarioGeralCap5 = buildCenarioGeralCap5(calculo, mapa);

    // Capítulo 6: Translação e Coleção + Contraste de Naturezas
    calculo.dinamicasLuz = computeTranslationAndCollection(calculo);
    calculo.contrastesNatureza = computePlanetaryContrasts(calculo);

    // Capítulo 9: Duodécimas Partes puras (sem Faces Caldeias)
    calculo.duodecimasPuras = buildDuodecimasPure(calculo);
    if (calculo.capitulo9Extras) {
        calculo.capitulo9Extras.duodecimasExplicacao =
            "As Duodécimas Partes (al-Ithnā ʿAshariyyāt / Dodecatemoria) dividem cada signo de 30° em doze pequenas fatias de 2°30'. Essa divisão revela uma 'segunda cor' silenciosa dentro de cada planeta ou ângulo, mostrando motivações internas e conexões discretas entre as casas do seu mapa.";
    }

    // Capítulo 10: Firdaria expandida
    enrichFirdariaProse(calculo, mapa);

    // Capítulo 11: Trânsitos e Profecções Mensais — Próximos 12 Meses
    calculo.proximos12Meses = buildNext12MonthsTransitsAndProfections(calculo, mapa, refDate);

    return calculo;
}

module.exports = { applyNatalEditorialReform };