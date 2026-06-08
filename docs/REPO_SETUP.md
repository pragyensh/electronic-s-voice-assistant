# GitHub Repository Setup

Recommended repository name:

```text
electrocare-voice-support-bot
```

## Option A: GitHub Website

1. Open `https://github.com/new`.
2. Repository name: `electrocare-voice-support-bot`.
3. Description: `Customer support voice bot for electrical equipment troubleshooting in English and Hindi.`
4. Visibility: private while building, public only if the company asks for public access.
5. Do not initialize with README, `.gitignore`, or license because this folder already has those files.
6. Create the repository.

Then run these commands from this project folder after Git is installed on your machine:

```bash
git init
git add .
git commit -m "Initial voice bot prototype scaffold"
git branch -M main
git remote add origin https://github.com/<your-username>/electrocare-voice-support-bot.git
git push -u origin main
```

## Option B: GitHub Desktop

1. Open GitHub Desktop.
2. Add existing local repository.
3. Select this folder.
4. Publish repository.
5. Keep it private while building unless you are asked to share a public link.

## What Blocked Automatic Remote Creation Here

The current Codex terminal does not expose `git` or `gh` on PATH, so I could not safely create the remote repository directly from this environment. The project files are ready for a normal GitHub publish flow.

