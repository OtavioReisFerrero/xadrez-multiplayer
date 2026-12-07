// Contexto global de autenticação: expõe o usuário do Firebase Auth e o
// perfil dele salvo no Firestore (coleção "users"), atualizado em tempo real.
import { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from './firebase-sdk';
import { auth } from './firebase';
import { subscribeProfile } from './userService';

const AuthContext = createContext({ user: null, profile: null, loading: true });

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubProfile = null;
    const unsubAuth = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (unsubProfile) {
        unsubProfile();
        unsubProfile = null;
      }
      if (u) {
        unsubProfile = subscribeProfile(u.uid, setProfile);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return () => {
      unsubAuth();
      if (unsubProfile) unsubProfile();
    };
  }, []);

  return <AuthContext.Provider value={{ user, profile, loading }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
