(() => {
const STORAGE_KEY = "little-days-ledger-v1";

function loadTransactions() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === null) return [];
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) throw new Error("記帳資料格式不正確。");

    return parsed.filter((item) =>
      item &&
      typeof item.id === "string" &&
      (item.type === "income" || item.type === "expense") &&
      Number.isFinite(item.amount) &&
      item.amount > 0 &&
      typeof item.category === "string" &&
      typeof item.date === "string"
    );
  } catch (error) {
    console.error("無法讀取記帳資料：", error);
    return [];
  }
}

function saveTransactions(transactions) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    return true;
  } catch (error) {
    console.error("無法儲存記帳資料：", error);
    return false;
  }
}

window.LedgerStorage = { loadTransactions, saveTransactions };
})();