// Serviço das partidas multiplayer (coleção "games" no Firestore).
// Cada jogador pode ter N partidas simultâneas; em cada uma, os jogadores
// alternam a vez e o tabuleiro é sincronizado em tempo real via onSnapshot.
import {
  collection,
  doc,
  addDoc,
  onSnapshot,
  query,
  where,
  runTransaction,
  serverTimestamp,
  increment,
} from 'firebase/firestore';
import { Chess } from 'chess.js';
import { db } from './firebase';
import { MULTIPLAYER_POINTS } from './userService';

const gamesCol = collection(db, 'games');
const INITIAL_FEN = new Chess().fen();

const toMillis = (t) => (t?.toMillis ? t.toMillis() : 0);
const byUpdatedDesc = (a, b) => toMillis(b.updatedAt) - toMillis(a.updatedAt);

export function colorOf(game, uid) {
  if (game.whiteId === uid) return 'w';
  if (game.blackId === uid) return 'b';
  return null;
}

export function createGame(user, name) {
  return addDoc(gamesCol, {
    whiteId: user.uid,
    whiteName: name,
    blackId: null,
    blackName: null,
    players: [user.uid],
    status: 'waiting', // waiting -> active -> finished
    fen: INITIAL_FEN,
    turn: 'w',
    moves: [],
    lastMove: null,
    result: null, // 'white' | 'black' | 'draw'
    endReason: null, // 'checkmate' | 'resign' | 'stalemate' | 'draw'
    winnerId: null,
    statsApplied: {},
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function joinGame(gameId, user, name) {
  await runTransaction(db, async (tx) => {
    const ref = doc(db, 'games', gameId);
    const snap = await tx.get(ref);
    if (!snap.exists()) throw new Error('Partida não encontrada.');
    const g = snap.data();
    if (g.status !== 'waiting') throw new Error('Esta partida já foi iniciada por outro jogador.');
    if (g.whiteId === user.uid) throw new Error('Você não pode entrar na sua própria partida.');
    tx.update(ref, {
      blackId: user.uid,
      blackName: name,
      players: [g.whiteId, user.uid],
      status: 'active',
      updatedAt: serverTimestamp(),
    });
  });
}

export function subscribeGame(gameId, callback) {
  return onSnapshot(doc(db, 'games', gameId), (snap) =>
    callback(snap.exists() ? { id: snap.id, ...snap.data() } : null)
  );
}

// Partidas abertas (aguardando adversário) criadas por outros jogadores.
export function subscribeOpenGames(uid, callback) {
  const q = query(gamesCol, where('status', '==', 'waiting'));
  return onSnapshot(q, (snap) =>
    callback(
      snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .filter((g) => g.whiteId !== uid)
        .sort(byUpdatedDesc)
    )
  );
}

// Todas as partidas em que o usuário participa.
export function subscribeMyGames(uid, callback) {
  const q = query(gamesCol, where('players', 'array-contains', uid));
  return onSnapshot(q, (snap) =>
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort(byUpdatedDesc))
  );
}

function outcome(chess) {
  if (chess.isCheckmate()) {
    // Quem deveria jogar agora levou xeque-mate.
    return { result: chess.turn() === 'w' ? 'black' : 'white', endReason: 'checkmate' };
  }
  if (chess.isStalemate()) return { result: 'draw', endReason: 'stalemate' };
  if (chess.isDraw()) return { result: 'draw', endReason: 'draw' };
  return null;
}

// Executa a jogada dentro de uma transação, garantindo que é a vez do jogador
// e que ninguém alterou a partida no meio do caminho.
export async function makeMove(gameId, uid, from, to) {
  await runTransaction(db, async (tx) => {
    const ref = doc(db, 'games', gameId);
    const snap = await tx.get(ref);
    const g = snap.data();
    if (g.status !== 'active') throw new Error('A partida não está em andamento.');
    if (colorOf(g, uid) !== g.turn) throw new Error('Aguarde a sua vez.');

    const chess = new Chess(g.fen);
    const move = chess.move({ from, to, promotion: 'q' }); // lança erro se for ilegal
    const end = outcome(chess);
    const update = {
      fen: chess.fen(),
      turn: chess.turn(),
      moves: [...(g.moves || []), move.san],
      lastMove: { from, to },
      updatedAt: serverTimestamp(),
    };
    if (end) {
      Object.assign(update, end, {
        status: 'finished',
        winnerId: end.result === 'white' ? g.whiteId : end.result === 'black' ? g.blackId : null,
      });
    }
    tx.update(ref, update);
  });
}

export async function resign(gameId, uid) {
  await runTransaction(db, async (tx) => {
    const ref = doc(db, 'games', gameId);
    const g = (await tx.get(ref)).data();
    if (g.status === 'waiting' && g.whiteId === uid) {
      // Ninguém entrou ainda: apenas cancela.
      tx.update(ref, { status: 'cancelled', updatedAt: serverTimestamp() });
      return;
    }
    if (g.status !== 'active') return;
    const iAmWhite = g.whiteId === uid;
    tx.update(ref, {
      status: 'finished',
      result: iAmWhite ? 'black' : 'white',
      endReason: 'resign',
      winnerId: iAmWhite ? g.blackId : g.whiteId,
      updatedAt: serverTimestamp(),
    });
  });
}

// Cada jogador contabiliza o próprio resultado uma única vez por partida
// (flag statsApplied.<uid>), mesmo que esteja offline quando a partida terminar.
export async function applyResultToMyStats(gameId, uid) {
  await runTransaction(db, async (tx) => {
    const ref = doc(db, 'games', gameId);
    const g = (await tx.get(ref)).data();
    if (!g || g.status !== 'finished' || g.statsApplied?.[uid]) return;
    if (!g.players.includes(uid)) return;

    const userRef = doc(db, 'users', uid);
    if (g.result === 'draw') {
      tx.update(userRef, { draws: increment(1) });
    } else if (g.winnerId === uid) {
      tx.update(userRef, { wins: increment(1), score: increment(MULTIPLAYER_POINTS) });
    } else {
      tx.update(userRef, { losses: increment(1) });
    }
    tx.update(ref, { [`statsApplied.${uid}`]: true });
  });
}
