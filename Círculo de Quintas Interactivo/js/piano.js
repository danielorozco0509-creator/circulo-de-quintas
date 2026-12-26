/**
 * VISUALIZADOR DE PIANO (C3 = 48 a C5 = 72)
 */
function renderPianoKeyboard(startMidi = 48, endMidi = 72) {
    const container = document.getElementById('pianoKeyboard');
    if (!container) return;
    container.innerHTML = '';

    const whiteNotes = [];
    for (let m = startMidi; m <= endMidi; m++) {
        if (!BLACK_SEMITONES.has(mod12(m))) whiteNotes.push(m);
    }

    const whiteWidthPercent = 100 / whiteNotes.length;

    // 1. Teclas blancas
    whiteNotes.forEach(midi => {
        const key = document.createElement('div');
        key.className = 'piano-white';
        key.dataset.midi = midi;
        key.title = `${NOTE_NAMES_ES[mod12(midi)]} (${NOTE_NAMES_EN[mod12(midi)]})`;
        key.innerHTML = `<span>${NOTE_NAMES_EN[mod12(midi)]}</span>`;
        key.addEventListener('click', () => playSingleNote(midi));
        container.appendChild(key);
    });

    // 2. Teclas negras
    let whiteIndex = 0;
    for (let m = startMidi; m <= endMidi; m++) {
        if (!BLACK_SEMITONES.has(mod12(m))) {
            whiteIndex++;
        } else {
            const key = document.createElement('div');
            key.className = 'piano-black';
            key.dataset.midi = m;
            const blackWidth = whiteWidthPercent * 0.62;
            key.style.width = `${blackWidth}%`;
            key.style.left = `${whiteIndex * whiteWidthPercent - blackWidth / 2}%`;
            key.title = `${NOTE_NAMES_ES[mod12(m)]} (${NOTE_NAMES_EN[mod12(m)]})`;
            key.innerHTML = `<span>${NOTE_NAMES_EN[mod12(m)]}</span>`;
            key.addEventListener('click', (e) => {
                e.stopPropagation();
                playSingleNote(m);
            });
            container.appendChild(key);
        }
    }
}

function highlightPianoKeys(midiNotes) {
    const keys = document.querySelectorAll('#pianoKeyboard [data-midi]');
    keys.forEach(k => k.classList.remove('piano-key-active', 'piano-key-bass'));

    if (!midiNotes || midiNotes.length === 0) return;
    const sorted = [...midiNotes].sort((a, b) => a - b);
    const bassMidi = sorted[0];

    sorted.forEach(midi => {
        const el = document.querySelector(`#pianoKeyboard [data-midi="${midi}"]`);
        if (el) {
            el.classList.add(midi === bassMidi ? 'piano-key-bass' : 'piano-key-active');
        }
    });
}

function updateVoicingInfoBox(voicing) {
    const box = document.getElementById('voicingInfoBox');
    if (!box) return;
    box.classList.remove('hidden');
    document.getElementById('voicingInvLabel').textContent = voicing.invLabel;
    document.getElementById('voicingSlashBadge').textContent = voicing.slashSymbol;
    document.getElementById('voicingNotesText').textContent =
        `${voicing.notesEs.join(' - ')}  |  ${voicing.notesEn.join(' - ')}`;
    highlightPianoKeys(voicing.notes);
}
