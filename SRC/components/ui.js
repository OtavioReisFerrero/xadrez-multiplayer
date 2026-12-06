// Componentes visuais reutilizáveis e paleta de cores do app.
import { Pressable, Text, TextInput, StyleSheet, ActivityIndicator, View } from 'react-native';

export const colors = {
  bg: '#F4F1EA',
  card: '#FFFFFF',
  primary: '#1F3A2E',
  accent: '#C8963E',
  text: '#1D1D1B',
  muted: '#6B6B66',
  danger: '#B3261E',
  border: '#DDD6C8',
  lightSquare: '#EEDDBB',
  darkSquare: '#7A5C3E',
};

export function Button({ title, onPress, variant = 'primary', loading, disabled, style }) {
  const v = variants[variant];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        v.button,
        (pressed || disabled) && { opacity: 0.6 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={v.text.color} />
      ) : (
        <Text style={[styles.buttonText, v.text]}>{title}</Text>
      )}
    </Pressable>
  );
}

export function Input(props) {
  return <TextInput placeholderTextColor={colors.muted} {...props} style={[styles.input, props.style]} />;
}

export function Card({ children, style }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

const variants = {
  primary: { button: { backgroundColor: colors.primary }, text: { color: '#fff' } },
  accent: { button: { backgroundColor: colors.accent }, text: { color: '#1D1D1B' } },
  outline: {
    button: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.primary },
    text: { color: colors.primary },
  },
  danger: { button: { backgroundColor: colors.danger }, text: { color: '#fff' } },
};

const styles = StyleSheet.create({
  button: {
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
  },
  buttonText: { fontSize: 16, fontWeight: '700' },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.text,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
