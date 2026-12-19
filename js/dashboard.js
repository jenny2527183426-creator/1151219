(() => {
const { formatCurrency } = window.LedgerTransactions;

function renderDashboard(transactions, month) {
  const monthTransactions = transactions.filter((transaction) => transaction.date.startsWith(month));
  const income = monthTransactions
    .filter((transaction) => transaction.type === "income")
    .reduce((sum, transaction) => sum + transaction.amount, 0);
  const expense = monthTransactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((sum, transaction) => sum + transaction.amount, 0);

  document.querySelector("#monthly-income").textContent = `$${formatCurrency(income)}`;
  document.querySelector("#monthly-expense").textContent = `$${formatCurrency(expense)}`;
  document.querySelector("#monthly-balance").textContent = `$${formatCurrency(income - expense)}`;
  document.querySelector("#current-month").textContent = formatMonth(month);
  document.querySelector("#category-month-label").textContent = formatMonth(month);
  document.querySelector("#record-count").textContent = `${monthTransactions.length} 筆`;
  return monthTransactions;
}

function formatMonth(month) {
  const [year, monthNumber] = month.split("-").map(Number);
  return `${year} 年 ${monthNumber} 月`;
}

window.LedgerDashboard = { renderDashboard, formatMonth };
})();