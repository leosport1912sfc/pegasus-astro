# ✦ Pégasus — Astrologia Árabe & Medieval

Aplicação web full-stack dedicada aos **4 pilares clássicos** da astrologia árabe e medieval (*ʿIlm Aḥkām al-Nujūm*): **Natal (*Mawālīd*)**, **Previsões (*Taḥāwīl*)**, **Eleições e Talismãs (*al-Ikhtiyārāt & al-Ṭilasmāt*)** e **Horária (*al-Masāʾil*)**, fundamentada em **Al-Bīrūnī**, **Abū Maʿshar**, **Al-Kindī**, **Māshāʾallāh**, **Sahl ibn Bishr**, **Al-Qabīṣī (Alcabitius)**, **Doroteu de Sídon**, **Vettius Valens**, **Abraham Ibn Ezra**, **Guido Bonatti** e no ***Ghāyat al-Ḥakīm* (*Picatrix*)**.

> Para uma apresentação completa do projeto — incluindo justificativa, fluxo de uso, detalhamento matemático dos cálculos e referências bibliográficas — consulte **[`DOCUMENTACAO-CONTEXTO.md`](./DOCUMENTACAO-CONTEXTO.md)**.

---

## ✨ Principais Módulos & Recursos

* **Mapa Natal Completo (*Mawālīd*):**
  * Roda SVG dinâmica de Signos Inteiros, Seita, Temperamento (*al-Mizāj*), Tríade Pessoal e **Almuten Figuris** (matriz dos 5 lugares hilegíacos + *al-ʿIlāj*).
  * **Camada Clássica Avançada:** **Cadeia de Dispositores (*Dispositor Tree*)**, **Doriforia (Escolta Solar e Lunar)**, **Bonificação e Maltrato (*al-Suʿūd wa-l-Nuḥūs*: cerco e superação destra)**, **Estações e Velocidades Planetárias Natais** e **Triplicidades de Doroteu para Casas 4 e 9**.
  * **Motor Editorial Contextual & Anti-Repetição (`contextual-matrices.js`):** Matrizes 12×12 de regente de casa por domínio (*Relacionamentos*, *Carreira*, *Lar/Raízes*, *Identidade*, *Finanças* e *Geral*), matriz dos **21 pares planetários clássicos** (Aspectos, reuniões em casa e trânsitos mensais), Matriz **Essencial × Acidental (Alcabitius)** e rastreador `ProseLedger` que elimina repetições mecânicas ao longo do tratado.
  * **Capítulo 9 — Mansões Lunares, Talismãs e Duodécimas:** Quadro dos **Emissores Físicos** sob a ótica dos raios (*De Radiis* de Al-Kindī) filtrado por 5 critérios objetivos (*Lua*, *Regente do Ascendente*, *Planetas nos Ângulos*, *Sol se Hyleg* e *Almuten se angular*), detecção automática de transição de cúspide (`≤ 30'`), **Talismãs de Ressonância Natal & Eleições Periódicas** (*Picatrix*), distinção para maléficos angulares, **Eleições Financeiras pelo Senhor da Parte da Fortuna (*Ṣāḥib al-Sahm*)**, **Checklist dos 5 Vetos Clássicos**, *Daemon* e Duodécimas Partes.
* **Relatórios Editoriais em PDF Unificados (Paged.js):**
  * **Mapa Natal**, **Boletim Preditivo** e **Dossiê de Relacionamentos** compartilham o mesmo padrão editorial de livro impresso: **Capa Editorial** dedicada, paginação A4 com **Paged.js**, numeração automática, tema claro/escuro sincronizado, tabelas com larguras travadas, cartões proporcionais e **PDF Modular** (`?sections=...`) no Mapa Natal.
* **Céu de Hoje & Trânsitos (*al-ʿUbūr wa-l-Sāʿāt*):** Horas Planetárias locais (24h), Relógio Lunar 24h (*Void of Course*, Via Combusta, *al-Muḥāq*, Mansão atual), 6 Áreas da Vida, Graus Nobres (*Sharaf*), Estrelas Fixas do dia, Vértice, **Calendário Anual Mundano** (4 Ingressos Sazonais, janelas de retrogradação de Mercúrio/Vênus/Marte e Grande Conjunção Júpiter–Saturno) e painel *O Dia e a Semana pela Frente* com exportação `.ics`.
* **Previsões Integradas & Revolução Lunar (*Taḥāwīl*):**
  * Organizada em **4 sub-abas limpas** (*Visão Geral & Síntese*, *Anual & Mensal*, *Grandes Ciclos* e *Direções & Lotes*) com indicador visual da hierarquia **Macro → Meso → Micro**.
  * **Firdaria** com seletor de Nodos Noturnos (**Abū Maʿshar** × **Bonatti**), Direções Primárias esféricas (OA/OD/RA · Chave de Naibod) e Divisor (*al-Qāsim*), Profecções Anuais/Mensais, Revolução Solar com sobreposições natais, **Revolução Lunar Mensal (*al-Taḥwīl al-Shahrī*)** com Roda Dupla, Retornos de Saturno/Júpiter, Liberação Zodiacal (L1–L3), Decênios, Eclipses e **Boletim Preditivo em PDF** no padrão editorial do Mapa Natal.
* **Eleições & Talismãs (*al-Ikhtiyārāt & al-Ṭilasmāt*):** Abordagem dupla **Alcabitius Semi-Arco (cúspides exatas + regra dos 5°)** e **Signos Inteiros (regências)**; 16 propósitos eletivos, Auditor Semáforo (10 regras de Sahl), diferenciação contextual de alertas entre **eleição comum** e **consagração talismânica**, Eleições Planetárias e de 35 Estrelas Fixas (15 Behenianas), Quadrados Mágicos (*al-Wafq / Kameas*) e sub-aba das **28 Mansões Lunares** (varredura de 20 em 20 min, bloqueio de Casas 6/8/12 em Alcabitius, Prece Dinâmica e `.ics`).
* **Relacionamentos & Teste de Vínculo (*al-Muwāfaqa*):** Promessa Natal, 6 Lotes Relacionais, 5 técnicas de *Direções no Tempo para Romance*, Radar 12 Meses, **Termômetro de Vínculo com barra visual empilhada dos 5 pilares**, *Encontros na História* (Profecções, Firdaria Coincidente, Direções OA/OD/RA e Convergência Geométrica), *Calendário de Convergência* (Profecções Diárias de 60h e Gatilho Mensageiro) e **Dossiê de Relacionamentos em PDF** completo (incluindo o Calendário de Convergência mês a mês).
* **Carreira & Riqueza (*al-ʿAmal wa-l-Māl*):** **Senhor da Ação** (com justificativa comparativa do vencedor), Almuten do Meio do Céu, **Doriforia (Escolta Solar & Lunar)**, Triplicidades da Casa 2 e Casa 10, Lotes (Fortuna, Espírito, Aquisição e Vitória), Liberação Zodiacal do Espírito e Radar 12 Meses.
* **Vitalidade & Longevidade:** Cálculo de *Hyleg* e *Alcocoden* em Alcabitius (com trava de Lua combusta), Direções Primárias pelo Semi-Arco de Placidus/Alcabitius com intercepção benéfica, *Anareta*, Lotes Finais, Biografia Preventiva (0–90 anos com Anos Climatéricos) e Mapa Anatômico.
* **Retificação (*Namūdār*) & Diário Biográfico:** Sub-métodos de Animodar (Ptolomeu, Al-Bīrūnī, Bonatti), Estrelas Partis nos Ângulos, Engenharia Reversa por OA/OD/RA, Zoom de Precisão em Segundos (±2 min, passo de 5s) e importação direta de eventos do **Diário Biográfico**.
* **Astrologia Horária (*al-Masāʾil*), Glossário Interativo & Backup Unificado:** Julgamento com radicalidade e **Impedimentos Clássicos Avançados** (*Māshāʾallāh, Sahl ibn Bishr, Bonatti*: Proibição, Frustração, Refranação, Corte de Luz, Retorno de Luz, Translação e Coleção de Luz), Roda SVG, leitura didática em 4 blocos, histórico salvo, exportação em **PDF** e **`.json`**, **tooltips automáticos de glossário** para 19 termos árabes/medievais e **Backup/Restauração completo (`.json`)**.

---

## 🧭 Parâmetros Técnicos Base

| Parâmetro | Padrão Adotado no Motor |
| :--- | :--- |
| **Efemérides & Zodíaco** | `astronomy-engine` · Zodíaco Tropical Geocêntrico |
| **Planetas & Nodos** | 7 Planetas Clássicos + Nodos Lunares Médios (*Mean Nodes*) |
| **Casas (Abordagem Dupla)** | **Signos Inteiros** (regências, temas das casas, profecções) + **Alcabitius Semi-Arco com Regra dos 5°** (força acidental no natal `Casa SI / Alc.`, Hyleg/Alcocoden, Eleições e Talismãs) |
| **Aspectos & Orbes** | 5 Ptolomaicos por Mediedade (*Moiety*): Sol 7,5° · Lua 6,0° · Sat/Júp 4,5° · Mar 4,0° · Vên/Mer 3,5° |
| **Dignidades** | Domicílio (+5) · Exaltação (+4) · Triplicidade de Doroteu (+3/+2) · Termos Egípcios (+2) · Faces Caldeias (+1) · Exílio (−5) · Queda (−4) |
| **Condições Solares** | Cazimi `≤ 17'` · Combusto `≤ 8°30'` (Lua `≤ 12°`) · Sob os Raios `≤ 15°` (Lua `≤ 17°`) |
| **Direções Primárias** | Ascensão Oblíqua (ASC/Lotes), Descensão Oblíqua (DSC), Ascensão Reta (MC/IC) e Semi-Arco Placidus/Alcabitius (Chave de Naibod) |
| **Mansões Lunares** | 28 Mansões Tropicais (`12°51'26"` a partir de `0°00'` Áries · *Picatrix*) + Regra de transição de cúspide (`≤ 30'`) e Emissores Físicos (*Al-Kindī*) |

---

## 🛠️ Stack & Arquitetura

* **Backend:** Node.js, Express, `astronomy-engine`, `multer`
* **Frontend:** HTML5, CSS3 (Tema Escuro/Claro com proporção de cabeçalho travada), JavaScript modular, SVG dinâmico (`chart-wheel.js`), Paged.js (PDF)
* **Persistência:** Armazenamento JSON local (`db/database.js`, `db/cms.json`) + ponte `localStorage` (`local-storage-bridge.js`) para deploy stateless na **Vercel**

```text
├── server.js                        # Servidor Express, rotas principais e gerador PDF Modular
├── DOCUMENTACAO-CONTEXTO.md         # Documentação completa de apresentação, técnicas, cálculos e referências
├── scripts/
│   └── audit-engine.js              # Auditoria automática (npm run audit · mapa diurno e noturno)
├── routes/                          # Rotas modulares (geo, retificação, previsões avançadas, complementos)
├── engine/
│   ├── ephemeris.js                 # Efemérides, velocidades reais, ângulos, nodos e Sizígia Pré-Natal
│   ├── traditional.js               # Dignidades, Alcabitius + 5°, Lotes, Almuten, Dispositores, Bonificação e Doriforia
│   ├── contextual-matrices.js       # Matrizes 12×12 por domínio, 21 pares planetários e ProseLedger anti-repetição
│   ├── texts.js & natal-prose.js    # Delineações em 3 camadas, Cap. 9 (Emissores Físicos/Talismãs), Triplicidades C.4/C.9
│   ├── predictive.js                # Firdaria (Abū Maʿshar/Bonatti), Direções OA/RA, Profecções e RS
│   ├── predictive-advanced.js       # Distribuições, Liberação Zodiacal, Decênios e Direções Expandidas
│   ├── previsoes-extra.js           # Regra da Repetição, Eclipses, Sobreposições RS e Boletim PDF (Paged.js)
│   ├── lunar-return.js              # Revolução Lunar Mensal (al-Taḥwīl al-Shahrī)
│   ├── today.js & ceu-hoje-extra.js # Horas Planetárias, Relógio Lunar 24h, Áreas da Vida e Calendário Mundano Anual
│   ├── elections.js                 # Eleições, Estrelas Fixas, Vértice, Talismãs e Dia/Semana (.ics)
│   ├── eleicoes-talismas-extra.js   # Alcabitius + 5°, Semáforo, alertas contextuais e 28 Mansões Lunares
│   ├── relationships.js             # Promessa Natal, 5 Direções Romance e Teste de Vínculo (5 pilares)
│   ├── career-wealth.js             # Carreira & Riqueza (Senhor da Ação, Doriforia, Triplicidades, Lotes, Radar)
│   ├── horary.js                    # Horária (al-Masāʾil · radicalidade, impedimentos avançados, Translação/Coleção)
│   ├── longevity.js                 # Hyleg/Alcocoden em Alcabitius, Semi-Arco Placidus e Radar Preventivo
│   └── retificacao-extra.js         # Animodar, Engenharia Reversa (OA/OD/RA) e Zoom em Segundos
└── public/
    ├── index.html                   # Interface principal (9 abas + ferramentas complementares)
    ├── css/styles.css & polish.css  # Estilos responsivos (Dark & Light Theme com cabeçalho estável)
    └── js/                          # Controladores de UI, Roda SVG, Manual + Glossário, Carreira, RL e Horária/Backup
```

---

## 🚀 Como Executar Localmente

### Pré-requisitos
* **Node.js 18** ou superior

### Instalação e Execução

```bash
git clone https://github.com/leosport1912sfc/pegasus-astro.git
cd pegasus-astro
npm install
node server.js
```

Acesse em **`http://localhost:3000`**.

### Verificação Rápida (Antes de Commit / Deploy)

```bash
node -c server.js
npm run audit
```

---

## 📚 Fontes Primárias de Referência

* **Al-Bīrūnī** — *Kitāb al-Tafhīm* (*The Book of Instruction in the Elements of the Art of Astrology*)
* **Abū Maʿshar** — *Kitāb al-Mudkhal al-Kabīr*, *Taḥāwīl Sinī al-Mawālīd* e *De Magnis Coniunctionibus*
* **Al-Kindī** — *De Radiis* (Teoria Física dos Raios Celestes)
* **Al-Qabīṣī (Alcabitius)** — *Kitāb al-Mudkhal ilā Ṣināʿat Aḥkām al-Nujūm*
* **Māshāʾallāh** — *De Receptione* e tratados de Astrologia Horária e Natal
* **Sahl ibn Bishr** — *Kitāb al-Ikhtiyārāt*, *Kitāb al-Masāʾil* e *Kitāb al-Mawālīd*
* **Al-Qurṭubī** — *Ghāyat al-Ḥakīm* (*Picatrix*, Livros I e IV)
* **Cláudio Ptolomeu** — *Tetrabiblos* · **Vettius Valens** — *Anthologiae* · **Doroteu de Sídon** — *Carmen Astrologicum*
* **Abraham Ibn Ezra** — *Sefer ha-Moladot* e *Sefer Reshit Hokhmah* · **Guido Bonatti** — *Liber Astronomiae*