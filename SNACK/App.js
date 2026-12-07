// Ponto de entrada para o Expo Snack: carrega as telas da pasta app/ (Expo Router).
import { ExpoRoot } from 'expo-router';

export default function App() {
  const ctx = require.context('./app');
  return <ExpoRoot context={ctx} />;
}
