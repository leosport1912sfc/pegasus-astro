const DICIONARIOS_PEGASUS = {
    aba_vitalidade: {
        introducao_aba: {
            titulo: "Vitalidade, Constituição e Ciclos de Saúde",
            texto: "Na astrologia árabe e medieval, o estudo da vitalidade não serve para fixar datas rígidas, mas para avaliar a reserva de energia natural do organismo, identificar quais sistemas do corpo pedem mais cuidado e mapear os períodos da vida que exigem prevenção. Para isso, utilizamos o método clássico em quatro etapas: o Hyleg (a fonte de vitalidade), o Alcocoden (o administrador dessa reserva), o Anareta (os pontos de atenção física) e as Direções Primárias."
        },
        hyleg: {
            Sol: "O Sol atua como o Hyleg (Doador da Vida) da sua carta. Por ocupar uma casa de força vital e receber aspecto direto de um de seus regentes essenciais, a sua vitalidade apoia-se no calor vital, na clareza de propósito e na resistência física geral, respondendo bem a rotinas organizadas e exposição equilibrada à luz e ao ar livre.",
            Lua: "A Lua atua como o Hyleg (Doador da Vida) da sua carta. A sua reserva energética está diretamente ligada ao ritmo biológico, à qualidade do sono, à alimentação e ao equilíbrio emocional. Manter constância nos horários de descanso é o fator principal para preservar o vigor.",
            Ascendente: "O próprio grau do Ascendente assume a função de Hyleg (Doador da Vida). Isso indica que a sua vitalidade depende diretamente da forma como você administra o corpo físico, a postura, os exercícios regulares e os hábitos de autocuidado no dia a dia.",
            Lote_Fortuna: "O Lote da Fortuna atua como o Hyleg (Doador da Vida) da sua carta. Na tradição antiga, isso vincula a saúde física às condições materiais, ao ambiente cotidiano e ao equilíbrio entre trabalho e repouso.",
            SAN: "O grau da Lunação Pré-Natal (Sizígia) exerce a função de Hyleg (Doador da Vida), indicando uma vitalidade sensível às mudanças de ciclo e que se fortalece com prevenção contínua e hábitos regulares.",
            Sem_Hyleg: "Carta sem Hyleg único definido: na leitura tradicional, isso não indica fragilidade obrigatória, mas mostra que a vitalidade não depende de um único ponto central — ela é mantida pelo equilíbrio conjunto entre sono, alimentação, atividade física moderada e acompanhamento preventivo regular."
        },
        alcocoden_planetas: {
            Sol: {
                papel: "O Sol como Alcocoden indica uma reserva vital ligada ao vigor cardíaco, à circulação e à força de recuperação. Quando bem aspectado, sustenta energia firme ao longo das décadas.",
                cuidado: "Evitar sobrecarga de trabalho e excesso de exposição ao estresse contínuo."
            },
            Lua: {
                papel: "A Lua como Alcocoden liga a longevidade à capacidade de adaptação, à nutrição equilibrada e ao bom funcionamento do sistema digestivo e linfático.",
                cuidado: "Preservar a qualidade do sono, a hidratação e a estabilidade emocional."
            },
            Mercurio: {
                papel: "Mercúrio como Alcocoden aponta uma constituição ágil, sustentada pela lucidez mental, pela curiosidade ativa e pela boa coordenação nervosa.",
                cuidado: "Evitar esgotamento mental, ansiedade e irregularidade nos horários de descanso."
            },
            Venus: {
                papel: "Vênus como Alcocoden favorece a harmonia orgânica, a boa recuperação física e o equilíbrio através do bem-estar, das artes e de ambientes serenos.",
                cuidado: "Moderar excessos alimentares e cuidar do equilíbrio renal e hormonal."
            },
            Marte: {
                papel: "Marte como Alcocoden confere forte tônus muscular, prontidão imunológica e capacidade rápida de reação diante de desafios físicos.",
                cuidado: "Controlar processos inflamatórios, impaciência, esforço físico excessivo e riscos de pequenos acidentes."
            },
            Jupiter: {
                papel: "Júpiter como Alcocoden é um dos melhores indicadores de proteção constitucional, garantindo ampla reserva vital, boa capacidade de regeneração e resistência.",
                cuidado: "Manter moderação à mesa e cuidar da função hepática e metabólica para evitar sobrecargas."
            },
            Saturno: {
                papel: "Saturno como Alcocoden indica resistência estrutural, sobriedade e longevidade construída pela disciplina e pela regularidade de hábitos.",
                cuidado: "Cuidar das articulações, da estrutura óssea, da circulação periférica e evitar o sedentarismo ou o excesso de rigidez."
            }
        },
        alcocoden_faixas: {
            alta: "Índice de Reserva Vital Elevado: A dignidade e o posicionamento do seu Alcocoden indicam uma base constitucional forte e grande capacidade de sustentação ao longo da vida adulta e da maturidade.",
            media: "Índice de Reserva Vital Equilibrado: O seu Alcocoden aponta uma vitalidade consistente, que responde diretamente à qualidade dos seus hábitos, à disciplina na rotina e aos cuidados preventivos.",
            moderada: "Índice de Reserva Vital Sensível: A condição do seu Alcocoden sugere que o organismo não tolera bem abusos contínuos, recompensando com firmeza quem adota prevenção, descanso adequado e acompanhamento regular."
        },
        anareta_orientacao_preventiva: {
            Saturno: "Com Saturno atuando como principal ponto de atenção física (Anareta), os desgastes tendem a ser graduais e ligados ao frio, à retenção, à rigidez articular ou ao acúmulo de cansaço crônico. Manter o corpo aquecido, ativo e com exames de rotina em dia é a melhor prevenção.",
            Marte: "Com Marte atuando como ponto de atenção física (Anareta), a prevenção deve focar em evitar sobrecargas agudas, processos inflamatórios, febres, estresse súbito e impulsividade física. Pausas estratégicas e controle de ritmo preservam sua integridade.",
            Sol: "Com o Sol atuando como ponto de atenção física, o cuidado principal envolve a vitalidade cardiovascular, a pressão arterial e o equilíbrio entre esforço e repouso.",
            Lua: "Com a Lua atuando como ponto de atenção física, a saúde responde diretamente ao equilíbrio hídrico, à digestão, ao sistema linfático e à gestão das oscilações emocionais.",
            Mercurio: "Com Mercúrio atuando como ponto de atenção física, o foco preventivo recai sobre o sistema nervoso, as vias respiratórias e a higiene do sono.",
            Venus: "Com Vênus atuando como ponto de atenção física, convém cuidar do sistema renal, do equilíbrio metabólico e evitar indulgências alimentares.",
            Jupiter: "Com Júpiter atuando como ponto de atenção física, a prevenção concentra-se no metabolismo, no fígado e no equilíbrio nutricional."
        },
        casa_4_desfecho_e_velhice: {
            Aries: "Casa 4 em Áries: Indica uma maturidade ativa e independente, com desejo de manter autonomia nas próprias decisões e no ambiente doméstico.",
            Touro: "Casa 4 em Touro: Favorece uma velhice tranquila, confortável e cercada de segurança material, estabilidade no lar e paz doméstica.",
            Gemeos: "Casa 4 em Gêmeos: Aponta uma maturidade comunicativa, intelectualmente ativa, com interesse por leitura, trocas sociais e movimento.",
            Cancer: "Casa 4 em Câncer: Indica forte vínculo com o lar, acolhimento familiar e encerramento de ciclos em ambiente protegido e afetivo.",
            Leao: "Casa 4 em Leão: Sugere uma maturidade digna, respeitada e cercada pelo senso de honra, legado familiar e estabilidade patrimonial.",
            Virgem: "Casa 4 em Virgem: Aponta uma fase madura organizada, lúcida e voltada para hábitos saudáveis, ordem doméstica e serenidade prática.",
            Libra: "Casa 4 em Libra: Favorece uma velhice harmoniosa, marcada pelo convívio social agradável, senso estético e paz nas relações familiares.",
            Escorpiao: "Casa 4 em Escorpião: Indica profundidade emocional, reserva na vida privada e grande capacidade de regeneração e controle sobre o próprio patrimônio.",
            Sagitario: "Casa 4 em Sagitário: Sugere uma maturidade expansiva, com interesse por filosofia, viagens, ensino ou ampliação de horizontes.",
            Capricornio: "Casa 4 em Capricórnio: Indica longevidade estruturada, sabedoria prática, respeito conquistado pelo tempo e solidez patrimonial.",
            Aquario: "Casa 4 em Aquário: Aponta uma velhice lúcida, independente e conectada a amizades, grupos de interesse e liberdade intelectual.",
            Peixes: "Casa 4 em Peixes: Sugere uma fase madura serena, contemplativa e voltada para a espiritualidade, as artes e o recolhimento pacífico."
        },
        lote_morte_por_signo: {
            Aries: "Lote da Morte em Áries: Sugere transições rápidas ou ligadas à cabeça e ao calor vital; recomenda prudência contra impulsos e febres.",
            Touro: "Lote da Morte em Touro: Indica encerramento gradual e ligado à estabilidade física; pede cuidado preventivo com a garganta e o metabolismo.",
            Gemeos: "Lote da Morte em Gêmeos: Associa as transições de ciclo à respiração e ao sistema nervoso; recomenda preservar a calma mental e os pulmões.",
            Cancer: "Lote da Morte em Câncer: Aponta encerramento no ambiente doméstico ou próximo à família; pede atenção ao sistema digestivo e aos fluidos.",
            Leao: "Lote da Morte em Leão: Relaciona os ciclos finais à vitalidade cardíaca e à honra pessoal; recomenda equilíbrio cardiovascular.",
            Virgem: "Lote da Morte em Virgem: Indica processos lentos e ligados à rotina ou digestão; favorece quem mantém hábitos ordenados.",
            Libra: "Lote da Morte em Libra: Sugere transições equilibradas e acompanhadas; pede cuidado preventivo com os rins e a região lombar.",
            Escorpiao: "Lote da Morte em Escorpião: Indica processos profundos de regeneração; pede atenção ao sistema excretor e imunológico.",
            Sagitario: "Lote da Morte em Sagitário: Associa os ciclos finais a viagens, estudos elevados ou ao sistema hepático e circulatório.",
            Capricornio: "Lote da Morte em Capricórnio: Clássico indicador de longevidade e processos lentos ligados à idade avançada, ossos e articulações.",
            Aquario: "Lote da Morte em Aquário: Relaciona os ciclos vitais à circulação e ao sistema nervoso; recomenda manter vida social ativa e boa oxigenação.",
            Peixes: "Lote da Morte em Peixes: Indica encerramento sereno, reservado ou ligado a recolhimento e espiritualidade; pede cuidado com retenção de líquidos."
        },
        direcoes_primarias_status: {
            antes_limite_alcocoden: "Marco Intermediário (Teste de Saúde): Como este contato ocorre antes do limite de anos indicado pelo seu Alcocoden, a tradição interpreta o período como uma fase de ajuste físico, revisão de rotina ou desafio de saúde perfeitamente superável com prevenção.",
            interceptado_por_benefico: "Proteção Benéfica Ativa: A presença de um aspecto harmônico de Júpiter ou Vênus próximo a este arco atua como amortecedor, suavizando tensões e favorecendo a recuperação.",
            faixa_maturidade_avancada: "Marco de Maturidade Avançada: Este arco coincide com o horizonte amplo da reserva vital do seu Alcocoden, representando a consolidação natural dos ciclos da existência."
        }
    },
    aba_relacionamentos: {
        introducao_aba: {
            titulo: "Relacionamentos, Casamento e Sincronia de Encontros",
            texto: "Na tradição árabe e medieval, o destino afetivo é analisado cruzando a Sétima Casa (o perfil das parcerias), os significadores naturais do amor (Vênus, Lua, Sol e Marte) e os Lotes Árabes da União e de Eros. Na visão preditiva, combinamos Profecções, Firdárias, Direções Primárias e Trânsitos para mapear as janelas de movimento afetivo e verificar a sincronia entre duas pessoas."
        },
        introducao_sinastria: {
            metodo: "Na tradição árabe e medieval (baseada em Ptolomeu, Doroteu de Sídon, Vettius Valens, Māshāʾallāh, Abū Maʿshar, Al-Bīrūnī, Abraham Ibn Ezra e Guido Bonatti), a comparação entre dois mapas (Teste de Vínculo) verifica a Compatibilidade de Naturezas (al-Muwāfaqa) e a Ressonância de Pontos Vitais. O teste avalia cinco pilares: (1) sobreposição do eixo Identidade–Parceria (Casas 1 e 7) e sintonia entre Sol e Lua, (2) conjunções exatas entre ângulos (ASC e DSC) e planetas, bem como entre os Lotes Relacionais (Casamento, Eros e União) e Dodecatemórias, além do compartilhamento de signos e dispositores, (3) diálogo ptolomaico dos significadores afetivos (Vênus, Lua, Sol, Marte e Regentes da Casa 7), (4) Recepção Mútua (al-Qabūl) por domicílio ou exaltação e (5) harmonia de Seita e Temperamento (al-Mizāj).",
            criterio_ressonancia: "Na tabela de Ressonância Direta e no Termômetro do Teste de Vínculo, as conjunções entre ângulos (ASC/DSC) e planetas são avaliadas por orbe estreita (≤ 3°), enquanto Lotes Árabes, Dodecatemórias e Nodos Lunares são validados por conjunção exata (≤ 2°) ou compartilhamento do mesmo signo e dispositor anual."
        },
        casa_7_perfil_parceiro: {
            Aries: "Casa 7 em Áries: Você tende a atrair pessoas diretas, independentes, espontâneas e de iniciativa pronta. O relacionamento ganha vida quando há franqueza, entusiasmo e espaço para a individualidade de ambos.",
            Touro: "Casa 7 em Touro: Você busca vínculos estáveis, afetuosos e confiáveis. Atrai parceiros práticos, leais, sensuais e voltados para a construção de segurança material e conforto doméstico.",
            Gemeos: "Casa 7 em Gêmeos: A afinidade intelectual e o diálogo são indispensáveis. Você atrai pessoas comunicativas, curiosas, versáteis e bem-humoradas, mantendo o interesse vivo pela troca de ideias.",
            Cancer: "Casa 7 em Câncer: Você procura acolhimento emocional, cuidado mútuo e senso de família. Atrai parceiros protetores, sensíveis, dedicados ao lar e com forte memória afetiva.",
            Leao: "Casa 7 em Leão: Você valoriza lealdade, admiração mútua e presença marcante. Atrai pessoas generosas, nobres de caráter, expressivas e que honram a palavra dada.",
            Virgem: "Casa 7 em Virgem: Você aprecia inteligência prática, cuidado nos detalhes e confiabilidade. Atrai parceiros observadores, prestativos, organizados e que demonstram afeto por meio de atitudes concretas.",
            Libra: "Casa 7 em Libra: Você busca equilíbrio, cortesia, parceria igualitária e harmonia estética. Atrai pessoas diplomáticas, sociáveis, justas e inclinadas à concórdia.",
            Escorpiao: "Casa 7 em Escorpião: Você não se contenta com relações superficiais; busca profundidade, entrega verdadeira e lealdade absoluta. Atrai pessoas intensas, observadoras, reservadas e emocionalmente comprometidas.",
            Sagitario: "Casa 7 em Sagitário: Você valoriza visão de mundo, ética, bom humor e liberdade de pensamento. Atrai parceiros francos, cultos, otimistas e interessados em expandir horizontes juntos.",
            Capricornio: "Casa 7 em Capricórnio: Você procura seriedade, respeito, maturidade e projetos de longo prazo. Atrai parceiros responsáveis, perseverantes, discretos e comprometidos com a solidez da união.",
            Aquario: "Casa 7 em Aquário: A amizade e o respeito à autonomia são a base do vínculo. Você atrai pessoas lúcidas, originais, independentes e fiéis aos próprios princípios.",
            Peixes: "Casa 7 em Peixes: Você busca empatia, sensibilidade, compreensão profunda e sintonia espiritual. Atrai parceiros acolhedores, criativos, conciliadores e generosos de coração."
        },
        onde_parceiro_surge_regente_c7: {
            "1": "Regente da Casa 7 na Casa 1: O parceiro tende a surgir por iniciativa própria sua, através da sua presença pessoal ou em momentos de afirmação da sua identidade.",
            "2": "Regente da Casa 7 na Casa 2: O encontro ou fortalecimento do vínculo liga-se a finanças, trabalho, administração de recursos ou valores materiais compartilhados.",
            "3": "Regente da Casa 7 na Casa 3: Os encontros são favorecidos por estudos, cursos, comunicação, vizinhança, viagens curtas, irmãos ou redes de contato cotidiano.",
            "4": "Regente da Casa 7 na Casa 4: A parceria conecta-se à família, às raízes, ao ambiente doméstico, a imóveis ou a pessoas apresentadas pelo círculo familiar.",
            "5": "Regente da Casa 7 na Casa 5: O relacionamento nasce de romance espontâneo, lazer, eventos sociais, esportes, artes ou atividades criativas.",
            "6": "Regente da Casa 7 na Casa 6: O encontro tende a ocorrer na rotina diária, no ambiente de trabalho técnico, na prestação de serviços ou em cuidados com saúde e bem-estar.",
            "7": "Regente da Casa 7 na Casa 7: Forte autonomia relacional; o parceiro surge diretamente em ambientes de parceria, eventos sociais formais ou contratos.",
            "8": "Regente da Casa 7 na Casa 8: O vínculo envolve entrega emocional profunda, transformação pessoal ou gestão conjunta de recursos e investimentos.",
            "9": "Regente da Casa 7 na Casa 9: Os encontros são favorecidos por universidades, ensino superior, viagens longas, filosofia, leis ou pessoas de outras cidades e culturas.",
            "10": "Regente da Casa 7 na Casa 10: A parceria cruza-se com a carreira, o ambiente profissional, lideranças, reputação pública ou objetivos de realização social.",
            "11": "Regente da Casa 7 na Casa 11: O amor nasce da amizade, de grupos em comum, projetos coletivos, associações ou apresentação feita por amigos fiéis.",
            "12": "Regente da Casa 7 na Casa 12: O relacionamento começa de forma discreta, nos bastidores, em ambientes reservados ou após um período de amadurecimento interior."
        },
        triplicidades_casa_7_doroteu: {
            inicio_dificil_maturidade_boa: "Dinâmica de Amadurecimento (Doroteu): Como o primeiro regente da triplicidade da Casa 7 enfrenta desafios e o segundo está bem posicionado, o início da vida afetiva pode pedir paciência e seletividade, mas a maturidade traz encontros muito mais estáveis e realizadores.",
            inicio_fluido_manutencao: "Dinâmica de Abertura Inicial (Doroteu): O primeiro regente da triplicidade está forte, facilitando o surgimento de oportunidades afetivas desde cedo; na maturidade, o relacionamento pede cultivo consciente e diálogo para manter o equilíbrio.",
            consistencia_continua: "Dinâmica de Estabilidade Contínua (Doroteu): Ambos os regentes da triplicidade da Casa 7 operam com equilíbrio, favorecendo tanto a abertura de caminhos quanto a durabilidade das parcerias ao longo da vida."
        },
        lotes_relacionamento: {
            casamento_arabe: "Lote do Casamento (Tradição Árabe): Representa a união formal, o contrato social e a visibilidade pública da parceria. Quando ativado por profecções ou trânsitos, marca períodos de oficialização e compromisso assumido.",
            casamento_hermetico: "Lote do Casamento (Hermético): Avalia a estrutura, a seriedade e a resistência do vínculo ao longo do tempo. É um dos pontos mais confiáveis para confirmar casamentos duradouros.",
            eros: "Lote de Eros (Amor e Desejo): Governa a atração magnética, a paixão, o namoro e a química afetiva. Sua ativação indica início de envolvimentos intensos e despertar do desejo.",
            uniao_encontro: "Lote da União e Primeiro Encontro (Abū Maʿshar 7.2): Aponta o momento exato de cruzar caminhos com alguém significativo e iniciar um laço afetivo.",
            amor_prazer: "Lote do Amor e Prazer (Abū Maʿshar 5.3): Distingue o romance, o namoro e o contentamento afetivo mútuo das obrigações formais do casamento.",
            facilidade_casamento: "Lote da Facilidade no Casamento (Abū Maʿshar 7.4): Indica o grau de fluidez para encontrar um par compatível e engatar uma relação sem entraves externos."
        },
        gatilhos_preditivos_individuais: {
            window_casamento: "Janela de Compromisso e Oficialização: Os relógios preditivos ativam simultaneamente os indicadores de casamento formal e estabilidade (Casa 7 / Lotes do Casamento / Senhor do Ano). Período altamente favorável para firmar compromissos sérios, noivado, casamento ou morar junto.",
            window_paixao_namoro: "Janela de Paixão, Romance e Namoro: Forte ativação de Vênus, da Casa 5 ou do Lote de Eros. Período marcado por maior magnetismo pessoal, encontros românticos, início de namoro e abertura emocional.",
            window_encontro_destino: "Janela de Encontros Decisivos: O Lote da União, o Descendente ou o Nodo Norte recebem ativação direta. Momento propício para conhecer pessoas marcantes através do círculo social ou profissional indicado pelo dispositor.",
            window_revisao_afetiva: "Período de Amadurecimento e Critério: A ativação envolve planetas retrógrados ou aspectos de ajuste com Saturno/Marte. Fase importante para avaliar prioridades, definir limites saudáveis e consolidar o que tem base verdadeira."
        },
        sinastria_classica: {
            eixo_1_7: "Conexão de Eixo Identidade–Parceria (ASC/DSC): Um dos nativos ativa diretamente o horizonte do outro, gerando reconhecimento imediato, atração natural e senso de complementaridade.",
            conjuncao_angulo_planeta: "Conjunção Exata Ângulo–Planeta (ASC/DSC): Um planeta pessoal ou significador de parceria pousa diretamente sobre o grau do Ascendente ou Descendente do outro mapa, criando forte impacto presencial e vínculo marcante.",
            sol_lua: "Sintonia dos Luminares (Sol × Lua): Na tradição de Ptolomeu e Abū Maʿshar, o diálogo harmônico entre o Sol de um mapa e a Lua do outro é um dos testemunhos mais sólidos de convivência duradoura e apoio mútuo.",
            cruzamento_lotes: "Alinhamento pelos Lotes Árabes: O Lote do Casamento ou de Eros de um mapa toca diretamente o Sol, a Lua, Vênus ou o Ascendente do outro — um dos testemunhos clássicos mais fortes de formação de casal e propósito compartilhado.",
            recepcao_mutua: "Recepção Mútua Inter-Mapas (al-Qabūl): Os planetas afetivos ou luminares de ambos estão hospedados nas dignidades um do outro. Na tradição árabe, isso significa acolhimento genuíno, boa vontade e facilidade para superar divergências.",
            harmonia_luminares_venus: "Sintonia entre Significadores Afetivos: Há diálogo direto entre o estilo de amar, os regentes de parceria e o ritmo cotidiano de ambos, favorecendo a convivência diária e o afeto duradouro.",
            tensao_dinamica: "Atração com Desafio de Ajuste: Os significadores trocam quadraturas ou oposições. Há forte magnetismo e estímulo mútuo, mas a relação pede diálogo claro e paciência para alinhar ritmos diferentes.",
            ajuste_malefico_suave: "Ponto Suave de Ajuste: Contato estreito de Saturno ou Marte sem recepção direta. Pede paciência e diálogo objetivo nesse ponto específico, sendo plenamente superável pelo suporte dos demais pilares positivos do vínculo."
        },
        sinastria_temporal_sincronia: {
            convergencia_alta: "Alta Sincronia Temporal (Janela Aberta para Ambos): Neste período, os relógios preditivos de ambos os mapas (Profecções, Firdárias ou Trânsitos sobre Lotes) estão ativados simultaneamente no tema de relacionamentos. Quando o timing dos dois coincide dessa forma, a probabilidade de encontro, aproximação ou avanço no compromisso é máxima.",
            convergencia_media: "Sincronia Parcial (Aproximação Gradual): Um dos mapas apresenta forte ativação relacional enquanto o outro recebe estímulos moderados. O período favorece conversas, reencontros e construção de afinidade passo a passo.",
            convergencia_unilateral: "Assimetria de Momento (Timing Diferente): Apenas um dos mapas está com indicadores afetivos ativados neste intervalo, enquanto o outro está focado em carreira ou assuntos pessoais. Recomenda-se paciência e respeito ao ritmo de cada um.",
            gatilho_diario_transito: "Gatilho de Data Exata: Nos dias listados, planetas rápidos (Vênus, Sol ou Lua) ou o Senhor do Ano de um dos nativos formam aspecto exato com os pontos afetivos do outro, criando oportunidades concretas para contato, encontro ou conversa decisiva."
        }
    }
};

function normDictKey(str = "") {
    return String(str)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^A-Za-z0-9_]/g, "");
}

function getDictEntry(sectionObj, key, fallback = "") {
    if (!sectionObj) return fallback;
    if (sectionObj[key] !== undefined) return sectionObj[key];
    const nk = normDictKey(key);
    if (sectionObj[nk] !== undefined) return sectionObj[nk];
    return fallback;
}

module.exports = {
    DICIONARIOS_PEGASUS,
    normDictKey,
    getDictEntry
};