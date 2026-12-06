// Tela "Esqueci minha senha": envia o e-mail de redefinição do Firebase Auth.
import { useState } from 'react';
import { View, ScrollView, Text, Alert, TextInput, Pressable, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { arcade } from '../components/arcade';
import { authStyles as styles } from '../components/authStyles';
import { resetPassword } from '../lib/userService';
import { friendlyError } from '../lib/errors';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [email, setEmail] = useState(typeof params.email === 'string' ? params.email : '');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSend() {
    if (!email.trim()) return Alert.alert('Atenção', 'Informe o e-mail da sua conta.');
    setLoading(true);
    try {
      await resetPassword(email);
      setSent(true);
    } catch (e) {
      Alert.alert('Não foi possível enviar', friendlyError(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: arcade.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={[styles.container, { justifyContent: 'flex-start' }]} keyboardShouldPersistTaps="handled">
        <Text style={styles.logo}>🔑</Text>
        <Text style={[styles.title, { fontSize: 24, marginBottom: 6 }]}>ESQUECEU A SENHA?</Text>
        <Text style={[styles.subtitle, { marginBottom: 18 }]}>
          Informe o e-mail da sua conta. Enviaremos um link para você criar uma nova senha.
        </Text>

        <View style={styles.form}>
          {sent ? (
            <>
              <Text style={{ color: arcade.neon, fontSize: 16, fontWeight: '800', textAlign: 'center' }}>✔ E-mail enviado!</Text>
              <Text style={{ color: arcade.text, textAlign: 'center', marginTop: 6 }}>
                Se existir uma conta com {email.trim()}, você receberá o link em alguns minutos. Verifique também a
                caixa de spam. Depois de trocar a senha, volte e faça login.
              </Text>
              <Pressable onPress={() => router.back()} style={({ pressed }) => [styles.btn, styles.primary, pressed && { opacity: 0.7 }]}>
                <Text style={styles.primaryText}>◀ VOLTAR AO LOGIN</Text>
              </Pressable>
              <Pressable onPress={() => setSent(false)} style={styles.linkBtn}>
                <Text style={styles.linkText}>Enviar novamente</Text>
              </Pressable>
            </>
          ) : (
            <>
              <Text style={styles.label}>E-MAIL</Text>
              <TextInput
                style={styles.input}
                placeholder="voce@email.com"
                placeholderTextColor={arcade.muted}
                autoCapitalize="none"
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
                onSubmitEditing={handleSend}
              />
              <Pressable onPress={handleSend} disabled={loading} style={({ pressed }) => [styles.btn, styles.primary, pressed && { opacity: 0.7 }]}>
                {loading ? <ActivityIndicator color="#111" /> : <Text style={styles.primaryText}>✉ ENVIAR LINK</Text>}
              </Pressable>
            </>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
