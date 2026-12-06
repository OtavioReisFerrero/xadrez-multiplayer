// Batalha Naval: tabuleiros 8x8 com 4 navios (4, 3, 3 e 2 casas).
// Você atira no mar inimigo; o computador atira no seu usando a estratégia
// "caçar e mirar" (após acertar, tenta as casas vizinhas).
import { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, useWindowDimensions } from 'react-native';
import { GAME_POINTS } from '../../lib/userService';
import { useGameResult } from '../../lib/useGameResult';
import { arcade, ArcadeButton, Scoreboard, ResultBanner } from '../../components/arcade';

const N = 8;
const SHIPS = [4, 3, 3, 2];
const TOTAL = SHIPS.reduce((a, b) => a + b, 0);

const rc = (i) => [Math.floor(i / N), i % N];
const neighbors = (i) => {
  const [r, c] = rc(i);
  return [
    [r - 1, c],
    [r + 1, c],
    [r, c - 1],
    [r, c + 1],
  ]
    .filter(([y, x]) => y >= 0 && y < N && x >= 0 && x < N)
    .map(([y, x]) => y * N + x);
};

// Posiciona os navios aleatoriamente sem encostar uns nos outros.
function randomFleet() {
  for (;;) {
    const grid = Array(N * N).fill(-1);
    const ships = [];
    let ok = true;
    for (let s = 0; s < SHIPS.length && ok; s++) {
      let placed = false;
      for (let tries = 0; tries < 200 && !placed; tries++) {
        const horizontal = Math.random() < 0.5;
        const r = Math.floor(Math.random() * (horizontal ? N : N - SHIPS[s] + 1));
        const c = Math.floor(Math.random() * (horizontal ? N - SHIPS[s] + 1 : N));
        const cells = Array.from({ length: SHIPS[s] }, (_, k) => (horizontal ? r * N + c + k : (r + k) * N + c));
        const blocked = cells.some((i) => grid[i] !== -1 || neighbors(i).some((n) => grid[n] !== -1));
        if (!blocked) {
          cells.forEach((i) => (grid[i] = s));
          ships.push(cells);
          placed = true;
        }
      }
      ok = placed;
    }
    if (ok) return { grid, ships };
  }
}

const emptyShots = () => Array(N * N).fill(null); // null | 'hit' | 'miss'
const hits = (shots) => shots.filter((s) => s === 'hit').length;
const isSunk = (ship, shots) => ship.every((i) => shots[i] === 'hit');

export default function NavalScreen() {
  const { width } = useWindowDimensions();
  const big = Math.min(width - 32, 400) / N;
  const small = Math.min(width - 32, 400) / N / 1.7;

  const [phase, setPhase] = useState('setup');
  const [myFleet, setMyFleet] = useState(randomFleet);
  const [cpuFleet, setCpuFleet] = useState(randomFleet);
  const [myShots, setMyShots] = useState(emptyShots); // meus tiros no mar da CPU
  const [cpuShots, setCpuShots] = useState(emptyShots); // tiros da CPU no meu mar
  const [turn, setTurn] = useState('me');
  const [log, setLog] = useState('Posicione sua frota e comece!');
  const targets = useRef([]);
  const { result, finish, reset } = useGameResult();

  function shoot(i) {
    if (phase !== 'play' || turn !== 'me' || myShots[i] || result) return;
    const next = [...myShots];
    const hit = cpuFleet.grid[i] !== -1;
    next[i] = hit ? 'hit' : 'miss';
    setMyShots(next);
    if (hit) {
      const ship = cpuFleet.ships[cpuFleet.grid[i]];
      setLog(isSunk(ship, next) ? `💥 Você afundou um navio de ${ship.length} casas!` : '🔥 Fogo! Você acertou.');
      if (hits(next) === TOTAL) return finish('win', 'Toda a frota inimiga foi afundada!', GAME_POINTS.naval);
    } else {
      setLog('🌊 Água. Vez da CPU…');
    }
    setTurn('cpu');
  }

  // Vez do computador: caçar (aleatório em xadrez) e mirar (vizinhos de acertos).
  useEffect(() => {
    if (phase !== 'play' || turn !== 'cpu' || result) return;
    const t = setTimeout(() => {
      let i;
      while (targets.current.length) {
        const c = targets.current.pop();
        if (!cpuShots[c]) {
          i = c;
          break;
        }
      }
      if (i === undefined) {
        const open = cpuShots.map((s, k) => (s ? null : k)).filter((k) => k !== null);
        const parity = open.filter((k) => (Math.floor(k / N) + (k % N)) % 2 === 0);
        const pool = parity.length ? parity : open;
        i = pool[Math.floor(Math.random() * pool.length)];
      }
      const next = [...cpuShots];
      const hit = myFleet.grid[i] !== -1;
      next[i] = hit ? 'hit' : 'miss';
      setCpuShots(next);
      if (hit) {
        const ship = myFleet.ships[myFleet.grid[i]];
        if (isSunk(ship, next)) {
          targets.current = [];
          setLog(`☠️ A CPU afundou seu navio de ${ship.length} casas! Sua vez.`);
        } else {
          targets.current.push(...neighbors(i).filter((n) => !next[n]));
          setLog('💢 A CPU acertou seu navio! Sua vez.');
        }
        if (hits(next) === TOTAL) return finish('loss', 'A CPU afundou toda a sua frota.');
      } else {
        setLog('A CPU errou. Sua vez!');
      }
      setTurn('me');
    }, 700);
    return () => clearTimeout(t);
  }, [turn, phase, result]);

  function restart() {
    reset();
    setMyFleet(randomFleet());
    setCpuFleet(randomFleet());
    setMyShots(emptyShots());
    setCpuShots(emptyShots());
    targets.current = [];
    setTurn('me');
    setPhase('setup');
    setLog('Posicione sua frota e comece!');
  }

  const sunkCpu = cpuFleet.ships.filter((s) => isSunk(s, myShots)).length;
  const sunkMe = myFleet.ships.filter((s) => isSunk(s, cpuShots)).length;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {phase === 'setup' ? (
        <>
          <Text style={styles.title}>SUA FROTA</Text>
          <Grid size={big} fleet={myFleet} shots={emptyShots()} showShips />
          <Text style={styles.info}>Navios: 4, 3, 3 e 2 casas. Gere outra posição se quiser.</Text>
          <ArcadeButton title="🎲 REPOSICIONAR" color={arcade.panel2} textColor={arcade.text} onPress={() => setMyFleet(randomFleet())} />
          <ArcadeButton title="▶ INICIAR BATALHA" onPress={() => setPhase('play')} />
        </>
      ) : (
        <>
          <Scoreboard
            left={`${sunkCpu}/${SHIPS.length}`}
            right={`${sunkMe}/${SHIPS.length}`}
            leftLabel="AFUNDADOS"
            rightLabel="PERDIDOS"
            activeSide={result ? null : turn === 'me' ? 'left' : 'right'}
          />
          <Text style={styles.log}>{log}</Text>
          {result && <ResultBanner result={result} onRestart={restart} />}
          <Text style={styles.title}>MAR INIMIGO {turn === 'me' && !result ? '— toque para atirar' : ''}</Text>
          <Grid size={big} fleet={cpuFleet} shots={myShots} onPress={shoot} showShips={!!result} />
          <Text style={styles.title}>SUA FROTA</Text>
          <Grid size={small} fleet={myFleet} shots={cpuShots} showShips />
        </>
      )}
    </ScrollView>
  );
}

function Grid({ size, fleet, shots, onPress, showShips }) {
  return (
    <View style={[styles.grid, { width: size * N + 4 }]}>
      {shots.map((s, i) => {
        const ship = fleet.grid[i] !== -1;
        let bg = '#0D3B66';
        if (showShips && ship) bg = '#5C6B73';
        if (s === 'hit') bg = '#C62828';
        if (s === 'miss') bg = '#0A2A47';
        return (
          <Pressable
            key={i}
            onPress={onPress ? () => onPress(i) : undefined}
            style={[styles.cell, { width: size, height: size, backgroundColor: bg }]}
          >
            <Text style={{ fontSize: size * 0.45, color: '#fff' }}>{s === 'hit' ? '✕' : s === 'miss' ? '•' : ''}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 10 },
  title: { color: arcade.muted, fontFamily: arcade.mono, fontWeight: '900', textAlign: 'center', marginTop: 6 },
  info: { color: arcade.muted, textAlign: 'center' },
  log: { color: arcade.text, textAlign: 'center', fontSize: 15, minHeight: 22 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignSelf: 'center',
    borderWidth: 2,
    borderColor: '#1E88E5',
    borderRadius: 6,
    overflow: 'hidden',
  },
  cell: { alignItems: 'center', justifyContent: 'center', borderWidth: 0.5, borderColor: '#164F80' },
});
