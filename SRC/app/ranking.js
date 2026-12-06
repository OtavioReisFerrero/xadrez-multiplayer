// Tela de ranking: 4 jogadores acima, o jogador autenticado e 4 abaixo.
import { useCallback, useState } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { arcade } from '../components/arcade';
import { useAuth } from '../lib/AuthContext';
import { getRankingWindow } from '../lib/userService';

export default function RankingScreen() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      setData(await getRankingWindow(user.uid));
    } catch (e) {
      setError(e.message);
    }
  }, [user.uid]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  if (!data && !error) return <ActivityIndicator style={{ marginTop: 40 }} size="large" color={arcade.neon} />;

  return (
    <View style={styles.container}>
      {data?.me && (
        <Text style={styles.summary}>
          Você está em <Text style={styles.bold}>{data.me.position}º</Text> de {data.total} jogadores com{' '}
          <Text style={styles.bold}>{data.me.score}</Text> pontos
        </Text>
      )}
      {error && <Text style={styles.error}>{error}</Text>}
      <View style={[styles.row, styles.header]}>
        <Text style={[styles.pos, styles.headerText]}>#</Text>
        <Text style={[styles.name, styles.headerText]}>Jogador</Text>
        <Text style={[styles.score, styles.headerText]}>Pontos</Text>
      </View>
      <FlatList
        data={data?.rows ?? []}
        keyExtractor={(u) => u.id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={async () => {
              setRefreshing(true);
              await load();
              setRefreshing(false);
            }}
          />
        }
        renderItem={({ item }) => {
          const me = item.id === user.uid;
          return (
            <View style={[styles.row, me && styles.meRow]}>
              <Text style={[styles.pos, me && styles.meText]}>{medal(item.position)}</Text>
              <Text style={[styles.name, me && styles.meText]} numberOfLines={1}>
                {item.name}
                {me ? ' (você)' : ''}
              </Text>
              <Text style={[styles.score, me && styles.meText]}>{item.score}</Text>
            </View>
          );
        }}
      />
    </View>
  );
}

const medal = (p) => ({ 1: '🥇', 2: '🥈', 3: '🥉' })[p] ?? `${p}º`;

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: arcade.bg },
  summary: { textAlign: 'center', fontSize: 15, color: arcade.text, marginBottom: 14 },
  bold: { fontWeight: '900', color: arcade.neon },
  error: { color: arcade.red, textAlign: 'center', marginBottom: 10 },
  header: { backgroundColor: arcade.panel2, borderTopLeftRadius: 10, borderTopRightRadius: 10 },
  headerText: { color: arcade.yellow, fontWeight: '900', fontFamily: arcade.mono },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 12,
    backgroundColor: arcade.panel,
    borderBottomWidth: 1,
    borderBottomColor: arcade.panel2,
  },
  meRow: { backgroundColor: arcade.neon },
  meText: { fontWeight: '900', color: '#111' },
  pos: { width: 50, fontSize: 16, color: arcade.text, fontFamily: arcade.mono },
  name: { flex: 1, fontSize: 16, color: arcade.text },
  score: { width: 70, textAlign: 'right', fontSize: 16, fontWeight: '900', color: arcade.text, fontFamily: arcade.mono },
});
