/**
 * MOTOR DE AUDIO (Web Audio API)
 */
let audioCtx = null;
let isMuted = false;

function initAudio() {
    if (!audioCtx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
}

function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
}

function playSingleNote(midi, duration = 0.7) {
    if (isMuted) return;
    initAudio();
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(midiToFreq(midi), now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.05);
}

function playChordSound(index, type, duration = 1.6, customNotes = null) {
    if (isMuted) return;
    initAudio();

    const now = audioCtx.currentTime;
    const triad = customNotes || getVoicingData(index, type, inversionMode).notes;
    const notes = [...triad, triad[0] + 12];

    const masterGain = audioCtx.createGain();
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, now);
    filter.frequency.exponentialRampToValueAtTime(600, now + duration);

    masterGain.connect(filter);
    filter.connect(audioCtx.destination);

    const peakGain = 0.22 / notes.length;
    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.linearRampToValueAtTime(peakGain * notes.length, now + 0.04);
    masterGain.gain.exponentialRampToValueAtTime(peakGain * notes.length * 0.65, now + 0.25);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    notes.forEach((midi, i) => {
        const osc = audioCtx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(midiToFreq(midi), now);

        const startOffset = i * 0.012;
        osc.connect(masterGain);
        osc.start(now + startOffset);
        osc.stop(now + duration + 0.1);

        const subOsc = audioCtx.createOscillator();
        const subGain = audioCtx.createGain();
        subOsc.type = 'sine';
        subOsc.frequency.setValueAtTime(midiToFreq(midi + 12), now);
        subGain.gain.setValueAtTime(0.15, now);
        subOsc.connect(subGain);
        subGain.connect(masterGain);
        subOsc.start(now + startOffset);
        subOsc.stop(now + duration + 0.1);
    });
}

