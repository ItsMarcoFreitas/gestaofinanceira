import { firestoreService } from "../firebase/firestore";
import { storage } from "./storage";

export const migrateLocalStorageToFirebase = async (userId: string) => {
  try {
    console.log("Iniciando migração de dados do localStorage para Firebase...");

    // Migrar categorias
    const localCategories = storage.getCategories();
    if (localCategories.length > 0) {
      console.log(`Migrando ${localCategories.length} categorias...`);

      for (const category of localCategories) {
        // Verificar se já existe no Firebase
        const firebaseCategories = await firestoreService.getCategories(userId);
        const exists = firebaseCategories.some(
          (fc) => fc.name === category.name && fc.type === category.type
        );

        if (!exists) {
          await firestoreService.addCategory({
            ...category,
            userId,
          });
          console.log(`Categoria migrada: ${category.name}`);
        }
      }
    }

    // Migrar transações
    const localTransactions = storage.getTransactions();
    if (localTransactions.length > 0) {
      console.log(`Migrando ${localTransactions.length} transações...`);

      for (const transaction of localTransactions) {
        await firestoreService.addTransaction({
          description: transaction.description,
          amount: transaction.amount,
          type: transaction.type,
          category: transaction.category,
          date: transaction.date,
          userId,
        });
        console.log(`Transação migrada: ${transaction.description}`);
      }
    }

    console.log("Migração concluída com sucesso!");

    // Limpar localStorage após migração bem-sucedida
    if (confirm("Dados migrados com sucesso! Deseja limpar os dados locais?")) {
      localStorage.removeItem("finance_transactions");
      localStorage.removeItem("finance_categories");
      console.log("Dados locais limpos.");
    }

    return true;
  } catch (error) {
    console.error("Erro na migração:", error);
    return false;
  }
};
