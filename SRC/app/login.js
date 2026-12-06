// Tela de autenticação (login com e-mail e senha no Firebase Auth).
import { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { Link } from 'expo-router';
import { Button, Input, colors } from '../components/ui';
import { login } from '../lib/userService';
import { friendlyError } from '../lib/errors';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!email || !password) return Alert.alert('Atenção', 'Preencha e-mail e senha.');
    setLoading(true);
    try {
      await login(email, password); // o layout redireciona para a home
    } catch (e) {
      Alert.alert('Não foi possível entrar', friendlyError(e));
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Text style={styles.logo}>♞</Text>
      <Text style={styles.title}>Xadrez Online</Text>
      <Text style={styles.subtitle}>Jogue contra o computador ou desafie outros jogadores</Text>

      <View style={styles.form}>
        <Input placeholder="E-mail" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
        <Input placeholder="Senha" secureTextEntry value={password} onChangeText={setPassword} />
        <Button title="Entrar" onPress={handleLogin} loading={loading} />
        <Link href="/register" asChild>
          <Button title="Criar uma conta" variant="outline" />
        </Link>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: colors.bg },
  logo: { fontSize: 72, textAlign: 'center', color: colors.primary },
  title: { fontSize: 32, fontWeight: '800', textAlign: 'center', color: colors.primary },
  subtitle: { fontSize: 15, textAlign: 'center', color: colors.muted, marginTop: 6, marginBottom: 32 },
  form: { gap: 12 },
});
