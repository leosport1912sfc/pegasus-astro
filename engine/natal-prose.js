const Astronomy = require("astronomy-engine");
const { norm360, getPlanetLon } = require("./ephemeris");
const { SIGNS } = require("./traditional");
const { angularDiff } = require("./today");

/* ==========================================================================
   MOTOR EDITORIAL CLÁSSICO — PROSA DIRETA, DEMONSTRATIVA E CONCRETA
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

const SIGN_PROSE = {
    Áries: {
        elem: "Fogo", mod: "Cardeal", dom: "Marte",
        qualidade: "franqueza, iniciativa pronta e coragem para abrir caminhos",
        asc: (f) => `Áries é um signo masculino, diurno, cardeal e da triplicidade do fogo, sendo o domicílio diurno de Marte. Quando sobe no Ascendente, faz ${f ? "a nativa resoluta, franca" : "o nativo resoluto, franco"} nas palavras, ${f ? "pronta" : "pronto"} para a ação e ${f ? "avessa" : "avesso"} a demoras ou sujeições. Prefere abrir o próprio caminho e assumir o comando nos negócios, tendo ânimo corajoso para enfrentar perigos ou disputas. Com Marte bem disposto no mapa, dá liderança justa e generosidade; se afligido, pede cautela contra a pressa, a cólera súbita e as decisões por impulso.`
    },
    Touro: {
        elem: "Terra", mod: "Fixo", dom: "Vênus",
        qualidade: "paciência nos trabalhos, prudência prática e constância nas resoluções",
        asc: (f) => `Touro é um signo feminino, noturno, fixo e da triplicidade da terra, sendo o domicílio noturno de Vênus e a exaltação da Lua. Quem nasce com este signo no Ascendente tem vontade firme, paciência nos trabalhos e grande constância no que empreende, não mudando de opinião nem abandonando os seus propósitos com facilidade. Preza a segurança material, a paz doméstica, as boas maneiras e tudo o que é belo e duradouro. É ${f ? "lenta" : "lento"} a irar-se, mas quando ${f ? "provocada" : "provocado"} mostra-se inflexível; governa os seus bens com prudência e colhe frutos sólidos pelo próprio esforço.`
    },
    Gêmeos: {
        elem: "Ar", mod: "Mutável", dom: "Mercúrio",
        qualidade: "engenho vivo, boa fala, estudo ágil e destreza nas negociações",
        asc: (f) => `Gêmeos é um signo masculino, diurno, mutável e da triplicidade do ar, sendo um signo humano e o domicílio diurno de Mercúrio. Confere engenho vivo, facilidade para aprender ciências ou ofícios quase sem mestre, boa fala e trato cortês com todo tipo de gente. É pessoa curiosa, amiga dos livros, das letras, das contas e das negociações, capaz de ocupar-se de dois ou mais assuntos ao mesmo tempo. O seu principal risco natural é a inquietação do pensamento, que faz dispersar interesses quando falta disciplina constante.`
    },
    Câncer: {
        elem: "Água", mod: "Cardeal", dom: "Lua",
        qualidade: "memória longa, cautela no trato e zelo firme pelo lar e pelo patrimônio",
        asc: (f) => `Câncer é um signo feminino, noturno, cardeal e da triplicidade da água, sendo o único domicílio da Lua e a exaltação de Júpiter. Imprime memória longa, afeição profunda pela família, apego à terra natal e grande zelo na conservação do lar e do patrimônio. É pessoa discreta, cautelosa no primeiro trato e amante da concórdia, mas dotada de firmeza silenciosa para proteger os seus e conduzir negócios públicos ou privados. Sendo um signo cardeal movido pela Lua, inclina também a viagens, mudanças de residência ou trato com o público.`
    },
    Leão: {
        elem: "Fogo", mod: "Fixo", dom: "Sol",
        qualidade: "grandeza de ânimo, lealdade, palavra firme e senso de honra",
        asc: (f) => `Leão é um signo masculino, diurno, fixo e da triplicidade do fogo, sendo o único domicílio do Sol. Confere grandeza de ânimo, coração generoso, lealdade aos amigos e aversão a atos pequenos ou desonestos. Quem tem Leão no Ascendente fala com gravidade e confiança, cumpre a palavra dada e busca naturalmente lugares de honra, governo e crédito público. É firme nas suas determinações e ${f ? "magnânima" : "magnânimo"} com quem o respeita, devendo apenas guardar-se do orgulho excessivo quando ${f ? "contrariada" : "contrariado"}.`
    },
    Virgem: {
        elem: "Terra", mod: "Mutável", dom: "Mercúrio",
        qualidade: "rigor técnico, método, estudo atento e prudência na administração",
        asc: (f) => `Virgem é um signo feminino, noturno, mutável e da triplicidade da terra, sendo signo humano e simultaneamente domicílio e exaltação de Mercúrio. Produz um espírito arguto, circunspecto, prudente e amigo do estudo, da escrita e da boa ordem em todas as coisas. É ${f ? "metódica" : "metódico"} no trabalho, fiel na administração de bens próprios ou alheios e ${f ? "dotada" : "dotado"} de discernimento para separar o útil do supérfluo. Mesmo que enfrente gastos ou inquietações na juventude, alcança estabilidade e bom nome na maturidade pela perícia técnica e prudência.`
    },
    Libra: {
        elem: "Ar", mod: "Cardeal", dom: "Vênus",
        qualidade: "senso de equidade, diplomacia, boa medida e talento para conciliar",
        asc: (f) => `Libra é um signo masculino, diurno, cardeal e da triplicidade do ar, sendo signo humano, domicílio diurno de Vênus e exaltação de Saturno. Dá índole civilizada, amor pela justiça e pela equidade, aversão à violência e notável talento para conciliar partes em conflito. Conjuga a afabilidade e o gosto estético de Vênus com o juízo ponderado de Saturno; por isso, mostra aptidão para contratos, sociedades, magistratura, comércio fino e todas as ocupações que exigem medida, proporção e diplomacia.`
    },
    Escorpião: {
        elem: "Água", mod: "Fixo", dom: "Marte",
        qualidade: "ânimo resoluto, mente penetrante, reserva estratégica e tenacidade",
        asc: (f) => `Escorpião é um signo feminino, noturno, fixo e da triplicidade da água, sendo o domicílio noturno de Marte. Confere ânimo resoluto, mente penetrante que não se deixa enganar por aparências, reserva nos planos e grande resistência nos trabalhos difíceis. Não é pessoa de meias palavras nem de desistir perante obstáculos: quando se propõe a uma obra ou investigação, vai até o fundo. Com os significadores bem dispostos, forma excelentes investigadores, médicos, estrategistas e defensores fiéis dos seus aliados.`
    },
    Sagitário: {
        elem: "Fogo", mod: "Mutável", dom: "Júpiter",
        qualidade: "coração franco, amor pela justiça, visão ampla e apreço pelo saber superior",
        asc: (f) => `Sagitário é um signo masculino, diurno, mutável e da triplicidade do fogo, sendo o domicílio diurno de Júpiter. Torna ${f ? "a nativa" : "o nativo"} de coração franco, nobre nos intentos, amante da liberdade, da justiça, da filosofia e das leis. É pessoa ativa, otimista, generosa com os amigos e inclinada a longas jornadas, estudos superiores, ensino ou governo. Mesmo diante de perdas ou reveses, recupera-se com facilidade graças à proteção natural de Júpiter e conquista estima entre pessoas de autoridade.`
    },
    Capricórnio: {
        elem: "Terra", mod: "Cardeal", dom: "Saturno",
        qualidade: "gravidade nos modos, paciência no trabalho, cálculo prudente e perseverança",
        asc: (f) => `Capricórnio é um signo feminino, noturno, cardeal e da triplicidade da terra, sendo o domicílio noturno de Saturno e a exaltação de Marte. Dá gravidade nos modos, paciência no trabalho, prudência nos conselhos e grande capacidade para governar negócios difíceis a longo prazo. Não confia facilmente nem gasta palavras em vão; prefere agir com cálculo, economia e perseverança. Embora possa encontrar demoras ou encargos pesados nos primeiros anos, a tenacidade e a ambição prática elevam a posições de comando, patrimônio sólido e autoridade estável.`
    },
    Aquário: {
        elem: "Ar", mod: "Fixo", dom: "Saturno",
        qualidade: "pensamento independente, constância nos princípios, método e urbanidade",
        asc: (f) => `Aquário é um signo masculino, diurno, fixo e da triplicidade do ar, sendo um signo humano e o domicílio diurno de Saturno, onde este planeta mais se alegra. Combina a razão clara e sociável dos signos de ar com a profundidade, a memória e o método de Saturno. Confere pensamento independente, constância nas amizades, apreço pela ciência, pelas leis antigas e pelos sistemas bem ordenados. Trata a todos com urbanidade, mantendo firmeza inabalável nos próprios princípios e obras.`
    },
    Peixes: {
        elem: "Água", mod: "Mutável", dom: "Júpiter",
        qualidade: "bondade, compaixão, conciliação pacífica e sensibilidade para o saber",
        asc: (f) => `Peixes é um signo feminino, noturno, mutável e da triplicidade da água, sendo o domicílio noturno de Júpiter e a exaltação de Vênus. Como reúne a dignidade das duas fortunas (Júpiter e Vênus), inclina à bondade, à compaixão, à hospitalidade, à fé e ao gosto pelas artes, pela música e pelo saber pacífico. É pessoa afável, adaptável e pouco dada a contendas, alcançando muito mais pela conciliação, pelo estudo e pelo auxílio de amigos e protetores do que pela força bruta.`
    }
};

/* Domínios das 12 Casas — SEM artigo inicial para evitar erros de regência ("de os", "a a") */
const HOUSE_THEMES = {
    1: {
        titulo: "O Ascendente", classif: "Angular",
        curto: "identidade e iniciativa pessoal",
        longo: "vida, compleição do corpo, caráter primário, aparência e iniciativas pessoais",
        notaBase: "Primeira casa e âncora da natividade; os astros presentes aqui marcam diretamente a fisionomia, o temperamento e o rumo geral da vida."
    },
    2: {
        titulo: "Portal dos Bens", classif: "Sucedente",
        curto: "sustento material e finanças próprias",
        longo: "sustento material, ganhos financeiros, bens móveis e meios de adquirir riqueza",
        notaBase: "Mostra o rendimento obtido pelo próprio esforço, a conservação dos recursos e os aliados financeiros."
    },
    3: {
        titulo: "Deusa (O Lugar da Lua)", classif: "Cadente",
        curto: "irmãos, estudos práticos e comunicação",
        longo: "irmãos, parentes próximos, vizinhos, viagens curtas, escritos e estudos práticos",
        notaBase: "Lugar de júbilo da Lua; rege o entorno imediato, a comunicação cotidiana e os pequenos deslocamentos."
    },
    4: {
        titulo: "O Fundo do Céu", classif: "Angular",
        curto: "lar, família de origem e patrimônio imóvel",
        longo: "pais, linhagem familiar, casa própria, terras, patrimônio imóvel e desfecho da vida",
        notaBase: "Raiz da figura celeste; julga a estabilidade doméstica, os imóveis herdados ou adquiridos e a serenidade na velhice."
    },
    5: {
        titulo: "Boa Fortuna", classif: "Sucedente",
        curto: "filhos, criatividade e prazeres honestos",
        longo: "filhos, gestação, obras criativas, romances, prazeres honestos e presentes",
        notaBase: "Lugar de júbilo de Vênus; trata da fecundidade, da alegria e dos frutos afetivos e criativos."
    },
    6: {
        titulo: "Má Fortuna", classif: "Cadente",
        curto: "saúde física e rotina de trabalho",
        longo: "enfermidades do corpo, desgastes da rotina, trabalho subordinado e cuidados diários",
        notaBase: "Casa cadente e avessa ao Ascendente; pede atenção preventiva à saúde e método para evitar sobrecarga no trabalho."
    },
    7: {
        titulo: "O Descendente", classif: "Angular",
        curto: "casamento, sociedades e contratos",
        longo: "casamento, cônjuge, sociedades comerciais, contratos, pleitos e adversários declarados",
        notaBase: "Ângulo ocidental da figura; mostra o perfil do cônjuge e dos sócios, bem como a firmeza dos pactos."
    },
    8: {
        titulo: "O Portal Inativo", classif: "Sucedente",
        curto: "recursos compartilhados e heranças",
        longo: "bens do cônjuge ou de sócios, heranças, dívidas, impostos e transições profundas",
        notaBase: "Casa avessa ao Ascendente; governa recursos ligados a terceiros, partilhas e encerramentos de ciclo."
    },
    9: {
        titulo: "Deus (O Lugar do Sol)", classif: "Cadente",
        curto: "estudos superiores, fé e longas viagens",
        longo: "fé, filosofia, ensino superior, leis, sabedoria, livros e longas viagens",
        notaBase: "Lugar de júbilo do Sol; indica a elevação do espírito, o alcance acadêmico e o contato com o estrangeiro."
    },
    10: {
        titulo: "O Meio do Céu", classif: "Angular",
        curto: "carreira, ofício e reputação pública",
        longo: "carreira, ofício, honra pública, autoridade, chefes e reputação social",
        notaBase: "Ponto mais alto e visível do céu natal; revela a vocação, o crédito público e o legado profissional."
    },
    11: {
        titulo: "Bom Daemon", classif: "Sucedente",
        curto: "amizades fiéis, protetores e lucros do ofício",
        longo: "amigos fiéis, protetores, conselheiros, alianças e lucros provenientes da carreira",
        notaBase: "Lugar de júbilo de Júpiter e segunda casa a partir da décima; promete amparo de pessoas influentes e realização de projetos."
    },
    12: {
        titulo: "Mau Daemon", classif: "Cadente",
        curto: "recolhimento, bastidores e vida interior",
        longo: "recolhimento, vida interior, provações ocultas, restrições e inimigos secretos",
        notaBase: "Casa avessa ao Ascendente; seus efeitos operam nos bastidores, exigindo vigilância, mas favorecendo pesquisa reservada e contemplação."
    }
};

/* Matriz Clássica dos 7 Planetas — Linguagem Clara e Demonstrativa */
const PLANET_MATRIX = {
    Sol: {
        abertura: "O Sol é o rei dos astros, fonte do espírito vital, da luz consciente, da honra, da autoridade e da figura paterna.",
        forte: "Estando forte por dignidade essencial, confere liderança legítima, vitalidade firme, autonomia e apoio de pessoas de autoridade.",
        debil: "Encontrando-se em debilidade essencial, exige esforço constante e maturidade para conquistar reconhecimento, podendo enfrentar períodos em que a autoridade depende da aprovação de terceiros.",
        moderado: "Sem dignidade maior neste signo, apoia-se na força da casa que ocupa, no estado do seu dispositor e nos aspectos recebidos para firmar o seu crédito.",
        efeitoCasa: (ht) => `Quando o Sol ocupa esta casa, faz com que a dignidade, a palavra e o brio pessoal se voltem para ${ht.longo}. Dá mente elevada, fidelidade às promessas e desejo de realizar obras respeitáveis neste setor.`
    },
    Lua: {
        abertura: "A Lua é a senhora do corpo físico, da memória, dos humores, do sustento cotidiano, da figura materna e do trato com o público.",
        forte: "Bem dignificada neste signo, traz estabilidade emocional e física, boa memória, simpatia popular e fluidez nos assuntos materiais e domésticos.",
        debil: "Debilitada neste signo, aponta maior sensibilidade a variações de humor ou de saúde e exige disciplina para estabilizar a rotina e o sustento.",
        moderado: "Em condição moderada neste signo, molda o ritmo cotidiano ao temperamento do seu dispositor e às configurações que recebe.",
        efeitoCasa: (ht) => `A presença da Lua nesta casa mostra onde o ânimo busca segurança diária e onde ocorrem as maiores mudanças práticas: direciona atenção e engenho para ${ht.longo}, favorecendo adaptação e trato próximo com pessoas.`
    },
    Mercúrio: {
        abertura: "Mercúrio governa a razão, a fala, a escrita, o cálculo, a memória lógica e toda a destreza nos ofícios, no comércio e nas ciências.",
        forte: "Forte em dignidade essencial, dá mente ágil, juízo preciso, excelente expressão verbal e grande habilidade nos estudos, documentos e negociações.",
        debil: "Em debilidade essencial, inclina ao pensamento disperso ou excessivamente abstrato, pedindo método consciente para evitar mal-entendidos ou erros de cálculo.",
        moderado: "Como astro versátil, assume a coloração dos planetas que o aspectam e rende melhor quando amparado por estudo contínuo e revisão atenta.",
        efeitoCasa: (ht) => `Neste signo e casa, aguça o intelecto para investigar, ordenar e resolver questões ligadas a ${ht.longo}. Favorece o domínio de escritos, contratos, sistemas e negociações com proveito prático.`
    },
    Vênus: {
        abertura: "Vênus é a fortuna menor, autora da concórdia, da beleza, da afeição, do casamento, da limpeza nos costumes e da graça social.",
        forte: "Forte em dignidade essencial, manifesta afetividade generosa, bom gosto, facilidade social, sorte nos vínculos e proveito material sem desgaste extremo.",
        debil: "Debilitada neste signo, afasta-se da sua brandura habitual, podendo gerar atritos afetivos, pragmatismo excessivo ou paixões turbulentas que pedem medida.",
        moderado: "Em condição moderada, conserva o pendor conciliador e traduz simpatia e bom gosto em frutos sólidos conforme o apoio do dispositor e dos aspectos.",
        efeitoCasa: (ht) => `Onde Vênus se aloja, suaviza os trabalhos e atrai estima sem violência: nesta casa, inclina o coração para ${ht.longo}, favorecendo alianças justas, bom gosto e auxílio de pessoas pacíficas e cultas.`
    },
    Marte: {
        abertura: "Marte é o planeta da força executiva, da coragem, da audácia, do corte e do combate, que não teme perigos nem suporta inércia.",
        forte: "Forte em dignidade essencial, canaliza o vigor com iniciativa firme, boa estratégia de defesa e vitória sobre obstáculos exigentes.",
        debil: "Debilitado neste signo, inclina a ações apressadas, desgaste energético ou irritabilidade, pedindo governo da razão e cálculo antes de agir.",
        moderado: "Em condição moderada, precisa de metas bem definidas para converter o ardor combativo em conquistas úteis, sem desperdício de força.",
        efeitoCasa: (ht) => `A presença de Marte nesta casa indica onde se despende maior energia, firmeza de pulso e espírito de defesa: aplica a iniciativa sobre ${ht.longo}. Bem governado pela razão, vence obstáculos; pede apenas moderação contra a pressa e disputas vãs.`
    },
    Júpiter: {
        abertura: "Júpiter é a grande fortuna, autor da temperança, da justiça, da fé, da sabedoria superior e da prosperidade honrada.",
        forte: "Forte em dignidade essencial, promete prosperidade duradoura, conduta reta, apoio institucional, livramentos em crises e crescimento seguro.",
        debil: "Debilitado neste signo, restringe a sua amplitude natural, fazendo com que os frutos amadureçam mais devagar e exijam cuidado contra promessas mal medidas.",
        moderado: "Em condição moderada, mantém a índole benévola e protetora, entregando bons resultados quando aliado a estudo sério e honestidade.",
        efeitoCasa: (ht) => `Por natureza benéfica, Júpiter aumenta, protege e enobrece os assuntos da casa em que habita: traz amparo, conselho reto e crescimento sólido em ${ht.longo}, atraindo apoio de pessoas sábias e autoridades.`
    },
    Saturno: {
        abertura: "Saturno é o mais alto e lento dos planetas, senhor do tempo, da reflexão profunda, da paciência no trabalho, da economia e das obras duradouras.",
        forte: "Forte em dignidade essencial, converte o rigor em disciplina inabalável, prudência administrativa, alicerces firmes e autoridade respeitada com os anos.",
        debil: "Debilitado neste signo, acentua atrasos, rigidez, receios ou encargos externos pesados, cobrando resiliência e paciência estratégica.",
        moderado: "Em condição moderada, exige seriedade, economia de esforços e planejamento realista, recompensando a constância após provas de perseverança.",
        efeitoCasa: (ht) => `Onde Saturno reside, pede estudo demorado e constância: faz com que ${ht.longo} exijam esforço paciente e maturação ao longo dos anos, mas recompensa a prudência com solidez e obras que resistem ao tempo.`
    }
};

const PLANET_FIRDARIA_TONE = {
    Sol: "clareza pessoal, protagonismo e busca por reconhecimento digno",
    Lua: "mudanças importantes, sensibilidade e atenção redobrada ao lar, à família e aos recursos diários",
    Mercúrio: "estudos, conversas decisivas, contratos, trabalho intelectual e ajustes de rotina",
    Vênus: "concórdia, favorecimento aos afetos, boas companhias e bem-estar material",
    Marte: "coragem para mudar de direção, defender interesses e vencer inércias, pedindo calma contra atritos",
    Júpiter: "abertura de portas, alívio após esforços, bons conselhos, estudos elevados e crescimento honrado",
    Saturno: "seriedade, paciência, organização, cuidado com a saúde e decisões realistas de longo prazo",
    "Nodo Norte": "expansão acelerada, abertura de horizontes e maior visibilidade pública",
    "Nodo Sul": "depuração, sobriedade e fechamento de etapas que já cumpriram seu papel"
};

function getLifeStageSentence(age) {
    if (age < 13) return "Na infância, reflete-se sobretudo no ambiente familiar, no cuidado dos pais e nos primeiros estudos.";
    if (age < 21) return "Na juventude, molda as amizades, a formação escolar e os primeiros passos rumo à autonomia.";
    if (age < 36) return "Na fase jovem-adulta, atua diretamente na construção da carreira, na independência financeira e nas escolhas afetivas.";
    if (age < 55) return "Na maturidade, destaca a consolidação do patrimônio, as responsabilidades familiares e o crédito profissional.";
    return "Na maturidade avançada, privilegia a colheita do legado, a transmissão de saber e a serenidade na condução da vida.";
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
    if (d === 0) return "conjunção";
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
        partes.push(`junta-se corporalmente a ${conj.map((a) => (a.p1 === pNome ? a.p2 : a.p1)).join(" e ")}`);
    }
    if (harm.length) {
        partes.push(`recebe auxílio por ${harm.map((a) => `${a.aspecto.toLowerCase()} de ${a.p1 === pNome ? a.p2 : a.p1}${a.recepcao ? " com recepção" : ""}`).slice(0, 2).join(" e ")}`);
    }
    if (tens.length) {
        partes.push(`enfrenta contraste por ${tens.map((a) => `${a.aspecto.toLowerCase()} com ${a.p1 === pNome ? a.p2 : a.p1}${a.recepcao ? " (amenizada por recepção)" : ""}`).slice(0, 2).join(" e ")}`);
    }
    return partes.length ? ` Pelos aspectos, ${partes.join("; ")}.` : "";
}

/* ==========================================================================
   1. CAPÍTULO 2 — ASCENDENTE (AL-ṬĀLIʿ)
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
        ? ` A presença corpórea de ${ocupantes1.map((p) => `${p.nome} (${p.formatado})`).join(" e ")} na Primeira Casa marca diretamente a aparência, a postura e os modos.`
        : ` Não havendo planetas na Primeira Casa, a aparência e o temperamento seguem com pureza a natureza de ${ascSign} e a condição do seu regente.`;

    const direcaoReg = regHouse === 1
        ? `O senhor do Ascendente é ${regNome}, que se encontra domiciliado na própria Primeira Casa: esta posição dá autonomia, vigor próprio e capacidade de conduzir o destino pelas próprias mãos.`
        : `O senhor do Ascendente é ${regNome}, posicionado na Casa ${regHouse} em ${regP?.signo || ascSign} (casa ${tipoCasaReg}). Porque o regente da vida foi para a Casa ${regHouse}, o rumo e os esforços principais voltam-se para ${htReg.longo}.`;

    const forcaCasaReg = regHouse === 1
        ? ""
        : tipoCasaReg === "angular"
            ? ` Por estar num ângulo, atua com vigor, visibilidade e iniciativa própria.`
            : tipoCasaReg === "sucedente"
                ? ` Por ocupar uma casa sucedente, firma os seus propósitos de forma gradual e consistente.`
                : ` Por estar numa casa cadente, age com maior reserva ou sujeição às circunstâncias, pedindo direção deliberada.`;

    const tierReg = getDignityTier(regP);
    const digRegTxt = tierReg === "forte"
        ? ` Bem dignificado em ${regP.signo}, dispõe de recursos próprios para sustentar as suas escolhas.`
        : tierReg === "debil"
            ? ` Debilitado em ${regP.signo}, pede paciência e boas alianças para firmar o seu potencial.`
            : ` Em estado moderado (${(regP.dignidades || []).join(", ")}), apoia-se na casa ocupada e nos aspectos recebidos.`;

    return `${sp.asc(isFem)}${ocupTxt} ${direcaoReg}${forcaCasaReg}${digRegTxt}${summarizePlanetAspects(regNome, calculo)}`;
}

/* ==========================================================================
   2. CAPÍTULOS 2, 3 E 4 — OS 7 PLANETAS CLÁSSICOS
   ========================================================================== */
function buildPlanetSignAndHouseProse(p, calculo) {
    const sp = SIGN_PROSE[p.signo] || SIGN_PROSE.Áries;
    const pm = PLANET_MATRIX[p.nome];
    const ht = HOUSE_THEMES[p.house] || HOUSE_THEMES[1];
    const seita = calculo.seita || "Diurna";
    const tier = getDignityTier(p);
    const emSeita = isPlanetInSect(p.nome, seita);

    const dispNome = SIGNS.find((s) => s.nome === p.signo)?.regente;
    const dispP = calculo.planetas[dispNome];
    const digLabel = (p.dignidades || []).join(", ") || "Peregrino";

    const estadoAcidental = [];
    if (p.retrograde) estadoAcidental.push("retrógrado");
    else if (!["Sol", "Lua"].includes(p.nome)) estadoAcidental.push("direto");
    if (p.solarCondition && p.solarCondition !== "Livre") estadoAcidental.push(p.solarCondition.toLowerCase());
    else if (p.nome !== "Sol") estadoAcidental.push("livre de combustão");

    let blocoSigno = `${pm.abertura} Neste mapa está a ${p.formatado}, na Casa ${p.house} (${digLabel}; ${estadoAcidental.join(", ")}). `;
    blocoSigno += `Em ${p.signo} (${sp.elem}, ${sp.mod}), age com ${sp.qualidade}. `;
    blocoSigno += tier === "forte" ? `${pm.forte} ` : tier === "debil" ? `${pm.debil} ` : `${pm.moderado} `;

    if (emSeita === true) {
        blocoSigno += `Sendo a natividade ${seita.toLowerCase()}, opera na própria seita, agindo com medida, juízo reto e proveito constante.`;
    } else if (emSeita === false) {
        blocoSigno += `Atuando fora de seita nesta carta ${seita.toLowerCase()}, mostra-se mais exigente e pede maior governo da razão para evitar excessos.`;
    }

    if (p.retrograde) {
        blocoSigno += " O movimento retrógrado volta parte da sua força para dentro, pedindo revisão e paciência antes de concluir assuntos.";
    }
    if (p.solarCondition && p.solarCondition !== "Livre") {
        blocoSigno += ` Por estar ${p.solarCondition.toLowerCase()}, tem a ação inicialmente encoberta até que os seus frutos ganhem clareza.`;
    }
    if (p.pitted) {
        blocoSigno += " Situado num Grau Poço, pode encontrar travas no começo, superadas com persistência e apoio externo.";
    }
    if (dispP && dispNome !== p.nome) {
        blocoSigno += ` O seu dispositor é ${dispNome} (Casa ${dispP.house}, ${dispP.signo}), que fornece os meios concretos para realizar o que promete.`;
    }

    const tipoCasa = classifyHouseType(p.house);
    const forcaLocal = tipoCasa === "angular"
        ? `Por estar num ângulo (Casa ${p.house}), manifesta os seus efeitos com vigor, clareza e impacto visível.`
        : tipoCasa === "sucedente"
            ? `Por ocupar uma casa sucedente (Casa ${p.house}), consolida os seus frutos de modo contínuo ao longo do tempo.`
            : `Por estar numa casa cadente (Casa ${p.house}), atua de maneira mais discreta ou preparatória, pedindo iniciativa consciente.`;

    const blocoCasa = `${pm.efeitoCasa(ht)} ${forcaLocal}${summarizePlanetAspects(p.nome, calculo)}`;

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
        extraN = ` Estando na mesma casa que ${planetasN.map((p) => p.nome).join(" e ")}, ${temBen && !temMal
                ? "multiplica o proveito e o amparo desse testemunho benéfico"
                : temMal
                    ? "aumenta o volume e a intensidade desses assuntos, exigindo medida embora ainda traga ganho material"
                    : "dá maior destaque e alcance prático a essa posição"
            }.`;
    }

    let extraS = "";
    if (planetasS.length) {
        const temMal = planetasS.some((p) => MALEFICOS.includes(p.nome));
        extraS = ` Dividindo a casa com ${planetasS.map((p) => p.nome).join(" e ")}, ${temMal
                ? "pede cautela redobrada contra perdas, desgastes ou contratempos neste setor"
                : "convida à sobriedade e ao desapego de excessos, preservando apenas o essencial"
            }.`;
    }

    return {
        norte: `Nodo Norte (Cabeça do Dragão) em ${calculo.angulos.nodoNorte.signo} (${calculo.angulos.nodoNorte.formatado} · Casa ${nnCasa}): De natureza benéfica (semelhante a Júpiter e Vênus), aumenta, expande e traz ganho material ou visibilidade ao lugar que ocupa. Na Casa ${nnCasa} (${htN.titulo}), amplia as oportunidades e os frutos ligados a ${htN.longo}.${extraN}`,
        sul: `Nodo Sul (Cauda do Dragão) em ${calculo.angulos.nodoSul.signo} (${calculo.angulos.nodoSul.formatado} · Casa ${nsCasa}): De natureza maléfica e redutora (semelhante a Saturno e Marte), diminui, esvazia ou espiritualiza os assuntos onde cai. Na Casa ${nsCasa} (${htS.titulo}), recomenda prudência, medida e desapego nos temas de ${htS.longo}.${extraS}`
    };
}

/* ==========================================================================
   4. CAPÍTULO 5 — AS 12 CASAS (ROTEIRO CLÁSSICO DE 4 PASSOS, SEM LOTES/ESTRELAS)
   ========================================================================== */
function buildTwelveHousesProse(calculo) {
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

        // 1. Casa e Signo
        let p1 = `Casa ${ht.classif}, que governa ${ht.longo}. ${ht.notaBase} Com ${signObj.nome} (${sp.elem}, ${sp.mod}) neste setor, estes assuntos são conduzidos com ${sp.qualidade}.`;

        if (h === 5) {
            if (SIGNOS_FERTEIS.includes(signObj.nome)) {
                p1 += ` Sendo ${signObj.nome} signo fértil, favorece a fecundidade, a alegria e a abundância criativa.`;
            } else if (SIGNOS_ESTEREIS.includes(signObj.nome)) {
                p1 += ` Sendo ${signObj.nome} signo estéril, indica critério seletivo, demoras ou maior ponderação no tocante a filhos e romances.`;
            }
        }
        if (h === 6) {
            const natDoenca = ["Marte", "Sol"].includes(regNome)
                ? "indisposições de natureza quente ou inflamatória"
                : ["Saturno", "Lua"].includes(regNome)
                    ? "indisposições frias, úmidas ou de evolução lenta"
                    : "desgastes nervosos ou ligados ao excesso de rotina";
            p1 += ` Como ${regNome} governa esta casa, convém prevenir sobretudo ${natDoenca}.`;
        }

        // 2. Planetas presentes
        let p2 = "";
        if (ocupantes.length) {
            const descOcup = ocupantes.map((op) => {
                const tierOp = getDignityTier(op);
                const emSeitaOp = isPlanetInSect(op.nome, seita);
                if (BENEFICOS.includes(op.nome)) {
                    return `${op.nome} (${op.formatado}, ${(op.dignidades || []).join(", ")}), fortuna que protege e facilita o curso destes assuntos`;
                }
                if (MALEFICOS.includes(op.nome)) {
                    const amenizado = tierOp === "forte" || emSeitaOp === true;
                    return `${op.nome} (${op.formatado}, ${(op.dignidades || []).join(", ")}), que impõe esforço, testes ou atrasos${amenizado ? " — atenuados pela boa dignidade ou seita, convertendo trabalho em firmeza" : " — exigindo prudência e autodomínio para evitar desgastes"}`;
                }
                return `${op.nome} (${op.formatado}, ${(op.dignidades || []).join(", ")}), que coloca movimento direto e atenção constante nesta área`;
            }).join("; além de ");
            p2 = ` Ocupa fisicamente a casa ${descOcup}.`;
        } else {
            p2 = ` Como não há planetas corpóreos neste signo, os resultados desta área dependem da força e dos aspectos do seu regente (${regNome}).`;
        }

        // 3. Regente da Casa (evita repetição quando está domiciliado na própria casa)
        let p3 = "";
        if (regHouse === h) {
            p3 = ` O senhor da casa é ${regNome}, domiciliado dentro da própria Casa ${h}: esta autonomia indica que os assuntos de ${ht.curto} sustentam-se por si mesmos e respondem diretamente à iniciativa pessoal.`;
        } else {
            const relSigno = getAspectBetweenSigns(signIdx, regP.signIndex);
            let relTxt = "";
            if (relSigno === "aversão") {
                relTxt = `Porque está em aversão à própria casa (sem vê-la por aspecto), pede atenção deliberada e organização para que os assuntos não corram soltos.`;
            } else if (relSigno === "trígono" || relSigno === "sextil") {
                relTxt = `Testemunhando a própria casa por ${relSigno}, facilita acordos e cooperação prática.`;
            } else {
                relTxt = `Formando ${relSigno} com a casa que governa, entrega resultados mediante esforço ativo e superação de contrastes.`;
            }

            const condReg = regTier === "forte"
                ? `Forte por dignidade (${(regP.dignidades || []).join(", ")}), dispõe de meios plenos para cumprir o que promete.`
                : regTier === "debil"
                    ? `Debilitado (${(regP.dignidades || []).join(", ")}), pede paciência e método diante de entraves iniciais.`
                    : `Em condição moderada (${(regP.dignidades || []).join(", ")}), realiza os seus frutos com constância.`;

            p3 = ` O senhor desta casa é ${regNome}, posicionado na Casa ${regHouse} em ${regP.signo} (casa ${regTipoCasa}): esta ligação une diretamente ${ht.curto} a ${htReg.longo}, mostrando que uma área movimenta e sustenta a outra. ${relTxt} ${condReg}`;
        }

        // 4. Aspectos ao Regente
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
            subtitulo: `Signo: ${signObj.nome} (${sp.elem}, ${sp.mod}) · Referência: ${angSub} · Regente: ${regNome} (Casa ${regHouse})`,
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

    const contextoGeral = `Observando a natividade de ${nome} em conjunto, a estrutura da vida apoia-se em uma carta ${seita}, de temperamento ${tempPrincipal}${tempSub}, com Ascendente em ${ascSign} (${spAsc.qualidade}). O regente do Ascendente (${regAscNome} na Casa ${regAsc?.house || 1}) e o governador geral da figura (Almuten Figuris: ${almNome}, na Casa ${almP?.house || 1} com ${almPts} pontos) mostram que a trajetória se firma pela coerência entre o caráter pessoal e a dedicação constante às metas concretas escolhidas.`;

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
        ? ` No plano das Estrelas Fixas, destaca-se o contato estreito de ${topEstrela.estrela} sobre ${topEstrela.alvo} (Casa ${topEstrela.casa}), dando relevo especial aos assuntos dessa casa.`
        : "";

    const temasENodos = `A concentração planetária mostra que os capítulos mais decisivos da história giram em torno da Casa ${casaFocoNum} (${casaFocoSigno}), voltada para ${HOUSE_THEMES[casaFocoNum].longo}. O eixo dos Nodos Lunares indica onde há expansão e onde convém moderação: o Nodo Norte na Casa ${nnCasa} (${calculo.angulos.nodoNorte.signo}) amplia oportunidades ligadas a ${HOUSE_THEMES[nnCasa].longo}, enquanto o Nodo Sul na Casa ${nsCasa} (${calculo.angulos.nodoSul.signo}) pede sobriedade e desapego em ${HOUSE_THEMES[nsCasa].longo}.${estrelaFrase}`;

    const fortuna = (calculo.partes || []).find((pt) => pt.nome === "Fortuna") || calculo.partes?.[0];
    const espirito = (calculo.partes || []).find((pt) => pt.nome === "Espírito") || calculo.partes?.[1];
    const mcSign = calculo.angulos.mc.signo;
    const spMc = SIGN_PROSE[mcSign] || SIGN_PROSE.Áries;

    const propositoEDirecao = `O propósito consciente lê-se na aliança entre o Lote do Espírito (Casa ${espirito?.house || 10}, ${espirito?.signo || mcSign}), o Meio do Céu (em ${mcSign}, marcado por ${spMc.qualidade}) e o Lote da Fortuna (Casa ${fortuna?.house || 1}, ${fortuna?.signo || ascSign}). Na prática, a direção torna-se clara quando se une a vocação ligada a ${HOUSE_THEMES[espirito?.house || 10].curto} com a base material de ${HOUSE_THEMES[fortuna?.house || 1].curto}, edificando um legado sólido pelo próprio trabalho.`;

    const maleficoFora = seita === "Diurna" ? calculo.planetas.Marte : calculo.planetas.Saturno;
    const desafios = `Pela condição da Seita (${seita.toLowerCase()}), o ponto que mais testa o equilíbrio e exige paciência estratégica é ${maleficoFora.nome} na Casa ${maleficoFora.house} (${maleficoFora.signo}), ligado a ${HOUSE_THEMES[maleficoFora.house].longo}. Bem governado pela razão, esse setor converte obstáculos em disciplina, firmeza e maturidade.`;

    const topAsp = (calculo.aspectosDetalhados || [])[0];
    const beneficoSeita = seita === "Diurna" ? calculo.planetas.Júpiter : calculo.planetas.Vênus;
    const beneficoApoio = seita === "Diurna" ? calculo.planetas.Vênus : calculo.planetas.Júpiter;

    const aspFrase = topAsp
        ? `Entre os aspectos, o mais estreito da figura é ${topAsp.tituloLinha1} (${topAsp.tituloLinha2}): ${topAsp.texto}`
        : "O equilíbrio das casas e dos dispositores conduz o ritmo dos acontecimentos de forma gradual e ordenada.";

    const dinamicasVida = `${aspFrase} Como contrapeso protetor, o maior amparo natural encontra-se em ${beneficoSeita.nome} na Casa ${beneficoSeita.house} (${beneficoSeita.signo}), apoiado por ${beneficoApoio.nome} na Casa ${beneficoApoio.house}. Conhecer esta distribuição permite saber onde avançar com confiança e onde agir com cálculo e serenidade.`;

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
                    texto: `${p.nome} separa-se de ${s.asp.aspecto.toLowerCase()} com ${s.alvo} (Casa ${cA}, orbe ${s.asp.orb.toFixed(2)}°) e aplica-se a ${ap.alvo} (${ap.asp.aspecto.toLowerCase()}, Casa ${cB}). Desse modo, ${p.nome} leva a virtude de ${s.alvo} até ${ap.alvo}, usando os assuntos da Casa ${cP} (${HOUSE_THEMES[cP].curto}) como ponte prática entre a Casa ${cA} e a Casa ${cB}.`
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
                            texto: `${a1.planeta} (Casa ${c1}) e ${a2.planeta} (Casa ${c2}), que não se comunicam diretamente por orbe, aplicam-se ambos a ${col.nome}. Assim, ${col.nome} reúne e concilia os interesses dessas duas áreas por intermédio da Casa ${cC} (${HOUSE_THEMES[cC].curto}).`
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
        { p1: "Sol", p2: "Saturno", contraste: "Calor vital luminoso vs. Frio e contenção", equilibrio: "Com o passar dos anos, a cautela saturnina converte-se em autoridade estável, senso de medida e liderança respeitada." },
        { p1: "Marte", p2: "Vênus", contraste: "Corte executivo vs. Conciliação e brandura", equilibrio: "A cortesia de Vênus tempera o ímpeto de Marte, permitindo agir com firmeza sem perder a diplomacia no trato." },
        { p1: "Mercúrio", p2: "Júpiter", contraste: "Análise minuciosa vs. Visão ampla e ética", equilibrio: "Boa aliança entre o cálculo técnico e o juízo elevado, favorecendo administração, ensino, conselho e decisões ponderadas." },
        { p1: "Júpiter", p2: "Marte", contraste: "Moderação e lei vs. Audácia e combate", equilibrio: "Júpiter orienta a coragem de Marte para causas justas, defesa do patrimônio e pronta recuperação em crises." },
        { p1: "Lua", p2: "Marte", contraste: "Sensibilidade e nutrição vs. Calor incisivo", equilibrio: "Dá prontidão de ânimo e vigor para conquistar bens pelo próprio esforço, pedindo calma nas discussões domésticas." }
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
        else if (sAsp) relacao = `${sAsp} apenas por signo inteiro (${angularDiff(a.lon, b.lon).toFixed(1)}°, fora da mediedade)`;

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
   7. CAPÍTULO 9 — DUODÉCIMAS PARTES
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
            ? `Mantém pura a natureza de ${pt.signo}, reforçando ${spDuo.qualidade} e ligando-se a ${htReg.curto} (Casa ${regP?.house}, onde está ${duoSign.regente}).`
            : `Sob a aparência de ${pt.signo}, guarda uma tonalidade interna de ${duoSign.nome} (${spDuo.qualidade}), ligando este ponto a ${htReg.curto} (Casa ${regP?.house}, por meio de ${duoSign.regente}).`;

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
        const tone = PLANET_FIRDARIA_TONE[per.planeta] || "amadurecimento e foco prático";
        const regidas = casasRegidasPor(per.planeta).filter((h) => h !== casa);
        const regTxt = regidas.length
            ? ` Por também governar ${regidas.length > 1 ? "as Casas" : "a Casa"} ${regidas.join(" e ")} (${regidas.map((h) => HOUSE_THEMES[h].curto).join(" e ")}), esses temas ganham relevo durante todo o ciclo.`
            : "";
        const idIni = Number(ageStr(per.inicio).replace(",", ".")) || 0;
        const ativCasa = casa ? ` Ativa diretamente a Casa ${casa} (${HOUSE_THEMES[casa].longo}).` : "";
        return `Ciclo maior de ${per.planeta}, período voltado para ${tone}.${ativCasa}${regTxt} ${getLifeStageSentence(idIni)}`;
    };

    const buildSubText = (sub) => {
        if (!sub) return "";
        const pM = calculo.planetas[sub.regente];
        const pS = calculo.planetas[sub.subRegente];
        const cM = pM?.house;
        const cS = pS?.house;
        const idIni = Number(ageStr(sub.inicio).replace(",", ".")) || 0;
        const tM = PLANET_FIRDARIA_TONE[sub.regente] || "estruturação";
        const tS = PLANET_FIRDARIA_TONE[sub.subRegente] || "foco específico";

        if (sub.regente === sub.subRegente) {
            return `Período sob governo pleno de ${sub.regente} (Casa ${cM || "—"}), destacando ${tM}.${cM ? ` Atua diretamente sobre ${HOUSE_THEMES[cM].longo}.` : ""} ${getLifeStageSentence(idIni)}`;
        }
        return `Regência maior de ${sub.regente} (Casa ${cM || "—"}) associada à sub-regência de ${sub.subRegente} (Casa ${cS || "—"}): combina ${tM} com ${tS}.${cM && cS ? ` Na prática, une ${HOUSE_THEMES[cM].curto} a ${HOUSE_THEMES[cS].longo}.` : ""} ${getLifeStageSentence(idIni)}`;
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
                    texto = `Período de peso e prova de constância que impõe limites ou deveres sobre ${HOUSE_THEMES[cN].curto}, pedindo método realista entre a Casa ${cT} (${HOUSE_THEMES[cT].curto}) e a Casa ${cN}.`;
                } else if (ev.transito === "Marte" && ev.tipo !== "harm") {
                    texto = `Trânsito incisivo que eleva o risco de pressa ou atrito; convém agir com cálculo entre a Casa ${cT} (${HOUSE_THEMES[cT].curto}) e a Casa ${cN} (${HOUSE_THEMES[cN].curto}).`;
                } else if (ev.transito === "Júpiter" && ev.tipo === "tens") {
                    texto = `A ${ev.aspecto.toLowerCase()} de Júpiter pede ajuste de ritmo entre a Casa ${cT} (${HOUSE_THEMES[cT].curto}) e a Casa ${cN} (${HOUSE_THEMES[cN].curto}): há proveito, desde que se evitem excessos.`;
                } else if (["Júpiter", "Vênus"].includes(ev.transito) && ev.tipo === "conj") {
                    texto = `A passagem direta de ${ev.transito} favorece e protege a Casa ${cN} (${HOUSE_THEMES[cN].curto}), facilitando acordos honestos, bons aliados e avanço seguro.`;
                } else if (ev.transito === "Sol" && ev.tipo === "tens") {
                    texto = `A passagem solar evidencia contrastes entre a Casa ${cT} (${HOUSE_THEMES[cT].curto}) e a Casa ${cN} (${HOUSE_THEMES[cN].curto}), pedindo ponderação antes de decidir.`;
                } else if (ev.transito === "Sol") {
                    texto = `A passagem solar ilumina ${HOUSE_THEMES[cN].curto}, trazendo clareza e decisões firmes entre a Casa ${cT} (${HOUSE_THEMES[cT].curto}) e a Casa ${cN}.`;
                } else if (ev.transito === "Marte") {
                    texto = `O vigor de Marte age de forma ordenada, dando iniciativa e resolução rápida em ${HOUSE_THEMES[cN].curto} a partir da Casa ${cT} (${HOUSE_THEMES[cT].curto}).`;
                } else {
                    texto = `Aspecto de concórdia que favorece ${HOUSE_THEMES[cN].curto} por meio da Casa ${cT} (${HOUSE_THEMES[cT].curto}), abrindo oportunidades práticas entre ambos os setores.`;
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
            resumo: `Profecção Mensal na Casa ${profMensalCasa} (${profSign.nome}, regida por ${regMensal}), colocando em evidência ${HOUSE_THEMES[profMensalCasa].curto}. No céu do mês, o Sol percorre a Casa ${solC} (${signoDeLon(solLon)}) destacando ${HOUSE_THEMES[solC].curto}, Júpiter na Casa ${jupC} (${signoDeLon(jupLon)}) apoia ${HOUSE_THEMES[jupC].curto} e Saturno na Casa ${satC} (${signoDeLon(satLon)}) pede método em ${HOUSE_THEMES[satC].curto}.`,
            aspectos: eventosMes,
            oportunidade: `Aproveitar a passagem de Vênus pela Casa ${venC} (${signoDeLon(venLon)}) e de Júpiter na Casa ${jupC} para consolidar ${HOUSE_THEMES[venC].curto} e ${HOUSE_THEMES[jupC].curto}, ${merRetro ? `usando Mercúrio retrógrado na Casa ${merC} para revisar escritos e acordos antes de assinar.` : `com Mercúrio direto na Casa ${merC} favorecendo negociações claras.`}`,
            atencao: `Com Marte na Casa ${marC} (${signoDeLon(marLon)}), moderar a pressa e evitar atritos em ${HOUSE_THEMES[marC].curto}, respeitando o ritmo exigido por Saturno na Casa ${satC}.`
        });
    }

    return meses;
}

/* ==========================================================================
   ORQUESTRADOR DA REFORMA EDITORIAL DO MAPA NATAL
   ========================================================================== */
function applyNatalEditorialReform(calculo, mapa, refDate = new Date()) {
    const isFem = mapa?.sexo === "feminino";

    // Capítulo 2: Ascendente (texto completo no estilo clássico)
    calculo.ascendenteTextoFluido = buildAscendantProse(calculo, isFem);

    // Capítulo 1 (tabela Ângulos-Chave): apenas 1 frase curta e objetiva
    if (calculo.angulosTextos?.[0]) {
        const ascSign = calculo.angulos.asc.signo;
        const spAsc = SIGN_PROSE[ascSign] || SIGN_PROSE.Áries;
        calculo.angulosTextos[0].texto = `Sobe em ${ascSign} (${spAsc.elem}, ${spAsc.mod}): constituição física, postura exterior e rumo geral da vida (${spAsc.qualidade}).`;
    }

    // Capítulos 2, 3 e 4: 7 Planetas Clássicos
    for (const p of Object.values(calculo.planetas || {})) {
        const { textoSigno, textoCasa } = buildPlanetSignAndHouseProse(p, calculo);
        p.textoSigno = textoSigno;
        p.textoCasa = textoCasa;
    }

    // Capítulo 4: Nodos Lunares
    calculo.nodosTextos = buildNodesProse(calculo);

    // Capítulo 5: 12 Casas (sem Lotes/Estrelas) + Cenário Geral
    calculo.dozeCasas = buildTwelveHousesProse(calculo);
    calculo.cenarioGeralCap5 = buildCenarioGeralCap5(calculo, mapa);

    // Capítulo 6: Translação e Coleção + Contraste de Naturezas
    calculo.dinamicasLuz = computeTranslationAndCollection(calculo);
    calculo.contrastesNatureza = computePlanetaryContrasts(calculo);

    // Capítulo 9: Duodécimas Partes
    calculo.duodecimasPuras = buildDuodecimasPure(calculo);
    if (calculo.capitulo9Extras) {
        calculo.capitulo9Extras.duodecimasExplicacao =
            "As Duodécimas Partes (al-Ithnā ʿAshariyyāt) dividem cada signo de 30° em doze fatias de 2°30'. Essa subdivisão mostra uma segunda tonalidade discreta dentro de cada planeta ou ângulo, revelando ligações secundárias entre as casas do mapa.";
    }

    // Capítulo 10: Firdaria expandida
    enrichFirdariaProse(calculo, mapa);

    // Capítulo 11: Trânsitos e Profecções Mensais — Próximos 12 Meses
    calculo.proximos12Meses = buildNext12MonthsTransitsAndProfections(calculo, mapa, refDate);

    return calculo;
}

module.exports = { applyNatalEditorialReform };