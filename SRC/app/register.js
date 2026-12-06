// Tela de cadastro: apenas nome (exibido no ranking/partidas), e-mail e senha.
import { useState } from 'react';
import { ScrollView, Text, StyleSheet, Alert } from 'react-native';
import { Button, Input, colors } from '../components/ui';
import { register } from '../lib/userService';
import { friendlyError } from '../lib/errors';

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
      await register(name, email, password); // o layout redireciona para a home
    } catch (e) {
      Alert.alert('Não foi possível cadastrar', friendlyError(e));
      setLoading(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.label}>Nome de jogador</Text>
      <Input placeholder="Como você aparecerá no ranking" value={name} onChangeText={setName} maxLength={24} />
      <Text style={styles.label}>E-mail</Text>
      <Input placeholder="voce@email.com" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
      <Text style={styles.label}>Senha</Text>
      <Input placeholder="Mínimo 6 caracteres" secureTextEntry value={password} onChangeText={setPassword} />
      <Text style={styles.label}>Confirmar senha</Text>
      <Input placeholder="Repita a senha" secureTextEntry value={confirm} onChangeText={setConfirm} />
      <Button title="Cadastrar" onPress={handleRegister} loading={loading} style={{ marginTop: 20 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, gap: 6 },
  label: { fontWeight: '700', color: colors.text, marginTop: 10 },
});
