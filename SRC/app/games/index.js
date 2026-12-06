// Central de Jogos: tela no estilo de emulador/console retrô onde o usuário
// escolhe qual jogo quer jogar. A "tela" mostra o cartucho selecionado e os
// controles (◀ ▶ e START) ou um toque no cartucho iniciam o jogo.
import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { GAMES } from '../../lib/games';
import { arcade } from '../../components/arcade';
import { useAuth } from '../../lib/AuthContext';

export default function GameCenterScreen() {
  const router = useRouter();
  const { profile } = useAuth();
  const [index, setIndex] = useState(0);
  const game = GAMES[index];

  const move = (delta) => setIndex((i) => (i + delta + GAMES.length) % GAMES.length);
  const start = () => router.push(game.route);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Corpo do console */}
      <View style={styles.console}>
        <View style={styles.consoleTop}>
          <View style={styles.led} />
          <Text style={styles.brand}>ARCADE·GAMES</Text>
          <Text style={styles.coins}>⭐ {profile?.score ?? 0}</Text>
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
            <Pressable onPress={start} style={({ pressed }) => [styles.startBtn, pressed && { opacity: 0.6 }]}>
              <Text style={styles.startText}>START</Text>
            </Pressable>
          </View>
          <Pressable onPress={start} style={({ pressed }) => [styles.aBtn, pressed && { transform: [{ scale: 0.92 }] }]}>
            <Text style={styles.aText}>A</Text>
          </Pressable>
        </View>
      </View>

      {/* Cartuchos */}
      <Text style={styles.section}>CARTUCHOS</Text>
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
    </ScrollView>
  );
}

function Pad({ label, onPress }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.pad, pressed && { backgroundColor: '#000' }]}>
      <Text style={styles.padText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 14, backgroundColor: arcade.bg, flexGrow: 1 },
  console: {
    backgroundColor: '#3B3B58',
    borderRadius: 22,
    padding: 16,
    gap: 14,
    borderBottomWidth: 6,
    borderBottomColor: '#25253A',
  },
  consoleTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  led: { width: 10, height: 10, borderRadius: 5, backgroundColor: arcade.red },
  brand: { flex: 1, color: '#C9C9E3', fontFamily: arcade.mono, fontWeight: '900', letterSpacing: 2 },
  coins: { color: arcade.yellow, fontFamily: arcade.mono, fontWeight: '900' },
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
  screenTitle: { fontFamily: arcade.mono, fontWeight: '900', fontSize: 24, letterSpacing: 2 },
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
  middle: { alignItems: 'center' },
  startBtn: { backgroundColor: '#1A1A28', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  startText: { color: '#C9C9E3', fontFamily: arcade.mono, fontWeight: '900', letterSpacing: 2 },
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
  hint: { color: arcade.muted, textAlign: 'center', fontSize: 12, marginBottom: 20 },
});
