import React, { useState, useEffect, useRef } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  Alert,
  Animated,
  Dimensions 
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import SoundManager from './components/SoundManager';
import GameButton from './components/GameButton';
import GameStats from './components/GameStats';
import styles from './styles';

const { width, height } = Dimensions.get('window');

const COLORS = [
  { id: 0, color: '#FF4444', activeColor: '#FF8888', name: 'Vermelho' },
  { id: 1, color: '#44FF44', activeColor: '#88FF88', name: 'Verde' },
  { id: 2, color: '#4444FF', activeColor: '#8888FF', name: 'Azul' },
  { id: 3, color: '#FFFF44', activeColor: '#FFFF88', name: 'Amarelo' }
];

export default function App() {
  const [sequence, setSequence] = useState([]);
  const [playerSequence, setPlayerSequence] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPlayerTurn, setIsPlayerTurn] = useState(false);
  const [score, setScore] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [activeButton, setActiveButton] = useState(null);
  
  // Animações para os botões
  const buttonAnimations = useRef(COLORS.map(() => new Animated.Value(1))).current;

  // Inicializa o sistema de som
  useEffect(() => {
    initializeGame();
    return () => {
      SoundManager.cleanup();
    };
  }, []);

  const initializeGame = async () => {
    await SoundManager.initialize();
  };

  // Função para tocar som
  const playSound = async (colorId) => {
    await SoundManager.playSound(colorId);
  };

  // Inicia um novo jogo
  const startGame = () => {
    const initialSequence = [];
    setSequence(initialSequence);
    setPlayerSequence([]);
    setScore(0);
    setGameStarted(true);
    setIsPlaying(false);
    setIsPlayerTurn(false);
    
    // Usando setTimeout para aguardar um momento antes de iniciar
    setTimeout(() => {
      addToSequence(initialSequence);
    }, 1000);
  };

  // Adiciona um novo elemento à sequência
  const addToSequence = (currentSequence = sequence) => {
    const newColor = Math.floor(Math.random() * 4);
    const newSequence = [...currentSequence, newColor];
    setSequence(newSequence);
    
    // Aguarda um momento antes de mostrar a sequência
    setTimeout(() => {
      showSequence(newSequence);
    }, 500);
  };

  // Mostra a sequência para o jogador
  const showSequence = (sequenceToShow) => {
    setIsPlaying(true);
    setIsPlayerTurn(false);
    setPlayerSequence([]);
    
    sequenceToShow.forEach((colorId, index) => {
      // Usando setTimeout para criar intervalos entre as cores
      setTimeout(() => {
        activateButton(colorId);
        
        // Se é o último item da sequência, permite o jogador jogar
        if (index === sequenceToShow.length - 1) {
          setTimeout(() => {
            setIsPlaying(false);
            setIsPlayerTurn(true);
          }, 800);
        }
      }, (index + 1) * 800); // Intervalo de 800ms entre cada cor
    });
  };

  // Ativa um botão (visual e sonoro)
  const activateButton = (colorId) => {
    setActiveButton(colorId);
    playSound(colorId);
    
    // Animação do botão
    Animated.sequence([
      Animated.timing(buttonAnimations[colorId], {
        toValue: 0.9,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(buttonAnimations[colorId], {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    // Remove o destaque após um tempo
    setTimeout(() => {
      setActiveButton(null);
    }, 400);
  };

  // Manipula o toque do jogador
  const handlePlayerPress = (colorId) => {
    if (!isPlayerTurn || isPlaying) return;

    activateButton(colorId);
    
    const newPlayerSequence = [...playerSequence, colorId];
    setPlayerSequence(newPlayerSequence);

    // Verifica se a cor está correta
    if (colorId !== sequence[newPlayerSequence.length - 1]) {
      // Jogador errou
      gameOver();
      return;
    }

    // Verifica se completou a sequência
    if (newPlayerSequence.length === sequence.length) {
      // Sequência completada corretamente
      setScore(score + 1);
      setIsPlayerTurn(false);
      
      // Usando setTimeout para aguardar antes da próxima rodada
      setTimeout(() => {
        addToSequence(sequence);
      }, 1000);
    }
  };

  // Fim de jogo
  const gameOver = () => {
    setGameStarted(false);
    setIsPlaying(false);
    setIsPlayerTurn(false);
    
    Alert.alert(
      'Game Over!',
      `Sua pontuação foi: ${score}\nVocê conseguiu repetir ${score} sequência${score !== 1 ? 's' : ''}!`,
      [
        { text: 'Jogar Novamente', onPress: startGame },
        { text: 'OK', style: 'cancel' }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      <View style={styles.header}>
        <Text style={styles.title}>GENIUS</Text>
        <Text style={styles.subtitle}>Jogo de Memória</Text>
        {gameStarted && (
          <Text style={styles.score}>Pontuação: {score}</Text>
        )}
      </View>

      <View style={styles.gameBoard}>
        <View style={styles.row}>
          {COLORS.slice(0, 2).map((color) => (
            <GameButton
              key={color.id}
              color={color.color}
              activeColor={color.activeColor}
              isActive={activeButton === color.id}
              onPress={() => handlePlayerPress(color.id)}
              disabled={!isPlayerTurn}
              animation={buttonAnimations[color.id]}
              size={width * 0.35}
            />
          ))}
        </View>
        
        <View style={styles.row}>
          {COLORS.slice(2, 4).map((color) => (
            <GameButton
              key={color.id}
              color={color.color}
              activeColor={color.activeColor}
              isActive={activeButton === color.id}
              onPress={() => handlePlayerPress(color.id)}
              disabled={!isPlayerTurn}
              animation={buttonAnimations[color.id]}
              size={width * 0.35}
            />
          ))}
        </View>
      </View>

      <View style={styles.controls}>
        {!gameStarted ? (
          <TouchableOpacity style={styles.startButton} onPress={startGame}>
            <Text style={styles.startButtonText}>INICIAR JOGO</Text>
          </TouchableOpacity>
        ) : (
          <GameStats 
            score={score}
            level={Math.floor(score / 3) + 1}
            isPlaying={isPlaying}
            isPlayerTurn={isPlayerTurn}
          />
        )}
      </View>

      <View style={styles.instructions}>
        <Text style={styles.instructionText}>
          Memorize a sequência de cores e repita-a corretamente
        </Text>
        <Text style={styles.instructionText}>
          🔊 Cada cor tem seu próprio som característico
        </Text>
      </View>
    </View>
  );
}