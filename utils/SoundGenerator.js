// Este arquivo demonstra como criar sons sintéticos usando dados de áudio
// Para o jogo Genius, vamos criar 4 tons diferentes

const createTone = (frequency, duration = 0.3, sampleRate = 44100) => {
  const samples = Math.floor(sampleRate * duration);
  const buffer = new ArrayBuffer(samples * 2); // 16-bit
  const view = new DataView(buffer);
  
  for (let i = 0; i < samples; i++) {
    const sample = Math.sin(2 * Math.PI * frequency * i / sampleRate) * 0.3;
    const intSample = Math.max(-32767, Math.min(32767, sample * 32767));
    view.setInt16(i * 2, intSample, true);
  }
  
  return buffer;
};

// Exportar tons para cada cor
export const SOUND_FREQUENCIES = {
  0: 523, // C5 - Vermelho
  1: 659, // E5 - Verde  
  2: 784, // G5 - Azul
  3: 880, // A5 - Amarelo
};

export const createGameSounds = () => {
  return {
    0: createTone(523, 0.3), // Vermelho
    1: createTone(659, 0.3), // Verde
    2: createTone(784, 0.3), // Azul
    3: createTone(880, 0.3), // Amarelo
  };
};