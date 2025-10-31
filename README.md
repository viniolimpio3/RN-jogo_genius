# Jogo Genius - React Native

Um jogo de memória clássico implementado em React Native usando Expo, com foco no estudo de **timers** (setTimeout) conforme solicitado.

## 🎮 Sobre o Jogo

O Genius é um jogo de memória onde o computador apresenta uma sequência de cores e o jogador deve repetir a sequência corretamente. A cada rodada, uma nova cor é adicionada à sequência, tornando o jogo progressivamente mais difícil.

## ⏱️ Uso de Timers (setTimeout)

Este projeto demonstra o uso extensivo de `setTimeout` para controlar:

- **Intervalos entre cores**: 800ms entre cada cor na sequência
- **Duração do feedback visual**: 400ms para destacar botões
- **Transições entre turnos**: 1000ms para aguardar entre rodadas
- **Início do jogo**: 1000ms de delay inicial
- **Preparação de sequências**: 500ms antes de mostrar nova sequência

### Exemplos de setTimeout no código:

```javascript
// Aguarda antes de iniciar o jogo
setTimeout(() => {
  addToSequence();
}, 1000);

// Intervalos entre cores na sequência
sequenceToShow.forEach((colorId, index) => {
  setTimeout(() => {
    activateButton(colorId);
  }, (index + 1) * 800); // 800ms entre cada cor
});

// Feedback visual dos botões
setTimeout(() => {
  setActiveButton(null);
}, 400);
```

## 🔊 Sistema de Sons

O jogo está preparado para reproduzir sons diferentes para cada cor:

- **Vermelho**: C5 (523Hz)
- **Verde**: E5 (659Hz)  
- **Azul**: G5 (784Hz)
- **Amarelo**: A5 (880Hz)

### Como Adicionar Sons Reais

1. Adicione arquivos de som na pasta `assets/sounds/`:
   ```
   assets/sounds/
   ├── red.mp3
   ├── green.mp3
   ├── blue.mp3
   └── yellow.mp3
   ```

2. Modifique o `SoundManager.js` para carregar os arquivos:
   ```javascript
   // Exemplo de como carregar sons reais
   this.sounds[0] = new Audio.Sound();
   await this.sounds[0].loadAsync(require('../assets/sounds/red.mp3'));
   ```

3. Para tocar os sons:
   ```javascript
   await this.sounds[colorId].replayAsync();
   ```

## 🚀 Como Executar

1. Instale as dependências:
   ```bash
   npm install
   ```

2. Execute o projeto:
   ```bash
   npm start
   ```

3. Use o Expo Go no seu dispositivo ou emulador para testar.

## 📱 Funcionalidades

- ✅ 4 botões coloridos (Vermelho, Verde, Azul, Amarelo)
- ✅ Sequências aleatórias geradas pelo computador
- ✅ Sistema de pontuação
- ✅ Animações visuais com feedback
- ✅ Controle de timers com setTimeout
- ✅ Interface responsiva
- ✅ Game Over com opção de reiniciar
- ✅ Sistema de sons (preparado para arquivos reais)

## 🎯 Conceitos React Native Demonstrados

- **useState**: Gerenciamento de estado do jogo
- **useEffect**: Carregamento inicial e cleanup
- **useRef**: Animações e referências persistentes
- **setTimeout**: Controle de timers e intervalos
- **Animated API**: Animações dos botões
- **TouchableOpacity**: Interação do usuário
- **Dimensions**: Layout responsivo
- **Audio (expo-av)**: Sistema de sons

## 🏗️ Estrutura do Projeto

```
├── App.js                 # Componente principal do jogo
├── components/
│   └── SoundManager.js    # Gerenciador de sons
├── assets/
│   └── sounds/           # Pasta para arquivos de áudio
└── package.json          # Dependências do projeto
```

## 🎨 Design

O jogo possui um tema escuro moderno com:
- Fundo gradient escuro
- Botões coloridos com sombras
- Animações suaves
- Typography clara e legível
- Layout responsivo para diferentes tamanhos de tela

## 📚 Aprendizados - Timers no React Native

Este projeto é ideal para estudar:
1. **setTimeout**: Como criar delays e intervalos
2. **Cleanup**: Limpar timers para evitar memory leaks
3. **Estado assíncrono**: Gerenciar estado com operações temporais
4. **UX temporal**: Como timing afeta a experiência do usuário
5. **Animações coordenadas**: Sincronizar animações com timers