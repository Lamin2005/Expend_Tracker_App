export const getAppSettings = async (db) => {
  return await db.getAllAsync("SELECT key, value FROM app_settings");
};

export const saveAppSetting = async (db, key, value) => {
  await db.runAsync(
    "INSERT OR REPLACE INTO app_settings (key, value) VALUES (?, ?)",
    key,
    String(value),
  );
};

export const getTransactionSummary = async (db) => {
  return await db.getFirstAsync(`
    SELECT
      COUNT(*) AS transactionCount,
      COALESCE(SUM(CASE WHEN LOWER(type) = 'income' THEN amount ELSE 0 END), 0) AS totalIncome,
      COALESCE(SUM(CASE WHEN LOWER(type) = 'expense' THEN amount ELSE 0 END), 0) AS totalExpenses
    FROM transactions
  `);
};

export const getTransactionsForExport = async (db) => {
  return await db.getAllAsync(`
    SELECT id, type, amount, title, category, date, note
    FROM transactions
    ORDER BY date DESC, id DESC
  `);
};

export const clearAllTransactions = async (db) => {
  await db.runAsync("DELETE FROM transactions");
};
