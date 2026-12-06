// Tela de cadastro: apenas nome (exibido no ranking/partidas), e-mail e senha.
import { useState } from 'react';
import { View, ScrollView, Text, Alert, TextInput, Pressable, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { arcade } from '../components/arcade';
import { register } from '../lib/userService';
import { friendlyError } from '../lib/errors';
import { authStyles as styles } from '../components/authStyles';

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleRegister() {
    if (name.trim().length < 3) return Alert.alert('Atenção', 'Informe um nome com pelo menos 3 letras.');
    if (password.length < 6) return Alert.alert('Atenção', 'A senha deve ter pelo menos 6 caracteres.');
    if (password !== confirm) return Alert.alert('Atenção', 'As senhas não conferem.');
    setLoading(true);
    try {
      await register(name, email, password); // o layout leva para o console de jogos
    } catch (e) {
      Alert.alert('Não foi possível cadastrar', friendlyError(e));
      setLoading(false);
    }
  }

  const field = (label, props) => (
    <>
      <Text style={styles.label}>{label}</Text>
      <TextInput style={styles.input} placeholderTextColor={arcade.muted} {...props} />
    </>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: arcade.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={[styles.container, { justifyContent: 'flex-start' }]} keyboardShouldPersistTaps="handled">
        <Text style={[styles.title, { fontSize: 24, marginBottom: 6 }]}>CRIAR JOGADOR</Text>
        <Text style={[styles.subtitle, { marginBottom: 18 }]}>Seu nome aparecerá no ranking e nas partidas.</Text>
        <View style={styles.form}>
          {field('NOME DE JOGADOR', { placeholder: 'Ex.: Rainha Veloz', value: name, onChangeText: setName, maxLength: 24 })}
          {field('E-MAIL', { placeholder: 'voce@email.com', autoCapitalize: 'none', keyboardType: 'email-address', value: email, onChangeText: setEmail })}
          {field('SENHA', { placeholder: 'Mínimo 6 caracteres', secureTextEntry: true, value: password, onChangeText: setPassword })}
          {field('CONFIRMAR SENHA', { placeholder: 'Repita a senha', secureTextEntry: true, value: confirm, onChangeText: setConfirm })}
          <Pressable onPress={handleRegister} disabled={loading} style={({ pressed }) => [styles.btn, styles.primary, pressed && { opacity: 0.7 }]}>
            {loading ? <ActivityIndicator color="#111" /> : <Text style={styles.primaryText}>✔ CADASTRAR</Text>}
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
