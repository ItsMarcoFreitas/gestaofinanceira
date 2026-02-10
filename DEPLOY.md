# Gestão Financeira Pessoal

Aplicação web de gestão financeira pessoal construída com React, TypeScript e Firebase.

## 🚀 Deploy no Vercel

### Pré-requisitos

- Conta no Vercel
- Repositório Git (GitHub, GitLab, etc.)

### Passos para Deploy

1. **Fazer push do código para repositório Git**

   ```bash
   git add .
   git commit -m "Ready for Vercel deploy"
   git push origin main
   ```

2. **Conectar com Vercel**

   - Acesse [vercel.com](https://vercel.com)
   - Clique em "New Project"
   - Importe seu repositório
   - Vercel detectará automaticamente que é um projeto Vite

3. **Variáveis de Ambiente**

   - Não são necessárias variáveis de ambiente para o Firebase
   - As configurações estão em `src/firebase/config.ts`

4. **Deploy**
   - Clique em "Deploy"
   - Aguarde o build completar
   - A aplicação estará disponível em `https://seu-projeto.vercel.app`

## 🔧 Configurações

- **Framework**: Vite
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Node Version**: 18.x (recomendado)

## 🌐 Funcionalidades

- ✅ Autenticação com Firebase
- ✅ Gestão de transações
- ✅ Gestão de categorias
- ✅ Dashboard com resumo financeiro
- ✅ Relatórios com gráficos
- ✅ Sincronização multi-dispositivo
- ✅ Dados salvos na nuvem

## 📱 Tecnologias

- React 18
- TypeScript
- TailwindCSS
- Firebase (Authentication + Firestore)
- Recharts (gráficos)
- React Router
- Vite (build tool)
