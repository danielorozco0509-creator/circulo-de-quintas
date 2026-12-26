/**
 * CONSTRUCTOR Y REPRODUCTOR DE PROGRESIÓN
 */
let progression = [];
let isPlayingSequence = false;
let sequenceTimers = [];

function addChordToProgression(index, type, voicing) {
    progression.push({
        index,
        type,
        label: voicing.slashSymbol,
        es: voicing.slashEs,
        notes: voicing.notes
    });
    renderProgression();
}

function renderProgression() {
    const track = document.getElementById('progressionTrack');
    const countEl = document.getElementById('progCount');
    const playBtn = document.getElementById('playProgBtn');
    const stopBtn = document.getElementById('stopProgBtn');
    const undoBtn = document.getElementById('undoProgBtn');
    const clearBtn = document.getElementById('clearProgBtn');

    if (!track) return;

    countEl.textContent = `${progression.length} ${progression.length === 1 ? 'acorde guardado' : 'acordes guardados'}`;
    const hasItems = progression.length > 0;
    playBtn.disabled = !hasItems;
    stopBtn.disabled = !isPlayingSequence;
    undoBtn.disabled = !hasItems;
    clearBtn.disabled = !hasItems;

    track.innerHTML = '';
    if (!hasItems) {
        track.innerHTML = `<span class="text-xs text-slate-500 italic select-none">Los acordes que toques aparecerán aquí en secuencia...</span>`;
        return;
    }

    progression.forEach((ch, idx) => {
        const chip = document.createElement('button');
        chip.id = `prog-chip-${idx}`;
        chip.className = 'px-3 py-1.5 rounded-lg bg-studio-800 hover:bg-studio-700 border border-slate-700 text-xs font-bold text-slate-100 shrink-0 transition-all';
        chip.textContent = ch.label;
        chip.title = ch.es;
        chip.addEventListener('click', () => {
            playChordSound(ch.index, ch.type, 1.3, ch.notes);
            highlightPianoKeys(ch.notes);
        });
        track.appendChild(chip);
    });
    track.scrollLeft = track.scrollWidth;
}

function stopProgression() {
    isPlayingSequence = false;
    sequenceTimers.forEach(t => clearTimeout(t));
    sequenceTimers = [];
    document.querySelectorAll('.playing-chord').forEach(el => el.classList.remove('playing-chord'));
    renderProgression();
}

function playProgression() {
    if (progression.length === 0) return;
    stopProgression();
    isPlayingSequence = true;
    document.getElementById('stopProgBtn').disabled = false;

    const stepMs = 1100;
    progression.forEach((ch, idx) => {
        const t = setTimeout(() => {
            document.querySelectorAll('.playing-chord').forEach(el => el.classList.remove('playing-chord'));
            const chip = document.getElementById(`prog-chip-${idx}`);
            if (chip) chip.classList.add('playing-chord');

            playChordSound(ch.index, ch.type, 1.0, ch.notes);
            highlightPianoKeys(ch.notes);
        }, idx * stepMs);
        sequenceTimers.push(t);
    });

    const endTimer = setTimeout(() => stopProgression(), progression.length * stepMs);
    sequenceTimers.push(endTimer);
}
