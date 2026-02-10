import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { migrateLocalStorageToFirebase } from "../utils/migration";

export default function MigrationButton() {
  const { currentUser } = useAuth();
  const [isMigrating, setIsMigrating] = useState(false);
  const [message, setMessage] = useState("");

  const handleMigrate = async () => {
    if (!currentUser) {
      setMessage("Você precisa estar logado para migrar dados.");
      return;
    }

    setIsMigrating(true);
    setMessage("Iniciando migração...");

    try {
      const success = await migrateLocalStorageToFirebase(currentUser.uid);
      if (success) {
        setMessage("✅ Migração concluída com sucesso! Recarregue a página.");
      } else {
        setMessage("❌ Erro na migração. Verifique o console.");
      }
    } catch (error: any) {
      setMessage("❌ Erro na migração: " + error.message);
    } finally {
      setIsMigrating(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 bg-white p-4 rounded-lg shadow-lg border max-w-sm">
      <h3 className="font-bold text-sm mb-2">🔄 Migração de Dados</h3>
      <p className="text-xs text-gray-600 mb-3">
        Seus dados antigos não apareceram? Clique para migrar do localStorage
        para o Firebase.
      </p>
      <button
        onClick={handleMigrate}
        disabled={isMigrating || !currentUser}
        className="w-full bg-blue-600 text-white px-3 py-2 rounded text-sm hover:bg-blue-700 disabled:opacity-50"
      >
        {isMigrating ? "Migrando..." : "Migrar Dados"}
      </button>
      {message && (
        <p className="text-xs mt-2 p-2 bg-gray-100 rounded">{message}</p>
      )}
    </div>
  );
}
