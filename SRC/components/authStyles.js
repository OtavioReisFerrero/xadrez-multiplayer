// Estilos compartilhados pelas telas de login e cadastro (tema do console).
import { StyleSheet } from 'react-native';
import { arcade } from './arcade';

export const authStyles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  icons: { textAlign: 'center', fontSize: 22, color: arcade.text, letterSpacing: 4, opacity: 0.8 },
  logo: { fontSize: 72, textAlign: 'center', marginTop: 8 },
  title: { fontSize: 32, fontWeight: '900', textAlign: 'center', color: arcade.neon, fontFamily: arcade.mono, letterSpacing: 2 },
  subtitle: { fontSize: 13, textAlign: 'center', color: arcade.muted, marginTop: 8, marginBottom: 28 },
  form: { gap: 8, backgroundColor: arcade.panel, padding: 18, borderRadius: 16, borderWidth: 2, borderColor: arcade.panel2 },
  label: { color: arcade.yellow, fontFamily: arcade.mono, fontWeight: '900', fontSize: 12, marginTop: 4 },
  input: {
    backgroundColor: arcade.bg,
    borderWidth: 2,
    borderColor: arcade.panel2,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: arcade.text,
  },
  linkBtn: { alignSelf: 'flex-end', paddingVertical: 4 },
  linkText: { color: arcade.yellow, fontSize: 13, fontWeight: '700', textDecorationLine: 'underline' },
  btn: { paddingVertical: 15, borderRadius: 10, alignItems: 'center', marginTop: 8 },
  primary: { backgroundColor: arcade.neon },
  primaryText: { color: '#111', fontFamily: arcade.mono, fontWeight: '900', fontSize: 16, letterSpacing: 1 },
  outline: { borderWidth: 2, borderColor: arcade.neon },
  outlineText: { color: arcade.neon, fontFamily: arcade.mono, fontWeight: '900', fontSize: 13 },
});
