/**
 * DATOS Y TEORÍA MUSICAL DEL CÍRCULO DE QUINTAS
 */
const CIRCLE_DATA = [
    { maj: 'C',  min: 'Am',  majEs: 'Do',    minEs: 'La menor',   dim: 'B°',  dimMidi: 47, rootMidi: 48, minRootMidi: 45 },
    { maj: 'G',  min: 'Em',  majEs: 'Sol',   minEs: 'Mi menor',   dim: 'F#°', dimMidi: 54, rootMidi: 55, minRootMidi: 52 },
    { maj: 'D',  min: 'Bm',  majEs: 'Re',    minEs: 'Si menor',   dim: 'C#°', dimMidi: 49, rootMidi: 50, minRootMidi: 47 },
    { maj: 'A',  min: 'F#m', majEs: 'La',    minEs: 'Fa# menor',  dim: 'G#°', dimMidi: 56, rootMidi: 45, minRootMidi: 54 },
    { maj: 'E',  min: 'C#m', majEs: 'Mi',    minEs: 'Do# menor',  dim: 'D#°', dimMidi: 51, rootMidi: 52, minRootMidi: 49 },
    { maj: 'B',  min: 'G#m', majEs: 'Si',    minEs: 'Sol# menor', dim: 'A#°', dimMidi: 46, rootMidi: 47, minRootMidi: 56 },
    { maj: 'F#', min: 'D#m', majEs: 'Fa#',   minEs: 'Re# menor',  dim: 'E#°', dimMidi: 53, rootMidi: 54, minRootMidi: 51 },
    { maj: 'Db', min: 'Bbm', majEs: 'Reb',   minEs: 'Sib menor',  dim: 'C°',  dimMidi: 48, rootMidi: 49, minRootMidi: 46 },
    { maj: 'Ab', min: 'Fm',  majEs: 'Lab',   minEs: 'Fa menor',   dim: 'G°',  dimMidi: 55, rootMidi: 56, minRootMidi: 53 },
    { maj: 'Eb', min: 'Cm',  majEs: 'Mib',   minEs: 'Do menor',   dim: 'D°',  dimMidi: 50, rootMidi: 51, minRootMidi: 48 },
    { maj: 'Bb', min: 'Gm',  majEs: 'Sib',   minEs: 'Sol menor',  dim: 'A°',  dimMidi: 45, rootMidi: 46, minRootMidi: 55 },
    { maj: 'F',  min: 'Dm',  majEs: 'Fa',    minEs: 'Re menor',   dim: 'E°',  dimMidi: 52, rootMidi: 53, minRootMidi: 50 }
];

const NOTE_NAMES_EN = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
const NOTE_NAMES_ES = ['Do', 'Reb', 'Re', 'Mib', 'Mi', 'Fa', 'Fa#', 'Sol', 'Lab', 'La', 'Sib', 'Si'];
const BLACK_SEMITONES = new Set([1, 3, 6, 8, 10]);

// Estado global compartido
let selectedChord = null;
let scaleEnabled = true;
let scaleRootIndex = 0;
let scaleMode = 'maj';
let inversionMode = '0';
let lastVoicingNotes = null;

function mod12(n) {
    return ((n % 12) + 12) % 12;
}

function getVoicingData(index, type, requestedInv = inversionMode) {
    const item = CIRCLE_DATA[index];
    let root = item.rootMidi;
    let intervals = [0, 4, 7];
    let baseSymbol = item.maj;
    let baseEs = item.majEs;

    if (type === 'min') {
        root = item.minRootMidi;
        intervals = [0, 3, 7];
        baseSymbol = item.min;
        baseEs = item.minEs;
    } else if (type === 'dim') {
        root = item.dimMidi;
        intervals = [0, 3, 6];
        baseSymbol = item.dim;
        baseEs = `${item.dim} dism.`;
    }

    const candidates = [0, 1, 2].map(inv => {
        let notes = intervals.map(iv => root + iv);
        for (let k = 0; k < inv; k++) {
            notes[k] += 12;
        }
        notes.sort((a, b) => a - b);

        const avg = (notes[0] + notes[1] + notes[2]) / 3;
        if (avg > 62) notes = notes.map(n => n - 12);
        if (avg < 48) notes = notes.map(n => n + 12);

        return { inv, notes };
    });

    let chosen = candidates[0];
    if (requestedInv === 'auto') {
        if (lastVoicingNotes && lastVoicingNotes.length === 3) {
            let minDist = Infinity;
            candidates.forEach(c => {
                const dist = Math.abs(c.notes[0] - lastVoicingNotes[0]) +
                             Math.abs(c.notes[1] - lastVoicingNotes[1]) +
                             Math.abs(c.notes[2] - lastVoicingNotes[2]);
                if (dist < minDist) {
                    minDist = dist;
                    chosen = c;
                }
            });
        }
    } else {
        const invIdx = parseInt(requestedInv, 10) || 0;
        chosen = candidates[Math.max(0, Math.min(2, invIdx))];
    }

    const notesEn = chosen.notes.map(n => NOTE_NAMES_EN[mod12(n)]);
    const notesEs = chosen.notes.map(n => NOTE_NAMES_ES[mod12(n)]);
    const invLabels = ['Fundamental', '1ª Inversión', '2ª Inversión'];

    return {
        inv: chosen.inv,
        invLabel: requestedInv === 'auto' ? `Auto → ${invLabels[chosen.inv]}` : invLabels[chosen.inv],
        shortInv: chosen.inv === 0 ? '' : `${chosen.inv}ª`,
        notes: chosen.notes,
        notesEn,
        notesEs,
        slashSymbol: chosen.inv === 0 ? baseSymbol : `${baseSymbol}/${notesEn[0]}`,
        slashEs: chosen.inv === 0 ? baseEs : `${baseEs} / ${notesEs[0]}`
    };
}

function getScaleChords(rootIdx, mode) {
    const r = mod12(rootIdx);
    if (mode === 'maj') {
        return [
            { index: r,            type: 'maj', roman: 'I',    label: CIRCLE_DATA[r].maj },
            { index: mod12(r + 2), type: 'min', roman: 'ii',   label: CIRCLE_DATA[mod12(r + 2)].min },
            { index: mod12(r + 1), type: 'min', roman: 'iii',  label: CIRCLE_DATA[mod12(r + 1)].min },
            { index: mod12(r - 1), type: 'maj', roman: 'IV',   label: CIRCLE_DATA[mod12(r - 1)].maj },
            { index: mod12(r + 1), type: 'maj', roman: 'V',    label: CIRCLE_DATA[mod12(r + 1)].maj },
            { index: r,            type: 'min', roman: 'vi',   label: CIRCLE_DATA[r].min },
            { index: mod12(r + 5), type: 'dim', roman: 'vii°', label: CIRCLE_DATA[mod12(r + 5)].dim }
        ];
    } else {
        return [
            { index: r,            type: 'min', roman: 'i',    label: CIRCLE_DATA[r].min },
            { index: mod12(r - 1), type: 'min', roman: 'iv',   label: CIRCLE_DATA[mod12(r - 1)].min },
            { index: mod12(r + 1), type: 'min', roman: 'v',    label: CIRCLE_DATA[mod12(r + 1)].min },
            { index: r,            type: 'maj', roman: 'III',  label: CIRCLE_DATA[r].maj },
            { index: mod12(r - 1), type: 'maj', roman: 'VI',   label: CIRCLE_DATA[mod12(r - 1)].maj },
            { index: mod12(r - 2), type: 'maj', roman: 'VII',  label: CIRCLE_DATA[mod12(r - 2)].maj }
        ];
    }
}

function getRecommendations(index, type) {
    const left = mod12(index - 1);
    const right = mod12(index + 1);
    const left2 = mod12(index - 2);

    if (type === 'maj') {
        return [
            { index: left,  type: 'maj', kind: 'safe',  title: 'Subdominante (IV)',    reason: 'Crea apertura y movimiento natural hacia adelante.' },
            { index: right, type: 'maj', kind: 'safe',  title: 'Dominante (V)',       reason: 'Genera tensión clásica que pide volver a casa.' },
            { index: index, type: 'min', kind: 'safe',  title: 'Relativo menor (vi)', reason: 'Comparte 2 notas; añade un toque emotivo sin salir de tono.' },
            { index: left,  type: 'min', kind: 'color', title: 'Supertónica (ii)',    reason: 'Excelente puente jazz/pop antes del acorde V.' },
            { index: right, type: 'min', kind: 'color', title: 'Mediante (iii)',      reason: 'Brinda color melancólico y suave transición.' }
        ];
    } else {
        return [
            { index: left,  type: 'min', kind: 'safe',  title: 'Subdominante (iv)',   reason: 'Profundiza la atmósfera menor con naturalidad.' },
            { index: right, type: 'min', kind: 'safe',  title: 'Dominante menor (v)', reason: 'Resuelve suavemente de regreso a tu acorde.' },
            { index: index, type: 'maj', kind: 'safe',  title: 'Relativo mayor (III)',reason: 'Ilumina la progresión manteniendo la tonalidad.' },
            { index: right, type: 'maj', kind: 'color', title: 'Dominante mayor (V)', reason: 'Tensión intensa y dramática que resuelve directo a la tónica.' },
            { index: left2, type: 'maj', kind: 'color', title: 'Subtónica (VII)',     reason: 'Sonido épico y moderno muy usado en rock y bandas sonoras.' }
        ];
    }
}
