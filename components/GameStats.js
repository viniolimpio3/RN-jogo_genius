import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const GameStats = ({ score, level, isPlaying, isPlayerTurn }) => {
  const getMensagemStatus = () => {
    if (isPlaying) {
      return "Observe a sequência...";
    } else if (isPlayerTurn) {
      return "Sua vez! Repita a sequência";
    } else if (score > 0) {
      return "Preparando próxima sequência...";
    } else {
      return "Pressione INICIAR JOGO para começar";
    }
  };

  const getLevelDificuldade = () => {
    if (score <= 3) return "Fácil";
    if (score <= 7) return "Médio";
    if (score <= 12) return "Difícil";
    return "Expert";
  };

  return (
    <View style={styles.container}>
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Pontuação</Text>
          <Text style={styles.statValue}>{score}</Text>
        </View>
        
        {score > 0 && (
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Nível</Text>
            <Text style={styles.statValue}>{getLevelDificuldade()}</Text>
          </View>
        )}
        
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Sequência</Text>
          <Text style={styles.statValue}>{score + 1}</Text>
        </View>
      </View>
      
      <Text style={styles.statusText}>
        {getMensagemStatus()}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginVertical: 10,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 10,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statLabel: {
    color: '#888888',
    fontSize: 12,
    marginBottom: 2,
  },
  statValue: {
    color: '#00ff88',
    fontSize: 18,
    fontWeight: 'bold',
  },
  statusText: {
    color: '#ffffff',
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '500',
    minHeight: 20,
  },
});

export default GameStats;