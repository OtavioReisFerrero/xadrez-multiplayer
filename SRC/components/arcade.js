// Componentes visuais da Central de Jogos (tema "console retrô").
import { View, Text, Pressable, StyleSheet, Platform } from 'react-native';
import { useRouter } from 'expo-router';

export const arcade = {
  bg: '#12121C',
  panel: '#1E1E2E',
  panel2: '#2A2A3D',
  text: '#F2F2F7',
  muted: '#9A9AB0',
  neon: '#39FF88',
  yellow: '#FFD54F',
  red: '#FF5252',
  mono: Platform.select({ ios: 'Courier', android: 'monospace', default: 'monospace' }),
};

export function ArcadeButton({ title, onPress, color = arcade.neon, textColor = '#12121C', disabled, style }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.btn,
        { backgroundColor: color, opacity: disabled ? 0.4 : pressed ? 0.75 : 1 },
        style,
      ]}
    >
      <Text style={[styles.btnText, { color: textColor }]}>{title}</Text>
    </Pressable>
  );
}

// Placar no topo dos jogos (VOCÊ x CPU).
export function Scoreboard({ left, right, leftLabel = 'VOCÊ', rightLabel = 'CPU', activeSide }) {
  return (
    <View style={styles.score}>
      <View style={[styles.side, activeSide === 'left' && styles.sideActive]}>
        <Text style={styles.sideLabel}>{leftLabel}</Text>
        <Text style={styles.sideValue}>{left}</Text>
      </View>
      <Text style={styles.vs}>VS</Text>
      <View style={[styles.side, activeSide === 'right' && styles.sideActive]}>
        <Text style={styles.sideLabel}>{rightLabel}</Text>
        <Text style={styles.sideValue}>{right}</Text>
      </View>
    </View>
  );
}

// Faixa de resultado exibida ao fim de qualquer jogo.
export function ResultBanner({ result, onRestart }) {
  const router = useRouter();
  if (!result) return null;
  const icon = { win: '🏆', loss: '💀', draw: '🤝' }[result.outcome];
  const title = { win: 'VOCÊ VENCEU!', loss: 'GAME OVER', draw: 'EMPATE' }[result.outcome];
  return (
    <View style={styles.banner}>
      <Text style={styles.bannerIcon}>{icon}</Text>
      <Text style={[styles.bannerTitle, result.outcome === 'loss' && { color: arcade.red }]}>{title}</Text>
      {!!result.text && <Text style={styles.bannerText}>{result.text}</Text>}
      {result.points > 0 && <Text style={styles.bannerPoints}>+{result.points} PONTOS</Text>}
      <View style={styles.bannerRow}>
        <ArcadeButton title="▶ JOGAR DE NOVO" onPress={onRestart} style={{ flex: 1 }} />
        <ArcadeButton
          title="☰ MENU"
          color={arcade.panel2}
          textColor={arcade.text}
          onPress={() => router.back()}
          style={{ flex: 1 }}
        />
      </View>
    </View>
  );
}

// Seletor de dificuldade usado por alguns jogos antes de começar.
export function LevelPicker({ title, levels, onPick }) {
  return (
    <View style={styles.picker}>
      <Text style={styles.pickerTitle}>{title}</Text>
      {levels.map((l) => (
        <ArcadeButton
          key={l.key}
          title={`${l.label}  ·  +${l.points} pts`}
          color={l.color ?? arcade.neon}
          onPress={() => onPick(l.key)}
        />
      ))}
    </View>
  );
}

export const gameScreenOptions = {
  headerStyle: { backgroundColor: arcade.bg },
  headerTintColor: arcade.text,
  contentStyle: { backgroundColor: arcade.bg },
};

const styles = StyleSheet.create({
  btn: { paddingVertical: 14, paddingHorizontal: 16, borderRadius: 8, alignItems: 'center' },
  btnText: { fontWeight: '900', fontSize: 15, fontFamily: arcade.mono, letterSpacing: 1 },
  score: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 },
  side: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: arcade.panel,
    borderRadius: 10,
    paddingVertical: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  sideActive: { borderColor: arcade.neon },
  sideLabel: { color: arcade.muted, fontFamily: arcade.mono, fontWeight: '700', fontSize: 12 },
  sideValue: { color: arcade.text, fontFamily: arcade.mono, fontWeight: '900', fontSize: 26 },
  vs: { color: arcade.yellow, fontFamily: arcade.mono, fontWeight: '900', fontSize: 16 },
  banner: {
    backgroundColor: arcade.panel,
    borderRadius: 14,
    padding: 18,
    alignItems: 'center',
    gap: 6,
    borderWidth: 2,
    borderColor: arcade.neon,
  },
  bannerIcon: { fontSize: 44 },
  bannerTitle: { color: arcade.neon, fontFamily: arcade.mono, fontWeight: '900', fontSize: 24 },
  bannerText: { color: arcade.text, textAlign: 'center', fontSize: 15 },
  bannerPoints: { color: arcade.yellow, fontFamily: arcade.mono, fontWeight: '900', fontSize: 18 },
  bannerRow: { flexDirection: 'row', gap: 10, marginTop: 10, alignSelf: 'stretch' },
  picker: { gap: 12, backgroundColor: arcade.panel, padding: 18, borderRadius: 14 },
  pickerTitle: {
    color: arcade.text,
    fontFamily: arcade.mono,
    fontWeight: '900',
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 4,
  },
});
