# ✦ Pégasus — Astrologia Árabe & Medieval

Aplicação web full-stack que cobre os **4 pilares clássicos** da astrologia árabe e medieval (*ʿIlm Aḥkām al-Nujūm*): **Natal (*Mawālīd*)**, **Previsões (*Taḥāwīl*)**, **Eleições/Talismãs (*al-Ikhtiyārāt & al-Ṭilasmāt*)** e **Horária (*al-Masāʾil*)**, fundamentada em **Al-Bīrūnī**, **Abū Maʿshar**, **Māshāʾallāh**, **Sahl ibn Bishr**, **Doroteu de Sídon**, **Vettius Valens**, **Ibn Ezra**, **Guido Bonatti** e no ***Ghāyat al-Ḥakīm* (*Picatrix*)**.

---

## ✨ Principais Módulos

* **Mapa Natal Completo (*Mawālīd*):** Roda SVG de Signos Inteiros, Seita, Temperamento (*al-Mizāj*), Almuten Figuris (matriz dos 5 lugares hilegíacos + *al-ʿIlāj*), Dignidades Essenciais/Acidentais, Condições da Figura (*Hayz*, Graus Poços, *al-Waḥsha*), 12 Casas, Estrelas Fixas com precessão dinâmica, Lotes Árabes unificados, Aspectos com velocidade real, Translação/Coleção de Luz, Fisionomia, Mansão Lunar Natal, Daemon e Duodécimas Partes.
* **Relatório Editorial & PDF Modular:** Geração paginada com **Paged.js**, sumário dinâmico, tema claro/escuro, filtros salvos por mapa, **Modo Editor (CMS)** e **PDF Modular** (`?sections=...`) para escolher exatamente quais capítulos exportar.
* **Céu de Hoje & Trânsitos (*al-ʿUbūr wa-l-Sāʿāt*):** Horas Planetárias locais (24h), Relógio Lunar 24h (*Void of Course*, Via Combusta, *al-Muḥāq*, Mansão atual), 6 Áreas da Vida, Graus Nobres (*Sharaf*), Estrelas Fixas do dia, Vértice e painel *O Dia e a Semana pela Frente* com exportação de agenda (`.ics`).
* **Previsões Integradas & Revolução Lunar (*Taḥāwīl*):** Firdaria com seletor de Nodos Noturnos (**Abū Maʿshar** × **Bonatti**), Direções Primárias esféricas (OA/OD/RA · Chave de Naibod) e Divisor (*al-Qāsim*), Profecções Anuais/Mensais, Revolução Solar com sobreposições natais, **Revolução Lunar Mensal (*al-Taḥwīl al-Shahrī*)** com Roda Dupla e navegação entre ciclos, Retornos de Saturno/Júpiter, Liberação Zodiacal (L1/L2/L3), Decênios, Eclipses e Boletim Preditivo em PDF.
* **Eleições & Talismãs (*al-Ikhtiyārāt & al-Ṭilasmāt*):** Abordagem dupla **Alcabitius (cúspides exatas + regra dos 5°)** e **Signos Inteiros (regências)**; 16 propósitos eletivos, Auditor Semáforo (10 regras de Sahl), Eleições Planetárias e de 35 Estrelas Fixas (15 Behenianas), Quadrados Mágicos (*al-Wafq / Kameas*) e sub-aba das **28 Mansões Lunares** (busca fina de 20 em 20 min, bloqueio de Casas 6/8/12 em Alcabitius, Prece Dinâmica e `.ics`).
* **Relacionamentos & Teste de Vínculo (*al-Muwāfaqa*):** Promessa Natal, 6 Lotes Relacionais, 5 técnicas de *Direções no Tempo para Romance*, Radar 12 Meses, Termômetro de Vínculo em 5 pilares (Ângulos × Planetas, Sol × Lua, Lotes, Recepção Mútua/Unilateral e Temperamento), *Encontros na História* (Profecções, Firdaria Coincidente, Direções OA/OD/RA e Convergência Geométrica) e *Calendário de Convergência* (Profecções Diárias de 60h e Gatilho Mensageiro).
* **Carreira & Riqueza (*al-ʿAmal wa-l-Māl*):** Aba dedicada com **Senhor da Ação** (Ptolomeu/Doroteu), Almuten do Meio do Céu, Triplicidades de evolução da Casa 2 e Casa 10, Lotes de Fortuna, Espírito, Aquisição (*Pars Substantiae*) e Vitória, Liberação Zodiacal do Espírito e Radar de 12 Meses.
* **Vitalidade & Longevidade:** Cálculo de *Hyleg* (com trava de combustão lunar), *Alcocoden*, Direções Primárias pelo Semi-Arco de Placidus/Alcabitius com intercepção benéfica, *Anareta*, Lotes Finais, Biografia Preventiva (0–90 anos com Anos Climatéricos) e Mapa Anatômico.
* **Retificação (*Namūdār*) & Diário Biográfico:** Sub-métodos de Animodar (Ptolomeu, Al-Bīrūnī, Bonatti), Estrelas Partis nos Ângulos, Engenharia Reversa por OA/OD/RA, Zoom de Precisão em Segundos (±2 min, passo de 5s) e importação direta de eventos do **Diário Biográfico**.
* **Astrologia Horária (*al-Masāʾil*) & Backup Unificado:** Julgamento de perguntas objetivas com auditoria de radicalidade (Bonatti/Lilly), Roda SVG dedicada, tabela de aspectos aplicativos, leitura didática em 4 blocos, salvamento em histórico e exportação individual em **PDF** e **`.json`**, além de **Backup/Restauração completo (`.json`)** de mapas, eventos e cartas horárias.

---

## 🧭 Parâmetros Técnicos Base

| Parâmetro | Padrão Adotado no Motor |
| :--- | :--- |
| **Efemérides & Zodíaco** | `astronomy-engine` · Zodíaco Tropical Geocêntrico |
| **Planetas & Nodos** | 7 Planetas Clássicos + Nodos Lunares Médios (*Mean Nodes*) |
| **Casas** | **Signos Inteiros** (regências, natal, profecções) + **Alcabitius com Regra dos 5°** e Angularidade Real em Eleições e Talismãs |
| **Aspectos & Orbes** | 5 Ptolomaicos por Mediedade (*Moiety*): Sol 7,5° · Lua 6,0° · Sat/Júp 4,5° · Mar 4,0° · Vên/Mer 3,5° |
| **Dignidades** | Termos Egípcios · Triplicidades de Doroteu · Faces Caldeias |
| **Condições Solares** | Cazimi `≤ 17'` · Combusto `≤ 8°30'` (Lua `≤ 12°`) · Sob os Raios `≤ 15°` (Lua `≤ 17°`) |
| **Direções Primárias** | Ascensão Oblíqua (ASC/Lotes), Descensão Oblíqua (DSC), Ascensão Reta (MC/IC) e Semi-Arco Placidus/Alcabitius |
| **Mansões Lunares** | 28 Mansões Tropicais (`12°51'26"` a partir de `0°00'` Áries) |

---

## 🛠️ Stack & Arquitetura

* **Backend:** Node.js, Express, `astronomy-engine`
* **Frontend:** HTML5, CSS3 (Tema Escuro/Claro), JavaScript modular, SVG dinâmico (`chart-wheel.js`), Paged.js (PDF)
* **Persistência:** Armazenamento JSON local (`db/database.js`, `db/cms.json`) + suporte stateless via `localStorage` para deploy na **Vercel**

```text
├── server.js                        # Servidor Express, rotas principais e gerador PDF Modular
├── scripts/
│   └── audit-engine.js              # Auditoria automática (npm run audit · mapa diurno e noturno)
├── routes/                          # Rotas modulares (geo, retificação, módulos avançados, complementos)
├── engine/
│   ├── ephemeris.js                 # Posições astronômicas, velocidades reais, ângulos, nodos e SAN
│   ├── traditional.js               # Dignidades, condições solares, Lotes Árabes, Almuten, Temperamento
│   ├── texts.js & natal-prose.js    # Delineações natais, aspectos e calendário 12 meses
│   ├── predictive.js                # Firdaria (Abū Maʿshar/Bonatti), Direções OA/RA, Profecções e RS
│   ├── predictive-advanced.js       # Distribuições, Liberação Zodiacal, Decênios e Direções Expandidas
│   ├── previsoes-extra.js           # Regra da Repetição, Eclipses, Sobreposições RS e Boletim PDF
│   ├── lunar-return.js              # Revolução Lunar Mensal (al-Taḥwīl al-Shahrī)
│   ├── today.js & ceu-hoje-extra.js # Horas Planetárias, Relógio Lunar 24h e Áreas da Vida
│   ├── elections.js                 # Eleições, Estrelas Fixas, Vértice, Talismãs e Dia/Semana (.ics)
│   ├── eleicoes-talismas-extra.js   # Alcabitius + 5°, Semáforo, Picatrix e 28 Mansões Lunares
│   ├── relationships.js             # Promessa Natal, 5 Direções Romance e Teste de Vínculo (al-Muwāfaqa)
│   ├── career-wealth.js             # Carreira & Riqueza (Senhor da Ação, Triplicidades C2/C10, Lotes, Radar)
│   ├── horary.js                    # Astrologia Horária (al-Masāʾil · radicalidade, perfeição e leitura didática)
│   ├── longevity.js                 # Hyleg (trava Lua combusta), Alcocoden, Semi-Arco Placidus e Radar Saúde
│   └── retificacao-extra.js         # Animodar, Engenharia Reversa (OA/OD/RA) e Zoom em Segundos
└── public/
    ├── index.html                   # Interface principal (9 abas + ferramentas complementares)
    ├── css/styles.css               # Estilos responsivos (Dark & Light Theme)
    └── js/                          # Controladores de UI, Roda SVG, Manual, Carreira, RL e Horária/Backup
🚀 Como Executar Localmente
Pré-requisitos
Node.js 18 ou superior

Instalação e Execução
Bash
git clone https://github.com/leosport1912sfc/pegasus-astro.git
cd pegasus-astro
npm install
node server.js
Acesse em http://localhost:3000.

Verificação Rápida (Antes de Commit / Deploy)
Bash
node -c server.js
npm run audit
📚 Fontes Primárias de Referência
Al-Bīrūnī — Kitāb al-Tafhīm (The Book of Instruction in the Elements of the Art of Astrology)

Abū Maʿshar — Kitāb al-Mudkhal al-Kabīr e Taḥāwīl Sinī al-Mawālīd

Al-Qabīṣī (Alcabitius) — Kitāb al-Mudkhal ilā Ṣināʿat Aḥkām al-Nujūm

Al-Qurṭubī — Ghāyat al-Ḥakīm (Picatrix, Livros I e IV)

Sahl ibn Bishr — Kitāb al-Ikhtiyārāt e Kitāb al-Mawālīd

Vettius Valens — Anthologiae · Doroteu de Sídon — Carmen Astrologicum

Abraham Ibn Ezra — Sefer ha-Moladot · Guido Bonatti — Liber Astronomiae

William Lilly — Christian Astrology