// Tela inicial do usuário autenticado: console no estilo de emulador onde o
// jogador escolhe qual jogo quer jogar. A "tela" mostra o cartucho selecionado;
// os controles (◀ ▶, START, A) ou um toque no cartucho iniciam o jogo.
import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Alert, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { GAMES } from '../lib/games';
import { arcade } from '../components/arcade';
import { useAuth } from '../lib/AuthContext';
import { logout } from '../lib/userService';

export default function ConsoleScreen() {
  const router = useRouter();
  const { user, profile } = useAuth();
  const [index, setIndex] = useState(0);
  const game = GAMES[index];

  const move = (delta) => setIndex((i) => (i + delta + GAMES.length) % GAMES.length);
  const start = () => router.push(game.route);

  function confirmLogout() {
    if (Platform.OS === 'web') return logout();
    Alert.alert('Sair', 'Deseja sair da sua conta?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: logout },
    ]);
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Jogador */}
      <View style={styles.player}>
        <View style={{ flex: 1 }}>
          <Text style={styles.playerLabel}>PLAYER 1</Text>
          <Text style={styles.playerName} numberOfLines={1}>
            {profile?.name ?? user?.displayName ?? 'Jogador'}
          </Text>
        </View>
        <Stat label="PONTOS" value={profile?.score ?? 0} color={arcade.yellow} />
        <Stat label="VITÓRIAS" value={profile?.wins ?? 0} color={arcade.neon} />
        <Stat label="DERROTAS" value={profile?.losses ?? 0} color={arcade.red} />
      </View>

      {/* Corpo do console */}
      <View style={styles.console}>
        <View style={styles.consoleTop}>
          <View style={styles.led} />
          <Text style={styles.brand}>ARCADE·GAMES</Text>
          <Text style={styles.power}>POWER</Text>
        </View>

        {/* Tela */}
        <View style={[styles.screen, { borderColor: game.color }]}>
          <Text style={styles.screenCounter}>
            {String(index + 1).padStart(2, '0')}/{String(GAMES.length).padStart(2, '0')}
          </Text>
          <Text style={styles.screenEmoji}>{game.emoji}</Text>
          <Text style={[styles.screenTitle, { color: game.color }]}>{game.title.toUpperCase()}</Text>
          <Text style={styles.screenDesc}>{game.desc}</Text>
          <Text style={styles.screenPoints}>VITÓRIA: {game.points} PTS</Text>
          <Text style={styles.blink}>▶ PRESSIONE START</Text>
        </View>

        {/* Controles */}
        <View style={styles.controls}>
          <View style={styles.dpad}>
            <Pad label="◀" onPress={() => move(-1)} />
            <Pad label="▶" onPress={() => move(1)} />
          </View>
          <View style={styles.middle}>
            <Pill label="START" onPress={start} />
            <Pill label="RANKING" onPress={() => router.push('/ranking')} />
          </View>
          <Pressable onPress={start} style={({ pressed }) => [styles.aBtn, pressed && { transform: [{ scale: 0.92 }] }]}>
            <Text style={styles.aText}>A</Text>
          </Pressable>
        </View>
      </View>

      {/* Cartuchos */}
      <Text style={styles.section}>ESCOLHA SEU JOGO</Text>
      <View style={styles.grid}>
        {GAMES.map((g, i) => (
          <Pressable
            key={g.key}
            onPress={() => (i === index ? router.push(g.route) : setIndex(i))}
            onLongPress={() => router.push(g.route)}
            style={({ pressed }) => [
              styles.cart,
              { borderColor: i === index ? g.color : arcade.panel2 },
              pressed && { opacity: 0.7 },
            ]}
          >
            <View style={[styles.cartLabel, { backgroundColor: g.color }]}>
              <Text style={styles.cartEmoji}>{g.emoji}</Text>
            </View>
            <Text style={styles.cartTitle} numberOfLines={1}>
              {g.title}
            </Text>
            <Text style={styles.cartPts}>{g.points} pts</Text>
          </Pressable>
        ))}
      </View>
      <Text style={styles.hint}>Toque em um cartucho para selecionar e toque de novo para jogar.</Text>

      <View style={styles.bottom}>
        <Pressable onPress={() => router.push('/ranking')} style={[styles.bottomBtn, { backgroundColor: arcade.yellow }]}>
          <Text style={[styles.bottomText, { color: '#111' }]}>🏆 RANKING</Text>
        </Pressable>
        <Pressable onPress={confirmLogout} style={[styles.bottomBtn, { backgroundColor: arcade.panel2 }]}>
          <Text style={styles.bottomText}>⏻ SAIR</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

function Stat({ label, value, color }) {
  return (
    <View style={styles.stat}>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function Pad({ label, onPress }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.pad, pressed && { backgroundColor: '#000' }]}>
      <Text style={styles.padText}>{label}</Text>
    </Pressable>
  );
}

function Pill({ label, onPress }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.pill, pressed && { opacity: 0.6 }]}>
      <Text style={styles.pillText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 14, backgroundColor: arcade.bg, flexGrow: 1 },
  player: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: arcade.panel,
    borderRadius: 12,
    padding: 12,
  },
  playerLabel: { color: arcade.muted, fontFamily: arcade.mono, fontWeight: '900', fontSize: 11 },
  playerName: { color: arcade.text, fontWeight: '900', fontSize: 17 },
  stat: { alignItems: 'center', minWidth: 54 },
  statValue: { fontFamily: arcade.mono, fontWeight: '900', fontSize: 18 },
  statLabel: { color: arcade.muted, fontFamily: arcade.mono, fontSize: 9, fontWeight: '700' },
  console: {
    backgroundColor: '#3B3B58',
    borderRadius: 22,
    padding: 16,
    gap: 14,
    borderBottomWidth: 6,
    borderBottomColor: '#25253A',
  },
  consoleTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  led: { width: 10, height: 10, borderRadius: 5, backgroundColor: arcade.neon },
  brand: { flex: 1, color: '#C9C9E3', fontFamily: arcade.mono, fontWeight: '900', letterSpacing: 2 },
  power: { color: arcade.muted, fontFamily: arcade.mono, fontSize: 10, fontWeight: '900' },
  screen: {
    backgroundColor: '#0B0F0B',
    borderRadius: 12,
    borderWidth: 4,
    paddingVertical: 22,
    paddingHorizontal: 12,
    alignItems: 'center',
    gap: 4,
  },
  screenCounter: { position: 'absolute', top: 8, right: 12, color: arcade.muted, fontFamily: arcade.mono },
  screenEmoji: { fontSize: 64 },
  screenTitle: { fontFamily: arcade.mono, fontWeight: '900', fontSize: 24, letterSpacing: 2, textAlign: 'center' },
  screenDesc: { color: arcade.text, fontSize: 14 },
  screenPoints: { color: arcade.yellow, fontFamily: arcade.mono, fontWeight: '700', marginTop: 6 },
  blink: { color: arcade.neon, fontFamily: arcade.mono, fontWeight: '900', marginTop: 10 },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dpad: { flexDirection: 'row', gap: 6 },
  pad: {
    width: 52,
    height: 52,
    borderRadius: 10,
    backgroundColor: '#1A1A28',
    alignItems: 'center',
    justifyContent: 'center',
  },
  padText: { color: '#fff', fontSize: 22, fontWeight: '900' },
  middle: { alignItems: 'center', gap: 6 },
  pill: { backgroundColor: '#1A1A28', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  pillText: { color: '#C9C9E3', fontFamily: arcade.mono, fontWeight: '900', fontSize: 11, letterSpacing: 1 },
  aBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: arcade.red,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 4,
    borderBottomColor: '#A01818',
  },
  aText: { color: '#fff', fontSize: 26, fontWeight: '900', fontFamily: arcade.mono },
  section: { color: arcade.muted, fontFamily: arcade.mono, fontWeight: '900', letterSpacing: 3, marginTop: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  cart: {
    width: '48%',
    flexGrow: 1,
    backgroundColor: arcade.panel,
    borderRadius: 10,
    borderWidth: 2,
    padding: 10,
    gap: 4,
  },
  cartLabel: { borderRadius: 6, height: 56, alignItems: 'center', justifyContent: 'center' },
  cartEmoji: { fontSize: 30 },
  cartTitle: { color: arcade.text, fontWeight: '800', fontSize: 14 },
  cartPts: { color: arcade.yellow, fontFamily: arcade.mono, fontSize: 12 },
  hint: { color: arcade.muted, textAlign: 'center', fontSize: 12 },
  bottom: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  bottomBtn: { flex: 1, paddingVertical: 14, borderRadius: 10, alignItems: 'center' },
  bottomText: { color: arcade.text, fontFamily: arcade.mono, fontWeight: '900', fontSize: 15 },
});
