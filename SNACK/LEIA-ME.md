# Versão para o Expo Snack

O instalador de pacotes do Expo Snack não consegue instalar o pacote `firebase`
("Failed to resolve dependency 'firebase@...'"). Por isso esta pasta traz a pasta
`lib` adaptada, com o Firebase SDK empacotado no arquivo `lib/firebase-sdk.js`.

As telas (`SRC/app`) e os componentes (`SRC/components`) são os mesmos do projeto
principal. Só mudam `App.js`, `package.json` e a pasta `lib`.

## Como montar o Snack

1. Em <https://snack.expo.dev>, arraste para o editor as pastas `app` e `components`
   da pasta `SRC`.
2. Arraste também, **desta pasta SNACK**, a pasta `lib`, o `App.js` e o `package.json`
   (substituindo os existentes).
3. No rodapé, escolha a versão mais nova do Expo e aceite as dependências que o
   Snack pedir (async-storage, react-native-screens, safe-area-context etc.).
4. Se o Snack adicionar sozinho `"firebase"` ou `"firebase/auth"` no `package.json`,
   apague essas linhas: o Firebase já está dentro de `lib/firebase-sdk.js`.
