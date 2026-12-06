// Jogo da Memória contra o computador: 16 cartas (8 pares). Cada jogador vira
// 2 cartas por vez; acertando um par, joga de novo. Quem fizer mais pares vence.
// A CPU tem memória imperfeita: lembra de ~65% das cartas que viu.
import { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, useWindowDimensions } from 'react-native';
import { GAME_POINTS } from '../../lib/userService';
import { useGameResult } from '../../lib/useGameResult';
import { arcade, Scoreboard, ResultBanner } from '../../components/arcade';

const EMOJIS = ['🍎', '🚀', '🐱', '⚽', '🎸', '🌵', '🍕', '👾'];
const MEMORY = 0.65;

function newDeck() {
  return [...EMOJIS, ...EMOJIS]
    .sort(() => Math.random() - 0.5)
    .map((emoji, id) => ({ id, emoji, owner: null }));
}

export default function MemoriaScreen() {
  const { width } = useWindowDimensions();
  const card = (Math.min(width - 32, 420) - 30) / 4;

  const [deck, setDeck] = useState(newDeck);
  const [open, setOpen] = useState([]); // índices virados nesta jogada
  const [turn, setTurn] = useState('me');
  const [score, setScore] = useState({ me: 0, cpu: 0 });
  const cpuMemory = useRef(new Map()); // índice -> emoji
  const timers = useRef([]);
  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(() => clearTimers, []);
  const { result, finish, reset } = useGameResult();

  const busy = open.length === 2;

  function see(i) {
    if (Math.random() < MEMORY) cpuMemory.current.set(i, deck[i].emoji);
  }

  function flip(i) {
    if (busy || open.includes(i) || deck[i].owner) return;
    see(i);
    setOpen((o) => [...o, i]);
  }

  // Resolve a jogada quando há duas cartas viradas.
  useEffect(() => {
    if (open.length !== 2) return;
    const [a, b] = open;
    const t = setTimeout(() => {
      if (deck[a].emoji === deck[b].emoji) {
        const nextDeck = deck.map((c, i) => (i === a || i === b ? { ...c, owner: turn } : c));
        const nextScore = { ...score, [turn]: score[turn] + 1 };
        cpuMemory.current.delete(a);
        cpuMemory.current.delete(b);
        setDeck(nextDeck);
        setScore(nextScore);
        if (nextDeck.every((c) => c.owner)) {
          const text = `Você fez ${nextScore.me} pares e a CPU ${nextScore.cpu}.`;
          if (nextScore.me > nextScore.cpu) finish('win', text, GAME_POINTS.memoria);
          else if (nextScore.me < nextScore.cpu) finish('loss', text);
          else finish('draw', text);
        }
        // acertou: joga de novo (turn não muda)
      } else {
        setTurn(turn === 'me' ? 'cpu' : 'me');
      }
      setOpen([]);
    }, 900);
    return () => clearTimeout(t);
  }, [open]);

  // Vez da CPU: escolhe as duas cartas usando o que lembra.
  useEffect(() => {
    if (turn !== 'cpu' || open.length || result) return;
    const hidden = deck.map((c, i) => (c.owner ? null : i)).filter((i) => i !== null);
    if (!hidden.length) return;
    const mem = cpuMemory.current;
    const known = [...mem.entries()].filter(([i]) => !deck[i].owner);

    let first;
    let second;
    // 1) já conhece um par completo?
    for (const [i, e] of known) {
      const pair = known.find(([j, f]) => j !== i && f === e);
      if (pair) {
        first = i;
        second = pair[0];
        break;
      }
    }
    if (first === undefined) {
      // 2) vira uma carta desconhecida e procura o par na memória
      const unknown = hidden.filter((i) => !mem.has(i));
      first = (unknown.length ? unknown : hidden)[Math.floor(Math.random() * (unknown.length || hidden.length))];
      const match = known.find(([j, e]) => j !== first && e === deck[first].emoji);
      if (match) second = match[0];
      else {
        const rest = hidden.filter((i) => i !== first && !mem.has(i));
        const pool = rest.length ? rest : hidden.filter((i) => i !== first);
        second = pool[Math.floor(Math.random() * pool.length)];
      }
    }
    // Os timers ficam num ref (e não no cleanup do efeito) porque virar a
    // primeira carta muda open.length e re-executaria este efeito.
    timers.current.push(
      setTimeout(() => {
        see(first);
        setOpen([first]);
      }, 700),
      setTimeout(() => {
        see(second);
        setOpen([first, second]);
      }, 1400)
    );
  }, [turn, open.length, result]);

  function restart() {
    reset();
    clearTimers();
    cpuMemory.current = new Map();
    setDeck(newDeck());
    setOpen([]);
    setTurn('me');
    setScore({ me: 0, cpu: 0 });
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Scoreboard left={score.me} right={score.cpu} activeSide={result ? null : turn === 'me' ? 'left' : 'right'} />
      <Text style={styles.status}>{result ? ' ' : turn === 'me' ? 'SUA VEZ — vire 2 cartas' : 'VEZ DA CPU…'}</Text>
      <View style={[styles.grid, { width: card * 4 + 30 }]}>
        {deck.map((c, i) => {
          const faceUp = c.owner || open.includes(i);
          return (
            <Pressable
              key={c.id}
              onPress={() => turn === 'me' && flip(i)}
              style={[
                styles.card,
                { width: card, height: card },
                faceUp ? styles.cardUp : styles.cardDown,
                c.owner === 'me' && { borderColor: arcade.neon },
                c.owner === 'cpu' && { borderColor: arcade.red },
              ]}
            >
              <Text style={{ fontSize: card * 0.5 }}>{faceUp ? c.emoji : '?'}</Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={styles.legend}>Borda verde = seus pares · Borda vermelha = pares da CPU</Text>
      <ResultBanner result={result} onRestart={restart} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12 },
  status: { color: arcade.neon, fontFamily: arcade.mono, fontWeight: '900', textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, alignSelf: 'center' },
  card: { borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: 'transparent' },
  cardDown: { backgroundColor: '#5E35B1' },
  cardUp: { backgroundColor: '#F2F2F7' },
  legend: { color: arcade.muted, textAlign: 'center', fontSize: 12 },
});
