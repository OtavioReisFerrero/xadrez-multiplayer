// Qualquer endereço desconhecido (ex.: /index.html na prévia Web do Expo Snack)
// leva para o console (se logado) ou para o login. Se o redirecionamento
// automático não acontecer, o botão abaixo faz o mesmo.
import { useEffect } from 'react';
import { View, Text, Pressable } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useAuth } from '../lib/AuthContext';

export default function NotFound() {
  const router = useRouter();
  const { user } = useAuth();
  const target = user ? '/' : '/login';

  useEffect(() => {
    const t = setTimeout(() => router.replace(target), 100);
    return () => clearTimeout(t);
  }, [target]);

  return (
    <View style={{ flex: 1, backgroundColor: '#12121C', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
      <Stack.Screen options={{ headerShown: false }} />
      <Text style={{ fontSize: 64 }}>🎮</Text>
      <Text style={{ color: '#39FF88', fontSize: 26, fontWeight: '900' }}>ARCADE GAMES</Text>
      <Pressable
        onPress={() => router.replace(target)}
        style={{ backgroundColor: '#39FF88', paddingVertical: 14, paddingHorizontal: 28, borderRadius: 10 }}
      >
        <Text style={{ color: '#111', fontWeight: '900', fontSize: 16 }}>▶ PRESS START</Text>
      </Pressable>
    </View>
  );
}
