// Qualquer endereço desconhecido (ex.: /index.html na prévia Web do Expo Snack)
// volta para a tela inicial; se não houver login, o layout leva para o login.
import { Redirect } from 'expo-router';

export default function NotFound() {
  return <Redirect href="/" />;
}
