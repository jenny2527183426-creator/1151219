(() => {
const CATEGORIES = {
  expense: [
    { name: "飲食", icon: "🍰", color: "#e8a9a8" },
    { name: "交通", icon: "🚲", color: "#9bcbb7" },
    { name: "購物", icon: "🛍️", color: "#c0aee0" },
    { name: "居家", icon: "🏡", color: "#e8c67f" },
    { name: "娛樂", icon: "🎨", color: "#e9ab85" },
    { name: "醫療", icon: "🌷", color: "#e6a8bb" },
    { name: "其他", icon: "✨", color: "#a9b8c5" },
  ],
  income: [
    { name: "薪水", icon: "💼", color: "#9bcbb7" },
    { name: "獎金", icon: "🎁", color: "#e8c67f" },
    { name: "投資", icon: "🌱", color: "#a9c48e" },
    { name: "其他", icon: "✨", color: "#c0aee0" },
  ],
};

const categoryLookup = new Map(
  Object.entries(CATEGORIES).flatMap(([type, categories]) =>
    categories.map((category) => [`${type}:${category.name}`, category])
  )
);

function getCategory(name, type = "expense") {
  return categoryLookup.get(`${type}:${name}`) ?? { name, icon: "✨", color: "#a9b8c5" };
}

function updateCategoryOptions(select, type, selected = "") {
  const categories = CATEGORIES[type];
  select.replaceChildren(
    ...categories.map(({ name, icon }) => {
      const option = document.createElement("option");
      option.value = name;
      option.textContent = `${icon}  ${name}`;
      option.selected = name === selected;
      return option;
    })
  );
}

function renderTransactions(container, transactions, onDelete) {
  container.replaceChildren();
  const sorted = [...transactions].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);

  if (sorted.length === 0) {
    container.innerHTML = '<div class="empty-state"><span aria-hidden="true">🧺</span>這個月還沒有紀錄<br>新增一筆，開始整理日常吧</div>';
    return;
  }

  const fragment = document.createDocumentFragment();
  sorted.forEach((transaction) => {
    const category = getCategory(transaction.category, transaction.type);
    const row = document.createElement("article");
    row.className = "transaction-row";

    const icon = document.createElement("span");
    icon.className = "transaction-emoji";
    icon.textContent = category.icon;
    icon.setAttribute("aria-hidden", "true");

    const info = document.createElement("div");
    info.className = "transaction-info";
    const title = document.createElement("p");
    title.className = "transaction-title";
    title.textContent = transaction.note || transaction.category;
    const meta = document.createElement("p");
    meta.className = "transaction-meta";
    meta.textContent = `${transaction.date.replaceAll("-", "/")} · ${transaction.category}`;
    info.append(title, meta);

    const amount = document.createElement("span");
    amount.className = `transaction-amount ${transaction.type}`;
    amount.textContent = `${transaction.type === "income" ? "+" : "−"}${formatCurrency(transaction.amount)}`;

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.textContent = "×";
    deleteButton.setAttribute("aria-label", `刪除 ${transaction.note || transaction.category} 紀錄`);
    deleteButton.addEventListener("click", () => onDelete(transaction.id));

    row.append(icon, info, amount, deleteButton);
    fragment.append(row);
  });
  container.append(fragment);
}

function formatCurrency(amount) {
  return new Intl.NumberFormat("zh-TW", {
    maximumFractionDigits: 0,
  }).format(amount);
}

window.LedgerTransactions = {
  CATEGORIES,
  getCategory,
  updateCategoryOptions,
  renderTransactions,
  formatCurrency,
};
})();