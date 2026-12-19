(() => {
const { getCategory, formatCurrency } = window.LedgerTransactions;

function renderCategoryBreakdown(container, transactions) {
  container.replaceChildren();
  const totals = new Map();
  transactions
    .filter((transaction) => transaction.type === "expense")
    .forEach((transaction) => {
      totals.set(transaction.category, (totals.get(transaction.category) ?? 0) + transaction.amount);
    });

  const categories = [...totals.entries()].sort((a, b) => b[1] - a[1]);
  if (categories.length === 0) {
    container.innerHTML = '<div class="empty-state"><span aria-hidden="true">🌼</span>還沒有支出，先把這裡留給好心情</div>';
    return;
  }

  const highest = categories[0][1];
  const fragment = document.createDocumentFragment();
  categories.forEach(([name, amount]) => {
    const category = getCategory(name, "expense");
    const row = document.createElement("div");
    row.className = "category-row";
    const label = document.createElement("div");
    label.className = "category-name";
    const icon = document.createElement("span");
    icon.className = "category-emoji";
    icon.textContent = category.icon;
    icon.setAttribute("aria-hidden", "true");
    const text = document.createElement("span");
    text.textContent = name;
    label.append(icon, text);

    const track = document.createElement("div");
    track.className = "category-track";
    track.setAttribute("role", "img");
    track.setAttribute("aria-label", `${name}，${Math.round((amount / highest) * 100)}%`);
    const fill = document.createElement("div");
    fill.className = "category-fill";
    fill.style.width = `${Math.max(8, (amount / highest) * 100)}%`;
    fill.style.setProperty("--bar-color", category.color);
    track.append(fill);

    const value = document.createElement("span");
    value.className = "category-amount";
    value.textContent = `$${formatCurrency(amount)}`;
    row.append(label, track, value);
    fragment.append(row);
  });
  container.append(fragment);
}

window.LedgerAnalysis = { renderCategoryBreakdown };
})();