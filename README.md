# Personal Expense Tracker

A desktop application for recording income and expenses, built with Electron.js, Node.js, HTML, CSS and vanilla JavaScript. It works completely offline and saves your data on your own computer.

## Description

Personal Expense Tracker helps a student or any individual keep track of where their money comes from and where it goes. You can add income and expense transactions, organize them by category, search and filter them, and see monthly summaries with a category-wise spending chart. All amounts are shown in Bangladeshi Taka (৳).

## Features

- **Dashboard:** Total Balance, Total Income, Total Expenses, Remaining Balance (this month) and the 5 most recent transactions. All figures update automatically.
- **Add transactions:** title, amount, type (Income or Expense), category, date and an optional description.
- **Categories:** Food, Transportation, Education, Shopping, Entertainment, Bills, Healthcare, Others.
- **Manage transactions:** view all, edit, delete (with a confirmation box), search by title, filter by type and category, sort by date (newest or oldest first).
- **Monthly summary:** monthly income, expenses and remaining balance for any month, plus a category-wise expense breakdown with a simple bar chart.
- **Persistent storage:** data is saved to a JSON file and is still there after closing and reopening the app.
- **Input validation:** empty titles, missing or negative amounts, zero, too many decimal places and invalid dates are rejected with a clear message.
- **Secure Electron setup:** `contextIsolation: true`, `nodeIntegration: false`, a preload script that exposes only two functions, and a Content Security Policy.

## Technologies Used

- Electron.js
- Node.js and npm
- HTML5
- CSS3
- JavaScript (vanilla, no frameworks)

## Installation

1. Install [Node.js](https://nodejs.org) (LTS version). Check it with `node -v` and `npm -v`.
2. Download or clone this repository.
3. Open a terminal in the project folder and run:

```
npm install
```

## How to Run

```
npm start
```

> **Windows note:** if PowerShell says "running scripts is disabled", run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once, or use `npm.cmd install` and `npm.cmd start` instead.

## Where is my data saved?

In a file named `transactions.json` inside the app's data folder. On Windows this is normally `C:\Users\<your name>\AppData\Roaming\personal-expense-tracker\`. Delete that file if you want to start again with no transactions.

## Project Structure

```
Personal-Expense-Tracker/
├── package.json     # project information and the start script
├── main.js          # Electron main process: creates the window, loads and saves the data file
├── preload.js       # secure bridge: exposes only loadTransactions and saveTransactions to the page
├── index.html       # structure of the interface (sidebar and four pages)
├── style.css        # dark theme and layout
├── renderer.js      # all application logic (add, edit, delete, search, filters, totals, summary)
├── README.md        # this file
├── .gitignore       # files Git should not upload
├── docs/            # GitHub upload guide and viva preparation PDF
└── screenshots/     # images used in this README
```

## Screenshots

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Add Transaction
![Add Transaction](screenshots/add-transaction.png)

### Transactions
![Transactions](screenshots/transactions.png)

### Monthly Summary
![Summary](screenshots/summary.png)

## Future Improvements

- Separate categories for income (Salary, Allowance, Gift).
- Set a monthly budget per category and warn when it is exceeded.
- Export transactions to a CSV file.
- Pie or line charts for spending trends.
- Recurring transactions (for example monthly rent).
- Password lock for the app.
- Packaging as an installable Windows program.

## Author

**Zohana**
Computer Science and Engineering student, Bangladesh Army University of Science and Technology (BAUST), Saidpur, Bangladesh
GitHub: [zohana-06](https://github.com/zohana-06)
