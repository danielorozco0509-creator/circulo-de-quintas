/**
 * INICIALIZACIÓN PRINCIPAL DE LA APLICACIÓN
 */
function renderScaleSummary() {
    const strip = document.getElementById('scaleSummaryStrip');
    if (!strip) return;
    strip.innerHTML = '';
    if (!scaleEnabled) return;

    getScaleChords(scaleRootIndex, scaleMode).forEach(sc => {
        const btn = document.createElement('button');
        btn.className = 'px-2 py-1 rounded-md bg-studio-800 hover:bg-sky-500/20 border border-slate-700 hover:border-sky-500/50 text-[11px] font-semibold text-slate-200 shrink-0 transition-all';
        btn.innerHTML = `<span class="text-sky-400 mr-1">${sc.roman}</span>${sc.label}`;
        btn.addEventListener('click', () => {
            const targetType = sc.type === 'dim' ? 'min' : sc.type;
            handleChordClick(sc.index, targetType, true);
        });
        strip.appendChild(btn);
    });
}

function initScaleControls() {
    const rootSelect = document.getElementById('scaleRootSelect');
    CIRCLE_DATA.forEach((item, idx) => {
        const opt = document.createElement('option');
        opt.value = idx;
        opt.textContent = `${item.maj} (${item.majEs})`;
        rootSelect.appendChild(opt);
    });

    rootSelect.addEventListener('change', (e) => {
        scaleRootIndex = parseInt(e.target.value, 10);
        renderScaleSummary();
        renderCircle();
    });

    const majBtn = document.getElementById('modeMajBtn');
    const minBtn = document.getElementById('modeMinBtn');
    majBtn.addEventListener('click', () => {
        scaleMode = 'maj';
        majBtn.className = 'px-2.5 py-1 rounded-md text-xs font-semibold transition-all bg-sky-500 text-slate-950 shadow';
        minBtn.className = 'px-2.5 py-1 rounded-md text-xs font-semibold transition-all text-slate-300 hover:text-white';
        renderScaleSummary();
        renderCircle();
    });
    minBtn.addEventListener('click', () => {
        scaleMode = 'min';
        minBtn.className = 'px-2.5 py-1 rounded-md text-xs font-semibold transition-all bg-sky-500 text-slate-950 shadow';
        majBtn.className = 'px-2.5 py-1 rounded-md text-xs font-semibold transition-all text-slate-300 hover:text-white';
        renderScaleSummary();
        renderCircle();
    });

    document.getElementById('toggleScaleBtn').addEventListener('click', () => {
        scaleEnabled = !scaleEnabled;
        document.getElementById('scaleToggleText').textContent = scaleEnabled ? 'Mostrar escala' : 'Modo libre';
        document.getElementById('scaleToggleDot').className = scaleEnabled
            ? 'w-2 h-2 rounded-full bg-sky-400 shadow shadow-sky-400/50'
            : 'w-2 h-2 rounded-full bg-slate-500';
        renderScaleSummary();
        renderCircle();
    });

    document.getElementById('inversionSelect').addEventListener('change', (e) => {
        inversionMode = e.target.value;
        if (selectedChord) {
            handleChordClick(selectedChord.index, selectedChord.type, false);
        }
    });

    document.getElementById('muteBtn').addEventListener('click', () => {
        isMuted = !isMuted;
        document.getElementById('iconSoundOn').classList.toggle('hidden', isMuted);
        document.getElementById('iconSoundOff').classList.toggle('hidden', !isMuted);
        document.getElementById('muteText').textContent = isMuted ? 'Silencio' : 'Sonido ON';
    });

    document.getElementById('playProgBtn').addEventListener('click', playProgression);
    document.getElementById('stopProgBtn').addEventListener('click', stopProgression);
    document.getElementById('undoProgBtn').addEventListener('click', () => {
        progression.pop();
        renderProgression();
    });
    document.getElementById('clearProgBtn').addEventListener('click', () => {
        stopProgression();
        progression = [];
        renderProgression();
    });

    renderScaleSummary();
}

window.addEventListener('load', () => {
    initScaleControls();
    renderPianoKeyboard();
    renderCircle();

    // Registrar Service Worker para PWA instalable y offline
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('./sw.js')
            .then(() => console.log('PWA: Service Worker registrado correctamente'))
            .catch((err) => console.warn('PWA: Error al registrar Service Worker', err));
    }
});
