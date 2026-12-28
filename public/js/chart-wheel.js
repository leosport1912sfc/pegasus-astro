(function (global) {
    const SIGN_INFO = [
        { name: "ÁRIES", glyph: "♈︎" },
        { name: "TOURO", glyph: "♉︎" },
        { name: "GÊMEOS", glyph: "♊︎" },
        { name: "CÂNCER", glyph: "♋︎" },
        { name: "LEÃO", glyph: "♌︎" },
        { name: "VIRGEM", glyph: "♍︎" },
        { name: "LIBRA", glyph: "♎︎" },
        { name: "ESCORPIÃO", glyph: "♏︎" },
        { name: "SAGITÁRIO", glyph: "♐︎" },
        { name: "CAPRICÓRNIO", glyph: "♑︎" },
        { name: "AQUÁRIO", glyph: "♒︎" },
        { name: "PEIXES", glyph: "♓︎" }
    ];

    const ROMAN_HOUSES = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

    const PLANET_GLYPHS = {
        Sol: "☉︎",
        Lua: "☽︎",
        Mercúrio: "☿︎",
        Vênus: "♀︎",
        Marte: "♂︎",
        Júpiter: "♃︎",
        Saturno: "♄︎",
        NodoNorte: "☊︎",
        NodoSul: "☋︎"
    };

    const HOUSE_COORDS = {
        1: { x: 76, y: 215, angular: true, angleKey: "asc", angleLabel: "ASC" },
        2: { x: 68, y: 342, angular: false },
        3: { x: 135, y: 428, angular: false },
        4: { x: 250, y: 388, angular: true, angleKey: "ic", angleLabel: "IC" },
        5: { x: 365, y: 428, angular: false },
        6: { x: 432, y: 342, angular: false },
        7: { x: 424, y: 215, angular: true, angleKey: "dsc", angleLabel: "DSC" },
        8: { x: 432, y: 118, angular: false },
        9: { x: 365, y: 28, angular: false },
        10: { x: 250, y: 30, angular: true, angleKey: "mc", angleLabel: "MC" },
        11: { x: 135, y: 28, angular: false },
        12: { x: 68, y: 118, angular: false }
    };

    const ELEMENT_COLORS_DARK = ["#e56b60", "#5ec28b", "#f2ca7e", "#76aee6"];
    const ELEMENT_COLORS_LIGHT = ["#9e2f26", "#256d49", "#8a5a14", "#235887"];

    const PLANET_META = {
        Sol: { glyph: "☉", dark: "#f6ce7a", light: "#8a5a14" },
        Lua: { glyph: "☽", dark: "#d0dae8", light: "#374151" },
        Mercúrio: { glyph: "☿", dark: "#74c7b8", light: "#17685b" },
        Vênus: { glyph: "♀", dark: "#e598b2", light: "#962e52" },
        Marte: { glyph: "♂", dark: "#e56b60", light: "#9e2f26" },
        Júpiter: { glyph: "♃", dark: "#7aa2f7", light: "#1e4fa3" },
        Saturno: { glyph: "♄", dark: "#b5ac9e", light: "#4b4338" }
    };

    const MOIETIES = {
        Sol: 7.5, Lua: 6, Saturno: 4.5, Júpiter: 4.5, Marte: 4, Vênus: 3.5, Mercúrio: 3.5
    };

    const ASPECT_DEFS = [
        { angle: 0, name: "Conjunção", dark: "#f6ce7a", light: "#8f5e16", dash: "" },
        { angle: 60, name: "Sextil", dark: "#56b6c2", light: "#1d7a85", dash: "4,3" },
        { angle: 90, name: "Quadratura", dark: "#e56b60", light: "#b83b30", dash: "" },
        { angle: 120, name: "Trígono", dark: "#4fb886", light: "#287a53", dash: "" },
        { angle: 180, name: "Oposição", dark: "#e56b60", light: "#b83b30", dash: "5,3" }
    ];

    function norm360(deg) {
        return ((deg % 360) + 360) % 360;
    }

    function fmtDM(deg) {
        const inSign = norm360(deg) % 30;
        const d = Math.floor(inSign);
        const m = Math.floor((inSign - d) * 60);
        return `${String(d).padStart(2, "0")}°${String(m).padStart(2, "0")}'`;
    }

    function escapeXml(str) {
        return String(str ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;");
    }

    function getSolarTag(planet) {
        const cond = String(planet.solarCondition || "").toLowerCase();
        if (cond.includes("cazimi")) return " [Caz.]";
        if (cond.includes("combusto")) return " [Comb.]";
        if (cond.includes("raios")) return " [SR]";
        return "";
    }

    function lonToAngleRad(lon, baseSignDeg) {
        const offset = norm360(lon - baseSignDeg);
        const svgDeg = 180 - offset;
        return (svgDeg * Math.PI) / 180;
    }

    function polarToXY(cx, cy, r, rad) {
        return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
    }

    function spreadBodies(items, minGapDeg = 8) {
        const sorted = items.map((item) => ({ ...item, displayLon: item.lon })).sort((a, b) => a.lon - b.lon);
        for (let pass = 0; pass < 4; pass++) {
            for (let i = 0; i < sorted.length; i++) {
                const next = sorted[(i + 1) % sorted.length];
                let diff = norm360(next.displayLon - sorted[i].displayLon);
                if (diff < minGapDeg) {
                    const push = (minGapDeg - diff) / 2;
                    sorted[i].displayLon = norm360(sorted[i].displayLon - push);
                    next.displayLon = norm360(next.displayLon + push);
                }
            }
        }
        return sorted;
    }

    function computeClassicalAspects(planetsMap) {
        const names = Object.keys(planetsMap);
        const list = [];
        for (let i = 0; i < names.length; i++) {
            for (let j = i + 1; j < names.length; j++) {
                const p1 = planetsMap[names[i]];
                const p2 = planetsMap[names[j]];
                let diff = Math.abs(p1.lon - p2.lon);
                if (diff > 180) diff = 360 - diff;
                const maxOrb = MOIETIES[p1.nome] + MOIETIES[p2.nome];
                for (const asp of ASPECT_DEFS) {
                    const orb = Math.abs(diff - asp.angle);
                    if (orb <= maxOrb) {
                        list.push({ p1, p2, asp, orb: orb.toFixed(1) });
                        break;
                    }
                }
            }
        }
        return list;
    }

    function buildWholeSignDiagramSVG(calculo, options = {}) {
        const theme = options.theme === "light" ? "light" : "dark";
        const pal = theme === "dark"
            ? {
                bg: "#0e1d36",
                centerBg: "#122442",
                border: "#d4a037",
                angular: "#60a5fa",
                text: "#eef1f7",
                muted: "#98a2b8",
                angleVal: "#f59e0b",
                retro: "#d97706",
                lotFortune: "#38bdf8",
                lotSpirit: "#60a5fa",
                star: "#d4af37"
            }
            : {
                bg: "#f3ead4",
                centerBg: "#faf3e3",
                border: "#9d7a36",
                angular: "#1e40af",
                text: "#241d15",
                muted: "#635645",
                angleVal: "#b45309",
                retro: "#b45309",
                lotFortune: "#0369a1",
                lotSpirit: "#1d4ed8",
                star: "#a16207"
            };

        const ascSignIndex = calculo.angulos.asc.signIndex;
        const houseBuckets = Object.fromEntries(Array.from({ length: 12 }, (_, i) => [i + 1, []]));

        for (const p of Object.values(calculo.planetas)) {
            const h = p.house || ((p.signIndex - ascSignIndex + 12) % 12) + 1;
            const retro = p.retrograde ? " R" : "";
            const solar = getSolarTag(p);
            houseBuckets[h].push({
                text: `${PLANET_GLYPHS[p.nome] || ""} ${p.nome} ${fmtDM(p.lon)}${retro}${solar}`,
                fill: p.retrograde ? pal.retro : pal.text,
                size: 8.0
            });
        }

        if (calculo.angulos.nodoNorte) {
            const hN = ((calculo.angulos.nodoNorte.signIndex - ascSignIndex + 12) % 12) + 1;
            houseBuckets[hN].push({
                text: `${PLANET_GLYPHS.NodoNorte} Nodo Norte ${fmtDM(calculo.angulos.nodoNorte.lon)}`,
                fill: pal.text,
                size: 7.8
            });
        }
        if (calculo.angulos.nodoSul) {
            const hS = ((calculo.angulos.nodoSul.signIndex - ascSignIndex + 12) % 12) + 1;
            houseBuckets[hS].push({
                text: `${PLANET_GLYPHS.NodoSul} Nodo Sul ${fmtDM(calculo.angulos.nodoSul.lon)}`,
                fill: pal.text,
                size: 7.8
            });
        }

        const fort = calculo.partes?.[0];
        const spir = calculo.partes?.[1];
        if (fort) {
            const hF = ((fort.signIndex - ascSignIndex + 12) % 12) + 1;
            houseBuckets[hF].push({
                text: `⊗ Fortuna ${fmtDM(fort.lon)}`,
                fill: pal.lotFortune,
                size: 7.6
            });
        }
        if (spir) {
            const hE = ((spir.signIndex - ascSignIndex + 12) % 12) + 1;
            houseBuckets[hE].push({
                text: `⊕ Espírito ${fmtDM(spir.lon)}`,
                fill: pal.lotSpirit,
                size: 7.6
            });
        }

        const starsPerHouse = {};
        for (const s of calculo.estrelasConjuncoes || []) {
            let h = null;
            if (s.house || s.casa) {
                h = Number(s.house || s.casa);
            } else if (s.alvo === "Ascendente") {
                h = 1;
            } else if (s.alvo === "Descendente") {
                h = 7;
            } else if (s.alvo === "Meio do Céu") {
                h = ((calculo.angulos.mc.signIndex - ascSignIndex + 12) % 12) + 1;
            } else if (s.alvo === "Fundo do Céu") {
                h = ((calculo.angulos.mc.signIndex - ascSignIndex + 18) % 12) + 1;
            } else if (calculo.planetas[s.alvo]) {
                h = calculo.planetas[s.alvo].house;
            } else if (s.signIndex !== undefined) {
                h = ((s.signIndex - ascSignIndex + 12) % 12) + 1;
            }

            if (!h || h < 1 || h > 12) continue;
            starsPerHouse[h] = starsPerHouse[h] || new Set();
            if (!starsPerHouse[h].has(s.estrela) && starsPerHouse[h].size < 4) {
                starsPerHouse[h].add(s.estrela);
                houseBuckets[h].push({
                    text: `★ ${s.estrela}`,
                    fill: pal.star,
                    size: 7.4
                });
            }
        }

        let housesSvg = "";
        for (let h = 1; h <= 12; h++) {
            const cfg = HOUSE_COORDS[h];
            const signIdx = (ascSignIndex + h - 1) % 12;
            const sign = SIGN_INFO[signIdx];
            const items = houseBuckets[h];

            const headerColor = cfg.angular ? pal.angular : pal.text;
            const headerLabel = `CASA ${ROMAN_HOUSES[h - 1]} • ${sign.name} (${sign.glyph})`;

            let cursorY = 0;
            let content = `<text x="0" y="0" text-anchor="middle" font-size="${cfg.angular ? "9.2" : "8.4"}" font-weight="700" fill="${headerColor}">${escapeXml(headerLabel)}</text>`;
            cursorY += 11.5;

            if (cfg.angular && cfg.angleKey && calculo.angulos[cfg.angleKey]) {
                const angleLon = calculo.angulos[cfg.angleKey].lon;
                content += `<text x="0" y="${cursorY.toFixed(1)}" text-anchor="middle" font-size="8.0" font-weight="700" fill="${pal.angleVal}">${cfg.angleLabel} ${fmtDM(angleLon)}</text>`;
                cursorY += 11.2;
            }

            const lineStep = items.length > 5 ? 8.6 : items.length > 4 ? 9.6 : 11.0;
            for (const item of items.slice(0, 8)) {
                content += `<text x="0" y="${cursorY.toFixed(1)}" text-anchor="middle" font-size="${item.size}" font-weight="600" fill="${item.fill}">${escapeXml(item.text)}</text>`;
                cursorY += lineStep;
            }

            housesSvg += `<g transform="translate(${cfg.x}, ${cfg.y})">${content}</g>`;
        }

        const nativeName = escapeXml(calculo.nomeMapa || "Mapa Natal");
        const sectText = `Seita: ${calculo.seita || "—"}`;
        const almutenText = calculo.almuten?.vencedor
            ? `Almuten: ${calculo.almuten.vencedor} (${calculo.almuten.pontos} pts)`
            : "Almuten: —";
        const fortSummary = fort ? `⊗ Fortuna: ${fmtDM(fort.lon)} ${fort.signo}` : "⊗ Fortuna: —";
        const spirSummary = spir ? `⊕ Espírito: ${fmtDM(spir.lon)} ${spir.signo}` : "⊕ Espírito: —";
        const anglesSummary = `ASC ${fmtDM(calculo.angulos.asc.lon)} ${SIGN_INFO[ascSignIndex].glyph} • MC ${fmtDM(calculo.angulos.mc.lon)} ${SIGN_INFO[calculo.angulos.mc.signIndex].glyph}`;

        return `
      <svg viewBox="0 0 500 500" style="width:100%;max-width:540px;aspect-ratio:1/1;height:auto;display:block;margin:0 auto;border-radius:10px;background:${pal.bg};" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Diagrama de Casas em Signos Inteiros">
        <rect x="10" y="10" width="480" height="480" rx="4" fill="none" stroke="${pal.border}" stroke-width="3.2" />
        <rect x="16" y="16" width="468" height="468" rx="2" fill="none" stroke="${pal.border}" stroke-width="1" stroke-dasharray="3 3" stroke-opacity="0.7" />
        <circle cx="250" cy="250" r="160" fill="none" stroke="${pal.border}" stroke-opacity="0.28" stroke-width="1" />
        <circle cx="250" cy="250" r="112" fill="${pal.centerBg}" stroke="${pal.border}" stroke-width="1.6" />
        <rect x="155" y="155" width="190" height="190" fill="none" stroke="${pal.border}" stroke-width="1.4" transform="rotate(45 250 250)" />
        <line x1="10"  y1="10"  x2="155" y2="155" stroke="${pal.border}" stroke-width="1.8" />
        <line x1="490" y1="10"  x2="345" y2="155" stroke="${pal.border}" stroke-width="1.8" />
        <line x1="10"  y1="490" x2="155" y2="345" stroke="${pal.border}" stroke-width="1.8" />
        <line x1="490" y1="490" x2="345" y2="345" stroke="${pal.border}" stroke-width="1.8" />
        <line x1="250" y1="10"  x2="155" y2="155" stroke="${pal.border}" stroke-width="1.2" />
        <line x1="250" y1="10"  x2="345" y2="155" stroke="${pal.border}" stroke-width="1.2" />
        <line x1="250" y1="490" x2="155" y2="345" stroke="${pal.border}" stroke-width="1.2" />
        <line x1="250" y1="490" x2="345" y2="345" stroke="${pal.border}" stroke-width="1.2" />
        <line x1="10"  y1="250" x2="155" y2="155" stroke="${pal.border}" stroke-width="1.2" />
        <line x1="10"  y1="250" x2="155" y2="345" stroke="${pal.border}" stroke-width="1.2" />
        <line x1="490" y1="250" x2="345" y2="155" stroke="${pal.border}" stroke-width="1.2" />
        <line x1="490" y1="250" x2="345" y2="345" stroke="${pal.border}" stroke-width="1.2" />
        <rect x="155" y="155" width="190" height="190" fill="${pal.centerBg}" fill-opacity="0.95" stroke="${pal.angular}" stroke-width="1.8" />
        ${housesSvg}
        <g transform="translate(250, 192)">
          <text x="0" y="0"   text-anchor="middle" font-size="11.5" font-weight="700" letter-spacing="0.8" fill="${pal.text}">MAPA NATAL</text>
          <text x="0" y="16"  text-anchor="middle" font-size="11"   font-weight="700" fill="${pal.angular}">${nativeName}</text>
          <line x1="-72" y1="25" x2="72" y2="25" stroke="${pal.border}" stroke-opacity="0.45" stroke-width="1" />
          <text x="0" y="42"  text-anchor="middle" font-size="9.2" fill="${pal.text}">${escapeXml(sectText)}</text>
          <text x="0" y="57"  text-anchor="middle" font-size="9.2" font-weight="700" fill="${pal.angleVal}">${escapeXml(almutenText)}</text>
          <text x="0" y="73"  text-anchor="middle" font-size="8.6" fill="${pal.text}">${escapeXml(fortSummary)}</text>
          <text x="0" y="88"  text-anchor="middle" font-size="8.6" fill="${pal.text}">${escapeXml(spirSummary)}</text>
          <text x="0" y="106" text-anchor="middle" font-size="8.3" fill="${pal.muted}">${escapeXml(anglesSummary)}</text>
        </g>
      </svg>
      <p class="muted" style="text-align:center;margin-top:8px;font-size:0.78rem;">
        <strong>R</strong> = Retrógrado • <strong>[SR]/[Comb.]/[Caz.]</strong> = Sob os Raios / Combusto / Cazimi • <strong>⊗</strong> = Fortuna • <strong>⊕</strong> = Espírito • <strong>★</strong> = Estrela Fixa
      </p>
    `;
    }

    function buildBiWheelSVG(natalChart, transitChart, options = {}) {
        const theme = options.theme === "light" ? "light" : "dark";
        const size = options.size || 440;
        const cx = size / 2;
        const cy = size / 2;

        const palette = theme === "dark"
            ? {
                bg: "#0e1d36",
                ringBg: "#15294a",
                innerBg: "#0a162b",
                stroke: "rgba(226, 178, 86, 0.36)",
                strokeSoft: "rgba(226, 178, 86, 0.16)",
                accent: "#f6ce7a",
                transitRing: "rgba(79, 184, 134, 0.28)",
                muted: "#9ea7b8",
                elemColors: ELEMENT_COLORS_DARK
            }
            : {
                bg: "#faf3e3",
                ringBg: "#ede2c8",
                innerBg: "#fffaf0",
                stroke: "rgba(154, 107, 36, 0.42)",
                strokeSoft: "rgba(154, 107, 36, 0.18)",
                accent: "#7d5313",
                transitRing: "rgba(40, 122, 83, 0.25)",
                muted: "#635645",
                elemColors: ELEMENT_COLORS_LIGHT
            };

        const rOuter = size * 0.47;
        const rZodiacInner = size * 0.39;
        const rTransitRing = size * 0.345;
        const rNatalRing = size * 0.255;
        const rAspectRing = size * 0.18;

        const ascSignIndex = natalChart.angulos.asc.signIndex;
        const baseSignDeg = ascSignIndex * 30;

        const svg = [];
        svg.push(
            `<svg viewBox="0 0 ${size} ${size}" width="100%" style="max-width:${size}px; height:auto; display:block; margin:0 auto;" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Roda Dupla de Trânsitos">`
        );

        svg.push(`<circle cx="${cx}" cy="${cy}" r="${rOuter}" fill="${palette.ringBg}" stroke="${palette.stroke}" stroke-width="1.5"/>`);
        svg.push(`<circle cx="${cx}" cy="${cy}" r="${rZodiacInner}" fill="${palette.bg}" stroke="${palette.transitRing}" stroke-width="1.4"/>`);
        svg.push(`<circle cx="${cx}" cy="${cy}" r="${rTransitRing - 16}" fill="${palette.bg}" stroke="${palette.strokeSoft}" stroke-width="1"/>`);
        svg.push(`<circle cx="${cx}" cy="${cy}" r="${rAspectRing}" fill="${palette.innerBg}" stroke="${palette.strokeSoft}" stroke-width="1"/>`);

        for (let i = 0; i < 12; i++) {
            const signIdx = (ascSignIndex + i) % 12;
            const startLon = signIdx * 30;
            const midLon = startLon + 15;
            const radStart = lonToAngleRad(startLon, baseSignDeg);
            const radMid = lonToAngleRad(midLon, baseSignDeg);

            const p1 = polarToXY(cx, cy, rOuter, radStart);
            const p2 = polarToXY(cx, cy, rAspectRing, radStart);
            svg.push(`<line x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}" stroke="${palette.stroke}" stroke-width="${[0, 3, 6, 9].includes(i) ? 1.3 : 0.65}"/>`);

            const posGlyph = polarToXY(cx, cy, (rOuter + rZodiacInner) / 2, radMid);
            svg.push(
                `<text x="${posGlyph.x.toFixed(1)}" y="${posGlyph.y.toFixed(1)}" fill="${palette.elemColors[signIdx % 4]}" font-size="14" font-weight="600" text-anchor="middle" dominant-baseline="central"><title>${SIGN_INFO[signIdx].name}</title>${SIGN_INFO[signIdx].glyph}</text>`
            );

            const posHouse = polarToXY(cx, cy, rAspectRing + 11, radMid);
            svg.push(
                `<text x="${posHouse.x.toFixed(1)}" y="${posHouse.y.toFixed(1)}" fill="${palette.muted}" font-size="9.5" font-weight="600" text-anchor="middle" dominant-baseline="central">${i + 1}</text>`
            );
        }

        for (const tp of Object.values(transitChart.planetas)) {
            for (const np of Object.values(natalChart.planetas)) {
                let diff = Math.abs(tp.lon - np.lon);
                if (diff > 180) diff = 360 - diff;
                const maxOrb = MOIETIES[tp.nome] + MOIETIES[np.nome];
                for (const asp of ASPECT_DEFS) {
                    const orb = Math.abs(diff - asp.angle);
                    if (orb <= maxOrb && asp.angle !== 0) {
                        const a1 = polarToXY(cx, cy, rAspectRing - 2, lonToAngleRad(tp.lon, baseSignDeg));
                        const a2 = polarToXY(cx, cy, rAspectRing - 2, lonToAngleRad(np.lon, baseSignDeg));
                        const color = theme === "dark" ? asp.dark : asp.light;
                        svg.push(
                            `<line x1="${a1.x.toFixed(1)}" y1="${a1.y.toFixed(1)}" x2="${a2.x.toFixed(1)}" y2="${a2.y.toFixed(1)}" stroke="${color}" stroke-width="1.1" stroke-opacity="0.72" ${asp.dash ? `stroke-dasharray="${asp.dash}"` : ""}><title>Trânsito ${tp.nome} ${asp.name} ${np.nome} natal (${orb.toFixed(1)}°)</title></line>`
                        );
                        break;
                    }
                }
            }
        }

        const natalBodies = spreadBodies(
            Object.values(natalChart.planetas).map((p) => ({
                key: p.nome,
                label: `Natal · ${p.nome} (${p.formatado})`,
                lon: p.lon
            })),
            8
        );

        for (const b of natalBodies) {
            const meta = PLANET_META[b.key];
            const color = theme === "dark" ? meta.dark : meta.light;
            const pt = polarToXY(cx, cy, rNatalRing, lonToAngleRad(b.displayLon, baseSignDeg));
            svg.push(
                `<text x="${pt.x.toFixed(1)}" y="${pt.y.toFixed(1)}" fill="${color}" font-size="13" font-weight="700" text-anchor="middle" dominant-baseline="central"><title>${b.label}</title>${meta.glyph}</text>`
            );
        }

        const transitBodies = spreadBodies(
            Object.values(transitChart.planetas).map((p) => ({
                key: p.nome,
                label: `Trânsito · ${p.nome} (${p.formatado})`,
                lon: p.lon
            })),
            8.5
        );

        for (const b of transitBodies) {
            const meta = PLANET_META[b.key];
            const color = theme === "dark" ? meta.dark : meta.light;
            const pt = polarToXY(cx, cy, rTransitRing, lonToAngleRad(b.displayLon, baseSignDeg));
            svg.push(`<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="10.5" fill="${palette.innerBg}" stroke="${color}" stroke-width="1.2"/>`);
            svg.push(
                `<text x="${pt.x.toFixed(1)}" y="${pt.y.toFixed(1)}" fill="${color}" font-size="12" font-weight="700" text-anchor="middle" dominant-baseline="central"><title>${b.label}</title>${meta.glyph}</text>`
            );
        }

        svg.push("</svg>");
        svg.push(`<p class="muted" style="text-align:center; margin-top:6px; font-size:0.75rem;">Anel interno: <strong>Mapa Natal</strong> · Anel externo (círculos): <strong>Trânsito</strong></p>`);
        return svg.join("");
    }

    /* ==========================================================================
       RODA EM TEMPO REAL DAS 28 MANSÕES LUNARES ÁRABES (ESTILO CLÁSSICO JANUS)
       ========================================================================== */
    const MANSION_NAMES_WHEEL = [
        "Al Sharatain", "Al Butain", "Al Thurayya", "Al Dabaran",
        "Al Hak'ah", "Al Han'ah", "Al Dhira", "Al Nathrah",
        "Al Tarf", "Al Jabbah", "Al Zubrah", "Al Sarfah",
        "Al Awwa", "Al Simak", "Al Ghafr", "Al Jubana",
        "Iklil al Jabhah", "Al Kalb", "Al Shaula", "Al Na'am",
        "Al Baldah", "Al Sa'd al Dhabih", "Al Sa'd al Bula", "Al Sa'd al Su'ud",
        "Al Sa'd al Ahbiyah", "Al Fargh al Mukdim", "Al Fargh al Thani", "Al Batn al Hut"
    ];

    const SIGN_RING_COLORS_LIGHT = [
        "#f7b2a8", "#f7cfa8", "#f7e7a8", "#e8f0a8", "#c2ebaa", "#a6e6b8",
        "#a6e6d8", "#a8dcf5", "#a8c7f7", "#b8b8f7", "#d8b4f7", "#f5b4d9"
    ];
    const SIGN_RING_COLORS_DARK = [
        "#5c2c2c", "#5c3f28", "#5c5024", "#485226", "#2b5230", "#224f3c",
        "#214d4a", "#234459", "#273b5e", "#343461", "#492f5e", "#592b48"
    ];

    function buildLunarMansionsWheelSVG(data, options = {}) {
        const isDark = (options.theme || "dark") !== "light";
        const size = options.size || 560;
        const cx = size / 2;
        const cy = size / 2;
        const R = size * 0.445;

        const rOuter = R;
        const rSignIn = R * 0.89;
        const rPlanet = R * 0.77;
        const rNumOut = R * 0.65;
        const rNumIn = R * 0.56;
        const rHub = R * 0.055;

        const pal = isDark
            ? {
                bg: "#111928",
                ringBg: "#192438",
                mansionNumBg: "#1f2e47",
                activeFill: "rgba(235, 196, 102, 0.28)",
                activeNumBg: "rgba(235, 196, 102, 0.45)",
                stroke: "rgba(226, 178, 86, 0.50)",
                strokeSoft: "rgba(226, 178, 86, 0.24)",
                text: "#f0ebe0",
                muted: "#a9b7cf",
                accent: "#ebd089",
                signColors: SIGN_RING_COLORS_DARK
            }
            : {
                bg: "#fdfaf2",
                ringBg: "#f9f3e3",
                mansionNumBg: "#e7eef9",
                activeFill: "rgba(218, 165, 52, 0.28)",
                activeNumBg: "rgba(218, 165, 52, 0.48)",
                stroke: "#5c4a2a",
                strokeSoft: "rgba(92, 74, 42, 0.35)",
                text: "#1d1812",
                muted: "#5e503d",
                accent: "#8f6114",
                signColors: SIGN_RING_COLORS_LIGHT
            };

        const ascLon = norm360(data?.angulos?.asc?.lon ?? 0);
        const mcLon = norm360(data?.angulos?.mc?.lon ?? norm360(ascLon + 270));
        const dscLon = norm360(ascLon + 180);
        const icLon = norm360(mcLon + 180);
        const activeMansionNum = Number(data?.mansao?.numero || 1);

        // Converte longitude eclíptica para ângulo SVG (ASC sempre às 9h = 180°, sentido anti-horário)
        const lonToRad = (lon) => ((180 - norm360(lon - ascLon)) * Math.PI) / 180;
        const ptAt = (r, lon) => polarToXY(cx, cy, r, lonToRad(lon));

        const arcSector = (r1, r2, lonStart, lonEnd) => {
            const p1 = ptAt(r2, lonStart);
            const p2 = ptAt(r2, lonEnd);
            const p3 = ptAt(r1, lonEnd);
            const p4 = ptAt(r1, lonStart);
            return `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} A ${r2.toFixed(1)} ${r2.toFixed(1)} 0 0 0 ${p2.x.toFixed(1)} ${p2.y.toFixed(1)} L ${p3.x.toFixed(1)} ${p3.y.toFixed(1)} A ${r1.toFixed(1)} ${r1.toFixed(1)} 0 0 1 ${p4.x.toFixed(1)} ${p4.y.toFixed(1)} Z`;
        };

        const svg = [
            `<svg viewBox="0 0 ${size} ${size}" style="width:100%; max-width:${size}px; height:auto; display:block; margin:0 auto;" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Roda das 28 Mansões Lunares Árabes">`,
            `<circle cx="${cx}" cy="${cy}" r="${rOuter}" fill="${pal.ringBg}" stroke="${pal.stroke}" stroke-width="1.4" />`
        ];

        // 1. Anel externo colorido dos 12 Signos Zodiacais + traços de grau
        for (let s = 0; s < 12; s++) {
            const l1 = s * 30;
            const l2 = (s + 1) * 30;
            svg.push(`<path d="${arcSector(rSignIn, rOuter, l1, l2)}" fill="${pal.signColors[s]}" stroke="${pal.stroke}" stroke-width="0.9" />`);
            const mid = ptAt((rSignIn + rOuter) / 2, l1 + 15);
            svg.push(`<text x="${mid.x.toFixed(1)}" y="${mid.y.toFixed(1)}" fill="${pal.text}" font-size="13" font-weight="700" text-anchor="middle" dominant-baseline="central">${SIGN_INFO[s].glyph}</text>`);

            // Ticks de 5° e 10°
            for (let g = 5; g < 30; g += 5) {
                const tickLen = g % 10 === 0 ? 7 : 4;
                const a = ptAt(rSignIn, l1 + g);
                const b = ptAt(rSignIn + tickLen, l1 + g);
                svg.push(`<line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" stroke="${pal.stroke}" stroke-width="0.7" opacity="0.65" />`);
            }
        }

        // 2. As 28 Mansões Lunares (faixas de 12°51'25.7" a partir de 0° Áries)
        const spanM = 360 / 28;
        for (let i = 0; i < 28; i++) {
            const num = i + 1;
            const mStart = i * spanM;
            const mEnd = (i + 1) * spanM;
            const isAtiva = num === activeMansionNum;

            // Fundo do setor da mansão (do centro até o anel de signos se ativa)
            if (isAtiva) {
                svg.push(`<path d="${arcSector(rHub, rSignIn, mStart, mEnd)}" fill="${pal.activeFill}" />`);
            }
            // Anel dos números 1–28
            svg.push(`<path d="${arcSector(rNumIn, rNumOut, mStart, mEnd)}" fill="${isAtiva ? pal.activeNumBg : pal.mansionNumBg}" stroke="${pal.stroke}" stroke-width="0.75" />`);

            // Linha radial divisória da mansão (do miolo até rSignIn)
            const pInner = ptAt(rHub, mStart);
            const pOuter = ptAt(rSignIn, mStart);
            svg.push(`<line x1="${pInner.x.toFixed(1)}" y1="${pInner.y.toFixed(1)}" x2="${pOuter.x.toFixed(1)}" y2="${pOuter.y.toFixed(1)}" stroke="${pal.strokeSoft}" stroke-width="${isAtiva ? "1.2" : "0.7"}" />`);

            // Número da Mansão (1–28)
            const mMidLon = mStart + spanM / 2;
            const pNum = ptAt((rNumIn + rNumOut) / 2, mMidLon);
            svg.push(`<text x="${pNum.x.toFixed(1)}" y="${pNum.y.toFixed(1)}" fill="${isAtiva ? pal.accent : pal.text}" font-size="${isAtiva ? "11.5" : "10"}" font-weight="${isAtiva ? "800" : "600"}" text-anchor="middle" dominant-baseline="central">${num}</text>`);

            // Nome árabe radial dentro do círculo central
            const rad = lonToRad(mMidLon);
            let degRot = (rad * 180) / Math.PI;
            let anchor = "end";
            let rLabel = rNumIn - 7;
            if (degRot > 90 || degRot < -90) {
                degRot += 180;
                anchor = "start";
            }
            const pLbl = ptAt(rLabel, mMidLon);
            svg.push(`<text x="${pLbl.x.toFixed(1)}" y="${pLbl.y.toFixed(1)}" transform="rotate(${degRot.toFixed(1)} ${pLbl.x.toFixed(1)} ${pLbl.y.toFixed(1)})" fill="${isAtiva ? pal.accent : pal.text}" font-size="${isAtiva ? "9.2" : "8.3"}" font-weight="${isAtiva ? "700" : "500"}" text-anchor="${anchor}" dominant-baseline="central">${escapeXml(MANSION_NAMES_WHEEL[i])}</text>`);
        }

        // Círculos estruturais limpos
        svg.push(`<circle cx="${cx}" cy="${cy}" r="${rSignIn}" fill="none" stroke="${pal.stroke}" stroke-width="1.2" />`);
        svg.push(`<circle cx="${cx}" cy="${cy}" r="${rNumOut}" fill="none" stroke="${pal.stroke}" stroke-width="1.0" />`);
        svg.push(`<circle cx="${cx}" cy="${cy}" r="${rNumIn}" fill="none" stroke="${pal.stroke}" stroke-width="1.0" />`);

        // 3. Eixos dos Ângulos (ASC, DSC, MC, IC) no anel externo
        const angleDefs = [
            { label: "ASC", lon: ascLon, color: "#c0392b" },
            { label: "DSC", lon: dscLon, color: "#2980b9" },
            { label: "MC", lon: mcLon, color: "#8e44ad" },
            { label: "IC", lon: icLon, color: "#8e44ad" }
        ];
        for (const a of angleDefs) {
            const pA = ptAt(rSignIn, a.lon);
            const pB = ptAt(rOuter + 12, a.lon);
            const pTxt = ptAt(rOuter + 21, a.lon);
            svg.push(`<line x1="${pA.x.toFixed(1)}" y1="${pA.y.toFixed(1)}" x2="${pB.x.toFixed(1)}" y2="${pB.y.toFixed(1)}" stroke="${a.color}" stroke-width="1.8" />`);
            svg.push(`<text x="${pTxt.x.toFixed(1)}" y="${pTxt.y.toFixed(1)}" fill="${a.color}" font-size="9.5" font-weight="800" text-anchor="middle" dominant-baseline="central">${a.label}</text>`);
        }

        // 4. Planetas clássicos, Nodos e Fortuna no anel intermediário
        const bodies = [];
        const planetas = data?.planetas || {};
        for (const [nome, p] of Object.entries(planetas)) {
            if (p && p.lon !== undefined) {
                const meta = PLANET_META[nome] || { glyph: nome[0], dark: pal.text, light: pal.text };
                bodies.push({
                    nome,
                    lon: norm360(p.lon),
                    glyph: meta.glyph,
                    color: nome === "Lua" ? pal.accent : (isDark ? (meta.dark || pal.text) : (meta.light || pal.text)),
                    isMoon: nome === "Lua",
                    label: `${nome}: ${p.formatado || fmtDM(p.lon)}${p.retrograde ? " ℞" : ""}`
                });
            }
        }
        if (data?.angulos?.nodoNorte?.lon !== undefined) {
            bodies.push({ nome: "Nodo Norte", lon: norm360(data.angulos.nodoNorte.lon), glyph: "☊", color: pal.muted, label: `Nodo Norte: ${data.angulos.nodoNorte.formatado || ""}` });
            bodies.push({ nome: "Nodo Sul", lon: norm360(data.angulos.nodoSul?.lon ?? (data.angulos.nodoNorte.lon + 180)), glyph: "☋", color: pal.muted, label: "Nodo Sul" });
        }
        if (data?.fortuna?.lon !== undefined) {
            bodies.push({ nome: "Fortuna", lon: norm360(data.fortuna.lon), glyph: "⊗", color: pal.accent, label: `Fortuna: ${data.fortuna.formatado || ""}` });
        }

        const spread = spreadBodies(bodies, 9);
        for (const b of spread) {
            const pTick1 = ptAt(rSignIn, b.lon);
            const pTick2 = ptAt(rSignIn - 6, b.lon);
            svg.push(`<line x1="${pTick1.x.toFixed(1)}" y1="${pTick1.y.toFixed(1)}" x2="${pTick2.x.toFixed(1)}" y2="${pTick2.y.toFixed(1)}" stroke="${b.color}" stroke-width="${b.isMoon ? "2.0" : "1.1"}" />`);

            const pPos = ptAt(rPlanet, b.displayLon);
            if (b.isMoon) {
                svg.push(`<circle cx="${pPos.x.toFixed(1)}" cy="${pPos.y.toFixed(1)}" r="11.5" fill="${pal.activeNumBg}" stroke="${pal.accent}" stroke-width="1.6" />`);
            }
            svg.push(`<text x="${pPos.x.toFixed(1)}" y="${pPos.y.toFixed(1)}" fill="${b.color}" font-size="${b.isMoon ? "15" : "13"}" font-weight="800" text-anchor="middle" dominant-baseline="central"><title>${escapeXml(b.label)}</title>${b.glyph}</text>`);
        }

        // Hub central
        svg.push(`<circle cx="${cx}" cy="${cy}" r="${rHub}" fill="${pal.bg}" stroke="${pal.stroke}" stroke-width="1.2" />`);
        svg.push(`<circle cx="${cx}" cy="${cy}" r="3" fill="${pal.accent}" />`);
        svg.push("</svg>");
        return svg.join("");
    }

    const api = {
        buildWholeSignDiagramSVG,
        buildChartWheelSVG: buildWholeSignDiagramSVG,
        buildBiWheelSVG,
        buildLunarMansionsWheelSVG,
        computeClassicalAspects
    };

    if (typeof module !== "undefined" && module.exports) {
        module.exports = api;
    }
    global.ChartWheel = api;
})(typeof window !== "undefined" ? window : global);