// Tela de jogo single-player: o usuário enfrenta a IA e pontua ao vencer.
import { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { Chess } from 'chess.js';
import ChessBoard from '../components/ChessBoard';
import { Button, Card, colors } from '../components/ui';
import { findBestMove } from '../lib/chessAI';
import { useAuth } from '../lib/AuthContext';
import { recordAiResult, AI_POINTS } from '../lib/userService';

const LEVELS = [
  { key: 'easy', label: 'Fácil' },
  { key: 'medium', label: 'Médio' },
  { key: 'hard', label: 'Difícil' },
];

export default function SinglePlayerScreen() {
  const { user } = useAuth();
  const [difficulty, setDifficulty] = useState(null);
  const [playerColor, setPlayerColor] = useState('w');
  const [fen, setFen] = useState(new Chess().fen());
  const [lastMove, setLastMove] = useState(null);
  const [thinking, setThinking] = useState(false);
  const [result, setResult] = useState(null); // { text, outcome }
  const chessRef = useRef(new Chess());

  function start(level, color) {
    chessRef.current = new Chess();
    setDifficulty(level);
    setPlayerColor(color);
    setFen(chessRef.current.fen());
    setLastMove(null);
    setResult(null);
  }

  async function finish(outcome, text) {
    setResult({ outcome, text });
    try {
      await recordAiResult(user.uid, outcome, difficulty);
    } catch (e) {
      Alert.alert('Erro ao salvar resultado', e.message);
    }
  }

  function checkEnd() {
    const chess = chessRef.current;
    if (!chess.isGameOver()) return false;
    if (chess.isCheckmate()) {
      const playerWon = chess.turn() !== playerColor;
      finish(
        playerWon ? 'win' : 'loss',
        playerWon ? `Xeque-mate! Você venceu e ganhou ${AI_POINTS[difficulty]} pontos.` : 'Xeque-mate! O computador venceu.'
      );
    } else {
      finish('draw', chess.isStalemate() ? 'Empate por afogamento.' : 'Empate.');
    }
    return true;
  }

  function applyMove(from, to) {
    const move = chessRef.current.move({ from, to, promotion: 'q' });
    setLastMove({ from: move.from, to: move.to });
    setFen(chessRef.current.fen());
    return checkEnd();
  }

  // Vez do computador.
  useEffect(() => {
    if (!difficulty || result) return;
    const chess = chessRef.current;
    if (chess.turn() === playerColor || chess.isGameOver()) return;
    setThinking(true);
    // setTimeout deixa a interface atualizar antes do cálculo da IA.
    const t = setTimeout(() => {
      const best = findBestMove(chess.fen(), difficulty);
      if (best) applyMove(best.from, best.to);
      setThinking(false);
    }, 350);
    return () => clearTimeout(t);
  }, [fen, difficulty, playerColor, result]);

  function resign() {
    Alert.alert('Desistir', 'Deseja realmente abandonar a partida? Conta como derrota.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Desistir', style: 'destructive', onPress: () => finish('loss', 'Você desistiu da partida.') },
    ]);
  }

  if (!difficulty) {
    return (
      <ScrollView contentContainerStyle={styles.container}>
        <Card>
          <Text style={styles.h2}>Escolha a sua cor</Text>
          <View style={styles.row}>
            <Button title="♔ Brancas" variant={playerColor === 'w' ? 'primary' : 'outline'} onPress={() => setPlayerColor('w')} style={{ flex: 1 }} />
            <Button title="♚ Pretas" variant={playerColor === 'b' ? 'primary' : 'outline'} onPress={() => setPlayerColor('b')} style={{ flex: 1 }} />
          </View>
        </Card>
        <Card style={{ gap: 10 }}>
          <Text style={styles.h2}>Escolha a dificuldade</Text>
          {LEVELS.map((l) => (
            <Button key={l.key} title={`${l.label} — vitória vale ${AI_POINTS[l.key]} pts`} variant="accent" onPress={() => start(l.key, playerColor)} />
          ))}
        </Card>
      </ScrollView>
    );
  }

  const chess = chessRef.current;
  const myTurn = chess.turn() === playerColor && !result;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.status}>
        {thinking && <ActivityIndicator color={colors.primary} />}
        <Text style={styles.statusText}>
          {result ? result.text : thinking ? 'Computador pensando…' : chess.inCheck() ? 'Xeque! Sua vez.' : 'Sua vez.'}
        </Text>
      </View>

      <ChessBoard fen={fen} orientation={playerColor} canMove={myTurn && !thinking} onMove={applyMove} lastMove={lastMove} />

      <Text style={styles.moves} numberOfLines={3}>
        {chess.history().map((m, i) => (i % 2 === 0 ? `${i / 2 + 1}. ${m}` : m)).join(' ')}
      </Text>

      {result ? (
        <View style={{ gap: 10 }}>
          <Button title="Jogar novamente" onPress={() => start(difficulty, playerColor)} />
          <Button title="Mudar dificuldade" variant="outline" onPress={() => setDifficulty(null)} />
        </View>
      ) : (
        <Button title="Desistir" variant="danger" onPress={resign} disabled={thinking} />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 12, gap: 14 },
  h2: { fontSize: 18, fontWeight: '800', color: colors.primary, marginBottom: 10 },
  row: { flexDirection: 'row', gap: 10 },
  status: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, minHeight: 28 },
  statusText: { fontSize: 16, fontWeight: '700', color: colors.text, textAlign: 'center' },
  moves: { color: colors.muted, fontSize: 13, textAlign: 'center' },
});
