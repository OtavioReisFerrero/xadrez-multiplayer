// Tela de autenticação (login com e-mail e senha no Firebase Auth),
// no visual de "tela de abertura" do console Arcade Games.
import { useState } from 'react';
import { View, Text, KeyboardAvoidingView, Platform, Alert, ScrollView, TextInput, Pressable, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { arcade } from '../components/arcade';
import { authStyles as styles } from '../components/authStyles';
import { login } from '../lib/userService';
import { friendlyError } from '../lib/errors';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!email || !password) return Alert.alert('Atenção', 'Preencha e-mail e senha.');
    setLoading(true);
    try {
      await login(email, password); // o layout leva para o console de jogos
    } catch (e) {
      Alert.alert('Não foi possível entrar', friendlyError(e));
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: arcade.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.icons}>♞ ❓ ⭕ 🚢 🧠 💣</Text>
        <Text style={styles.logo}>🎮</Text>
        <Text style={styles.title}>ARCADE GAMES</Text>
        <Text style={styles.subtitle}>Xadrez · Quiz · Jogo da Velha · Batalha Naval · Memória · Campo Minado</Text>

        <View style={styles.form}>
          <Text style={styles.label}>E-MAIL</Text>
          <TextInput
            style={styles.input}
            placeholder="voce@email.com"
            placeholderTextColor={arcade.muted}
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
          <Text style={styles.label}>SENHA</Text>
          <TextInput
            style={styles.input}
            placeholder="••••••"
            placeholderTextColor={arcade.muted}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            onSubmitEditing={handleLogin}
          />
          <Pressable onPress={() => router.push({ pathname: '/forgot', params: { email } })} style={styles.linkBtn}>
            <Text style={styles.linkText}>Esqueci minha senha</Text>
          </Pressable>
          <Pressable onPress={handleLogin} disabled={loading} style={({ pressed }) => [styles.btn, styles.primary, pressed && { opacity: 0.7 }]}>
            {loading ? <ActivityIndicator color="#111" /> : <Text style={styles.primaryText}>▶ PRESS START</Text>}
          </Pressable>
          <Pressable onPress={() => router.push('/register')} style={({ pressed }) => [styles.btn, styles.outline, pressed && { opacity: 0.7 }]}>
            <Text style={styles.outlineText}>+ NOVO JOGADOR (CADASTRO)</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
