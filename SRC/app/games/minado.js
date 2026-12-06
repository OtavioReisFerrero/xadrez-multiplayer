// Campo Minado: o computador esconde as minas; você vence ao abrir todas as
// casas seguras. O primeiro toque nunca é mina. Toque longo (ou o modo 🚩)
// marca bandeiras.
import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, useWindowDimensions } from 'react-native';
import { GAME_POINTS } from '../../lib/userService';
import { useGameResult } from '../../lib/useGameResult';
import { arcade, ArcadeButton, ResultBanner, LevelPicker } from '../../components/arcade';

const LEVELS = {
  easy: { label: 'FÁCIL', size: 8, mines: 10 },
  medium: { label: 'MÉDIO', size: 10, mines: 18 },
  hard: { label: 'DIFÍCIL', size: 12, mines: 30 },
};
const NUM_COLORS = ['', '#4FC3F7', '#81C784', '#E57373', '#BA68C8', '#FFB74D', '#4DD0E1', '#F06292', '#E0E0E0'];

function around(i, n) {
  const r = Math.floor(i / n);
  const c = i % n;
  const out = [];
  for (let dr = -1; dr <= 1; dr++)
    for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const y = r + dr;
      const x = c + dc;
      if (y >= 0 && y < n && x >= 0 && x < n) out.push(y * n + x);
    }
  return out;
}

const emptyBoard = (n) => Array.from({ length: n * n }, () => ({ mine: false, adj: 0, open: false, flag: false }));

// Sorteia as minas depois do primeiro toque, deixando a área ao redor livre.
function plantMines(board, n, mines, safe) {
  const forbidden = new Set([safe, ...around(safe, n)]);
  const next = board.map((c) => ({ ...c }));
  let placed = 0;
  while (placed < mines) {
    const i = Math.floor(Math.random() * n * n);
    if (forbidden.has(i) || next[i].mine) continue;
    next[i].mine = true;
    placed++;
  }
  next.forEach((c, i) => (c.adj = around(i, n).filter((j) => next[j].mine).length));
  return next;
}

// Abre a casa; casas sem minas ao redor abrem as vizinhas (flood fill).
function openFrom(board, n, start) {
  const next = board.map((c) => ({ ...c }));
  const stack = [start];
  while (stack.length) {
    const i = stack.pop();
    const cell = next[i];
    if (cell.open || cell.flag) continue;
    cell.open = true;
    if (cell.adj === 0 && !cell.mine) stack.push(...around(i, n));
  }
  return next;
}

export default function MinadoScreen() {
  const { width } = useWindowDimensions();
  const [level, setLevel] = useState(null);
  const [board, setBoard] = useState([]);
  const [started, setStarted] = useState(false);
  const [flagMode, setFlagMode] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [boom, setBoom] = useState(null);
  const { result, finish, reset } = useGameResult();

  const cfg = level ? LEVELS[level] : null;

  useEffect(() => {
    if (!started || result) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [started, result]);

  function begin(l) {
    reset();
    setLevel(l);
    setBoard(emptyBoard(LEVELS[l].size));
    setStarted(false);
    setSeconds(0);
    setBoom(null);
    setFlagMode(false);
  }

  function toggleFlag(i) {
    if (result || board[i].open) return;
    setBoard(board.map((c, j) => (j === i ? { ...c, flag: !c.flag } : c)));
  }

  function reveal(i) {
    if (result) return;
    if (flagMode) return toggleFlag(i);
    const n = cfg.size;
    let current = board;
    if (!started) {
      current = plantMines(board, n, cfg.mines, i);
      setStarted(true);
    }
    const cell = current[i];
    if (cell.flag || cell.open) return;
    if (cell.mine) {
      setBoom(i);
      setBoard(current.map((c) => (c.mine ? { ...c, open: true } : c)));
      return finish('loss', 'Você pisou em uma mina!');
    }
    const next = openFrom(current, n, i);
    setBoard(next);
    const safeOpened = next.filter((c) => c.open && !c.mine).length;
    if (safeOpened === n * n - cfg.mines) {
      setBoard(next.map((c) => (c.mine ? { ...c, flag: true } : c)));
      finish('win', `Campo limpo em ${seconds}s!`, GAME_POINTS.minado[level]);
    }
  }

  if (!level) {
    return (
      <ScrollView contentContainerStyle={styles.container}>
        <LevelPicker
          title="ESCOLHA O CAMPO"
          levels={Object.entries(LEVELS).map(([key, l], k) => ({
            key,
            label: `${l.label} ${l.size}x${l.size} · ${l.mines}💣`,
            points: GAME_POINTS.minado[key],
            color: [arcade.neon, arcade.yellow, arcade.red][k],
          }))}
          onPick={begin}
        />
      </ScrollView>
    );
  }

  const n = cfg.size;
  const cell = Math.floor((Math.min(width - 32, 440) - 4) / n);
  const flags = board.filter((c) => c.flag).length;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.hud}>
        <Text style={styles.hudText}>💣 {String(cfg.mines - flags).padStart(3, '0')}</Text>
        <Pressable onPress={() => begin(level)}>
          <Text style={{ fontSize: 30 }}>{result?.outcome === 'win' ? '😎' : result ? '😵' : '🙂'}</Text>
        </Pressable>
        <Text style={styles.hudText}>⏱ {String(seconds).padStart(3, '0')}</Text>
      </View>

      <View style={[styles.grid, { width: cell * n + 4 }]}>
        {board.map((c, i) => (
          <Pressable
            key={i}
            onPress={() => reveal(i)}
            onLongPress={() => toggleFlag(i)}
            delayLongPress={300}
            style={[
              styles.cell,
              { width: cell, height: cell },
              c.open ? styles.open : styles.closed,
              boom === i && { backgroundColor: arcade.red },
            ]}
          >
            <Text style={{ fontSize: cell * 0.5, fontWeight: '900', color: NUM_COLORS[c.adj] }}>
              {c.open ? (c.mine ? '💣' : c.adj || '') : c.flag ? '🚩' : ''}
            </Text>
          </Pressable>
        ))}
      </View>

      {!result && (
        <ArcadeButton
          title={flagMode ? '🚩 MODO BANDEIRA (ligado)' : '⛏ MODO ESCAVAR — toque para bandeira'}
          color={flagMode ? arcade.yellow : arcade.panel2}
          textColor={flagMode ? '#111' : arcade.text}
          onPress={() => setFlagMode((f) => !f)}
        />
      )}
      <Text style={styles.tip}>Dica: segure o dedo em uma casa para marcar 🚩</Text>
      <ResultBanner result={result} onRestart={() => begin(level)} />
      {!result && (
        <ArcadeButton title="TROCAR CAMPO" color={arcade.panel2} textColor={arcade.text} onPress={() => setLevel(null)} />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12 },
  hud: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: arcade.panel,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  hudText: { color: arcade.red, fontFamily: arcade.mono, fontWeight: '900', fontSize: 22 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', alignSelf: 'center', borderWidth: 2, borderColor: arcade.panel2 },
  cell: { alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  closed: { backgroundColor: '#4A4A68', borderTopColor: '#6B6B8F', borderLeftColor: '#6B6B8F', borderRightColor: '#2C2C40', borderBottomColor: '#2C2C40' },
  open: { backgroundColor: '#1E1E2E', borderColor: '#2A2A3D' },
  tip: { color: arcade.muted, textAlign: 'center', fontSize: 12 },
});
