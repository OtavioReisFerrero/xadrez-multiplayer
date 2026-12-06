// Jogo da Velha: você (X) contra o computador (O). Quem começa alterna a cada
// partida. Fácil: CPU joga quase ao acaso. Normal: CPU ganha/bloqueia quando pode.
import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, useWindowDimensions } from 'react-native';
import { GAME_POINTS } from '../../lib/userService';
import { useGameResult } from '../../lib/useGameResult';
import { arcade, Scoreboard, ResultBanner, LevelPicker, ArcadeButton } from '../../components/arcade';

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function winnerOf(b) {
  for (const [a, c, d] of LINES) {
    if (b[a] && b[a] === b[c] && b[a] === b[d]) return { mark: b[a], line: [a, c, d] };
  }
  return null;
}

const free = (b) => b.map((v, i) => (v ? null : i)).filter((i) => i !== null);
const random = (arr) => arr[Math.floor(Math.random() * arr.length)];

// Procura uma casa que completa uma linha para "mark".
function completing(b, mark) {
  for (const line of LINES) {
    const marks = line.filter((i) => b[i] === mark).length;
    const empty = line.filter((i) => !b[i]);
    if (marks === 2 && empty.length === 1) return empty[0];
  }
  return null;
}

function cpuMove(b, level) {
  const options = free(b);
  const smart = level === 'normal' || Math.random() < 0.3;
  if (smart) {
    const win = completing(b, 'O');
    if (win !== null) return win;
    const block = completing(b, 'X');
    if (block !== null) return block;
  }
  if (level === 'normal') {
    if (!b[4]) return 4;
    const corners = [0, 2, 6, 8].filter((i) => !b[i]);
    if (corners.length && Math.random() < 0.7) return random(corners);
  }
  return random(options);
}

export default function VelhaScreen() {
  const { width } = useWindowDimensions();
  const size = Math.min(width - 32, 360);
  const [level, setLevel] = useState(null);
  const [board, setBoard] = useState(Array(9).fill(null));
  const [playerStarts, setPlayerStarts] = useState(true);
  const [turn, setTurn] = useState('X');
  const [tally, setTally] = useState({ me: 0, cpu: 0 });
  const { result, finish, reset } = useGameResult();

  const win = winnerOf(board);

  function play(i, mark) {
    if (board[i] || result) return;
    const next = [...board];
    next[i] = mark;
    setBoard(next);
    const w = winnerOf(next);
    if (w) {
      if (w.mark === 'X') {
        setTally((t) => ({ ...t, me: t.me + 1 }));
        finish('win', 'Três em linha!', GAME_POINTS.velha[level]);
      } else {
        setTally((t) => ({ ...t, cpu: t.cpu + 1 }));
        finish('loss', 'O computador fez três em linha.');
      }
    } else if (!free(next).length) {
      finish('draw', 'Deu velha!');
    } else {
      setTurn(mark === 'X' ? 'O' : 'X');
    }
  }

  // Vez do computador.
  useEffect(() => {
    if (!level || result || turn !== 'O') return;
    const t = setTimeout(() => play(cpuMove(board, level), 'O'), 500);
    return () => clearTimeout(t);
  }, [turn, level, result, board]);

  function restart() {
    reset();
    const starts = !playerStarts;
    setPlayerStarts(starts);
    setBoard(Array(9).fill(null));
    setTurn(starts ? 'X' : 'O');
  }

  if (!level) {
    return (
      <ScrollView contentContainerStyle={styles.container}>
        <LevelPicker
          title="ESCOLHA A DIFICULDADE"
          levels={[
            { key: 'easy', label: 'FÁCIL', points: GAME_POINTS.velha.easy },
            { key: 'normal', label: 'NORMAL', points: GAME_POINTS.velha.normal, color: arcade.yellow },
          ]}
          onPick={(l) => {
            reset();
            setLevel(l);
            setBoard(Array(9).fill(null));
            setPlayerStarts(true);
            setTurn('X');
          }}
        />
      </ScrollView>
    );
  }

  const cell = size / 3;
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Scoreboard left={tally.me} right={tally.cpu} leftLabel="VOCÊ (X)" rightLabel="CPU (O)" activeSide={result ? null : turn === 'X' ? 'left' : 'right'} />
      <Text style={styles.status}>{result ? ' ' : turn === 'X' ? 'SUA VEZ' : 'CPU PENSANDO…'}</Text>
      <View style={[styles.board, { width: size, height: size }]}>
        {board.map((v, i) => (
          <Pressable
            key={i}
            onPress={() => turn === 'X' && play(i, 'X')}
            style={[
              styles.cell,
              { width: cell, height: cell },
              i % 3 !== 2 && styles.rightBorder,
              i < 6 && styles.bottomBorder,
              win?.line.includes(i) && { backgroundColor: '#2E3B2E' },
            ]}
          >
            <Text style={[styles.mark, { fontSize: cell * 0.6, color: v === 'X' ? arcade.neon : arcade.red }]}>{v ?? ''}</Text>
          </Pressable>
        ))}
      </View>
      <ResultBanner result={result} onRestart={restart} />
      {!result && <ArcadeButton title="TROCAR DIFICULDADE" color={arcade.panel2} textColor={arcade.text} onPress={() => setLevel(null)} />}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 14 },
  status: { color: arcade.neon, fontFamily: arcade.mono, fontWeight: '900', textAlign: 'center' },
  board: { flexDirection: 'row', flexWrap: 'wrap', alignSelf: 'center', backgroundColor: arcade.panel, borderRadius: 12 },
  cell: { alignItems: 'center', justifyContent: 'center', borderColor: arcade.muted },
  rightBorder: { borderRightWidth: 3 },
  bottomBorder: { borderBottomWidth: 3 },
  mark: { fontFamily: arcade.mono, fontWeight: '900' },
});
