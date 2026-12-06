// Serviço de usuários: cadastro, login, pontuação e ranking.
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
} from 'firebase/auth';
import {
  doc,
  setDoc,
  onSnapshot,
  collection,
  query,
  orderBy,
  getDocs,
  updateDoc,
  increment,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, db } from './firebase';

// Pontos por vitória contra o computador, conforme a dificuldade.
export const AI_POINTS = { easy: 10, medium: 20, hard: 35 };
// Pontos por vitória contra outro jogador (multiplayer).
export const MULTIPLAYER_POINTS = 25;

export async function register(name, email, password) {
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  await updateProfile(cred.user, { displayName: name.trim() });
  await setDoc(doc(db, 'users', cred.user.uid), {
    name: name.trim(),
    email: email.trim().toLowerCase(),
    score: 0,
    wins: 0,
    losses: 0,
    draws: 0,
    createdAt: serverTimestamp(),
  });
  return cred.user;
}

export const login = (email, password) => signInWithEmailAndPassword(auth, email.trim(), password);
export const logout = () => signOut(auth);

// Envia o e-mail de redefinição de senha do Firebase Auth.
export const resetPassword = (email) => sendPasswordResetEmail(auth, email.trim());

export function subscribeProfile(uid, callback) {
  return onSnapshot(doc(db, 'users', uid), (snap) =>
    callback(snap.exists() ? { id: snap.id, ...snap.data() } : null)
  );
}

// Registra o resultado de uma partida contra o computador.
// result: 'win' | 'loss' | 'draw'
export async function recordAiResult(uid, result, difficulty) {
  const data = {};
  if (result === 'win') {
    data.wins = increment(1);
    data.score = increment(AI_POINTS[difficulty] ?? 0);
  } else if (result === 'loss') {
    data.losses = increment(1);
  } else {
    data.draws = increment(1);
  }
  await updateDoc(doc(db, 'users', uid), data);
}

// Pontos por vitória nos demais jogos da Central de Jogos.
export const GAME_POINTS = {
  quiz: 15,
  velha: { easy: 5, normal: 15 },
  naval: 25,
  memoria: 15,
  minado: { easy: 10, medium: 20, hard: 35 },
};

// Registra o resultado de qualquer jogo single-player da Central de Jogos.
// result: 'win' | 'loss' | 'draw'; points só é somado quando result === 'win'.
export async function recordGameResult(uid, result, points = 0) {
  const data = {};
  if (result === 'win') {
    data.wins = increment(1);
    data.score = increment(points);
  } else if (result === 'loss') {
    data.losses = increment(1);
  } else {
    data.draws = increment(1);
  }
  await updateDoc(doc(db, 'users', uid), data);
}

// Monta a janela do ranking: até 4 jogadores com pontuação imediatamente
// superior, o jogador autenticado e até 4 com pontuação imediatamente inferior.
// Quando o jogador está perto do topo ou do fim da lista, a janela é deslocada
// para continuar exibindo 9 jogadores (se existirem).
export async function getRankingWindow(uid, size = 9) {
  const snap = await getDocs(query(collection(db, 'users'), orderBy('score', 'desc')));
  const all = snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => b.score - a.score || (a.name || '').localeCompare(b.name || ''));

  const ranked = all.map((u, i) => ({ ...u, position: i + 1 }));
  const myIndex = ranked.findIndex((u) => u.id === uid);
  if (myIndex === -1) return { rows: ranked.slice(0, size), me: null, total: ranked.length };

  const half = Math.floor(size / 2);
  let start = Math.max(0, myIndex - half);
  if (start + size > ranked.length) start = Math.max(0, ranked.length - size);
  return { rows: ranked.slice(start, start + size), me: ranked[myIndex], total: ranked.length };
}
