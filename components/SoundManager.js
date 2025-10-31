import { useAudioPlayer, setAudioModeAsync } from 'expo-audio';

class SoundManager {
  constructor() {
    this.sounds = {};
    this.isLoaded = false;
    this.audioPlayers = {};
  }

  async initialize() {
    try {
      // Configurar modo de áudio
      await setAudioModeAsync({
        playsInSilentMode: true,
      });

      // Criar sons sintéticos como data URIs
      await this.createSoundURIs();

      this.isLoaded = true;
      console.log('SoundManager inicializado com expo-audio');
    } catch (error) {
      console.error('Erro ao inicializar SoundManager:', error);
      this.isLoaded = true; // Permitir funcionamento sem som
    }
  }

  async createSoundURIs() {
    // Configurações dos sons para cada cor
    const soundConfigs = {
      0: { frequency: 523, name: 'C5' }, // Vermelho
      1: { frequency: 659, name: 'E5' }, // Verde
      2: { frequency: 784, name: 'G5' }, // Azul
      3: { frequency: 880, name: 'A5' }, // Amarelo
    };

    // Criar data URIs dos tons sintéticos
    for (let colorId = 0; colorId < 4; colorId++) {
      try {
        const config = soundConfigs[colorId];
        const audioUri = this.generateToneDataUri(config.frequency, 300);
        
        this.sounds[colorId] = {
          ...config,
          uri: audioUri
        };
        
        console.log(`Som ${config.name} criado para cor ${colorId}`);
      } catch (error) {
        console.warn(`Erro ao criar som ${colorId}:`, error);
        this.sounds[colorId] = null;
      }
    }
  }

  generateToneDataUri(frequency, duration) {
    // Gera um data URI com um tom sintético WAV
    const sampleRate = 44100;
    const samples = Math.floor(sampleRate * duration / 1000);
    
    // Header WAV simples + dados PCM
    const buffer = new ArrayBuffer(44 + samples * 2);
    const view = new DataView(buffer);
    
    // Header WAV
    const writeString = (offset, string) => {
      for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i));
      }
    };
    
    writeString(0, 'RIFF');
    view.setUint32(4, 36 + samples * 2, true);
    writeString(8, 'WAVE');
    writeString(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeString(36, 'data');
    view.setUint32(40, samples * 2, true);
    
    // Gerar dados de áudio (tom sintético)
    for (let i = 0; i < samples; i++) {
      const sample = Math.sin(2 * Math.PI * frequency * i / sampleRate) * 0.3;
      const intSample = Math.max(-32767, Math.min(32767, sample * 32767));
      view.setInt16(44 + i * 2, intSample, true);
    }
    
    // Converter para base64
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    
    return `data:audio/wav;base64,${btoa(binary)}`;
  }



  async playSound(colorId) {
    if (!this.isLoaded) {
      console.warn('SoundManager não foi inicializado');
      return;
    }

    try {
      const sound = this.sounds[colorId];
      if (sound) {
        console.log(`🔊 Tocando som ${sound.name} (${sound.frequency}Hz) para cor ${colorId}`);
        
        // Tentar expo-audio primeiro, mas usar Web Audio como principal
        if (sound.uri) {
          try {
            await this.playAudioFromUri(sound.uri, colorId);
            return;
          } catch (expoError) {
            console.log(`Expo-audio falhou, usando Web Audio: ${expoError.message}`);
          }
        }
        
        // Usar Web Audio API (mais confiável)
        await this.playWebAudioFallback(colorId);
      } else {
        throw new Error('Som não disponível');
      }
    } catch (error) {
      console.warn(`Erro geral ao tocar som ${colorId}:`, error.message);
    }
  }

  async playAudioFromUri(uri, colorId) {
    try {
      // Tentar usar expo-audio primeiro
      const { createAudioPlayer } = await import('expo-audio');
      
      // Criar um novo player para este som se não existir
      if (!this.audioPlayers[colorId]) {
        this.audioPlayers[colorId] = createAudioPlayer({ uri });
      }

      const player = this.audioPlayers[colorId];
      
      // Resetar posição e tocar
      await player.seekTo(0);
      await player.play();
      
      console.log(`Som expo-audio tocado para cor ${colorId}`);
    } catch (error) {
      console.warn(`Erro no createAudioPlayer ${colorId}:`, error);
      throw error;
    }
  }

  async playWebAudioFallback(colorId) {
    try {
      if (typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)) {
        const frequencies = [523, 659, 784, 880];
        const frequency = frequencies[colorId];
        
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        
        // Verificar se o contexto precisa ser retomado (política de autoplay)
        if (audioContext.state === 'suspended') {
          await audioContext.resume();
        }

        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.value = frequency;
        oscillator.type = 'sine';

        // Envelope suave
        gainNode.gain.setValueAtTime(0, audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.4, audioContext.currentTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.3);
        
        console.log(`🔄 Fallback Web Audio: ${frequency}Hz para cor ${colorId}`);
        
        // Cleanup
        setTimeout(() => {
          try {
            audioContext.close();
          } catch (e) {
            // Ignore cleanup errors
          }
        }, 400);
        
      } else {
        console.log(`🔇 Nenhuma API de áudio disponível para cor ${colorId}`);
      }
    } catch (error) {
      console.log(`Erro no fallback Web Audio: ${error.message}`);
    }
  }

  async cleanup() {
    try {
      // Limpar players de áudio
      for (let colorId = 0; colorId < 4; colorId++) {
        const player = this.audioPlayers[colorId];
        if (player) {
          try {
            await player.remove();
          } catch (cleanupError) {
            console.warn(`Erro ao limpar player ${colorId}:`, cleanupError);
          }
        }
      }
      
      this.audioPlayers = {};
      this.sounds = {};
      this.isLoaded = false;
      console.log('SoundManager limpo (expo-audio)');
    } catch (error) {
      console.error('Erro ao limpar SoundManager:', error);
    }
  }
}

export default new SoundManager();