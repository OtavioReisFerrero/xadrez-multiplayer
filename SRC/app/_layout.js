// Layout raiz: provê o contexto de autenticação e define a pilha de telas.
// Telas protegidas só ficam acessíveis com usuário autenticado (Stack.Protected).
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import { AuthProvider, useAuth } from '../lib/AuthContext';
import { colors } from '../components/ui';
import { gameScreenOptions } from '../components/arcade';

function RootStack() {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', backgroundColor: '#12121C' }}>
        <ActivityIndicator size="large" color="#39FF88" />
      </View>
    );
  }
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: '700' },
        contentStyle: { backgroundColor: colors.bg },
      }}
    >
      <Stack.Protected guard={!user}>
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="register" options={{ title: 'NOVO JOGADOR', ...gameScreenOptions }} />
        <Stack.Screen name="forgot" options={{ title: 'RECUPERAR SENHA', ...gameScreenOptions }} />
      </Stack.Protected>
      <Stack.Protected guard={!!user}>
        <Stack.Screen name="index" options={{ title: 'ARCADE GAMES', ...gameScreenOptions }} />
        <Stack.Screen name="single" options={{ title: 'Contra o computador' }} />
        <Stack.Screen name="lobby" options={{ title: 'Multiplayer' }} />
        <Stack.Screen name="match/[id]" options={{ title: 'Partida' }} />
        <Stack.Screen name="ranking" options={{ title: 'Ranking', ...gameScreenOptions }} />
        <Stack.Screen name="games/quiz" options={{ title: 'Quiz', ...gameScreenOptions }} />
        <Stack.Screen name="games/velha" options={{ title: 'Jogo da Velha', ...gameScreenOptions }} />
        <Stack.Screen name="games/naval" options={{ title: 'Batalha Naval', ...gameScreenOptions }} />
        <Stack.Screen name="games/memoria" options={{ title: 'Memória', ...gameScreenOptions }} />
        <Stack.Screen name="games/minado" options={{ title: 'Campo Minado', ...gameScreenOptions }} />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="light" />
      <RootStack />
    </AuthProvider>
  );
}
