<p align="center">
  <img src="./docs/imagens/Cover.jpg" alt="Capa do projeto ContentFlow App">
</p>

> Planeje posts, organize ideias e acompanhe seus resultados em um só lugar.

---

# ✦ Sobre

O **ContentFlow App** é a versão mobile do [ContentFlow Web](https://github.com/RonyFonseca/ContentFlow-web), uma plataforma de planejamento e gestão de conteúdo para redes sociais.

Desenvolvido para social medias e criadores de conteúdo, o aplicativo permite organizar ideias, planejar publicações, acompanhar o fluxo de produção e visualizar métricas dos conteúdos em um só lugar.

A aplicação busca tornar o planejamento de conteúdo mais prático e organizado, permitindo que os usuários gerenciem suas publicações diretamente pelo celular.

---

## 📲 Download do aplicativo

Quer experimentar o ContentFlow?

**[⬇ Baixar ContentFlow App (APK)](LINK_DO_APK)**

> Disponível para dispositivos Android. O link de download será disponibilizado após a publicação da versão do aplicativo.

---

## ✦ Funcionalidades

### 🔐 Autenticação

- Cadastro de usuários
- Login e logout
- Validação de campos

### 💡 Banco de Ideias

- Criar, visualizar, editar e excluir ideias
- Filtrar ideias por status:
  - Todas
  - Usadas
- Transformar uma ideia em post planejado

### 📝 Gestão de Posts

- Criar, visualizar, editar e excluir posts
- Adicionar título, tipo de conteúdo, categoria, legenda e data
- Adicionar imagem aos posts
- Alterar o status de produção:
  - Planejado
  - Em andamento
  - Postado
- Filtrar posts por status:
  - Todos
  - Planejado
  - Em andamento
  - Postado

### 📅 Calendário

- Visualizar os posts organizados por data
- Acompanhar o planejamento das publicações

### 📊 Análise de Conteúdo

- Visualizar métricas dos conteúdos cadastrados
- Consultar informações por período
- Filtrar os dados apresentados

### 🔔 Notificações

- Consultar notificações
- Receber lembretes relacionados às datas planejadas dos posts
- Marcar notificações individualmente como lidas
- Marcar todas as notificações como lidas

---

## 🔄 Fluxo de Planejamento

O ContentFlow organiza a produção de conteúdo em três etapas:

```text
CONTEÚDO
   │
   ├── Banco de Ideias
   │      └── Transformar ideia em post
   │
   └── Planejamento
          │
          ├── Planejado
          ├── Em andamento
          └── Postado
```

---

## ✦ Tecnologias utilizadas

### 📱 Desenvolvimento Mobile

- **React Native** — desenvolvimento da interface mobile.
- **React 19** — construção da interface e gerenciamento de estados.
- **Expo SDK 57** — ferramentas e recursos para desenvolvimento mobile.
- **Expo Router** — gerenciamento da navegação por rotas baseadas em arquivos.
- **TypeScript** — tipagem estática e maior segurança no desenvolvimento.
- **React Native Web** — suporte à execução da aplicação em ambiente web.

### 🎨 Interface e Design

- **NativeWind 4** — estilização dos componentes utilizando classes utilitárias.
- **Tailwind CSS 3** — configuração de estilos, cores e tipografia.
- **Poppins** — tipografia utilizada na aplicação.
- **Phosphor React Native** — biblioteca de ícones.
- **Expo Linear Gradient** — aplicação de gradientes na interface.
- **Figma** — prototipação das telas e definição da identidade visual.

### 🔌 Comunicação e Recursos do Dispositivo

- **Axios** — comunicação HTTP com a API do ContentFlow.
- **Expo SecureStore** — armazenamento seguro do token de autenticação.
- **AsyncStorage** — armazenamento local de dados.
- **Expo Notifications** — gerenciamento de notificações locais.
- **Expo Document Picker** — seleção de arquivos no dispositivo.
- **React Native Keyboard Aware Scroll View** — adaptação de formulários à abertura do teclado.

### 🛠️ Ferramentas de Desenvolvimento

- **Visual Studio Code** — ambiente de desenvolvimento.
- **Git e GitHub** — versionamento e colaboração.
- **EAS Build** — geração de builds para distribuição do aplicativo.

---

## 🎨 Design e Experiência

A interface do ContentFlow App foi prototipada no Figma, com foco em usabilidade, organização visual, consistência e acessibilidade.

### ✦ Protótipo no Figma

[Visualizar o protótipo do ContentFlow](https://www.figma.com/design/Q7mCjCD4lsEHdAO4eLQ9xd/ContentFlow?node-id=1321-5917)

### Principais telas

- Autenticação (Login e Cadastro)
- Dashboard
- Banco de Ideias
- Criação e edição de posts
- Meus Posts
- Calendário
- Análise de Conteúdo
- Notificações
- Perfil

### Diretrizes de design

- Hierarquia visual e organização das informações
- Consistência de cores e tipografia
- Componentização e reutilização de elementos
- Fluxos de navegação intuitivos
- Atenção à acessibilidade e à experiência do usuário

---

## 🧩 Arquitetura

O ContentFlow App utiliza uma arquitetura baseada em componentes reutilizáveis e rotas organizadas pelo **Expo Router**.

A aplicação é desenvolvida em React Native com TypeScript, separando as responsabilidades da interface, navegação e comunicação com a API.

A comunicação com o backend é realizada por meio de requisições HTTP utilizando **Axios**, permitindo o acesso aos dados e às funcionalidades disponibilizadas pela API do ContentFlow.

O armazenamento do token de autenticação é realizado localmente com **Expo SecureStore**, enquanto o AsyncStorage é utilizado para armazenar dados auxiliares no dispositivo.

---

## ➜ Como executar o projeto

### Pré-requisitos

- [Node.js](https://nodejs.org/)
- npm
- [Expo Go](https://expo.dev/go) ou emulador Android compatível

### 1. Clone o repositório

```bash
git clone https://github.com/Jamilly-Pedrosa/ContentFlow-app.git
```

### 2. Acesse a pasta do projeto

```bash
cd ContentFlow-app
```

### 3. Instale as dependências

```bash
npm install
```

### 4. Configure as variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
EXPO_PUBLIC_API_URL=https://contentflow-api-iu7o.onrender.com
```

> Utilize o endereço público da API hospedada para permitir a comunicação entre o aplicativo e o backend.

### 5. Inicie o aplicativo

```bash
npx expo start
```

Após iniciar o Expo, utilize o QR Code para abrir o aplicativo no Expo Go ou execute-o em um emulador Android compatível.

---

## ✦ Desenvolvedores

[Jamilly Pedrosa](https://github.com/Jamilly-Pedrosa) & [Rony Fonseca](https://github.com/RonyFonseca)
