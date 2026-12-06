// Lobby multiplayer: cria partidas, entra em partidas abertas e lista as N
// partidas do jogador, indicando em quais é a vez dele.
import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, colors } from '../components/ui';
import { useAuth } from '../lib/AuthContext';
import {
  createGame,
  joinGame,
  subscribeOpenGames,
  subscribeMyGames,
  colorOf,
  applyResultToMyStats,
} from '../lib/gameService';

export default function LobbyScreen() {
  const router = useRouter();
  const { user, profile } = useAuth();
  const [tab, setTab] = useState('mine');
  const [openGames, setOpenGames] = useState([]);
  const [myGames, setMyGames] = useState([]);
  const [creating, setCreating] = useState(false);
  const myName = profile?.name ?? user.displayName ?? 'Jogador';

  useEffect(() => subscribeOpenGames(user.uid, setOpenGames), [user.uid]);
  useEffect(
    () =>
      subscribeMyGames(user.uid, (games) => {
        setMyGames(games.filter((g) => g.status !== 'cancelled'));
        // Contabiliza resultados de partidas que terminaram enquanto estava fora.
        games
          .filter((g) => g.status === 'finished' && !g.statsApplied?.[user.uid])
          .forEach((g) => applyResultToMyStats(g.id, user.uid).catch(() => {}));
      }),
    [user.uid]
  );

  async function handleCreate() {
    setCreating(true);
    try {
      const ref = await createGame(user, myName);
      router.push(`/match/${ref.id}`);
    } catch (e) {
      Alert.alert('Erro', e.message);
    } finally {
      setCreating(false);
    }
  }

  async function handleJoin(game) {
    try {
      await joinGame(game.id, user, myName);
      router.push(`/match/${game.id}`);
    } catch (e) {
      Alert.alert('Não foi possível entrar', e.message);
    }
  }

  const active = myGames.filter((g) => g.status !== 'finished');
  const myTurnCount = active.filter((g) => g.status === 'active' && g.turn === colorOf(g, user.uid)).length;
  const data = tab === 'mine' ? myGames : openGames;

  return (
    <View style={styles.container}>
      <Button title="+ Criar nova partida" onPress={handleCreate} loading={creating} />

      <View style={styles.tabs}>
        <Tab label={`Minhas partidas${myTurnCount ? ` (${myTurnCount} sua vez)` : ''}`} active={tab === 'mine'} onPress={() => setTab('mine')} />
        <Tab label={`Abertas (${openGames.length})`} active={tab === 'open'} onPress={() => setTab('open')} />
      </View>

      <FlatList
        data={data}
        keyExtractor={(g) => g.id}
        contentContainerStyle={{ gap: 10, paddingBottom: 24 }}
        ListEmptyComponent={
          <Text style={styles.empty}>
            {tab === 'mine'
              ? 'Você ainda não tem partidas. Crie uma ou entre em uma partida aberta.'
              : 'Nenhuma partida aberta no momento. Crie uma e aguarde um adversário!'}
          </Text>
        }
        renderItem={({ item }) =>
          tab === 'mine' ? (
            <MyGameItem game={item} uid={user.uid} onPress={() => router.push(`/match/${item.id}`)} />
          ) : (
            <Pressable style={styles.item} onPress={() => handleJoin(item)}>
              <View style={{ flex: 1 }}>
                <Text style={styles.itemTitle}>{item.whiteName}</Text>
                <Text style={styles.itemSub}>Aguardando adversário — você jogará de pretas</Text>
              </View>
              <Text style={styles.join}>Entrar ›</Text>
            </Pressable>
          )
        }
      />
    </View>
  );
}

function MyGameItem({ game, uid, onPress }) {
  const color = colorOf(game, uid);
  const opponent = color === 'w' ? game.blackName : game.whiteName;
  let status;
  let badge = null;
  if (game.status === 'waiting') status = 'Aguardando adversário…';
  else if (game.status === 'active') {
    const mine = game.turn === color;
    status = mine ? 'Sua vez de jogar!' : `Vez de ${opponent}`;
    if (mine) badge = 'SUA VEZ';
  } else {
    status =
      game.result === 'draw' ? 'Empate' : game.winnerId === uid ? 'Você venceu 🏆' : 'Você perdeu';
  }
  return (
    <Pressable style={[styles.item, badge && { borderColor: colors.accent, borderWidth: 2 }]} onPress={onPress}>
      <View style={{ flex: 1 }}>
        <Text style={styles.itemTitle}>
          {color === 'w' ? '♔' : '♚'} vs {opponent ?? '—'}
        </Text>
        <Text style={styles.itemSub}>
          {status} · {game.moves?.length ?? 0} lances
        </Text>
      </View>
      {badge && <Text style={styles.badge}>{badge}</Text>}
    </Pressable>
  );
}

function Tab({ label, active, onPress }) {
  return (
    <Pressable onPress={onPress} style={[styles.tab, active && styles.tabActive]}>
      <Text style={[styles.tabText, active && { color: '#fff' }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 14 },
  tabs: { flexDirection: 'row', gap: 8 },
  tab: { flex: 1, padding: 10, borderRadius: 8, borderWidth: 1, borderColor: colors.primary, alignItems: 'center' },
  tabActive: { backgroundColor: colors.primary },
  tabText: { fontWeight: '700', color: colors.primary, fontSize: 13, textAlign: 'center' },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  itemTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  itemSub: { fontSize: 13, color: colors.muted, marginTop: 2 },
  join: { color: colors.primary, fontWeight: '800' },
  badge: {
    backgroundColor: colors.accent,
    color: colors.text,
    fontWeight: '800',
    fontSize: 11,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    overflow: 'hidden',
  },
  empty: { textAlign: 'center', color: colors.muted, marginTop: 30, paddingHorizontal: 20 },
});
