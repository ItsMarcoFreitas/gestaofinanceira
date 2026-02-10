# Gestão Financeira

Um aplicativo web moderno para gestão financeira pessoal desenvolvido com React, TypeScript e TailwindCSS.

## Funcionalidades

- 📊 **Dashboard**: Visualização completa do resumo financeiro com saldo, receitas, despesas e transações recentes
- 💰 **Transações**: Registro completo de receitas e despesas com categorias e filtros avançados
- 🏷️ **Categorias**: Gerenciamento de categorias personalizadas com cores e orçamentos
- 📈 **Relatórios**: Análise detalhada com gráficos interativos e comparativos mensais
- 💾 **Armazenamento Local**: Dados salvos localmente no navegador
- 📱 **Responsivo**: Interface adaptada para desktop e dispositivos móveis

## Tecnologias

- **Frontend**: React 18 + TypeScript
- **Estilização**: TailwindCSS
- **Gráficos**: Recharts
- **Ícones**: Lucide React
- **Manipulação de Datas**: date-fns
- **Roteamento**: React Router
- **Build Tool**: Vite

## Instalação

1. Clone o repositório:

```bash
git clone <URL-DO-REPOSITORIO>
cd vendasapp
```

2. Instale as dependências:

```bash
npm install
```

3. Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

4. Abra seu navegador e acesse `http://localhost:5173`

## Scripts Disponíveis

- `npm run dev` - Inicia o servidor de desenvolvimento
- `npm run build` - Build para produção
- `npm run preview` - Preview do build de produção
- `npm run lint` - Executa o linter

## Estrutura do Projeto

```
src/
├── components/          # Componentes reutilizáveis
│   └── Layout.tsx      # Layout principal com navegação
├── pages/              # Páginas da aplicação
│   ├── Dashboard.tsx   # Dashboard principal
│   ├── Transactions.tsx # Gerenciamento de transações
│   ├── Categories.tsx   # Gerenciamento de categorias
│   └── Reports.tsx     # Relatórios e gráficos
├── types/              # Definições de tipos TypeScript
│   └── index.ts        # Interfaces principais
├── utils/              # Utilitários
│   └── storage.ts      # Gerenciamento de armazenamento local
├── App.tsx             # Componente principal
├── main.tsx            # Ponto de entrada
└── index.css           # Estilos globais
```

## Como Usar

### 1. Dashboard

- Visualize o resumo financeiro completo
- Acompanhe saldo total, receitas e despesas
- Veja as transações mais recentes
- Analise as categorias mais usadas no mês

### 2. Transações

- Adicione novas receitas e despesas
- Edite ou exclua transações existentes
- Filtre por tipo, categoria ou descrição
- Use a busca para encontrar transações específicas

### 3. Categorias

- Crie categorias personalizadas para organizar suas transações
- Defina cores para identificação visual
- Configure orçamentos mensais para categorias de despesas
- Edite ou remova categorias quando necessário

### 4. Relatórios

- Visualize gráficos de evolução mensal
- Analise a distribuição de despesas por categoria
- Compare receitas e despesas ao longo do tempo
- Escolha diferentes períodos para análise

## Armazenamento de Dados

O aplicativo utiliza `localStorage` do navegador para armazenar todos os dados localmente. Isso significa que:

- ✅ Seus dados ficam privados e seguros no seu dispositivo
- ✅ Não é necessário cadastro ou login
- ✅ O aplicativo funciona offline após o primeiro carregamento
- ⚠️ Os dados são específicos do navegador e dispositivo
- ⚠️ Limpar os dados do navegador apagará suas transações

## Dados de Exemplo

Ao usar o aplicativo pela primeira vez, algumas categorias padrão são criadas automaticamente:

**Receitas:**

- Salário
- Freelance
- Investimentos

**Despesas:**

- Alimentação
- Transporte
- Moradia
- Saúde
- Educação
- Lazer
- Outros

## Desenvolvimento

### Adicionando Novas Funcionalidades

1. Crie novos componentes em `src/components/`
2. Adicione novas páginas em `src/pages/`
3. Defina tipos em `src/types/index.ts`
4. Atualize o roteamento em `src/App.tsx`

### Estilização

O projeto utiliza TailwindCSS com configurações personalizadas:

- Cores primárias definidas no `tailwind.config.js`
- Classes utilitárias em `src/index.css`
- Design responsivo com mobile-first

## Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/nova-funcionalidade`)
3. Commit suas mudanças (`git commit -am 'Adiciona nova funcionalidade'`)
4. Push para a branch (`git push origin feature/nova-funcionalidade`)
5. Abra um Pull Request

## Licença

Este projeto está licenciado sob a MIT License.

## Suporte

Se encontrar algum problema ou tiver sugestões, por favor:

1. Verifique se já existe uma issue aberta
2. Crie uma nova issue descrevendo o problema
3. Forneça detalhes sobre seu ambiente (navegador, SO, etc.)

---

**Desenvolvido com ❤️ para ajudar na gestão financeira pessoal**
