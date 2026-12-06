// Tela de ranking: 4 jogadores acima, o jogador autenticado e 4 abaixo.
import { useCallback, useState } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { colors } from '../components/ui';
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

  if (!data && !error) return <ActivityIndicator style={{ marginTop: 40 }} size="large" color={colors.primary} />;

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
  container: { flex: 1, padding: 16 },
  summary: { textAlign: 'center', fontSize: 15, color: colors.text, marginBottom: 14 },
  bold: { fontWeight: '800', color: colors.primary },
  error: { color: colors.danger, textAlign: 'center', marginBottom: 10 },
  header: { backgroundColor: colors.primary, borderTopLeftRadius: 10, borderTopRightRadius: 10 },
  headerText: { color: '#fff', fontWeight: '800' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  meRow: { backgroundColor: colors.accent },
  meText: { fontWeight: '800', color: colors.text },
  pos: { width: 50, fontSize: 16, color: colors.text },
  name: { flex: 1, fontSize: 16, color: colors.text },
  score: { width: 70, textAlign: 'right', fontSize: 16, fontWeight: '700', color: colors.text },
});
