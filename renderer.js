// ============================================================
// renderer.js - the RENDERER PROCESS (all the app logic)
// It runs inside the window. It cannot touch files directly;
// it asks main.js to load/save data through window.expenseAPI
// (created in preload.js).
// ============================================================

// ============================================================
// 1. CONSTANTS AND VARIABLES
// ============================================================

const CATEGORIES = [
  'Food',
  'Transportation',
  'Education',
  'Shopping',
  'Entertainment',
  'Bills',
  'Healthcare',
  'Others'
];

const CURRENCY_SYMBOL = '৳';
const MAX_AMOUNT = 999999999;
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Title and subtitle shown at the top of each page
const PAGE_INFO = {
  dashboard: { title: 'Dashboard', subtitle: 'Your money at a glance' },
  add: { title: 'Add Transaction', subtitle: 'Record income or an expense' },
  transactions: { title: 'Transactions', subtitle: 'Search, filter, edit or delete' },
  summary: { title: 'Summary', subtitle: 'Monthly totals and spending by category' }
};

// This array holds every transaction. Each transaction is an object like:
// { id, title, amount, type, category, date, description, createdAt }
let transactions = [];

let editingId = null;        // id of the transaction being edited (null = adding a new one)
let pendingDeleteId = null;  // id of the transaction waiting for delete confirmation
let toastTimerId = null;     // timer used to hide the message after 3 seconds
let loadFailed = false;      // true if saved data could not be loaded

// ============================================================
// 2. FINDING THE HTML ELEMENTS
// ============================================================

// Navigation and page header
const navButtons = document.querySelectorAll('.nav-button');
const pageTitle = document.getElementById('pageTitle');
const pageSubtitle = document.getElementById('pageSubtitle');

// Dashboard
const totalBalanceText = document.getElementById('totalBalanceText');
const totalIncomeText = document.getElementById('totalIncomeText');
const totalExpensesText = document.getElementById('totalExpensesText');
const remainingBalanceText = document.getElementById('remainingBalanceText');
const viewAllButton = document.getElementById('viewAllButton');
const recentEmpty = document.getElementById('recentEmpty');
const recentTableWrapper = document.getElementById('recentTableWrapper');
const recentBody = document.getElementById('recentBody');

// Add / edit form
const transactionForm = document.getElementById('transactionForm');
const formHeading = document.getElementById('formHeading');
const titleInput = document.getElementById('titleInput');
const amountInput = document.getElementById('amountInput');
const typeInput = document.getElementById('typeInput');
const categoryInput = document.getElementById('categoryInput');
const dateInput = document.getElementById('dateInput');
const descriptionInput = document.getElementById('descriptionInput');
const formError = document.getElementById('formError');
const saveButton = document.getElementById('saveButton');
const cancelEditButton = document.getElementById('cancelEditButton');

// Transactions page
const searchInput = document.getElementById('searchInput');
const typeFilter = document.getElementById('typeFilter');
const categoryFilter = document.getElementById('categoryFilter');
const sortSelect = document.getElementById('sortSelect');
const resultCount = document.getElementById('resultCount');
const transactionsEmpty = document.getElementById('transactionsEmpty');
const transactionsTableWrapper = document.getElementById('transactionsTableWrapper');
const transactionsBody = document.getElementById('transactionsBody');

// Summary page
const summaryMonthInput = document.getElementById('summaryMonthInput');
const monthIncomeText = document.getElementById('monthIncomeText');
const monthExpensesText = document.getElementById('monthExpensesText');
const monthRemainingText = document.getElementById('monthRemainingText');
const breakdownEmpty = document.getElementById('breakdownEmpty');
const breakdownList = document.getElementById('breakdownList');

// Message and delete confirmation
const toast = document.getElementById('toast');
const confirmOverlay = document.getElementById('confirmOverlay');
const confirmText = document.getElementById('confirmText');
const confirmCancelButton = document.getElementById('confirmCancelButton');
const confirmDeleteButton = document.getElementById('confirmDeleteButton');

// ============================================================
// 3. HELPER FUNCTIONS (dates, money, ids)
// ============================================================

// Today's date as text like "2026-11-15" (uses the computer's local date)
function getTodayString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return year + '-' + month + '-' + day;
}

// The current month as text like "2026-11"
function getCurrentMonthString() {
  return getTodayString().slice(0, 7);
}

// Turns "2026-11-15" into "15 Nov 2026"
function formatDate(dateString) {
  const parts = dateString.split('-');
  if (parts.length !== 3) {
    return dateString;
  }
  return Number(parts[2]) + ' ' + MONTH_NAMES[Number(parts[1]) - 1] + ' ' + parts[0];
}

// Checks that text like "2026-11-15" is a real calendar date
function isValidDate(dateString) {
  if (typeof dateString !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    return false;
  }
  const parts = dateString.split('-').map(Number);
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return date.getFullYear() === parts[0] &&
         date.getMonth() === parts[1] - 1 &&
         date.getDate() === parts[2];
}

// Rounds to 2 decimal places (avoids tiny errors like 0.1 + 0.2 = 0.30000000000000004)
function roundMoney(number) {
  return Math.round((number + Number.EPSILON) * 100) / 100;
}

// Turns 1250.5 into "৳ 1,250.50" (and -300 into "-৳ 300.00")
function formatMoney(amount) {
  const sign = amount < 0 ? '-' : '';
  const numberText = Math.abs(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  return sign + CURRENCY_SYMBOL + ' ' + numberText;
}

// Makes a unique id for a new transaction
function createId() {
  return Date.now().toString() + '-' + Math.floor(Math.random() * 100000);
}

// ============================================================
// 4. CALCULATIONS
// ============================================================

// Adds up income and expenses of a list and works out the balance
function calculateTotals(list) {
  let income = 0;
  let expenses = 0;

  for (let i = 0; i < list.length; i++) {
    if (list[i].type === 'income') {
      income = income + list[i].amount;
    } else {
      expenses = expenses + list[i].amount;
    }
  }

  income = roundMoney(income);
  expenses = roundMoney(expenses);

  return {
    income: income,
    expenses: expenses,
    balance: roundMoney(income - expenses)
  };
}

// Returns only the transactions of one month (monthString looks like "2026-11")
function getTransactionsForMonth(monthString) {
  return transactions.filter(function (transaction) {
    return transaction.date.slice(0, 7) === monthString;
  });
}

// Returns a sorted COPY of a list ('newest' or 'oldest' by date)
function sortTransactions(list, order) {
  const sorted = list.slice();

  sorted.sort(function (a, b) {
    if (a.date !== b.date) {
      return a.date < b.date ? -1 : 1;
    }
    return (a.createdAt || 0) - (b.createdAt || 0);
  });

  if (order === 'newest') {
    sorted.reverse();
  }
  return sorted;
}

// Applies the search box and the two filters, then sorts
function getFilteredTransactions() {
  const searchText = searchInput.value.trim().toLowerCase();
  const typeValue = typeFilter.value;
  const categoryValue = categoryFilter.value;

  const result = transactions.filter(function (transaction) {
    if (searchText !== '' && transaction.title.toLowerCase().indexOf(searchText) === -1) {
      return false;
    }
    if (typeValue !== 'all' && transaction.type !== typeValue) {
      return false;
    }
    if (categoryValue !== 'all' && transaction.category !== categoryValue) {
      return false;
    }
    return true;
  });

  return sortTransactions(result, sortSelect.value);
}

// ============================================================
// 5. SAVING AND LOADING DATA
// ============================================================

// Checks the saved data and keeps only valid transactions
function cleanLoadedData(data) {
  const cleanList = [];
  let skipped = 0;

  if (!Array.isArray(data)) {
    return { list: [], skipped: 0 };
  }

  for (let i = 0; i < data.length; i++) {
    const item = data[i];
    const isGood =
      item !== null &&
      typeof item === 'object' &&
      typeof item.title === 'string' && item.title.trim() !== '' &&
      typeof item.amount === 'number' && Number.isFinite(item.amount) && item.amount > 0 &&
      (item.type === 'income' || item.type === 'expense') &&
      isValidDate(item.date);

    if (!isGood) {
      skipped = skipped + 1;
      continue;
    }

    cleanList.push({
      id: String(item.id !== undefined ? item.id : createId()),
      title: item.title,
      amount: roundMoney(item.amount),
      type: item.type,
      category: CATEGORIES.indexOf(item.category) !== -1 ? item.category : 'Others',
      date: item.date,
      description: typeof item.description === 'string' ? item.description : '',
      createdAt: typeof item.createdAt === 'number' ? item.createdAt : 0
    });
  }

  return { list: cleanList, skipped: skipped };
}

// Sends the current list to main.js to be written to the data file.
// Returns true if saving worked, false if not.
async function saveTransactions() {
  try {
    const result = await window.expenseAPI.saveTransactions(transactions);
    if (!result || !result.success) {
      return false;
    }
    return true;
  } catch (error) {
    console.error('Save failed:', error);
    return false;
  }
}

// Replaces the list with newList, saves it, and refreshes the screen.
// If saving fails, the old list is put back so screen and file stay the same.
async function applyChange(newList, successMessage) {
  if (loadFailed) {
    showToast('Saved data could not be loaded, so changes cannot be saved. Please restart the app.', 'error');
    return false;
  }

  const oldList = transactions;
  transactions = newList;

  const saved = await saveTransactions();

  if (!saved) {
    transactions = oldList;
    renderAll();
    showToast('Could not save your data. Nothing was changed.', 'error');
    return false;
  }

  renderAll();
  showToast(successMessage, 'success');
  return true;
}

// ============================================================
// 6. SHOWING THINGS ON SCREEN
// ============================================================

// Shows a small message for 3 seconds. kind is 'success' or 'error'.
function showToast(message, kind) {
  toast.textContent = message;
  toast.className = 'toast ' + kind;

  clearTimeout(toastTimerId);
  toastTimerId = setTimeout(function () {
    toast.className = 'toast hidden';
  }, 3000);
}

// Shows one page and hides the others
function showPage(pageName) {
  const pages = document.querySelectorAll('.page');
  pages.forEach(function (page) {
    page.classList.add('hidden');
  });
  document.getElementById('page-' + pageName).classList.remove('hidden');

  navButtons.forEach(function (button) {
    button.classList.toggle('active', button.dataset.page === pageName);
  });

  pageTitle.textContent = PAGE_INFO[pageName].title;
  pageSubtitle.textContent = PAGE_INFO[pageName].subtitle;
}

// Makes a <td> cell containing plain text
function createCell(text) {
  const cell = document.createElement('td');
  cell.textContent = text;
  return cell;
}

// Builds one table row for a transaction.
// showActions = true adds the Edit and Delete buttons.
function createTransactionRow(transaction, showActions) {
  const row = document.createElement('tr');

  // Date
  row.appendChild(createCell(formatDate(transaction.date)));

  // Title (+ optional description underneath)
  const titleCell = document.createElement('td');
  const titleSpan = document.createElement('span');
  titleSpan.className = 'row-title';
  titleSpan.textContent = transaction.title;
  titleCell.appendChild(titleSpan);

  if (transaction.description) {
    const descriptionSpan = document.createElement('span');
    descriptionSpan.className = 'row-description';
    descriptionSpan.textContent = transaction.description;
    descriptionSpan.title = transaction.description;
    titleCell.appendChild(descriptionSpan);
  }
  row.appendChild(titleCell);

  // Category
  row.appendChild(createCell(transaction.category));

  // Type (coloured badge)
  const typeCell = document.createElement('td');
  const badge = document.createElement('span');
  badge.className = 'badge ' + transaction.type;
  badge.textContent = transaction.type === 'income' ? 'Income' : 'Expense';
  typeCell.appendChild(badge);
  row.appendChild(typeCell);

  // Amount (+ for income, - for expense)
  const sign = transaction.type === 'income' ? '+' : '-';
  const amountCell = createCell(sign + formatMoney(transaction.amount));
  amountCell.className = 'amount ' + transaction.type;
  row.appendChild(amountCell);

  // Edit and Delete buttons
  if (showActions) {
    const actionsCell = document.createElement('td');
    const actionsBox = document.createElement('div');
    actionsBox.className = 'row-actions';

    const editButton = document.createElement('button');
    editButton.className = 'button small';
    editButton.textContent = 'Edit';
    editButton.addEventListener('click', function () {
      startEdit(transaction.id);
    });

    const deleteButton = document.createElement('button');
    deleteButton.className = 'button small danger';
    deleteButton.textContent = 'Delete';
    deleteButton.addEventListener('click', function () {
      requestDelete(transaction.id);
    });

    actionsBox.appendChild(editButton);
    actionsBox.appendChild(deleteButton);
    actionsCell.appendChild(actionsBox);
    row.appendChild(actionsCell);
  }

  return row;
}

// Dashboard: four cards + the 5 most recent transactions
function renderDashboard() {
  const allTotals = calculateTotals(transactions);
  const monthTotals = calculateTotals(getTransactionsForMonth(getCurrentMonthString()));

  totalBalanceText.textContent = formatMoney(allTotals.balance);
  totalIncomeText.textContent = formatMoney(allTotals.income);
  totalExpensesText.textContent = formatMoney(allTotals.expenses);
  remainingBalanceText.textContent = formatMoney(monthTotals.balance);

  // Show negative balances in red
  totalBalanceText.classList.toggle('negative', allTotals.balance < 0);
  remainingBalanceText.classList.toggle('negative', monthTotals.balance < 0);

  // Recent transactions
  const recent = sortTransactions(transactions, 'newest').slice(0, 5);
  recentBody.textContent = '';

  if (recent.length === 0) {
    recentEmpty.classList.remove('hidden');
    recentTableWrapper.classList.add('hidden');
  } else {
    recentEmpty.classList.add('hidden');
    recentTableWrapper.classList.remove('hidden');
    recent.forEach(function (transaction) {
      recentBody.appendChild(createTransactionRow(transaction, false));
    });
  }
}

// Transactions page: the table after search, filters and sorting
function renderTransactionsTable() {
  const list = getFilteredTransactions();
  transactionsBody.textContent = '';

  resultCount.textContent = 'Showing ' + list.length + ' of ' + transactions.length + ' transactions';

  if (list.length === 0) {
    if (transactions.length === 0) {
      transactionsEmpty.textContent = 'No transactions yet. Use "Add Transaction" to record your first one.';
    } else {
      transactionsEmpty.textContent = 'No transactions match your search or filters.';
    }
    transactionsEmpty.classList.remove('hidden');
    transactionsTableWrapper.classList.add('hidden');
    return;
  }

  transactionsEmpty.classList.add('hidden');
  transactionsTableWrapper.classList.remove('hidden');
  list.forEach(function (transaction) {
    transactionsBody.appendChild(createTransactionRow(transaction, true));
  });
}

// Summary page: monthly totals and the category bars
function renderSummary() {
  const month = summaryMonthInput.value || getCurrentMonthString();
  const monthList = getTransactionsForMonth(month);
  const totals = calculateTotals(monthList);

  monthIncomeText.textContent = formatMoney(totals.income);
  monthExpensesText.textContent = formatMoney(totals.expenses);
  monthRemainingText.textContent = formatMoney(totals.balance);
  monthRemainingText.classList.toggle('negative', totals.balance < 0);

  // Add up the expenses of each category
  const categoryTotals = [];
  CATEGORIES.forEach(function (category) {
    let sum = 0;
    monthList.forEach(function (transaction) {
      if (transaction.type === 'expense' && transaction.category === category) {
        sum = sum + transaction.amount;
      }
    });
    if (sum > 0) {
      categoryTotals.push({ category: category, total: roundMoney(sum) });
    }
  });

  // Biggest spending first
  categoryTotals.sort(function (a, b) {
    return b.total - a.total;
  });

  breakdownList.textContent = '';

  if (categoryTotals.length === 0) {
    breakdownEmpty.classList.remove('hidden');
    return;
  }
  breakdownEmpty.classList.add('hidden');

  categoryTotals.forEach(function (item) {
    const percent = (item.total / totals.expenses) * 100;

    const rowBox = document.createElement('div');

    const topLine = document.createElement('div');
    topLine.className = 'breakdown-top';

    const nameText = document.createElement('span');
    nameText.textContent = item.category;

    const amountText = document.createElement('span');
    amountText.className = 'breakdown-amount';
    amountText.textContent = formatMoney(item.total) + '  (' + percent.toFixed(1) + '%)';

    topLine.appendChild(nameText);
    topLine.appendChild(amountText);

    const track = document.createElement('div');
    track.className = 'bar-track';
    const fill = document.createElement('div');
    fill.className = 'bar-fill';
    fill.style.width = percent + '%';
    track.appendChild(fill);

    rowBox.appendChild(topLine);
    rowBox.appendChild(track);
    breakdownList.appendChild(rowBox);
  });
}

// Refreshes everything on screen
function renderAll() {
  renderDashboard();
  renderTransactionsTable();
  renderSummary();
}

// ============================================================
// 7. THE ADD / EDIT FORM
// ============================================================

// Fills the category drop-downs from the CATEGORIES list
function fillCategoryOptions() {
  CATEGORIES.forEach(function (category) {
    const formOption = document.createElement('option');
    formOption.value = category;
    formOption.textContent = category;
    categoryInput.appendChild(formOption);

    const filterOption = document.createElement('option');
    filterOption.value = category;
    filterOption.textContent = category;
    categoryFilter.appendChild(filterOption);
  });
}

// Puts the form back to "add a new transaction" mode
function resetForm() {
  transactionForm.reset();
  typeInput.value = 'expense';
  dateInput.value = getTodayString();

  editingId = null;
  formHeading.textContent = 'New Transaction';
  saveButton.textContent = 'Save Transaction';
  cancelEditButton.classList.add('hidden');
  formError.textContent = '';
}

// Reads the form and checks every field.
// Returns { ok: true, data: {...} } or { ok: false, message: '...' }
function readAndValidateForm() {
  const title = titleInput.value.trim();
  const amountText = amountInput.value.trim();
  const type = typeInput.value;
  const category = categoryInput.value;
  const date = dateInput.value;
  const description = descriptionInput.value.trim();

  if (title === '') {
    return { ok: false, message: 'Please enter a title.' };
  }
  if (title.length > 60) {
    return { ok: false, message: 'The title must be 60 characters or fewer.' };
  }
  if (amountText === '') {
    return { ok: false, message: 'Please enter an amount.' };
  }
  if (amountText.charAt(0) === '-') {
    return { ok: false, message: 'The amount cannot be negative.' };
  }
  if (!/^\d+(\.\d{1,2})?$/.test(amountText)) {
    return { ok: false, message: 'Enter a valid amount with at most 2 decimal places, like 250 or 250.50.' };
  }

  const amount = Number(amountText);

  if (amount <= 0) {
    return { ok: false, message: 'The amount must be greater than zero.' };
  }
  if (amount > MAX_AMOUNT) {
    return { ok: false, message: 'The amount is too large.' };
  }
  if (type !== 'income' && type !== 'expense') {
    return { ok: false, message: 'Please choose Income or Expense.' };
  }
  if (CATEGORIES.indexOf(category) === -1) {
    return { ok: false, message: 'Please choose a category.' };
  }
  if (!isValidDate(date)) {
    return { ok: false, message: 'Please choose a valid date.' };
  }

  return {
    ok: true,
    data: {
      title: title,
      amount: roundMoney(amount),
      type: type,
      category: category,
      date: date,
      description: description
    }
  };
}

// Runs when the Save / Update button is pressed
async function handleFormSubmit(event) {
  event.preventDefault();   // stop the form from reloading the page

  const result = readAndValidateForm();

  if (!result.ok) {
    formError.textContent = result.message;
    showToast(result.message, 'error');
    return;
  }

  formError.textContent = '';
  saveButton.disabled = true;   // prevents double-clicking

  if (editingId === null) {
    // ----- ADD -----
    const newTransaction = {
      id: createId(),
      title: result.data.title,
      amount: result.data.amount,
      type: result.data.type,
      category: result.data.category,
      date: result.data.date,
      description: result.data.description,
      createdAt: Date.now()
    };

    const saved = await applyChange(transactions.concat([newTransaction]), 'Transaction added successfully.');
    if (saved) {
      resetForm();
    }
  } else {
    // ----- EDIT -----
    const idToEdit = editingId;

    const newList = transactions.map(function (transaction) {
      if (transaction.id === idToEdit) {
        return {
          id: transaction.id,
          title: result.data.title,
          amount: result.data.amount,
          type: result.data.type,
          category: result.data.category,
          date: result.data.date,
          description: result.data.description,
          createdAt: transaction.createdAt
        };
      }
      return transaction;
    });

    const saved = await applyChange(newList, 'Transaction updated successfully.');
    if (saved) {
      resetForm();
      showPage('transactions');
    }
  }

  saveButton.disabled = false;
}

// Fills the form with an existing transaction so it can be edited
function startEdit(id) {
  const transaction = transactions.find(function (item) {
    return item.id === id;
  });
  if (!transaction) {
    return;
  }

  editingId = id;
  titleInput.value = transaction.title;
  amountInput.value = transaction.amount;
  typeInput.value = transaction.type;
  categoryInput.value = transaction.category;
  dateInput.value = transaction.date;
  descriptionInput.value = transaction.description;

  formHeading.textContent = 'Edit Transaction';
  saveButton.textContent = 'Update Transaction';
  cancelEditButton.classList.remove('hidden');
  formError.textContent = '';

  showPage('add');
}

// ============================================================
// 8. DELETING
// ============================================================

// Opens the "Are you sure?" box
function requestDelete(id) {
  const transaction = transactions.find(function (item) {
    return item.id === id;
  });
  if (!transaction) {
    return;
  }

  pendingDeleteId = id;
  confirmText.textContent = '"' + transaction.title + '" (' + formatMoney(transaction.amount) + ') will be removed. This cannot be undone.';
  confirmOverlay.classList.remove('hidden');
}

function hideConfirmBox() {
  confirmOverlay.classList.add('hidden');
  pendingDeleteId = null;
}

// Runs when "Delete" is pressed in the confirmation box
async function confirmDeleteTransaction() {
  const idToDelete = pendingDeleteId;
  hideConfirmBox();

  if (idToDelete === null) {
    return;
  }

  const newList = transactions.filter(function (transaction) {
    return transaction.id !== idToDelete;
  });

  const deleted = await applyChange(newList, 'Transaction deleted.');

  // If that transaction was open in the edit form, close the form
  if (deleted && editingId === idToDelete) {
    resetForm();
  }
}

// ============================================================
// 9. EVENT LISTENERS (connecting the screen to the functions)
// ============================================================

// Sidebar buttons
navButtons.forEach(function (button) {
  button.addEventListener('click', function () {
    const pageName = button.dataset.page;

    // Opening "Add Transaction" from the sidebar always starts a fresh form
    if (pageName === 'add' && editingId !== null) {
      resetForm();
    }
    showPage(pageName);
  });
});

viewAllButton.addEventListener('click', function () {
  showPage('transactions');
});

// Form
transactionForm.addEventListener('submit', handleFormSubmit);

cancelEditButton.addEventListener('click', function () {
  resetForm();
  showPage('transactions');
});

// Search, filters and sorting
searchInput.addEventListener('input', renderTransactionsTable);
typeFilter.addEventListener('change', renderTransactionsTable);
categoryFilter.addEventListener('change', renderTransactionsTable);
sortSelect.addEventListener('change', renderTransactionsTable);

// Summary month
summaryMonthInput.addEventListener('change', renderSummary);

// Delete confirmation box
confirmCancelButton.addEventListener('click', hideConfirmBox);
confirmDeleteButton.addEventListener('click', confirmDeleteTransaction);

document.addEventListener('keydown', function (event) {
  if (event.key === 'Escape' && !confirmOverlay.classList.contains('hidden')) {
    hideConfirmBox();
  }
});

// ============================================================
// 10. STARTING THE APP
// ============================================================

async function startApp() {
  fillCategoryOptions();
  summaryMonthInput.value = getCurrentMonthString();
  resetForm();

  try {
    const savedData = await window.expenseAPI.loadTransactions();
    const cleaned = cleanLoadedData(savedData);
    transactions = cleaned.list;

    if (cleaned.skipped > 0) {
      showToast(cleaned.skipped + ' invalid saved record(s) were skipped.', 'error');
    }
  } catch (error) {
    console.error('Load failed:', error);
    loadFailed = true;
    transactions = [];
    showToast('Could not load your saved data.', 'error');
  }

  renderAll();
  showPage('dashboard');
}

startApp();
