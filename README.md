# Aguiar Movies

Aplicativo mobile de comunidade para filmes e séries, construído com React Native + Expo. Permite explorar títulos populares, criar listas, escrever reviews e interagir no fórum.

---

## Stack

| Camada | Tecnologia |
|---|---|
| Framework | Expo SDK 54 + React Native 0.81 (New Architecture) |
| Navegação | Expo Router v6 (file-based) |
| Estado servidor | TanStack Query v5 |
| Estado global | Zustand v5 |
| HTTP | Axios com interceptor JWT |
| Formulários | React Hook Form + Zod v4 |
| Imagens | expo-image |
| Ícones | @expo/vector-icons (Ionicons) |
| Backend | Django REST Framework (local) |

---

## Pré-requisitos

- Node.js 18+
- npm ou yarn
- Expo Go (dispositivo físico) ou Android Emulator / iOS Simulator
- Backend Django rodando localmente

---

## Instalação

```bash
# Clone o repositório
git clone <repo-url>
cd aguiar-movies-native

# Instale as dependências
npm install

# Configure as variáveis de ambiente
cp .env.example .env
# Edite .env se necessário (padrão: porta 8000)
```

---

## Variáveis de ambiente

Copie `.env.example` para `.env` e ajuste conforme seu ambiente:

```env
EXPO_PUBLIC_API_PORT=8000
```

> O IP da máquina de desenvolvimento é detectado automaticamente via `Constants.expoConfig.hostUri` do Expo — não é necessário configurar manualmente.

---

## Executando

```bash
# Iniciar o Metro bundler
npx expo start

# Abrir no Android
npx expo start --android

# Abrir no iOS
npx expo start --ios
```

---

## Estrutura do projeto

```
├── app/                        # Rotas (Expo Router)
│   ├── (app)/                  # Área autenticada
│   │   └── (tabs)/             # Tab bar principal
│   │       ├── index.tsx       # Home — filmes e séries em alta
│   │       ├── search.tsx      # Busca multi-tipo
│   │       ├── forum.tsx       # Fórum da comunidade
│   │       ├── lists.tsx       # Favoritos e watchlist
│   │       └── notifications.tsx
│   ├── (auth)/                 # Login e cadastro
│   ├── movie/[tmdb_id].tsx     # Detalhe de filme
│   ├── tv/[tmdb_id].tsx        # Detalhe de série
│   ├── person/[tmdb_id].tsx    # Detalhe de pessoa
│   └── post/                   # Fórum — detalhe e criação
├── src/
│   ├── api/                    # Funções de chamada HTTP
│   ├── components/             # Componentes reutilizáveis
│   ├── constants/              # Cores e helpers TMDB
│   ├── features/               # Hooks por domínio (TanStack Query)
│   ├── lib/                    # Storage, axios auth
│   ├── store/                  # Zustand (auth)
│   └── types/                  # Tipos TypeScript
└── assets/                     # Imagens e ícones estáticos
```

---

## Funcionalidades

- Autenticação com JWT (login, cadastro, refresh automático)
- Filmes e séries populares com scroll infinito
- Busca por filmes, séries e pessoas
- Página de detalhe com elenco, sinopse e posts do fórum
- Favoritos e watchlist (marcar como assistido)
- Reviews com nota em estrelas
- Fórum com posts, comentários e curtidas
- Notificações em tempo real (polling a cada 30s)
- Design premium dark mode com identidade visual Aguiar Movies

---

## Backend

O app consome uma API Django REST Framework local. Certifique-se de que o servidor está rodando em `localhost:8000` antes de iniciar o app.

O app resolve o IP correto automaticamente:
- **Expo Go (dispositivo físico):** usa o IP da máquina via `hostUri`
- **Emulador Android:** usa `10.0.2.2`
- **Web:** usa `localhost`
