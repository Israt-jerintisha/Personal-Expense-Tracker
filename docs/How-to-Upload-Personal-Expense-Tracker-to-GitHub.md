# How to Upload Personal Expense Tracker to GitHub

A step-by-step guide for Windows and VS Code. You do not need to know Git or GitHub beforehand.

## First, what are Git and GitHub?

- **Git** is a program on your computer that keeps a history of your project's files. Every saved snapshot is called a **commit**.
- **GitHub** is a website that stores a copy of your Git project online, so you can share it and keep a backup.
- **Repository (repo)** means a project folder that Git is tracking.

The flow is always: **stage** files (choose what to include) → **commit** (take a snapshot) → **push** (send the snapshot to GitHub).

---

## Before you start

### A. Install Git
1. Open a terminal and type: `git --version`
2. If you see a version number (like `git version 2.xx`), Git is installed. Skip to B.
3. If it says "not recognized", download Git for Windows from https://git-scm.com/download/win, install it with the default options, then **close and reopen VS Code**.

### B. Tell Git who you are (one time only)
```
git config --global user.name "Your Name"
git config --global user.email "your-github-email@example.com"
```
- `git config --global` stores a setting for your whole computer.
- Use the same email that you used for your GitHub account.

### C. If PowerShell blocks npm
If you ever see "running scripts is disabled on this system", run this once:
```
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```
(This only affects your own user account.)

---

## Step 1: Create a repository on GitHub

1. Go to https://github.com and sign in (username: `Israt-jerintisha`).
2. Click the **+** in the top-right corner, then **New repository**.
3. **Repository name:** `Personal-Expense-Tracker`
4. **Description (optional):** `A desktop expense tracker built with Electron.js`
5. Choose **Public** (so teachers can see it) or Private.
6. **Important:** do **not** tick "Add a README file", "Add .gitignore" or "Choose a license". Your project already has these, and an empty repository avoids conflicts when you push.
7. Click **Create repository**.
8. Leave the page open. It shows your repository address:
   `https://github.com/Israt-jerintisha/Personal-Expense-Tracker.git`

## Step 2: Open your project folder in VS Code

1. Open VS Code.
2. Click **File → Open Folder...**
3. Select the `Personal-Expense-Tracker` folder (the one that contains `package.json`, `main.js`, etc.) and click **Select Folder**.
4. If VS Code asks "Do you trust the authors?", click **Yes, I trust the authors**.

> Make sure you opened the folder that directly contains `package.json`, not a folder one level above it.

## Step 3: Open the VS Code terminal

1. Click **Terminal → New Terminal** (or press `` Ctrl + ` ``).
2. A terminal opens at the bottom. Its path should end with `Personal-Expense-Tracker`.
3. Check with: `dir` (you should see `package.json`, `main.js`, `renderer.js`...).

## Step 4: Initialize Git

```
git init
```
**What it does:** turns this folder into a Git repository by creating a hidden `.git` folder. Git can now track your files. You should see "Initialized empty Git repository".

## Step 5: Check Git status

```
git status
```
**What it does:** shows which files Git has noticed. At this point all files are listed in red under "Untracked files". That is normal because you have not staged them yet.

## Step 6: Check the .gitignore file

Your project already contains a `.gitignore` file. If it is missing, create one: in VS Code, click **New File** in the Explorer panel, name it `.gitignore`, and put this inside:

```
node_modules/
.DS_Store
npm-debug.log
```

**What it does:** tells Git to skip these files. `node_modules/` is a huge folder of downloaded packages (including Electron, which is over 100 MB). It should not be uploaded because anyone can recreate it with `npm install`.

## Step 7: Which files should and should not be uploaded

| Upload | Do NOT upload |
|---|---|
| `package.json` | `node_modules/` folder |
| `package-lock.json` | `npm-debug.log` |
| `main.js`, `preload.js` | Your real data file (it is stored outside the project, so it is never in this folder) |
| `index.html`, `style.css`, `renderer.js` | Passwords, private keys, personal documents |
| `README.md`, `.gitignore` | |
| `docs/` and `screenshots/` folders | |

Run `git status` again. `node_modules` should **not** appear in the list, because `.gitignore` is hiding it.

## Step 8: Stage the files

```
git add .
```
**What it does:** `add` means "include in the next snapshot" and `.` means "everything in this folder (except what .gitignore hides)".

Check again:
```
git status
```
Files are now green under "Changes to be committed".

## Step 9: Commit the files

```
git commit -m "Initial commit: Personal Expense Tracker"
```
**What it does:** saves the snapshot with a short message (`-m`) describing it. You should see a list of files created.

## Step 10: Connect your local project to GitHub

```
git branch -M main
git remote add origin https://github.com/Israt-jerintisha/Personal-Expense-Tracker.git
```
**What they do:**
- `git branch -M main` names your main branch `main` (the name GitHub expects).
- `git remote add origin <address>` gives GitHub's address the nickname `origin`.

Verify with:
```
git remote -v
```
It should print the address twice (fetch and push).

## Step 11: Push the project

```
git push -u origin main
```
**What it does:** sends your commit to GitHub. `-u` remembers `origin main`, so next time `git push` alone is enough.

The first time, a window may open asking you to sign in to GitHub. Choose **Sign in with your browser** and approve it. After that you should see lines such as "Writing objects: 100%" and "branch 'main' set up to track 'origin/main'".

## Step 12: Verify the upload

1. Open https://github.com/Israt-jerintisha/Personal-Expense-Tracker in your browser and **refresh** the page.
2. Check that you can see all files: `main.js`, `preload.js`, `index.html`, `style.css`, `renderer.js`, `package.json`, `README.md`, `.gitignore`, and the `docs` and `screenshots` folders.
3. Check that there is **no** `node_modules` folder.
4. Scroll down: your `README.md` is displayed under the file list, with the screenshots.
5. Back in the terminal, `git log --oneline` shows your commit, and `git status` says "nothing to commit, working tree clean".

## Step 13: Update the repository after making changes

Every time you change the project:

```
git status
git add .
git commit -m "Describe what you changed"
git push
```
- `git status` shows what changed.
- `git add .` stages the changes.
- `git commit -m "..."` saves a snapshot. Write a short, clear message, for example `Fix search filter` or `Add monthly summary page`.
- `git push` uploads it.

---

## How to write a professional README.md

A README is the front page of your repository. Yours is already included in the project, but here is what each part is for:

| Section | What to write |
|---|---|
| **Project title** | The name, as a `#` heading. |
| **Project description** | 2 to 4 sentences: what it is and the problem it solves. |
| **Features** | A bullet list of what the app can do. Only list what really works. |
| **Technologies used** | Electron.js, Node.js, HTML, CSS, JavaScript. |
| **Installation instructions** | Install Node.js, download the project, run `npm install`. |
| **How to run** | `npm start`. |
| **Screenshots** | Pictures of the app. See below. |
| **Author information** | Your name, university, GitHub link. |

### Adding your own screenshots
The project includes sample screenshots. For your final submission, replace them with screenshots of your own running app:
1. Run `npm start` and open each page.
2. Press `Windows + Shift + S`, drag over the app window, and save the image.
3. Save the pictures into the `screenshots` folder with the same names: `dashboard.png`, `add-transaction.png`, `transactions.png`, `summary.png`.
4. Commit and push them (Step 13).

To show an image in README, use: `![Dashboard](screenshots/dashboard.png)`

---

## Common problems

| Message | Meaning and fix |
|---|---|
| `fatal: not a git repository` | You are in the wrong folder, or you skipped `git init`. Check with `dir` and `cd` into the project folder. |
| `nothing to commit` | Nothing has changed since the last commit. That is fine. |
| `error: remote origin already exists` | You already ran the `remote add` command. Fix the address with `git remote set-url origin https://github.com/Israt-jerintisha/Personal-Expense-Tracker.git`. |
| `! [rejected] main -> main (fetch first)` | The GitHub repo is not empty (for example it was created with a README). Easiest fix: delete the GitHub repo and create a new empty one. |
| `Author identity unknown` | Do step B (`git config --global user.name` and `user.email`). |
| `src refspec main does not match any` | You have not made a commit yet. Run `git add .` and `git commit -m "..."` first. |
| Push asks for a password and fails | GitHub no longer accepts account passwords in the terminal. Choose "Sign in with your browser" when the window appears. |
| `node_modules` appears on GitHub | `.gitignore` was missing when you staged. Run `git rm -r --cached node_modules`, then `git commit -m "Remove node_modules"` and `git push`. |
