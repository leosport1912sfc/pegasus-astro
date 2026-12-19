# ✦ Pégasus — Astrologia Árabe & Medieval

Aplicação web full-stack para cálculo, delineação, previsão, eleição, talismânica e retificação astrológica fiel à tradição clássica árabe e medieval (*ʿIlm Aḥkām al-Nujūm*), fundamentada nas obras de **Al-Bīrūnī**, **Abū Maʿshar**, **Māshāʾallāh**, **Sahl ibn Bishr**, **Doroteu de Sídon**, **Vettius Valens**, **Ibn Ezra** e no ***Ghāyat al-Ḥakīm* (*Picatrix*)**.

---

## ✨ Principais Módulos

* **Mapa Natal Completo (*Mawālīd*):** Roda SVG de Signos Inteiros, Seita, Temperamento (*al-Mizāj*), Almuten Figuris (matriz dos 5 lugares hilegíacos + *al-ʿIlāj*), Dignidades Essenciais/Acidentais, Condições da Figura (*Hayz*, Graus Poços, *al-Waḥsha*), 12 Casas, Estrelas Fixas com precessão dinâmica, Lotes Árabes, Aspectos com velocidade real, Translação/Coleção de Luz, Fisionomia, Mansão Lunar Natal, Daemon e Duodécimas Partes.
* **Relatório Editorial em PDF:** Geração paginada com **Paged.js**, sumário dinâmico, tema claro/escuro, filtros salvos por mapa e **Modo Editor (CMS)** para personalização de textos, fontes e imagens.
* **Céu de Hoje & Trânsitos (*al-ʿUbūr wa-l-Sāʿāt*):** Horas Planetárias locais (24h), Relógio Lunar 24h (*Void of Course*, Via Combusta, *al-Muḥāq*, Mansão atual), 6 Áreas da Vida, Graus Nobres (*Sharaf*), Estrelas Fixas do dia, Vértice e painel *O Dia e a Semana pela Frente* com exportação de agenda (`.ics`).
* **Previsões Integradas (*Taḥāwīl*):** Firdaria com seletor de Nodos Noturnos (**Abū Maʿshar** × **Bonatti**), Direções Primárias esféricas (Ascensão Oblíqua/Reta · Chave de Naibod) e Divisor (*al-Qāsim*), Profecções Anuais/Mensais e Múltiplas, Revolução Solar com sobreposições natais, Retornos de Saturno/Júpiter, Liberação Zodiacal (L1/L2/L3), Decênios, Eclipses/Lunações e Boletim Preditivo em PDF.
* **Eleições & Talismãs (*al-Ikhtiyārāt & al-Ṭilasmāt*):** 16 propósitos eletivos, Auditor Semáforo (10 regras de Sahl ibn Bishr), Eleições Planetárias e de 35 Estrelas Fixas (15 Behenianas), Quadrados Mágicos (*al-Wafq / Kameas*) e sub-aba dedicada às **28 Mansões Lunares** (Céu Agora, Validador Manual, buscador fino de 20 em 20 min com 6 critérios clássicos, guia acessível e Prece Dinâmica).
* **Relacionamentos & Teste de Vínculo (*al-Muwāfaqa*):** Promessa Natal, 6 Lotes Relacionais unificados, 5 técnicas de *Direções no Tempo para Romance*, Radar 12 Meses, Termômetro de Vínculo em 5 pilares (Ângulos × Planetas, Sol × Lua, Lotes, Recepção Mútua/Unilateral e Temperamento), *Encontros na História* (Profecções, Firdaria Coincidente, Direções OA/OD/RA e Convergência Geométrica) e *Calendário de Convergência* (Profecções Diárias de 60h e Gatilho Mensageiro).
* **Vitalidade & Longevidade:** Cálculo de *Hyleg* (com trava de combustão lunar), *Alcocoden*, Direções Primárias pelo Semi-Arco de Placidus/Alcabitius com intercepção benéfica, *Anareta*, Lotes Finais, Biografia Preventiva (0–90 anos com Anos Climatéricos) e Mapa Anatômico.
* **Retificação (*Namūdār*):** Sub-métodos de Animodar (Ptolomeu, Al-Bīrūnī, Bonatti), Estrelas Partis nos Ângulos, Engenharia Reversa por OA/OD/RA e Zoom de Precisão em Segundos (±2 min, passo de 5s).

---

## 🧭 Parâmetros Técnicos Base

| Parâmetro | Padrão Adotado no Motor |
| :--- | :--- |
| **Efemérides & Zodíaco** | `astronomy-engine` · Zodíaco Tropical Geocêntrico |
| **Planetas & Nodos** | 7 Planetas Clássicos + Nodos Lunares Médios (*Mean Nodes*) |
| **Casas** | Signos Inteiros + Angularidade Real ao Grau (`≤ 8°` ASC/MC; maléficos `≤ 6°`) |
| **Aspectos & Orbes** | 5 Ptolomaicos por Mediedade (*Moiety*): Sol 7,5° · Lua 6,0° · Sat/Júp 4,5° · Mar 4,0° · Vên/Mer 3,5° |
| **Dignidades** | Termos Egípcios · Triplicidades de Doroteu · Faces Caldeias |
| **Condições Solares** | Cazimi `≤ 17'` · Combusto `≤ 8°30'` (Lua `≤ 12°`) · Sob os Raios `≤ 15°` (Lua `≤ 17°`) |
| **Direções Primárias** | Ascensão Oblíqua (ASC/Lotes), Descensão Oblíqua (DSC), Ascensão Reta (MC/IC) e Semi-Arco Placidus/Alcabitius |
| **Mansões Lunares** | 28 Mansões Tropicais (`12°51'26"` a partir de `0°00'` Áries) |

---

## 🛠️ Stack & Arquitetura

* **Backend:** Node.js, Express, `astronomy-engine`
* **Frontend:** HTML5, CSS3 (Tema Escuro/Claro), JavaScript modular, SVG dinâmico (`chart-wheel.js`), Paged.js (PDF)
* **Persistência:** Armazenamento JSON local (`db/database.js`, `db/cms.json`) e suporte stateless via header/localStorage para deploy na **Vercel**

```text
├── server.js                        # Servidor Express, rotas principais e gerador PDF
├── routes/                          # Rotas modulares (geo, retificação, módulos avançados)
├── engine/
│   ├── ephemeris.js                 # Cálculos astronômicos puros (posições, ângulos, nodos, SAN)
│   ├── traditional.js               # Dignidades, condições solares, Lotes Árabes, Almuten, Temperamento
│   ├── texts.js & natal-prose.js    # Delineações natais, aspectos com velocidade real e 12 meses
│   ├── predictive.js                # Firdaria (Abū Maʿshar/Bonatti), Direções OA/RA, Profecções e RS
│   ├── predictive-advanced.js       # Distribuições, Liberação Zodiacal, Decênios e Direções Expandidas
│   ├── previsoes-extra.js           # Regra da Repetição, Eclipses, Sobreposições RS e Boletim PDF
│   ├── today.js & ceu-hoje-extra.js # Horas Planetárias, Relógio Lunar 24h e Áreas da Vida
│   ├── elections.js                 # Eleições, Estrelas Fixas, Vértice, Talismãs e Dia/Semana (.ics)
│   ├── eleicoes-talismas-extra.js   # Semáforo, Picatrix e módulo completo das 28 Mansões Lunares
│   ├── relationships.js             # Relacionamentos individuais, 5 Direções Romance e Sinastria
│   ├── longevity.js                 # Hyleg, Alcocoden, Semi-Arco Placidus, Anareta e Radar Saúde
│   └── retificacao-extra.js         # Animodar, Engenharia Reversa (OA/OD/RA) e Zoom em Segundos
└── public/
    ├── index.html                   # Interface principal
    ├── css/styles.css               # Estilos responsivos (Dark & Light Theme)
    └── js/                          # Controladores de interface, roda SVG e manual integrado
🚀 Como Executar Localmente
Pré-requisitos
Node.js 18 ou superior

Instalação e Execução
Bash
# 1. Clone o repositório
git clone [https://github.com/leosport1912sfc/pegasus-astro.git](https://github.com/leosport1912sfc/pegasus-astro.git)
cd pegasus-astro

# 2. Instale as dependências
npm install

# 3. Inicie o servidor local
node server.js
Acesse em http://localhost:3000.

Verificação Rápida (Antes de Commit / Deploy)
Bash
node -c server.js
📚 Fontes Primárias de Referência
Al-Bīrūnī — Kitāb al-Tafhīm (The Book of Instruction in the Elements of the Art of Astrology)

Abū Maʿshar — Kitāb al-Mudkhal al-Kabīr e Taḥāwīl Sinī al-Mawālīd

Al-Qurṭubī — Ghāyat al-Ḥakīm (Picatrix, Livros I e IV)

Sahl ibn Bishr — Kitāb al-Ikhtiyārāt e Kitāb al-Mawālīd

Vettius Valens — Anthologiae · Doroteu de Sídon — Carmen Astrologicum

Abraham Ibn Ezra — Sefer ha-Moladot · Guido Bonatti — Liber Astronomiae