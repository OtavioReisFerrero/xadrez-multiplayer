// Tela de uma partida multiplayer. O tabuleiro é sincronizado em tempo real;
// o jogador só pode mover quando for a vez da sua cor.
import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { Chess } from 'chess.js';
import ChessBoard from '../../components/ChessBoard';
import { Button, colors } from '../../components/ui';
import { useAuth } from '../../lib/AuthContext';
import { subscribeGame, makeMove, resign, colorOf, applyResultToMyStats } from '../../lib/gameService';
import { MULTIPLAYER_POINTS } from '../../lib/userService';

export default function MatchScreen() {
  const { id } = useLocalSearchParams();
  const { user } = useAuth();
  const [game, setGame] = useState(undefined);
  const [sending, setSending] = useState(false);

  useEffect(() => subscribeGame(id, setGame), [id]);

  // Quando a partida termina, contabiliza o resultado na pontuação do jogador.
  useEffect(() => {
    if (game?.status === 'finished' && !game.statsApplied?.[user.uid]) {
      applyResultToMyStats(game.id, user.uid).catch(() => {});
    }
  }, [game?.status, game?.id, user.uid]);

  if (game === undefined) return <ActivityIndicator style={{ marginTop: 40 }} size="large" color={colors.primary} />;
  if (game === null) return <Text style={styles.center}>Partida não encontrada.</Text>;

  const myColor = colorOf(game, user.uid);
  const opponent = myColor === 'w' ? game.blackName : game.whiteName;
  const myName = myColor === 'w' ? game.whiteName : game.blackName;
  const chess = new Chess(game.fen);
  const myTurn = game.status === 'active' && game.turn === myColor;

  async function handleMove(from, to) {
    setSending(true);
    try {
      await makeMove(game.id, user.uid, from, to);
    } catch (e) {
      Alert.alert('Jogada não realizada', e.message);
    } finally {
      setSending(false);
    }
  }

  function handleResign() {
    const waiting = game.status === 'waiting';
    Alert.alert(
      waiting ? 'Cancelar partida' : 'Desistir',
      waiting ? 'Cancelar esta partida aberta?' : 'Deseja realmente desistir? Seu adversário vencerá.',
      [
        { text: 'Voltar', style: 'cancel' },
        { text: waiting ? 'Cancelar partida' : 'Desistir', style: 'destructive', onPress: () => resign(game.id, user.uid) },
      ]
    );
  }

  let status;
  if (game.status === 'waiting') status = 'Aguardando um adversário entrar na partida…';
  else if (game.status === 'cancelled') status = 'Partida cancelada.';
  else if (game.status === 'finished') {
    const how = { checkmate: 'xeque-mate', resign: 'desistência', stalemate: 'afogamento', draw: 'empate' }[game.endReason];
    if (game.result === 'draw') status = `Empate por ${how}.`;
    else if (game.winnerId === user.uid) status = `Você venceu por ${how}! +${MULTIPLAYER_POINTS} pontos`;
    else status = `${opponent} venceu por ${how}.`;
  } else if (myTurn) status = chess.inCheck() ? 'Xeque! Sua vez.' : 'Sua vez de jogar.';
  else status = `Aguardando ${opponent} jogar…`;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: opponent ? `vs ${opponent}` : 'Partida' }} />
      <PlayerTag name={opponent ?? '—'} color={myColor === 'w' ? 'b' : 'w'} active={game.status === 'active' && !myTurn} />
      <ChessBoard
        fen={game.fen}
        orientation={myColor ?? 'w'}
        canMove={myTurn && !sending}
        onMove={handleMove}
        lastMove={game.lastMove}
      />
      <PlayerTag name={`${myName} (você)`} color={myColor} active={myTurn} />

      <Text style={[styles.status, myTurn && { color: colors.primary }]}>{status}</Text>
      <Text style={styles.moves} numberOfLines={3}>
        {(game.moves || []).map((m, i) => (i % 2 === 0 ? `${i / 2 + 1}. ${m}` : m)).join(' ')}
      </Text>

      {(game.status === 'active' || game.status === 'waiting') && (
        <Button
          title={game.status === 'waiting' ? 'Cancelar partida' : 'Desistir'}
          variant="danger"
          onPress={handleResign}
        />
      )}
    </ScrollView>
  );
}

function PlayerTag({ name, color, active }) {
  return (
    <View style={[styles.tag, active && { borderColor: colors.accent, backgroundColor: '#FFF6E5' }]}>
      <Text style={styles.tagText}>
        {color === 'w' ? '♔' : '♚'} {name}
      </Text>
      {active && <Text style={styles.tagTurn}>jogando…</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 12, gap: 10 },
  center: { textAlign: 'center', marginTop: 40, color: colors.muted },
  status: { textAlign: 'center', fontSize: 16, fontWeight: '700', color: colors.text, marginTop: 6 },
  moves: { textAlign: 'center', fontSize: 13, color: colors.muted },
  tag: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: '#fff',
  },
  tagText: { fontSize: 16, fontWeight: '700', color: colors.text },
  tagTurn: { color: colors.accent, fontWeight: '700' },
});
