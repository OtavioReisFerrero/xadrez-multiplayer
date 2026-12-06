// Inicialização do Firebase (Auth + Firestore).
// As credenciais ficam em firebaseConfig.json (copiadas do Console do Firebase).
import { Platform } from 'react-native';
import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  initializeAuth,
  getAuth,
  getReactNativePersistence,
  browserLocalPersistence,
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import firebaseConfig from './firebaseConfig.json';

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

function createAuth() {
  try {
    // Mantém o usuário logado entre aberturas do app (AsyncStorage no celular).
    return initializeAuth(app, {
      persistence:
        Platform.OS === 'web' ? browserLocalPersistence : getReactNativePersistence(AsyncStorage),
    });
  } catch {
    // Já inicializado (ex.: fast refresh durante o desenvolvimento).
    return getAuth(app);
  }
}

export const auth = createAuth();
// E-mails do Firebase Auth (ex.: redefinição de senha) em português.
auth.languageCode = 'pt-BR';
export const db = getFirestore(app);
