// Popula o ranking com jogadores de exemplo (contas reais no Firebase Auth +
// documento em "users"), para que a tela de ranking tenha pelo menos 9 nomes.
// Uso (dentro da pasta SRC):  npm run seed
// Obs.: o login por e-mail/senha precisa estar habilitado no Firebase Auth.
import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { getFirestore, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { readFileSync } from 'node:fs';

const config = JSON.parse(readFileSync(new URL('../lib/firebaseConfig.json', import.meta.url)));
const app = initializeApp(config);
const auth = getAuth(app);
const db = getFirestore(app);

const PLAYERS = [
  ['Magnus Bot', 420], ['Rainha Veloz', 360], ['Cavalo Louco', 315], ['Torre Firme', 280],
  ['Bispo Sagaz', 245], ['Peão Valente', 210], ['Rei Tranquilo', 175], ['Roque Curto', 140],
  ['Xeque Mate', 105], ['Gambito', 80], ['En Passant', 55], ['Zugzwang', 30], ['Iniciante', 10],
];
const PASSWORD = 'xadrez123';

for (const [name, score] of PLAYERS) {
  const email = `${name.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '')}@xadrez.demo`;
  let cred;
  let isNew = true;
  try {
    cred = await createUserWithEmailAndPassword(auth, email, PASSWORD);
  } catch (e) {
    isNew = false;
    if (e.code !== 'auth/email-already-in-use') throw e;
    cred = await signInWithEmailAndPassword(auth, email, PASSWORD);
  }
  // Grava com score 0 (exigido pelas regras na criação) e depois atualiza.
  const ref = doc(db, 'users', cred.user.uid);
  if (isNew) await setDoc(ref, { name, email, score: 0, wins: 0, losses: 0, draws: 0, createdAt: serverTimestamp() }, { merge: true });
  const wins = Math.round(score / 20);
  await setDoc(ref, { name, email, score, wins, losses: Math.round(wins / 2), draws: 1 }, { merge: true });
  await signOut(auth);
  console.log(`✔ ${name.padEnd(15)} ${String(score).padStart(4)} pts  (${email})`);
}
console.log(`\nPronto! Senha de todas as contas de exemplo: ${PASSWORD}`);
process.exit(0);
