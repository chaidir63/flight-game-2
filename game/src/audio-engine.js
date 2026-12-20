// Audio engine creates the prop, wind, and splash sounds with WebAudio.
export function createAudioEngine() {
  let audioContext = null;
  let engineOscillator = null;
  let engineGain = null;
  let windOscillator = null;

  function createEngineVoice() {
    engineOscillator = audioContext.createOscillator();
    engineGain = audioContext.createGain();
    engineOscillator.type = 'sawtooth';
    engineOscillator.frequency.value = 78;
    engineGain.gain.value = 0.018;
    engineOscillator.connect(engineGain).connect(audioContext.destination);
    engineOscillator.start();
  }

  function createWindVoice() {
    const windGain = audioContext.createGain();
    windOscillator = audioContext.createOscillator();
    windOscillator.type = 'triangle';
    windOscillator.frequency.value = 42;
    windGain.gain.value = 0.008;
    windOscillator.connect(windGain).connect(audioContext.destination);
    windOscillator.start();
  }

  function start() {
    if (audioContext) {
      return;
    }
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    audioContext = new AudioContextClass();
    createEngineVoice();
    createWindVoice();
  }

  function update(plane) {
    if (!audioContext) {
      return;
    }
    const now = audioContext.currentTime;
    engineOscillator.frequency.setTargetAtTime(64 + plane.throttle * 65, now, 0.12);
    engineGain.gain.setTargetAtTime(0.012 + plane.throttle * 0.023, now, 0.12);
    windOscillator.frequency.setTargetAtTime(35 + plane.speed * 0.22, now, 0.2);
  }

  function splash() {
    if (!audioContext) {
      return;
    }
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const now = audioContext.currentTime;
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(170, now);
    oscillator.frequency.exponentialRampToValueAtTime(38, now + 0.32);
    gain.gain.setValueAtTime(0.13, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    oscillator.connect(gain).connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(now + 0.36);
  }

  return { start, update, splash };
}
