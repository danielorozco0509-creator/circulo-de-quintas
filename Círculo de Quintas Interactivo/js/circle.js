/**
 * RENDERIZADO E INTERACCIÓN DEL CÍRCULO DE QUINTAS SVG
 */
function polarToCartesian(r, angleDeg) {
    const rad = (angleDeg - 90) * Math.PI / 180;
    return { x: r * Math.cos(rad), y: r * Math.sin(rad) };
}

function describeArcSegment(rInner, rOuter, startAngle, endAngle) {
    const p1 = polarToCartesian(rOuter, startAngle);
    const p2 = polarToCartesian(rOuter, endAngle);
    const p3 = polarToCartesian(rInner, endAngle);
    const p4 = polarToCartesian(rInner, startAngle);
    const largeArc = endAngle - startAngle > 180 ? 1 : 0;

    return [
        `M ${p1.x} ${p1.y}`,
        `A ${rOuter} ${rOuter} 0 ${largeArc} 1 ${p2.x} ${p2.y}`,
        `L ${p3.x} ${p3.y}`,
        `A ${rInner} ${rInner} 0 ${largeArc} 0 ${p4.x} ${p4.y}`,
        'Z'
    ].join(' ');
}

function renderCircle() {
    const wedgesLayer = document.getElementById('wedgesLayer');
    const labelsLayer = document.getElementById('labelsLayer');
    if (!wedgesLayer || !labelsLayer) return;

    wedgesLayer.innerHTML = '';
    labelsLayer.innerHTML = '';

    const step = 30;
    const scaleMap = new Map();
    if (scaleEnabled) {
        getScaleChords(scaleRootIndex, scaleMode).forEach(sc => {
            scaleMap.set(`${sc.index}-${sc.type}`, sc.roman);
        });
    }

    const recsMap = new Map();
    if (selectedChord) {
        getRecommendations(selectedChord.index, selectedChord.type).forEach(rec => {
            recsMap.set(`${rec.index}-${rec.type}`, rec.kind);
        });
    }

    CIRCLE_DATA.forEach((item, i) => {
        const startAngle = i * step - step / 2;
        const endAngle = startAngle + step;
        const midAngle = i * step;

        ['maj', 'min'].forEach(type => {
            const isMaj = type === 'maj';
            const rIn = isMaj ? 160 : 84;
            const rOut = isMaj ? 245 : 156;
            const key = `${i}-${type}`;
            const isSelected = selectedChord && selectedChord.index === i && selectedChord.type === type;
            const recKind = recsMap.get(key);
            const inScale = scaleMap.has(key);

            let fill = isMaj ? '#182235' : '#111927';
            let stroke = '#24324d';
            let cls = 'chord-wedge';

            if (inScale) {
                fill = isMaj ? '#0c4a6e' : '#082f49';
                stroke = '#0284c7';
            }
            if (recKind === 'safe') {
                fill = '#065f46';
                stroke = '#10b981';
                cls += ' glow-safe';
            } else if (recKind === 'color') {
                fill = '#581c87';
                stroke = '#a855f7';
                cls += ' glow-color';
            }
            if (isSelected) {
                fill = '#d97706';
                stroke = '#fbbf24';
                cls += ' glow-selected';
            }

            const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            path.setAttribute('d', describeArcSegment(rIn, rOut, startAngle + 0.8, endAngle - 0.8));
            path.setAttribute('fill', fill);
            path.setAttribute('stroke', stroke);
            path.setAttribute('stroke-width', isSelected ? '2.5' : '1.5');
            path.setAttribute('class', cls);
            path.addEventListener('click', () => handleChordClick(i, type));
            wedgesLayer.appendChild(path);

            const labelPos = polarToCartesian((rIn + rOut) / 2, midAngle);
            const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            text.setAttribute('x', labelPos.x);
            text.setAttribute('y', labelPos.y + 5);
            text.setAttribute('text-anchor', 'middle');
            text.setAttribute('fill', isSelected ? '#090d16' : (inScale || recKind ? '#f8fafc' : '#94a3b8'));
            text.setAttribute('font-size', isMaj ? '16' : '13');
            text.setAttribute('font-weight', isSelected ? '800' : '600');
            text.setAttribute('font-family', 'Inter, sans-serif');
            text.textContent = isMaj ? item.maj : item.min;
            labelsLayer.appendChild(text);
        });
    });
}

function handleChordClick(index, type, addToProg = true) {
    selectedChord = { index, type };
    const voicing = getVoicingData(index, type, inversionMode);
    lastVoicingNotes = voicing.notes;

    playChordSound(index, type, 1.5, voicing.notes);
    updateVoicingInfoBox(voicing);

    document.getElementById('centerChordText').textContent = voicing.slashSymbol;
    document.getElementById('centerSubText').textContent = voicing.slashEs;

    document.getElementById('recTitle').textContent = `Acorde: ${voicing.slashSymbol} (${voicing.slashEs})`;
    document.getElementById('recDescription').textContent = 'Sugerencias armónicas para tu siguiente paso. Haz clic en cualquiera para escucharla y añadirla:';

    const recList = document.getElementById('recommendationsList');
    recList.innerHTML = '';
    getRecommendations(index, type).forEach(rec => {
        const target = CIRCLE_DATA[rec.index];
        const sym = rec.type === 'maj' ? target.maj : target.min;
        const badgeCls = rec.kind === 'safe'
            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
            : 'bg-purple-500/15 border-purple-500/40 text-purple-300';

        const btn = document.createElement('button');
        btn.className = 'w-full text-left p-3 rounded-xl bg-studio-800/70 hover:bg-studio-700 border border-slate-700/70 transition-all flex items-center justify-between gap-3 active:scale-[0.99]';
        btn.innerHTML = `
            <div>
                <div class="text-xs font-bold text-white">${rec.title}</div>
                <div class="text-[11px] text-slate-400 mt-0.5">${rec.reason}</div>
            </div>
            <span class="px-2.5 py-1 rounded-lg border text-xs font-bold shrink-0 ${badgeCls}">${sym}</span>
        `;
        btn.addEventListener('click', () => handleChordClick(rec.index, rec.type, true));
        recList.appendChild(btn);
    });

    if (addToProg) {
        addChordToProgression(index, type, voicing);
    }

    renderCircle();
}
