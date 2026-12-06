// Hook compartilhado pelos jogos da Central: guarda o resultado da partida e
// grava no Firestore uma única vez (vitória soma pontos ao usuário).
import { useCallback, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { useAuth } from './AuthContext';
import { recordGameResult } from './userService';

export function useGameResult() {
  const { user } = useAuth();
  const saved = useRef(false);
  const [result, setResult] = useState(null); // { outcome, text, points }

  const finish = useCallback(
    (outcome, text, points = 0) => {
      if (saved.current) return;
      saved.current = true;
      const earned = outcome === 'win' ? points : 0;
      setResult({ outcome, text, points: earned });
      recordGameResult(user?.uid, outcome, earned).catch((e) =>
        Alert.alert('Erro ao salvar resultado', e.message)
      );
    },
    [user?.uid]
  );

  const reset = useCallback(() => {
    saved.current = false;
    setResult(null);
  }, []);

  return { result, finish, reset };
}
