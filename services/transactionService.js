// CREATE
export const createTransaction = async (db, transaction) => {
  const { type, amount, title, category, date, note } = transaction;

  const result = await db.runAsync(
    `INSERT INTO transactions
    (type, amount, title, category, date, note)
    VALUES (?, ?, ?, ?, ?, ?)`,
    type,
    amount,
    title,
    category,
    date,
    note || "",
  );

  console.log(result);
  
  return result.lastInsertRowId;
};

// READ ALL
export const getTransactions = async (db) => {
  return await db.getAllAsync(
    `SELECT * FROM transactions
     ORDER BY date DESC, id DESC`,
  );
};

// READ ONE
export const getTransactionById = async (db, id) => {
  return await db.getFirstAsync(
    "SELECT * FROM transactions WHERE id = ?",
    Number(id),
  );
};

// UPDATE
export const updateTransaction = async (db, id, transaction) => {
  const { type, amount, title, category, date, note } = transaction;

  await db.runAsync(
    `UPDATE transactions SET
      type = ?,
      amount = ?,
      title = ?,
      category = ?,
      date = ?,
      note = ?,
      updated_at = CURRENT_TIMESTAMP
     WHERE id = ?`,
    type,
    amount,
    title,
    category,
    date,
    note || "",
    Number(id),
  );
};

// DELETE
export const deleteTransaction = async (db, id) => {
  await db.runAsync("DELETE FROM transactions WHERE id = ?", Number(id));
};
