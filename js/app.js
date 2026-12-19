(() => {
const { loadTransactions, saveTransactions } = window.LedgerStorage;
const { renderCategoryBreakdown } = window.LedgerAnalysis;
const { renderDashboard } = window.LedgerDashboard;
const { renderTransactions, updateCategoryOptions } = window.LedgerTransactions;

const form = document.querySelector("#transaction-form");
const typeInput = document.querySelector("#transaction-type");
const categorySelect = document.querySelector("#category");
const dateInput = document.querySelector("#date");
const message = document.querySelector("#form-message");
const transactionList = document.querySelector("#transaction-list");
const categoryBreakdown = document.querySelector("#category-breakdown");
const today = new Date();
let activeMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
let transactions = loadTransactions();

dateInput.value = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, "0"),
  String(today.getDate()).padStart(2, "0"),
].join("-");
updateCategoryOptions(categorySelect, typeInput.value);
refresh();

document.querySelectorAll(".type-option").forEach((button) => {
  button.addEventListener("click", () => {
    typeInput.value = button.dataset.type;
    document.querySelectorAll(".type-option").forEach((option) => {
      const isActive = option === button;
      option.classList.toggle("is-active", isActive);
      option.setAttribute("aria-pressed", String(isActive));
    });
    updateCategoryOptions(categorySelect, typeInput.value);
  });
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const amount = Number(data.get("amount"));
  const date = String(data.get("date"));
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    showMessage("請輸入大於 0 的整數金額。", true);
    return;
  }
  if (!date || Number.isNaN(Date.parse(`${date}T00:00:00`))) {
    showMessage("請選擇有效日期。", true);
    return;
  }

  const transaction = {
    id: crypto.randomUUID(),
    type: typeInput.value,
    amount,
    category: String(data.get("category")),
    note: String(data.get("note")).trim(),
    date,
    createdAt: Date.now(),
  };
  transactions = [transaction, ...transactions];
  if (!saveTransactions(transactions)) {
    transactions = transactions.filter((item) => item.id !== transaction.id);
    showMessage("儲存失敗，請確認瀏覽器儲存空間可用後再試。", true);
    return;
  }

  activeMonth = date.slice(0, 7);
  const selectedType = typeInput.value;
  form.reset();
  typeInput.value = selectedType;
  dateInput.value = date;
  updateCategoryOptions(categorySelect, selectedType);
  showMessage("已經幫你記下來囉！", false);
  refresh();
});

document.querySelector("#previous-month").addEventListener("click", () => changeMonth(-1));
document.querySelector("#next-month").addEventListener("click", () => changeMonth(1));

function changeMonth(offset) {
  const [year, month] = activeMonth.split("-").map(Number);
  const next = new Date(year, month - 1 + offset, 1);
  activeMonth = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}`;
  refresh();
}

function refresh() {
  const monthTransactions = renderDashboard(transactions, activeMonth);
  renderCategoryBreakdown(categoryBreakdown, monthTransactions);
  renderTransactions(transactionList, monthTransactions, deleteTransaction);
}

function deleteTransaction(id) {
  const previous = transactions;
  transactions = transactions.filter((transaction) => transaction.id !== id);
  if (!saveTransactions(transactions)) {
    transactions = previous;
    showMessage("刪除失敗，請確認瀏覽器儲存空間可用後再試。", true);
    return;
  }
  refresh();
}

function showMessage(text, isError) {
  message.textContent = text;
  message.classList.toggle("is-error", isError);
}
})();