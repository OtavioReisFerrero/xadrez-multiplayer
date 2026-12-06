// Layout raiz: provê o contexto de autenticação e define a pilha de telas.
// Telas protegidas só ficam acessíveis com usuário autenticado (Stack.Protected).
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import { AuthProvider, useAuth } from '../lib/AuthContext';
import { colors } from '../components/ui';

function RootStack() {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator size="large" color={colors.primary} />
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
        <Stack.Screen name="register" options={{ title: 'Criar conta' }} />
      </Stack.Protected>
      <Stack.Protected guard={!!user}>
        <Stack.Screen name="index" options={{ title: 'Xadrez Online' }} />
        <Stack.Screen name="single" options={{ title: 'Contra o computador' }} />
        <Stack.Screen name="lobby" options={{ title: 'Multiplayer' }} />
        <Stack.Screen name="match/[id]" options={{ title: 'Partida' }} />
        <Stack.Screen name="ranking" options={{ title: 'Ranking' }} />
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
