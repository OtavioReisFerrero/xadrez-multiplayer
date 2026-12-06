// Quiz: 10 perguntas; o jogador e o computador respondem cada uma.
// Quem acertar mais vence. O computador acerta ~60% das perguntas.
import { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { QUESTIONS } from '../../lib/quizQuestions';
import { GAME_POINTS } from '../../lib/userService';
import { useGameResult } from '../../lib/useGameResult';
import { arcade, ArcadeButton, Scoreboard, ResultBanner } from '../../components/arcade';

const ROUNDS = 10;
const CPU_ACCURACY = 0.6;

const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);

function newRound() {
  return shuffle(QUESTIONS)
    .slice(0, ROUNDS)
    .map((item) => {
      const correct = item.options[0];
      const options = shuffle(item.options);
      return { q: item.q, options, answer: options.indexOf(correct) };
    });
}

function cpuPick(question) {
  if (Math.random() < CPU_ACCURACY) return question.answer;
  const wrong = question.options.map((_, i) => i).filter((i) => i !== question.answer);
  return wrong[Math.floor(Math.random() * wrong.length)];
}

export default function QuizScreen() {
  const [seed, setSeed] = useState(0);
  const questions = useMemo(newRound, [seed]);
  const [idx, setIdx] = useState(0);
  const [mine, setMine] = useState(null);
  const [cpu, setCpu] = useState(null);
  const [score, setScore] = useState({ me: 0, cpu: 0 });
  const { result, finish, reset } = useGameResult();

  const question = questions[idx];
  const revealed = mine !== null;

  function answer(i) {
    if (revealed) return;
    const c = cpuPick(question);
    setMine(i);
    setCpu(c);
    setScore((s) => ({
      me: s.me + (i === question.answer ? 1 : 0),
      cpu: s.cpu + (c === question.answer ? 1 : 0),
    }));
  }

  function next() {
    if (idx + 1 < ROUNDS) {
      setIdx(idx + 1);
      setMine(null);
      setCpu(null);
      return;
    }
    const text = `Você acertou ${score.me} e o computador ${score.cpu} de ${ROUNDS}.`;
    if (score.me > score.cpu) finish('win', text, GAME_POINTS.quiz);
    else if (score.me < score.cpu) finish('loss', text);
    else finish('draw', text);
  }

  function restart() {
    reset();
    setSeed((s) => s + 1);
    setIdx(0);
    setMine(null);
    setCpu(null);
    setScore({ me: 0, cpu: 0 });
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Scoreboard left={score.me} right={score.cpu} />
      {result ? (
        <ResultBanner result={result} onRestart={restart} />
      ) : (
        <>
          <Text style={styles.counter}>
            PERGUNTA {idx + 1}/{ROUNDS}
          </Text>
          <View style={styles.questionBox}>
            <Text style={styles.question}>{question.q}</Text>
          </View>
          {question.options.map((opt, i) => {
            let bg = arcade.panel;
            if (revealed && i === question.answer) bg = '#1B5E20';
            else if (revealed && i === mine) bg = '#8E1C1C';
            return (
              <Pressable
                key={opt}
                onPress={() => answer(i)}
                style={({ pressed }) => [styles.option, { backgroundColor: bg }, pressed && !revealed && { opacity: 0.7 }]}
              >
                <Text style={styles.optLetter}>{'ABCD'[i]}</Text>
                <Text style={styles.optText}>{opt}</Text>
                {revealed && i === mine && <Text style={styles.tag}>VOCÊ</Text>}
                {revealed && i === cpu && <Text style={[styles.tag, { backgroundColor: arcade.yellow }]}>CPU</Text>}
              </Pressable>
            );
          })}
          {revealed && (
            <>
              <Text style={styles.feedback}>
                {mine === question.answer ? '✅ Você acertou!' : '❌ Você errou.'}{'  '}
                {cpu === question.answer ? 'A CPU acertou.' : 'A CPU errou.'}
              </Text>
              <ArcadeButton title={idx + 1 < ROUNDS ? 'PRÓXIMA ▶' : 'VER RESULTADO ▶'} onPress={next} />
            </>
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12 },
  counter: { color: arcade.neon, fontFamily: arcade.mono, fontWeight: '900', textAlign: 'center' },
  questionBox: { backgroundColor: arcade.panel2, borderRadius: 12, padding: 18 },
  question: { color: arcade.text, fontSize: 19, fontWeight: '800', textAlign: 'center' },
  option: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 10 },
  optLetter: { color: arcade.yellow, fontFamily: arcade.mono, fontWeight: '900', fontSize: 18 },
  optText: { color: arcade.text, fontSize: 16, flex: 1 },
  tag: {
    backgroundColor: arcade.neon,
    color: '#111',
    fontWeight: '900',
    fontSize: 11,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: 'hidden',
  },
  feedback: { color: arcade.text, textAlign: 'center', fontSize: 15, marginVertical: 4 },
});
