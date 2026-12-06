// Tela inicial (menu) do usuário autenticado.
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Card, colors } from '../components/ui';
import { useAuth } from '../lib/AuthContext';
import { logout } from '../lib/userService';

export default function HomeScreen() {
  const router = useRouter();
  const { user, profile } = useAuth();

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Card>
        <Text style={styles.hello}>Olá, {profile?.name ?? user?.displayName ?? 'jogador'}!</Text>
        <View style={styles.stats}>
          <Stat label="Pontos" value={profile?.score ?? 0} highlight />
          <Stat label="Vitórias" value={profile?.wins ?? 0} />
          <Stat label="Empates" value={profile?.draws ?? 0} />
          <Stat label="Derrotas" value={profile?.losses ?? 0} />
        </View>
      </Card>

      <Button title="🎮  Central de Jogos (escolher jogo)" variant="accent" onPress={() => router.push('/games')} style={{ minHeight: 64 }} />
      <Button title="♟  Jogar contra o computador" onPress={() => router.push('/single')} />
      <Button title="⚔  Multiplayer (contra jogadores)" onPress={() => router.push('/lobby')} />
      <Button title="🏆  Ranking" variant="outline" onPress={() => router.push('/ranking')} />
      <Button title="Sair" variant="danger" onPress={logout} style={{ marginTop: 24 }} />
    </ScrollView>
  );
}

function Stat({ label, value, highlight }) {
  return (
    <View style={styles.stat}>
      <Text style={[styles.statValue, highlight && { color: colors.accent }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 14 },
  hello: { fontSize: 22, fontWeight: '800', color: colors.primary },
  stats: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 },
  stat: { alignItems: 'center', flex: 1 },
  statValue: { fontSize: 24, fontWeight: '800', color: colors.text },
  statLabel: { fontSize: 12, color: colors.muted },
});
