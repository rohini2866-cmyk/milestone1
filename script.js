
const form = document.getElementById("transaction-form");

const description = document.getElementById("description");
const amount = document.getElementById("amount");
const type = document.getElementById("type");
const category = document.getElementById("category");
const date = document.getElementById("date");

const list = document.getElementById("transaction-list");
const incomeDisplay = document.getElementById("income");
const expenseDisplay = document.getElementById("expense");
const balanceDisplay = document.getElementById("balance");

const submitBtn = document.getElementById("submit-btn");
const cancelBtn = document.getElementById("cancel-btn");
const message = document.getElementById("form-message");
const filter = document.getElementById("filter");

let transactions = [];

try {
    const saved = JSON.parse(
        localStorage.getItem("transactions") || "[]"
    );

    if (Array.isArray(saved)) {
        transactions = saved.filter(item =>
            item &&
            typeof item.id === "string" &&
            typeof item.description === "string" &&
            typeof item.category === "string" &&
            typeof item.date === "string" &&
            Number.isFinite(item.amount) &&
            item.amount > 0 &&
            ["income", "expense"].includes(item.type)
        );
    }
} catch {
    transactions = [];
}

let editingId = null;

// SET TODAY'S DATE

date.value = new Date().toLocaleDateString("en-CA");

// SAVE DATA

function saveTransactions() {
    try {
        localStorage.setItem(
            "transactions",
            JSON.stringify(transactions)
        );
    } catch {
        message.textContent = "Unable to save data in this browser.";
    }
}

// CURRENCY FORMAT

function formatMoney(value) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(value);
}

// UPDATE SUMMARY

function updateSummary() {

    const totalIncome = transactions
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0);

    const totalExpense = transactions
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0);

    const balance = totalIncome - totalExpense;

    incomeDisplay.textContent = formatMoney(totalIncome);
    expenseDisplay.textContent = formatMoney(totalExpense);
    balanceDisplay.textContent = formatMoney(balance);
}

// DISPLAY TRANSACTIONS

function displayTransactions() {

    list.innerHTML = "";

    const filtered = transactions.filter(item => {
        return filter.value === "all" ||
               item.type === filter.value;
    });

    if (filtered.length === 0) {

        const empty = document.createElement("li");

        empty.className = "empty-message";

        empty.textContent = transactions.length === 0
            ? "💜 No transactions yet. Add your first transaction!"
            : "No transactions found for this filter.";

        list.appendChild(empty);
        return;
    }

    filtered.sort((a, b) =>
        b.date.localeCompare(a.date) ||
        b.id.localeCompare(a.id)
    );

    filtered.forEach(item => {

        const li = document.createElement("li");
        li.className = "transaction-item";

        const details = document.createElement("div");
        details.className = "transaction-details";

        const title = document.createElement("h4");
        title.textContent = item.description;

        const info = document.createElement("p");
        info.textContent =
            `${item.category} • ${item.date}`;

        details.append(title, info);

        const price = document.createElement("div");

        price.className =
            item.type === "income"
                ? "transaction-amount income-text"
                : "transaction-amount expense-text";

        price.textContent =
            `${item.type === "income" ? "+" : "-"}${formatMoney(item.amount)}`;

        const actions = document.createElement("div");
        actions.className = "action-buttons";

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.className = "edit-btn";

        editBtn.addEventListener("click", () => {
            editTransaction(item.id);
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";

        deleteBtn.addEventListener("click", () => {
            deleteTransaction(item.id);
        });

        actions.append(editBtn, deleteBtn);

        li.append(details, price, actions);

        list.appendChild(li);
    });
}

// ADD OR UPDATE TRANSACTION

function addTransaction(event) {

    event.preventDefault();

    const descriptionValue = description.value.trim();
    const amountValue = Number(amount.value);
    const categoryValue = category.value.trim();
    const dateValue = date.value;

    if (!descriptionValue || !categoryValue || !dateValue ||
        !Number.isFinite(amountValue) || amountValue <= 0 ||
        !["income", "expense"].includes(type.value)) {

        message.textContent =
            "Please enter all valid details.";

        return;
    }

    const transaction = {

        id: editingId || crypto.randomUUID(),

        description: descriptionValue,
        amount: amountValue,
        type: type.value,
        category: categoryValue,
        date: dateValue

    };

    if (editingId) {

        transactions = transactions.map(item =>
            item.id === editingId ? transaction : item
        );

        message.textContent = "Transaction updated successfully! 💜";

    } else {

        transactions.push(transaction);

        message.textContent = "Transaction added successfully! ✨";
    }

    saveTransactions();
    updateSummary();
    displayTransactions();

    resetForm();
}

// EDIT TRANSACTION

function editTransaction(id) {

    const item = transactions.find(item => item.id === id);

    if (!item) return;

    description.value = item.description;
    amount.value = item.amount;
    type.value = item.type;
    category.value = item.category;
    date.value = item.date;

    editingId = id;

    submitBtn.textContent = "Update Transaction";
    cancelBtn.hidden = false;

    message.textContent = "You are editing a transaction.";
}

// DELETE TRANSACTION

function deleteTransaction(id) {

    transactions = transactions.filter(
        item => item.id !== id
    );

    saveTransactions();
    updateSummary();
    displayTransactions();

    if (editingId === id) {
        resetForm();
    }

    message.textContent = "Transaction deleted.";
}

// RESET FORM

function resetForm() {

    form.reset();

    editingId = null;

    date.value = new Date().toLocaleDateString("en-CA");

    submitBtn.textContent = "+ Add Transaction";

    cancelBtn.hidden = true;
}

// EVENT LISTENERS

form.addEventListener("submit", addTransaction);

cancelBtn.addEventListener("click", resetForm);

filter.addEventListener("change", displayTransactions);

// INITIAL DISPLAY

updateSummary();
displayTransactions();
