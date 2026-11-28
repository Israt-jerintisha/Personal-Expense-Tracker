# Personal Expense Tracker

A desktop application for recording income and expenses, built with Electron.js, Node.js, HTML, CSS, and vanilla JavaScript. It works completely offline and saves your data locally on your computer.

## Description

Personal Expense Tracker helps students and individuals manage their personal finances. Users can record income and expenses, organize transactions by category, search and filter records, and view monthly summaries with a category-wise spending chart.

All amounts are displayed in Bangladeshi Taka (৳).

## Features

- **Dashboard:** Displays total balance, total income, total expenses, remaining balance for the current month, and the five most recent transactions.
- **Add Transactions:** Add income or expenses with a title, amount, category, date, and optional description.
- **Categories:** Food, Transportation, Education, Shopping, Entertainment, Bills, Healthcare, and Others.
- **Manage Transactions:** View, edit, and delete transactions. Search by title, filter by type or category, and sort by date.
- **Monthly Summary:** View monthly income, expenses, remaining balance, and category-wise expense breakdown with a bar chart.
- **Persistent Storage:** Transaction data is saved in a JSON file and remains available after closing and reopening the application.
- **Input Validation:** Checks for empty titles, missing or invalid amounts, negative values, zero amounts, excessive decimal places, and invalid dates.
- **Secure Electron Setup:** Uses `contextIsolation: true`, `nodeIntegration: false`, a preload script with limited exposed functions, and a Content Security Policy.

## Technologies Used

- Electron.js
- Node.js and npm
- HTML5
- CSS3
- JavaScript (Vanilla JavaScript)

## Installation

1. Install the LTS version of [Node.js](https://nodejs.org).
2. Download or clone this repository.
3. Open a terminal inside the project folder.
4. Install the required dependencies:

```bash
npm install
```

## How to Run

Run the following command from the project folder:

```bash
npm start
```

**Windows Note:** If PowerShell reports that script execution is disabled, you can use `npm.cmd install` and `npm.cmd start` instead.

## Where Is My Data Saved?

The application stores transaction data in a file named `transactions.json` inside Electron's application data folder.

On Windows, the location is normally:

```text
C:\Users\<your-name>\AppData\Roaming\personal-expense-tracker\
```

Deleting this file will remove the locally saved transaction data.

## Project Structure

```text
Personal-Expense-Tracker/
├── package.json
├── main.js
├── preload.js
├── index.html
├── style.css
├── renderer.js
├── README.md
├── .gitignore
├── docs/
│   └── Project documentation and viva preparation
└── screenshots/
    ├── dashboard.png
    ├── add-transaction.png
    ├── transactions.png
    └── summary.png
```

## Screenshots

### Dashboard

![Dashboard](screenshots/dashboard.png)

### Add Transaction

![Add Transaction](screenshots/add-transaction.png)

### Transactions

![Transactions](screenshots/transactions.png)

### Monthly Summary

![Monthly Summary](screenshots/summary.png)

## Future Improvements

- Separate income categories such as Salary, Allowance, and Gift.
- Monthly budgets for individual categories.
- Export transactions to CSV files.
- Additional charts for spending trends.
- Recurring transactions.
- Password protection.
- Packaging as an installable Windows application.

## Author

**Israt Jerin Tisha**

Computer Science and Engineering (CSE) Student  
Bangladesh Army University of Science and Technology (BAUST), Saidpur, Bangladesh

GitHub: [Israt-jerintisha](https://github.com/Israt-jerintisha)


