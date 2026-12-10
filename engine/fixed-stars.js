const { norm360 } = require("./ephemeris");
const { composeFixedStarInterpretation } = require("./fixed-stars-matrix");

function dms(signIdx, deg, min) {
    return signIdx * 30 + deg + min / 60;
}

const SIGN_NAMES = [
    "Áries", "Touro", "Gêmeos", "Câncer", "Leão", "Virgem",
    "Libra", "Escorpião", "Sagitário", "Capricórnio", "Aquário", "Peixes"
];

function fmtLon(lon) {
    const n = norm360(lon);
    const s = Math.floor(n / 30);
    const d = Math.floor(n % 30);
    const m = Math.floor((n % 1) * 60);
    return `${SIGN_NAMES[s]} ${String(d).padStart(2, "0")}°${String(m).padStart(2, "0")}'`;
}

/* Catálogo de Estrelas Fixas (J2000) — Tradição Ptolemaica / Árabe */
const FIXED_STARS_CATALOG = [
    { nome: "Deneb Kaitos", sub: "Cauda da Baleia", natureza: "Saturno", mag: 2, lon2000: dms(0, 2, 35), constelacao: "Baleia", influencia: "Exige contenção diante de provas inesperadas e ensina a transformar limites em firmeza." },
    { nome: "Algenib", sub: "Ponta da Asa de Pégaso", natureza: "Marte e Mercúrio", mag: 3, lon2000: dms(0, 9, 9), constelacao: "Pégaso", influencia: "Mente veloz, iniciativa e ambição; pede prudência contra precipitação e disputas verbais." },
    { nome: "Alpheratz", sub: "Cabeça de Andrômeda", natureza: "Vênus e Júpiter", mag: 2, lon2000: dms(0, 14, 18), constelacao: "Andrômeda", influencia: "Concede graça, independência, honra, boa reputação e estima social." },
    { nome: "Baten Kaitos", sub: "Barriga da Baleia", natureza: "Saturno", mag: 4, lon2000: dms(0, 21, 57), constelacao: "Baleia", influencia: "Mudanças forçadas ou recolhimento que pedem paciência e prudência em viagens." },
    { nome: "Al Pherg", sub: "Cauda do Peixe Norte", natureza: "Saturno e Júpiter", mag: 4, lon2000: dms(0, 26, 49), constelacao: "Peixes", influencia: "Constância, firmeza de propósito e capacidade de sustentar decisões de longo prazo." },
    { nome: "Mirach", sub: "Corrente de Andrômeda", natureza: "Vênus", mag: 2, lon2000: dms(1, 0, 24), constelacao: "Andrômeda", influencia: "Favorece concórdia, beleza, casamento harmonioso, afeto e dons artísticos." },
    { nome: "Mira", sub: "A Maravilhosa da Baleia", natureza: "Saturno e Júpiter", mag: 3, lon2000: dms(1, 1, 31), constelacao: "Baleia", influencia: "Prudência, perseverança silenciosa e capacidade de reconstruir com método." },
    { nome: "Sheratan", sub: "Corno Norte do Carneiro", natureza: "Marte e Saturno", mag: 3, lon2000: dms(1, 3, 58), constelacao: "Áries", influencia: "Impulso firme e corajoso; pede cautela contra riscos físicos ou atritos precipitados." },
    { nome: "Hamal", sub: "Cabeça do Carneiro", natureza: "Marte e Saturno", mag: 2, lon2000: dms(1, 7, 40), constelacao: "Áries", influencia: "Independência marcada e força de vontade; recomenda disciplina para não agir por teimosia." },
    { nome: "Schedar", sub: "Peito de Cassiopeia", natureza: "Saturno e Vênus", mag: 2, lon2000: dms(1, 7, 47), constelacao: "Cassiopeia", influencia: "Dignidade serena, bom gosto, senso de respeito e autoridade reservada." },
    { nome: "Almach", sub: "Pé Esquerdo de Andrômeda", natureza: "Vênus", mag: 2, lon2000: dms(1, 14, 13), constelacao: "Andrômeda", influencia: "Atrai simpatia, honras, gosto refinado e êxito por meio das artes ou alianças." },
    { nome: "Menkar", sub: "Mandíbula da Baleia", natureza: "Saturno", mag: 3, lon2000: dms(1, 14, 19), constelacao: "Baleia", influencia: "Pede vigilância com a saúde e provas súbitas, ensinando sobriedade e autocontrole." },
    { nome: "Zaurak", sub: "Rio Erídano", natureza: "Saturno", mag: 3, lon2000: dms(1, 23, 52), constelacao: "Erídano", influencia: "Gravidade reflexiva e profundidade; recomenda cultivar leveza diante da melancolia." },
    { nome: "Capulus", sub: "Punho da Espada de Perseu", natureza: "Marte e Mercúrio", mag: 4, lon2000: dms(1, 24, 12), constelacao: "Perseu", influencia: "Ação direta e incisiva; requer cuidado com a vista e controle do impulso." },
    { nome: "Algol", sub: "Cabeça da Medusa · Beheniana", natureza: "Saturno e Júpiter", mag: 2, lon2000: dms(1, 26, 10), constelacao: "Perseu", influencia: "Intensidade extrema que cobra lucidez, domínio emocional e coragem nas crises." },
    { nome: "Alcíone (Plêiades)", sub: "As Sete Irmãs · Beheniana", natureza: "Lua e Marte", mag: 3, lon2000: dms(1, 29, 59), constelacao: "Touro", influencia: "Sensibilidade aguçada, profundidade mística e artística, pedindo cuidado com pesares e cansaço ocular." },
    { nome: "Hyades", sub: "As Sete Carpideiras", natureza: "Saturno e Mercúrio", mag: 4, lon2000: dms(2, 6, 52), constelacao: "Touro", influencia: "Forte energia passional e ambição; pede moderação para não atrair conflitos." },
    { nome: "Ain", sub: "Olho Norte do Touro", natureza: "Saturno e Marte", mag: 3, lon2000: dms(2, 8, 28), constelacao: "Touro", influencia: "Persistência e olhar aguçado para oportunidades materiais, pedindo equilíbrio emocional." },
    { nome: "Aldebarã", sub: "Olho Sul do Touro · Estrela Real / Beheniana", natureza: "Marte", mag: 1, lon2000: dms(2, 9, 47), constelacao: "Touro", influencia: "Guardiã do Leste: concede honra, eloquência, coragem e êxito mundano mantidos pela integridade." },
    { nome: "Rigel", sub: "Pé Esquerdo de Órion", natureza: "Júpiter e Saturno", mag: 1, lon2000: dms(2, 16, 50), constelacao: "Órion", influencia: "Traz benevolência, inventividade, capacidade de ensino, fama e prosperidade duradoura." },
    { nome: "Bellatrix", sub: "Ombro Esquerdo de Órion", natureza: "Marte e Mercúrio", mag: 2, lon2000: dms(2, 20, 57), constelacao: "Órion", influencia: "Audácia, rapidez de decisão e honras conquistadas por coragem, pedindo cálculo estratégico." },
    { nome: "Capella", sub: "A Cabrinha · Beheniana", natureza: "Marte e Mercúrio", mag: 1, lon2000: dms(2, 21, 51), constelacao: "Cocheiro", influencia: "Concede curiosidade intelectual, honras públicas, confiança e prosperidade estável." },
    { nome: "Phact", sub: "Asa Direita da Pomba", natureza: "Vênus e Mercúrio", mag: 3, lon2000: dms(2, 22, 10), constelacao: "Columba", influencia: "Talento artístico, espírito explorador e busca por conhecimento elevado." },
    { nome: "Mintaka", sub: "Cinturão de Órion", natureza: "Júpiter e Saturno", mag: 2, lon2000: dms(2, 22, 24), constelacao: "Órion", influencia: "Boa fortuna estruturada, senso de ordem e proteção em empreendimentos." },
    { nome: "El Nath", sub: "Corno Norte do Touro", natureza: "Marte", mag: 2, lon2000: dms(2, 22, 34), constelacao: "Touro", influencia: "Fortuna e êxito em disputas quando a firmeza é acompanhada de prudência." },
    { nome: "Alnilam", sub: "Cinturão de Órion", natureza: "Júpiter e Saturno", mag: 2, lon2000: dms(2, 23, 28), constelacao: "Órion", influencia: "Concede honras públicas rápidas e visibilidade, pedindo constância para conservá-las." },
    { nome: "Al Hecka", sub: "Corno Sul do Touro", natureza: "Marte", mag: 3, lon2000: dms(2, 24, 47), constelacao: "Touro", influencia: "Energia resoluta e espírito combativo; recomenda canalizar o vigor para metas construtivas." },
    { nome: "Betelgeuse", sub: "Ombro Direito de Órion", natureza: "Marte e Mercúrio", mag: 1, lon2000: dms(2, 28, 45), constelacao: "Órion", influencia: "Estrela de grande brilho: confere honra, liderança, riqueza e êxito sem empecilhos." },
    { nome: "Menkalinan", sub: "Ombro do Cocheiro", natureza: "Marte e Mercúrio", mag: 2, lon2000: dms(2, 29, 55), constelacao: "Cocheiro", influencia: "Agilidade prática e iniciativa; pede cautela contra riscos desnecessários." },
    { nome: "Propus", sub: "Entre os Ombros dos Gêmeos", natureza: "Mercúrio e Vênus", mag: 3, lon2000: dms(3, 3, 26), constelacao: "Gêmeos", influencia: "Eminência intelectual, força de expressão e sucesso em estudos e artes." },
    { nome: "Tejat Posterior", sub: "Pé Esquerdo de Castor", natureza: "Mercúrio e Vênus", mag: 3, lon2000: dms(3, 5, 18), constelacao: "Gêmeos", influencia: "Facilidade nas letras, comércio, negociações e trato social." },
    { nome: "Alhena", sub: "Pé Esquerdo de Pólux", natureza: "Mercúrio e Vênus", mag: 2, lon2000: dms(3, 9, 6), constelacao: "Gêmeos", influencia: "Eminência nas artes, sensibilidade refinada e habilidade diplomática." },
    { nome: "Sírius", sub: "Boca do Cão Maior · Beheniana", natureza: "Júpiter e Marte", mag: 1, lon2000: dms(3, 14, 5), constelacao: "Cão Maior", influencia: "A estrela mais brilhante do céu: concede fama, honra, proteção, lealdade e grande fortuna." },
    { nome: "Canopus", sub: "Piloto do Navio Argo", natureza: "Saturno e Júpiter", mag: 1, lon2000: dms(3, 14, 58), constelacao: "Quilha", influencia: "Sabedoria, liderança segura em viagens ou grandes projetos e respeito duradouro." },
    { nome: "Wasat", sub: "Braço Direito de Castor", natureza: "Saturno", mag: 3, lon2000: dms(3, 18, 31), constelacao: "Gêmeos", influencia: "Raciocínio penetrante e firmeza; pede equilíbrio para evitar rigor excessivo." },
    { nome: "Castor", sub: "Gêmeo do Norte", natureza: "Mercúrio", mag: 2, lon2000: dms(3, 20, 15), constelacao: "Gêmeos", influencia: "Inteligência aguçada, sucesso na escrita, lei e viagens, pedindo calma diante de imprevistos." },
    { nome: "Pollux", sub: "Gêmeo do Sul", natureza: "Marte", mag: 1, lon2000: dms(3, 23, 13), constelacao: "Gêmeos", influencia: "Espírito engenhoso, ousado e incisivo; pede medida para não se desgastar em embates." },
    { nome: "Prócion", sub: "Cão Menor · Beheniana", natureza: "Mercúrio e Marte", mag: 1, lon2000: dms(3, 25, 48), constelacao: "Cão Menor", influencia: "Acelera oportunidades, iniciativa e ascensão; recomenda planejamento para conservar os ganhos." },
    { nome: "Praesepe", sub: "A Manjedoura", natureza: "Marte e Lua", mag: 4, lon2000: dms(4, 7, 20), constelacao: "Câncer", influencia: "Pede cuidado com a visão e prudência em especulações, recompensando o foco tranquilo." },
    { nome: "Asellus Borealis", sub: "Burro do Norte", natureza: "Sol e Marte", mag: 5, lon2000: dms(4, 7, 32), constelacao: "Câncer", influencia: "Paciência, resistência ao trabalho e disposição para ajudar e liderar com firmeza." },
    { nome: "Asellus Australis", sub: "Burro do Sul", natureza: "Sol e Marte", mag: 4, lon2000: dms(4, 8, 43), constelacao: "Câncer", influencia: "Coragem diante de desafios físicos ou disputas, pedindo moderação contra a pressa." },
    { nome: "Acubens", sub: "Pinça Sul do Caranguejo", natureza: "Saturno e Mercúrio", mag: 4, lon2000: dms(4, 13, 38), constelacao: "Câncer", influencia: "Atividade mental constante e habilidade prática; pede transparência em acordos." },
    { nome: "Algenubi", sub: "Boca do Leão", natureza: "Saturno e Marte", mag: 3, lon2000: dms(4, 20, 42), constelacao: "Leão", influencia: "Força expressiva e espírito ousado; beneficia-se de disciplina e nobreza de trato." },
    { nome: "Alphard", sub: "Coração da Hidra", natureza: "Saturno e Vênus", mag: 2, lon2000: dms(4, 27, 17), constelacao: "Hidra", influencia: "Sabedoria, senso artístico e intensidade emocional; pede autocontrole nas paixões." },
    { nome: "Adhafera", sub: "Juba do Leão", natureza: "Saturno e Mercúrio", mag: 3, lon2000: dms(4, 27, 34), constelacao: "Leão", influencia: "Perspicácia crítica e espírito investigativo; recomenda clareza ética." },
    { nome: "Al Jabhah", sub: "Testa do Leão", natureza: "Saturno e Mercúrio", mag: 3, lon2000: dms(4, 27, 54), constelacao: "Leão", influencia: "Concede riqueza e liderança quando se mantém equilíbrio diante de pressões." },
    { nome: "Regulus", sub: "Coração do Leão · Estrela Real / Beheniana", natureza: "Marte e Júpiter", mag: 1, lon2000: dms(4, 29, 50), constelacao: "Leão", influencia: "Guardiã do Norte: um dos testemunhos mais célebres de honra, liderança e projeção pública, sustentado pela magnanimidade." },
    { nome: "Zosma", sub: "Dorso do Leão", natureza: "Saturno e Vênus", mag: 2, lon2000: dms(5, 11, 19), constelacao: "Leão", influencia: "Senso de serviço, alerta mental e superação de provas por meio da paciência." },
    { nome: "Denebola", sub: "Cauda do Leão", natureza: "Saturno e Vênus", mag: 2, lon2000: dms(5, 21, 37), constelacao: "Leão", influencia: "Julgamento rápido, originalidade e independência; pede calma contra decisões bruscas." },
    { nome: "Alkaid", sub: "Ponta da Cauda da Ursa Maior · Beheniana", natureza: "Marte e Vênus", mag: 2, lon2000: dms(5, 26, 56), constelacao: "Ursa Maior", influencia: "Traz resiliência em travessias, vigilância estratégica e superação de provas." },
    { nome: "Labrum", sub: "A Taça", natureza: "Vênus e Mercúrio", mag: 4, lon2000: dms(5, 26, 41), constelacao: "Taça", influencia: "Idealismo, honra, inspiração espiritual e riqueza obtida com retidão." },
    { nome: "Zavijava", sub: "Cabeça da Virgem", natureza: "Mercúrio e Marte", mag: 4, lon2000: dms(5, 27, 10), constelacao: "Virgem", influencia: "Força de caráter, clareza estratégica e habilidade para organizar e planejar." },
    { nome: "Markeb", sub: "Casco do Navio Argo", natureza: "Saturno e Júpiter", mag: 3, lon2000: dms(5, 28, 53), constelacao: "Vela", influencia: "Piedade, amplitude de estudos, viagens instrutivas e sabedoria prática." },
    { nome: "Zaniah", sub: "Asa da Virgem", natureza: "Mercúrio e Vênus", mag: 4, lon2000: dms(6, 4, 31), constelacao: "Virgem", influencia: "Refinamento, boa educação, cortesia e natureza afável." },
    { nome: "Vindemiatrix", sub: "Asa da Virgem", natureza: "Saturno e Mercúrio", mag: 3, lon2000: dms(6, 9, 57), constelacao: "Virgem", influencia: "Mente concentrada e rigorosa; pede cuidado com perdas ou preocupações excessivas." },
    { nome: "Algorab", sub: "Asa Direita do Corvo · Beheniana", natureza: "Marte e Saturno", mag: 3, lon2000: dms(6, 13, 27), constelacao: "Corvo", influencia: "Prudência estratégica e vigilância contra disputas ou intrigas." },
    { nome: "Seginus", sub: "Ombro Esquerdo do Boieiro", natureza: "Mercúrio e Saturno", mag: 3, lon2000: dms(6, 17, 40), constelacao: "Boieiro", influencia: "Senso jurídico, estudo aprofundado e atenção criteriosa às parcerias." },
    { nome: "Foramen", sub: "Mastro do Navio Argo", natureza: "Saturno e Júpiter", mag: 3, lon2000: dms(6, 22, 9), constelacao: "Quilha", influencia: "Prosperidade, piedade, liderança e discernimento em grandes empreendimentos." },
    { nome: "Spica", sub: "Espiga da Virgem · Beheniana", natureza: "Vênus e Marte", mag: 1, lon2000: dms(6, 23, 51), constelacao: "Virgem", influencia: "Estrela sumamente afortunada: traz proteção, dons artísticos e intelectuais, riqueza e honra." },
    { nome: "Arcturus", sub: "Joelho do Boieiro · Beheniana", natureza: "Júpiter e Marte", mag: 1, lon2000: dms(6, 24, 15), constelacao: "Boieiro", influencia: "Prosperidade por meio de iniciativa, viagens, justiça e liderança firme." },
    { nome: "Princeps", sub: "Lança do Boieiro", natureza: "Mercúrio e Saturno", mag: 3, lon2000: dms(7, 3, 9), constelacao: "Boieiro", influencia: "Mente profunda, estudiosa e capaz de pesquisar e governar com critério." },
    { nome: "Khambalia", sub: "Pé Esquerdo da Virgem", natureza: "Mercúrio e Marte", mag: 4, lon2000: dms(7, 6, 57), constelacao: "Virgem", influencia: "Investigação minuciosa e interesse por ciências ocultas ou técnicas especializadas." },
    { nome: "Alphecca", sub: "Jóia da Coroa Boreal · Beheniana", natureza: "Vênus e Mercúrio", mag: 2, lon2000: dms(7, 12, 18), constelacao: "Coroa Boreal", influencia: "Dignidade, talento poético e artístico, afeto e reconhecimento social." },
    { nome: "Zuben Elgenubi", sub: "Pinça Sul da Balança", natureza: "Saturno e Marte", mag: 3, lon2000: dms(7, 15, 5), constelacao: "Libra", influencia: "Forte senso de justiça e defesa de causas, pedindo cautela contra desgastes em disputas." },
    { nome: "Zuben Eschamali", sub: "Pinça Norte da Balança", natureza: "Júpiter e Mercúrio", mag: 3, lon2000: dms(7, 19, 22), constelacao: "Libra", influencia: "Boa fortuna, ambição nobre, honras, clareza de julgamento e sucesso em alianças." },
    { nome: "Unukalhai", sub: "Coração da Serpente", natureza: "Saturno e Marte", mag: 3, lon2000: dms(7, 22, 4), constelacao: "Serpente", influencia: "Profundidade investigativa e talento na medicina/cura, exigindo integridade." },
    { nome: "Agena", sub: "Perna Direita do Centauro", natureza: "Vênus e Júpiter", mag: 1, lon2000: dms(7, 23, 48), constelacao: "Centauro", influencia: "Concede posição de respeito, amizade, refinamento e sucesso público." },
    { nome: "Rigel Centaurus (Toliman)", sub: "Pé do Centauro", natureza: "Vênus e Júpiter", mag: 1, lon2000: dms(7, 29, 32), constelacao: "Centauro", influencia: "Beneficência, capacidade de ensino, posição honrada e facilidade para conquistar estima." },
    { nome: "Yed Prior", sub: "Mão Esquerda do Serpentário", natureza: "Saturno e Vênus", mag: 3, lon2000: dms(8, 2, 18), constelacao: "Serpentário", influencia: "Sucesso em áreas ligadas à cura, investigação e administração prudente." },
    { nome: "Dschubba", sub: "Cabeça do Escorpião", natureza: "Marte e Saturno", mag: 2, lon2000: dms(8, 2, 34), constelacao: "Escorpião", influencia: "Capacidade de pesquisa profunda e coragem diante de provas, pedindo prudência." },
    { nome: "Acrab", sub: "Fronte do Escorpião", natureza: "Marte e Saturno", mag: 3, lon2000: dms(8, 3, 11), constelacao: "Escorpião", influencia: "Determinação intensa e olhar penetrante; recomenda evitar radicalismos." },
    { nome: "Antares", sub: "Coração do Escorpião · Estrela Real / Beheniana", natureza: "Marte e Júpiter", mag: 1, lon2000: dms(8, 9, 46), constelacao: "Escorpião", influencia: "Guardiã do Oeste: confere coragem estratégica, grande vigor e sucesso, alertando contra impulsividade." },
    { nome: "Ras Algethi", sub: "Cabeça de Hércules", natureza: "Marte e Vênus", mag: 3, lon2000: dms(8, 16, 9), constelacao: "Hércules", influencia: "Ousadia, busca de realização e vitalidade, pedindo constância no propósito." },
    { nome: "Sabik", sub: "Joelho Esquerdo do Serpentário", natureza: "Saturno e Vênus", mag: 2, lon2000: dms(8, 17, 58), constelacao: "Serpentário", influencia: "Firmeza moral e prudência; recomenda dosar esforços para não desperdiçar energia." },
    { nome: "Ras Alhague", sub: "Cabeça do Serpentário", natureza: "Saturno e Vênus", mag: 2, lon2000: dms(8, 22, 27), constelacao: "Serpentário", influencia: "Sabedoria sanadora, habilidade para lidar com crises e interesse por estudos elevados." },
    { nome: "Lesath", sub: "Ferrão do Escorpião", natureza: "Mercúrio e Marte", mag: 3, lon2000: dms(8, 24, 1), constelacao: "Escorpião", influencia: "Mente incisiva e coragem; pede cuidado contra palavras cortantes ou precipitação." },
    { nome: "Aculeus", sub: "Ferrão do Escorpião", natureza: "Marte e Lua", mag: 5, lon2000: dms(8, 25, 43), constelacao: "Escorpião", influencia: "Capacidade de enfrentar críticas e desafios com resiliência, cuidando da saúde ocular." },
    { nome: "Acumen", sub: "Ferrão do Escorpião", natureza: "Marte e Lua", mag: 3, lon2000: dms(8, 28, 45), constelacao: "Escorpião", influencia: "Mente aguerrida e resistente às provas; pede serenidade diante de obstáculos." },
    { nome: "Sinistra", sub: "Mão Esquerda do Serpentário", natureza: "Saturno e Vênus", mag: 3, lon2000: dms(8, 29, 45), constelacao: "Serpentário", influencia: "Reserva e atenção estratégica; pede cuidado para não se isolar em desconfiança." },
    { nome: "Polis", sub: "Arco do Arqueiro", natureza: "Júpiter e Marte", mag: 4, lon2000: dms(9, 3, 12), constelacao: "Sagitário", influencia: "Ambição elevada, percepção aguçada, domínio de estratégia e êxito." },
    { nome: "Facies", sub: "Face do Arqueiro", natureza: "Sol e Marte", mag: 6, lon2000: dms(9, 8, 18), constelacao: "Sagitário", influencia: "Foco penetrante e liderança decidida; pede moderação contra dureza excessiva." },
    { nome: "Nunki", sub: "Flecha do Arqueiro", natureza: "Júpiter e Mercúrio", mag: 2, lon2000: dms(9, 12, 23), constelacao: "Sagitário", influencia: "Verdade, otimismo, autoridade moral, eloquência e bons frutos em viagens ou ensino." },
    { nome: "Ascella", sub: "Ombro do Arqueiro", natureza: "Júpiter e Mercúrio", mag: 3, lon2000: dms(9, 13, 38), constelacao: "Sagitário", influencia: "Boa fortuna, alegria, amizades influentes e prosperidade." },
    { nome: "Vega (Wega)", sub: "A Lira · Beheniana", natureza: "Vênus e Mercúrio", mag: 1, lon2000: dms(9, 15, 19), constelacao: "Lira", influencia: "Idealismo, carisma, talento musical/artístico e generosidade." },
    { nome: "Deneb Okab", sub: "Cauda da Águia", natureza: "Marte e Júpiter", mag: 3, lon2000: dms(9, 23, 38), constelacao: "Águia", influencia: "Sucesso em liderança, espírito estratégico e conquista por mérito." },
    { nome: "Terebellum", sub: "Cauda do Arqueiro", natureza: "Vênus e Saturno", mag: 5, lon2000: dms(9, 25, 50), constelacao: "Sagitário", influencia: "Fortuna material e senso prático, pedindo transparência e medida ética." },
    { nome: "Albireo", sub: "Cabeça do Cisne", natureza: "Vênus e Mercúrio", mag: 3, lon2000: dms(10, 1, 14), constelacao: "Cisne", influencia: "Aparência agradável, disposição benévola, bom gosto e habilidades intelectuais." },
    { nome: "Altair", sub: "A Águia", natureza: "Marte e Júpiter", mag: 1, lon2000: dms(10, 1, 46), constelacao: "Águia", influencia: "Audácia, confiança, ascensão rápida e espírito destemido." },
    { nome: "Giedi", sub: "Corno Sul do Bode", natureza: "Vênus e Marte", mag: 4, lon2000: dms(10, 3, 51), constelacao: "Capricórnio", influencia: "Sensibilidade diante de responsabilidades sérias e acontecimentos marcantes." },
    { nome: "Dabih", sub: "Olho Esquerdo do Bode", natureza: "Saturno e Vênus", mag: 3, lon2000: dms(10, 4, 3), constelacao: "Capricórnio", influencia: "Reserva, sobriedade e sucesso em posições de confiança e administração." },
    { nome: "Armus", sub: "Coração do Bode", natureza: "Marte e Mercúrio", mag: 5, lon2000: dms(10, 12, 44), constelacao: "Capricórnio", influencia: "Espírito inquieto e direto, pedindo diplomacia para evitar atritos desnecessários." },
    { nome: "Dorsum", sub: "Dorso do Bode", natureza: "Saturno e Júpiter", mag: 4, lon2000: dms(10, 13, 50), constelacao: "Capricórnio", influencia: "Resistência, prudência administrativa e construção paciente." },
    { nome: "Nashira", sub: "Cauda do Bode", natureza: "Saturno e Júpiter", mag: 4, lon2000: dms(10, 21, 47), constelacao: "Capricórnio", influencia: "Superação de obstáculos, boas notícias, cargos de confiança e sucesso na escrita." },
    { nome: "Sadalsuud", sub: "Ombro Esquerdo do Aguadeiro", natureza: "Saturno e Mercúrio", mag: 3, lon2000: dms(10, 23, 23), constelacao: "Aquário", influencia: "A 'Fortuna das Fortunas': originalidade, boa sorte, visão ampla e bons frutos em alianças." },
    { nome: "Deneb Algedi", sub: "Cauda do Bode · Beheniana", natureza: "Saturno e Júpiter", mag: 3, lon2000: dms(10, 23, 32), constelacao: "Capricórnio", influencia: "Sobriedade, senso de justiça, contratos sólidos, imóveis e estruturas duradouras." },
    { nome: "Sadalmelik", sub: "Ombro Direito do Aguadeiro", natureza: "Saturno e Mercúrio", mag: 3, lon2000: dms(11, 3, 45), constelacao: "Aquário", influencia: "A 'Estrela da Sorte do Rei': favorece autoridade, lucidez e sucesso em causas elevadas." },
    { nome: "Fomalhaut", sub: "Boca do Peixe Austral · Estrela Real", natureza: "Vênus e Mercúrio", mag: 1, lon2000: dms(11, 3, 51), constelacao: "Peixe Austral", influencia: "Guardiã do Sul: confere idealismo elevado, renome artístico/espiritual e fortuna ligada a propósitos nobres." },
    { nome: "Deneb Adige", sub: "Cauda do Cisne", natureza: "Vênus e Mercúrio", mag: 1, lon2000: dms(11, 5, 20), constelacao: "Cisne", influencia: "Mente engenhosa, aprendizado rápido, dons artísticos e inspiração." },
    { nome: "Skat", sub: "Perna Esquerda do Aguadeiro", natureza: "Saturno e Júpiter", mag: 3, lon2000: dms(11, 8, 52), constelacao: "Aquário", influencia: "Boa fortuna duradoura, realização de desejos, proteção e amizades leais." },
    { nome: "Achernar", sub: "Fim do Rio Erídano", natureza: "Júpiter", mag: 1, lon2000: dms(11, 15, 19), constelacao: "Erídano", influencia: "Honras públicas, inclinação filosófica/religiosa, conduta reta e fortuna construída sobre sabedoria." },
    { nome: "Markab", sub: "Asa de Pégaso", natureza: "Marte e Mercúrio", mag: 2, lon2000: dms(11, 23, 29), constelacao: "Pégaso", influencia: "Honra, riqueza e espírito empreendedor, pedindo prudência contra precipitação." },
    { nome: "Scheat", sub: "Perna Esquerda de Pégaso", natureza: "Marte e Mercúrio", mag: 2, lon2000: dms(11, 29, 22), constelacao: "Pégaso", influencia: "Intelecto intenso e originalidade; pede cautela em viagens marítimas e decisões impulsivas." }
];

function angularDiff(a, b) {
    let d = Math.abs(norm360(a) - norm360(b));
    return d > 180 ? 360 - d : d;
}

function getExactDecimalYear(dateInput) {
    if (!dateInput) return null;
    const raw = typeof dateInput === "string" && /^\d{4}-\d{2}-\d{2}$/.test(dateInput)
        ? `${dateInput}T12:00:00Z`
        : dateInput;
    const dt = new Date(raw);
    if (Number.isNaN(dt.getTime())) return null;
    const y = dt.getUTCFullYear();
    const start = Date.UTC(y, 0, 1);
    const dayOfYear = (dt.getTime() - start) / 86400000;
    return y + dayOfYear / 365.2422;
}

function getPrecessedLonFrom2000(lon2000, dateUtcStr) {
    const year = getExactDecimalYear(dateUtcStr) ?? getExactDecimalYear(new Date());
    const precessionDeg = ((year - 2000.0) * 50.290966) / 3600;
    return norm360(lon2000 + precessionDeg);
}

/**
 * Orbes clássicos por magnitude (Mag 1: 2.5°, Mag 2: 2.0°, Mag 3+: 1.5°)
 * Usa sempre a data de nascimento do mapa natal para a precessão.
 */
const TARGET_STAR_CONTEXT = {
    Ascendente: "na cúspide do Ascendente, imprimindo marca direta sobre a fisionomia, a postura exterior e o rumo de vida",
    Descendente: "na cúspide do Descendente, marcando de forma direta o perfil das parcerias, o casamento e os acordos abertos",
    "Meio do Céu": "na cúspide do Meio do Céu, destacando a vocação, a projeção profissional e o reconhecimento público",
    "Fundo do Céu": "na cúspide do Fundo do Céu, imprimindo marca sobre as raízes familiares, o lar e o patrimônio imóvel",
    Sol: "sobre o Sol, amplificando a visibilidade, o senso de propósito, a honra pública e a vitalidade central",
    Lua: "sobre a Lua, tingindo o temperamento instintivo, a memória, a vida doméstica e o ritmo emocional",
    Mercúrio: "sobre Mercúrio, aguçando o estilo intelectual, a escrita, os estudos e a forma de negociar",
    Vênus: "sobre Vênus, refinando os afetos, a diplomacia, o magnetismo social e as escolhas estéticas",
    Marte: "sobre Marte, intensificando a coragem executiva, o ímpeto de ação e a forma de enfrentar disputas",
    Júpiter: "sobre Júpiter, ampliando o senso ético, a proteção natural, o prestígio e a visão de longo prazo",
    Saturno: "sobre Saturno, aprofundando a sobriedade, a resistência estrutural e a construção de autoridade duradoura"
};

function findFixedStarConjunctions(calculo, dateUtcStr) {
    const birthDateRef =
        dateUtcStr ||
        calculo?.dataNascimento ||
        calculo?.meta?.dateUtc ||
        calculo?.dateUtc ||
        calculo?.birthDateUtc;

    const ascSignIdx = Math.floor(norm360(calculo.angulos.asc.lon) / 30);
    const mcSignIdx = Math.floor(norm360(calculo.angulos.mc.lon) / 30);

    const targets = [
        ...Object.values(calculo.planetas).map((p) => ({ alvo: p.nome, lon: p.lon, house: p.house })),
        { alvo: "Ascendente", lon: calculo.angulos.asc.lon, house: 1 },
        { alvo: "Meio do Céu", lon: calculo.angulos.mc.lon, house: ((mcSignIdx - ascSignIdx + 12) % 12) + 1 }
    ];

    const hits = [];
    for (const star of FIXED_STARS_CATALOG) {
        const starLon = getPrecessedLonFrom2000(star.lon2000, birthDateRef);
        const starSignIdx = Math.floor(starLon / 30);
        const maxOrb = star.mag <= 1 ? 2.5 : star.mag === 2 ? 2.0 : 1.5;

        for (const t of targets) {
            const orb = angularDiff(starLon, t.lon);
            if (orb <= maxOrb) {
                const partil = orb <= 1.0;
                const texto = composeFixedStarInterpretation({
                    estrela: star.nome,
                    natureza: star.natureza,
                    alvo: t.alvo,
                    casa: t.house,
                    partil,
                    fallback: star.influencia
                });

                hits.push({
                    estrela: star.nome,
                    subtitulo: star.sub,
                    constelacao: star.constelacao,
                    natureza: star.natureza,
                    mag: star.mag,
                    lon: starLon,
                    signIndex: starSignIdx,
                    signo: SIGN_NAMES[starSignIdx],
                    posicao: fmtLon(starLon),
                    alvo: t.alvo,
                    casa: t.house,
                    house: t.house,
                    orb: Number(orb.toFixed(2)),
                    partil,
                    texto
                });
            }
        }
    }

    return hits.sort((a, b) => a.orb - b.orb);
}

/**
 * Estrelas fixas de 1ª e 2ª magnitude ativadas pelos planetas em trânsito hoje
 * (conjunção, sextil, trígono e quadratura estreitos para a aba Céu de Hoje)
 */
function findDailyFixedStarContacts(transitChart, dateUtcStr) {
    const brightStars = FIXED_STARS_CATALOG.filter((s) => s.mag <= 2);
    const aspectDefs = [
        { angle: 0, nome: "Conjunção", favoravel: true, maxOrb: 2.2 },
        { angle: 60, nome: "Sextil", favoravel: true, maxOrb: 1.8 },
        { angle: 120, nome: "Trígono", favoravel: true, maxOrb: 2.0 },
        { angle: 90, nome: "Quadratura", favoravel: false, maxOrb: 1.5 }
    ];

    const contacts = [];
    for (const p of Object.values(transitChart.planetas)) {
        for (const star of brightStars) {
            const starLon = getPrecessedLonFrom2000(star.lon2000, dateUtcStr);
            const diff = angularDiff(p.lon, starLon);
            for (const asp of aspectDefs) {
                const orb = Math.abs(diff - asp.angle);
                if (orb <= asp.maxOrb) {
                    const futDiff = angularDiff(p.lon + (p.speed || 0) * (1 / 24), starLon);
                    const applying = Math.abs(futDiff - asp.angle) < orb;
                    contacts.push({
                        planeta: p.nome,
                        planetaArabe: p.arabe,
                        estrela: star.nome,
                        subtitulo: star.sub,
                        constelacao: star.constelacao,
                        natureza: star.natureza,
                        posicao: fmtLon(starLon),
                        aspecto: asp.nome,
                        favoravel: asp.favoravel,
                        orb: Number(orb.toFixed(2)),
                        applying,
                        texto: star.influencia
                    });
                    break;
                }
            }
        }
    }

    return contacts.sort((a, b) => a.orb - b.orb).slice(0, 12);
}

module.exports = {
    FIXED_STARS_CATALOG,
    getPrecessedLonFrom2000,
    findFixedStarConjunctions,
    findDailyFixedStarContacts
};