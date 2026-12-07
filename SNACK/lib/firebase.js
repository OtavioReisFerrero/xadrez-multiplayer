// Inicialização do Firebase (Auth + Firestore) — versão para o Expo Snack.
// Usa o SDK empacotado em ./firebase-sdk.js (o Snack não consegue instalar o
// pacote "firebase" do npm). As credenciais ficam em firebaseConfig.json.
import { initializeApp, getApps, getApp, initializeAuth, getAuth, getReactNativePersistence, getFirestore } from './firebase-sdk';
import AsyncStorage from '@react-native-async-storage/async-storage';
import firebaseConfig from './firebaseConfig.json';

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

function createAuth() {
  try {
    // Mantém o usuário logado entre aberturas do app.
    return initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
  } catch {
    return getAuth(app);
  }
}

export const auth = createAuth();
// E-mails do Firebase Auth (ex.: redefinição de senha) em português.
auth.languageCode = 'pt-BR';
export const db = getFirestore(app);
