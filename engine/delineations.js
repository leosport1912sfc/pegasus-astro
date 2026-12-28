/**
 * engine/delineations.js
 * Delineações Clássicas Árabes/Medievais:
 * - Parte da Fortuna (12 signos + Graus de Fortuna Crescente)
 * - Parte de Eros e Parte do Casamento (12 signos)
 * - 7 Planetas Clássicos + Nodos Lunares nas 12 Casas
 */

const FORTUNE_IN_SIGNS = {
    Áries: {
        grausCrescentes: [1, 2, 19],
        texto: "A Fortuna em Áries (domicílio de Marte) liga a prosperidade à iniciativa direta, coragem executiva e empreendimentos independentes. Os ganhos crescem quando você lidera e abre caminhos próprios, evitando precipitação."
    },
    Touro: {
        grausCrescentes: [3, 15, 27],
        texto: "A Fortuna em Touro (domicílio de Vênus e exaltação da Lua) favorece acúmulo paciente, bens duráveis, imóveis, terras e ofícios ligados à estética ou à gestão sólida de recursos."
    },
    Gêmeos: {
        grausCrescentes: [11, 17, 26],
        texto: "A Fortuna em Gêmeos (domicílio de Mercúrio) faz o sustento circular por meio de comércio, escrita, dados, ensino, negociações e versatilidade intelectual."
    },
    Câncer: {
        grausCrescentes: [1, 2, 3, 14, 15],
        texto: "A Fortuna em Câncer (domicílio da Lua, chamada 'Parte da Lua') vincula a prosperidade à família, heranças, linhagem materna, propriedades próximas à água e ambientes onde há senso de pertencimento e cuidado."
    },
    Leão: {
        grausCrescentes: [2, 5, 19],
        texto: "A Fortuna em Leão (domicílio do Sol) associa o sustento à visibilidade, cargos de direção, honra pública, liderança e apoio de pessoas em posição de autoridade."
    },
    Virgem: {
        grausCrescentes: [15, 20],
        texto: "A Fortuna em Virgem (domicílio e exaltação de Mercúrio) recompensa o rigor técnico, a análise minuciosa, a administração precisa, sistemas e serviços especializados."
    },
    Libra: {
        grausCrescentes: [3, 15, 21],
        texto: "A Fortuna em Libra (domicílio de Vênus) prospera por meio de parcerias justas, contratos, diplomacia, direito, mediação e alianças equilibradas."
    },
    Escorpião: {
        grausCrescentes: [7, 18, 20],
        texto: "A Fortuna em Escorpião (domicílio de Marte) favorece ganhos por estratégia silenciosa, investigação, gestão de recursos de terceiros, auditoria e recuperação de bens."
    },
    Sagitário: {
        grausCrescentes: [13, 20],
        texto: "A Fortuna em Sagitário (domicílio de Júpiter) expande-se por meio de estudos superiores, leis, viagens longas, ensino, instituições públicas e visão de longo alcance."
    },
    Capricórnio: {
        grausCrescentes: [12, 13, 14, 28],
        texto: "A Fortuna em Capricórnio (domicílio de Saturno) constrói patrimônio de forma lenta, sólida e duradoura por meio de disciplina, cargos estruturados, engenharia e bens imóveis."
    },
    Aquário: {
        grausCrescentes: [7, 16, 17, 20],
        texto: "A Fortuna em Aquário (domicílio de Saturno) vincula o sustento a redes intelectuais, tecnologia, projetos coletivos, instituições e soluções originais sustentadas pela constância."
    },
    Peixes: {
        grausCrescentes: [18, 20, 27],
        texto: "A Fortuna em Peixes (domicílio de Júpiter e exaltação de Vênus) favorece prosperidade por meio de conciliação, trabalho nos bastidores, artes, hospitais, instituições de apoio e intuição bem direcionada."
    }
};

const EROS_IN_SIGNS = {
    Áries: "Atração direta, ardente e espontânea; o desejo desperta diante de franqueza, iniciativa e vitalidade.",
    Touro: "Desejo constante, sensorial e leal; busca segurança afetiva, toque, beleza concreta e vínculos que amadurecem sem pressa.",
    Gêmeos: "Atração intelectual e comunicativa; o encanto nasce na conversa inteligente, no humor e na afinidade mental.",
    Câncer: "Afeto protetor, profundo e ligado à intimidade do lar; valoriza acolhimento, memória compartilhada e lealdade emocional.",
    Leão: "Desejo caloroso, generoso e nobre; busca admiração mútua, lealdade aberta e orgulho sincero pela pessoa amada.",
    Virgem: "Afeto seletivo, atento aos detalhes e demonstrado em atos práticos de cuidado, respeito e confiabilidade.",
    Libra: "Atração pela harmonia, cortesia e equilíbrio; valoriza parcerias elegantes, diálogo sereno e reciprocidade.",
    Escorpião: "Desejo intenso, reservado e exclusivo; busca profundidade absoluta, confiança inabalável e entrega sem superficialidade.",
    Sagitário: "Atração por horizontes amplos, sinceridade ética e espírito livre; encanta-se por quem compartilha ideais e descobertas.",
    Capricórnio: "Afeto sóbrio, cauteloso no início e extremamente fiel quando firmado; valoriza maturidade, respeito e metas comuns.",
    Aquário: "Atração pela originalidade, amizade intelectual e respeito à autonomia; busca cumplicidade mental sem sufocamento.",
    Peixes: "Desejo romântico, empático e devocional; busca sintonia sutil, ternura e compreensão silenciosa."
};

const MARRIAGE_IN_SIGNS = {
    Áries: "Parceria ativa e franca, que funciona melhor quando ambos mantêm autonomia e projetos claros, evitando disputas de controle.",
    Touro: "União voltada à estabilidade material, conforto doméstico e fidelidade duradoura, construída passo a passo.",
    Gêmeos: "Casamento sustentado pelo diálogo constante, afinidade de estudos e flexibilidade para acompanhar mudanças.",
    Câncer: "Compromisso centrado na construção de família, proteção mútua e criação de um lar acolhedor e reservado.",
    Leão: "União marcada por lealdade firme, generosidade e dignidade compartilhada, pedindo cuidado contra orgulho excessivo.",
    Virgem: "Parceria prática, organizada e cooperativa, onde o companheirismo cotidiano e o respeito mútuo sustentam o vínculo.",
    Libra: "Casamento clássico de equilíbrio, diplomacia e vida social harmoniosa; a justiça nos acordos é o pilar da união.",
    Escorpião: "Aliança profunda, reservada e resistente às crises; exige transparência total e lealdade inegociável.",
    Sagitário: "União ligada a afinidade de valores, expansão intelectual, viagens ou vínculos com pessoas de horizontes distintos.",
    Capricórnio: "Compromisso sério, frequentemente amadurecido com o tempo, focado em patrimônio comum, respeito e responsabilidade.",
    Aquário: "Parceria baseada em amizade sólida, respeito à individualidade e visão de futuro compartilhada.",
    Peixes: "União sensível, compassiva e adaptável, que floresce quando há limites claros e cuidado mútuo contra idealizações."
};

const PLANET_IN_HOUSES = {
    Sol: {
        1: "Confere presença marcante, vitalidade, senso de honra pessoal e impulso natural para conduzir a própria trajetória.",
        2: "Direciona o brilho e a atenção para a construção de sustento próprio, dignidade financeira e valorização do mérito.",
        3: "Ilumina os estudos, a escrita, a comunicação clara e o papel de referência entre irmãos, colegas e vizinhos.",
        4: "Concentra a força vital nas raízes, na figura paterna, no patrimônio imóvel e no desejo de deixar um legado familiar sólido.",
        5: "Favorece criatividade, alegria, liderança espontânea, romances marcantes e orgulho pelos próprios frutos e filhos.",
        6: "Volta a dedicação para o serviço técnico, a disciplina diária e o domínio de ofícios; pede atenção ao excesso de trabalho.",
        7: "Projeta a identidade nas parcerias, acordos e vida a dois; atrai cônjuges ou sócios de forte presença.",
        8: "Liga a trajetória à gestão de recursos compartilhados, heranças, investigações profundas e grandes viradas de ciclo.",
        9: "No seu Gozo Clássico (Casa 9), favorece sabedoria, ensino superior, leis, viagens longas, fé lúcida e reconhecimento intelectual.",
        10: "Posição de destaque público: impulsiona carreira, autoridade, cargos de liderança e reputação duradoura.",
        11: "Atrai proteção de amigos influentes, apoio de grupos e realização de projetos ambiciosos por meio de boas alianças.",
        12: "Atua nos bastidores, em instituições reservadas ou pesquisa silenciosa; pede cuidado com desgaste oculto e isolamento."
    },
    Lua: {
        1: "Torna o temperamento sensível, receptivo e adaptável, refletindo diretamente no semblante e na disposição do corpo.",
        2: "Indica fluxo financeiro variável, ligado ao público, ao comércio ou à família; pede reserva para estabilizar oscilações.",
        3: "No seu Gozo Clássico (Casa 3), favorece memória ágil, aprendizado contínuo, escrita fluida e deslocamentos frequentes.",
        4: "Enraíza profundamente o coração no lar, na família e na linhagem materna; favorece imóveis e proteção doméstica.",
        5: "Alimenta a sensibilidade criativa, o afeto pelos filhos e a busca por prazeres simples e acolhedores.",
        6: "Liga o bem-estar físico diretamente à rotina e ao equilíbrio emocional; pede regularidade no sono e na alimentação.",
        7: "Busca parceria acolhedora e leal; a vida a dois e o trato com o público têm papel central no equilíbrio diário.",
        8: "Traz percepção aguçada para crises, finanças conjuntas e bens familiares; pede serenidade diante de mudanças bruscas.",
        9: "Inclina a mente para viagens, estudos filosóficos, tradições antigas e busca por sentido amplo.",
        10: "Concede visibilidade pública e empatia com as pessoas, podendo trazer mudanças de rumo profissional ao longo da vida.",
        11: "Favorece amizades sinceras, redes de apoio e acolhimento em grupos e comunidades.",
        12: "Aprofunda a vida interior, os sonhos e a necessidade de recolhimento periódico para restaurar as forças."
    },
    Mercúrio: {
        1: "No seu Gozo Clássico (Casa 1), confere intelecto veloz, articulação clara, curiosidade técnica e habilidade estratégica.",
        2: "Gera sustento por meio da mente: análise, comércio, escrita, tecnologia, ensino e negociações ágeis.",
        3: "Fortalece estudos, comunicação, domínio de linguagens, documentos e circulação constante de ideias.",
        4: "Mantém a mente voltada para história familiar, estudos em casa, organização patrimonial e planejamento privado.",
        5: "Estimula engenhosidade criativa, jogos estratégicos, escrita autoral e diálogo vivo nos afetos.",
        6: "Excelente para análise técnica, resolução de problemas, rotinas organizadas e precisão administrativa.",
        7: "Valoriza parceria inteligente e comunicativa; favorece contratos, mediação, direito e negociações comerciais.",
        8: "Aguça o espírito investigativo, auditoria, finanças compartilhadas e interesse por saberes ocultos.",
        9: "Dedica o intelecto a estudos superiores, leis, idiomas, filosofia, astrologia e publicações.",
        10: "Constrói carreira baseada em conhecimento técnico, comunicação pública, gestão de informação ou ensino.",
        11: "Conecta-se a círculos intelectuais, amigos estudiosos e projetos coletivos movidos por ideias.",
        12: "Mente reflexiva que trabalha bem em silêncio, pesquisa reservada e bastidores; pede cuidado com excesso de preocupação."
    },
    Vênus: {
        1: "Concede trato agradável, senso estético, diplomacia natural e facilidade para despertar simpatia.",
        2: "Favorece prosperidade material, bom gosto, atração de recursos e ganhos ligados a beleza, arte ou mediação.",
        3: "Suaviza a comunicação, trazendo cortesia na fala, gosto pelas letras e harmonia com irmãos e próximos.",
        4: "Embeleza o lar, favorece a concórdia familiar e abençoa a aquisição de imóveis confortáveis.",
        5: "No seu Gozo Clássico (Casa 5), derrama alegria, encanto nos romances, fertilidade criativa e prazeres harmoniosos.",
        6: "Traz harmonia ao ambiente de trabalho e cuidado com a saúde; pede moderação contra excessos à mesa.",
        7: "Testemunho clássico de concórdia no casamento, parcerias benéficas e sucesso em acordos diplomáticos.",
        8: "Favorece benefícios por meio do cônjuge, sócios, heranças ou gestão harmoniosa de recursos compartilhados.",
        9: "Une estética e saber superior: apreço por artes clássicas, viagens prazerosas, filosofia e culturas distantes.",
        10: "Abençoa a reputação pública com graça, diplomacia e apoio de pessoas influentes na carreira.",
        11: "Atrai amizades leais, convívio agradável em grupos e realização serena de projetos.",
        12: "Cultiva afetos discretos, compaixão silenciosa e paz interior no recolhimento."
    },
    Marte: {
        1: "Confere vigor físico, coragem direta, iniciativa rápida e espírito competitivo; pede domínio sobre a impaciência.",
        2: "Impulsiona a busca ativa por ganhos, mas exige controle contra gastos impulsivos ou disputas materiais.",
        3: "Dá fala incisiva, mente combativa e ritmo acelerado; recomenda diplomacia com irmãos e colegas.",
        4: "Traz energia intensa para proteger o lar e conquistar patrimônio, pedindo calma diante de atritos familiares.",
        5: "Inflama a paixão criativa, o espírito esportivo e a ousadia nos romances; pede medida contra riscos desnecessários.",
        6: "No seu Gozo Clássico (Casa 6), fortalece a resistência para vencer obstáculos, auditorias, trabalho duro e adversários.",
        7: "Atrai parceiros decididos e intensos; pede diálogo franco para transformar atritos em cooperação ativa.",
        8: "Confere coragem em crises e vigor na defesa de bens compartilhados; recomenda prudência em dívidas e riscos.",
        9: "Defende convicções com firmeza e busca conquistas em viagens ou disputas acadêmicas e jurídicas.",
        10: "Ambição executiva e capacidade de liderança em cenários exigentes; conquista posição pelo próprio esforço.",
        11: "Atua com energia em grupos e metas coletivas; seleciona amigos leais e diretos.",
        12: "Trabalha com força estratégica nos bastidores; pede vigilância contra desgaste silencioso ou rivalidades veladas."
    },
    Júpiter: {
        1: "Concede magnanimidade, proteção natural, visão ampla, senso ético e boa reputação desde cedo.",
        2: "Testemunho clássico de abundância, crescimento patrimonial e facilidade para atrair sustento honesto.",
        3: "Expande os estudos, a escrita, o ensino prático e traz apoio benéfico de irmãos e contatos próximos.",
        4: "Abençoa a família, a herança, a aquisição de imóveis amplos e um desfecho de vida sereno e próspero.",
        5: "Favorece alegria, criatividade generosa, sorte em empreendimentos autorais e bênçãos ligadas a filhos.",
        6: "Protege a saúde e traz reconhecimento no serviço útil; pede cuidado apenas com excessos alimentares.",
        7: "Favorece casamento honrado, sócios éticos e êxito em contratos, mediações e causas legais.",
        8: "Traz proteção em momentos críticos e ganhos por meio de recursos do cônjuge, sócios ou heranças.",
        9: "Excelente para ensino superior, direito, filosofia, espiritualidade, concursos e viagens enriquecedoras.",
        10: "Eleva a carreira com honra, cargos de confiança, liderança justa e reconhecimento público duradouro.",
        11: "No seu Gozo Clássico (Casa 11), multiplica amigos influentes, proteção de aliados e realização de grandes aspirações.",
        12: "Atua como anjo protetor nos bastidores, suavizando provas ocultas e fortalecendo a vida espiritual."
    },
    Saturno: {
        1: "Confere sobriedade, autodisciplina, maturidade precoce e resistência; o êxito cresce firmemente com o passar dos anos.",
        2: "Constrói patrimônio de modo lento, prudente e duradouro; ensina economia rigorosa e valorização do essencial.",
        3: "Dá mente concentrada, estudo metódico e fala ponderada; prefere profundidade à conversa superficial.",
        4: "Liga-se a responsabilidades familiares sérias, bens imóveis antigos e construção paciente de alicerces sólidos.",
        5: "Traz seriedade na criação e seletividade nos prazeres e afetos; prefere obras duradouras a distrações passageiras.",
        6: "Sustenta disciplina exemplar no trabalho técnico e na rotina; pede cuidado preventivo com articulações e descanso.",
        7: "Pede maturidade e critério na escolha do cônjuge e sócios; quando firmado, o compromisso tende a ser muito duradouro.",
        8: "Exige prudência em finanças conjuntas, impostos e heranças; recompensa planejamento de longo prazo.",
        9: "Aprofunda estudos tradicionais, direito, filosofia séria e rigor intelectual; viagens costumam ter propósito definido.",
        10: "Constrói autoridade sólida, cargos institucionais e reputação conquistada por perseverança e responsabilidade.",
        11: "Seleciona poucos e fiéis amigos, frequentemente mais velhos ou experientes; metas se realizam por constância.",
        12: "No seu Gozo Clássico (Casa 12), fortalece a resiliência no recolhimento, a disciplina interior e o domínio sobre medos ocultos."
    },
    NodoNorte: {
        1: "Amplifica a presença pessoal, a iniciativa e o destaque individual.",
        2: "Expande o foco sobre ganhos materiais e acumulação de recursos.",
        3: "Intensifica estudos, trocas de informação e movimentação cotidiana.",
        4: "Aumenta a importância da família, da casa própria e das raízes.",
        5: "Amplifica projetos criativos, visibilidade nos afetos e expressão pessoal.",
        6: "Aumenta o volume de trabalho técnico e exige atenção ativa à saúde.",
        7: "Amplifica o peso das parcerias, contratos e relacionamentos na trajetória.",
        8: "Intensifica temas de recursos compartilhados e transformações financeiras.",
        9: "Expande a busca por saber superior, viagens e horizontes filosóficos.",
        10: "Amplifica a ambição profissional, a visibilidade e a busca por reconhecimento.",
        11: "Multiplica conexões sociais, redes de apoio e oportunidades em grupos.",
        12: "Aprofunda temas de bastidores, vida interior e proteção espiritual."
    },
    NodoSul: {
        1: "Pede cuidado para não subestimar a própria vitalidade ou se anular em excesso.",
        2: "Convida à sobriedade financeira e ao desapego de gastos supérfluos.",
        3: "Traz comunicação mais reservada e seletiva, evitando dispersão.",
        4: "Indica desapego gradual de padrões familiares antigos para construir base própria.",
        5: "Pede equilíbrio nos prazeres e clareza emocional nos romances.",
        6: "Convida a simplificar a rotina e eliminar hábitos que drenam energia.",
        7: "Torna a escolha de parceiros mais criteriosa, filtrando vínculos desgastados.",
        8: "Pede cautela em dívidas e desapego de dependências financeiras de terceiros.",
        9: "Refina crenças e convida a separar a sabedoria essencial de dogmas vazios.",
        10: "Ensina a buscar mérito real em vez de status superficial na carreira.",
        11: "Filtra amizades, mantendo apenas círculos verdadeiramente leais.",
        12: "Favorece limpeza silenciosa de medos antigos e recolhimento restaurador."
    }
};

function getFortuneSignDelineation(signName, degInSign) {
    const entry = FORTUNE_IN_SIGNS[signName];
    if (!entry) return { texto: "", isIncreasingDegree: false, grausCrescentes: [] };
    const ordinalDeg = Math.floor(degInSign) + 1;
    const isIncreasingDegree = entry.grausCrescentes.includes(ordinalDeg);
    const extra = isIncreasingDegree
        ? ` Cai no ${ordinalDeg}º grau de ${signName}, um Grau de Fortuna Crescente segundo os tratados clássicos.`
        : "";
    return {
        texto: `${entry.texto}${extra}`,
        isIncreasingDegree,
        grausCrescentes: entry.grausCrescentes
    };
}

function getPlanetHouseDelineation(planetName, houseNum) {
    return PLANET_IN_HOUSES[planetName]?.[houseNum] || "";
}


const SIGN_ALERT_CLEAN = {
    Áries: "a impaciência e as decisões precipitadas",
    Touro: "a teimosia e a resistência a mudanças necessárias",
    Gêmeos: "a dispersão de foco em frentes simultâneas",
    Câncer: "o apego excessivo ao passado e a defensividade",
    Leão: "o orgulho rígido diante de contrariedades",
    Virgem: "a autocrítica severa e a preocupação com detalhes secundários",
    Libra: "a hesitação prolongada para evitar desconfortos",
    Escorpião: "a desconfiança prolongada e o excesso de controle",
    Sagitário: "as promessas amplas sem checar limites práticos",
    Capricórnio: "a rigidez excessiva e a sobrecarga de deveres",
    Aquário: "o distanciamento emocional e o apego às próprias teses",
    Peixes: "a dispersão de limites e a idealização excessiva"
};

function formatCadentAlert(signName) {
    const alerta = SIGN_ALERT_CLEAN[signName] || "excessos de desgaste na rotina";
    return `Convém monitorar ${alerta} para evitar desgastes desnecessários.`;
}

function formatPlanetaryConditionTags(planetObj, isDiurnal = true) {
    if (!planetObj) return "";
    const digs = planetObj.dignidades || [];
    const hasMajor = digs.some((d) => /Domicílio|Exaltação|Triplicidade/i.test(d));
    const minorDig = !hasMajor ? digs.find((d) => /Termo|Face/i.test(d)) : null;
    const isDebil = digs.some((d) => /Exílio|Queda/i.test(d));
    const isCombust = planetObj.solarCondition === "Combusto";
    const isChariot = Boolean(planetObj.inChariot) || String(planetObj.solarCondition || "").includes("em sua carruagem");

    const tags = [];
    if (hasMajor) tags.push(digs.filter((d) => /Domicílio|Exaltação|Triplicidade/i.test(d)).join(", "));
    else if (minorDig) tags.push(`atua com dignidade menor de ${minorDig}, contando com recursos discretos e apoio contextual`);
    else if (isDebil) tags.push(digs.filter((d) => /Exílio|Queda/i.test(d)).join(", "));
    else if (!isCombust) tags.push("condição peregrina");

    const diurnos = ["Sol", "Júpiter", "Saturno"];
    const inSect = planetObj.nome === "Mercúrio"
        ? (planetObj.faseVisibilidade?.includes("Oriental") === isDiurnal)
        : (diurnos.includes(planetObj.nome) === isDiurnal);

    if (inSect && isCombust && !hasMajor) {
        tags.push(`em seita ${isDiurnal ? "diurna" : "noturna"}, porém peregrino e combusto (atuando com discrição nos bastidores)`);
    } else {
        if (inSect) tags.push("em seita");
        else tags.push("fora de seita, pedindo medida");
        if (isChariot) tags.push("em sua carruagem (protegido)");
        else if (isCombust) tags.push("combusto, atuando nos bastidores");
    }

    if (planetObj.retrograde) tags.push("retrógrado, exigindo revisão antes de concluir");
    return `(${tags.join(" · ")})`;
}

module.exports = {
    FORTUNE_IN_SIGNS,
    SIGN_ALERT_CLEAN,
    formatCadentAlert,
    formatPlanetaryConditionTags,
    EROS_IN_SIGNS,
    MARRIAGE_IN_SIGNS,
    PLANET_IN_HOUSES,
    getFortuneSignDelineation,
    getPlanetHouseDelineation
};