---
name: git-commit
description: >
  Use this skill whenever the user wants to commit changes in a git repository,
  stage files, write a commit message, or push to a remote. Trigger on phrases like
  "commit changes", "zapisz zmiany w git", "zrób commita", "commit and push",
  "zacommituj", or any variation asking to save/commit/push git changes.
---

# Git Commit Skill

## Goal

Help the user commit (and optionally push) changes in a git repository.
Claude suggests a commit message based on the actual diff; the user approves before anything is committed.

---

## Step 1 — Get the repository path

Ask the user:

> "Podaj ścieżkę do repozytorium git (np. `/home/user/my-project` lub `C:\Users\name\my-project`)."

Store the answer as `PROJECT_DIR`. Do not proceed until you have it.

---

## Step 2 — Check repository status

Run:

```bash
git -C "<PROJECT_DIR>" status --short
```

- If output is empty → inform the user there are no changes to commit and stop.
- If output is non-empty → continue.

---

## Step 3 — Show the user what changed

Run:

```bash
git -C "<PROJECT_DIR>" diff --stat
git -C "<PROJECT_DIR>" diff
```

Present a short human-readable summary of the changes (which files were added/modified/deleted and roughly what changed). Do **not** dump the raw diff at the user — summarize it clearly.

---

## Step 4 — Suggest a commit message

Based on the diff, propose a commit message following this format:

```
<type>: <short summary in imperative mood>

<optional body: what changed and why, max 3 bullet points>
```

Common types: `feat`, `fix`, `refactor`, `docs`, `chore`, `style`, `test`

Example:

```
feat: add user login form with validation

- Added LoginForm component with email/password fields
- Integrated form validation with error messages
- Connected form to auth API endpoint
```

Ask the user:

> "Proponuję taki commit message. Czy zatwierdzasz, chcesz coś zmienić, czy podasz własny?"

Wait for approval or a corrected message before proceeding.

---

## Step 5 — Stage and commit

Once the message is approved, run:

```bash
git -C "<PROJECT_DIR>" add -A
git -C "<PROJECT_DIR>" commit -m "<approved message>"
```

Show the user the output of the commit command.

If the commit fails (e.g. nothing staged, pre-commit hook error) — show the error and ask how to proceed.

---

## Step 6 — Ask about push

Ask the user:

> "Commit gotowy! Czy chcesz teraz wypchnąć zmiany na zdalny serwer (`git push`)?"

- If **yes** → run `git -C "<PROJECT_DIR>" push` and show the output.
- If **no** → confirm the commit is saved locally and stop.

If push fails (e.g. no upstream set, auth error) — show the exact error and suggest a fix (e.g. `git push --set-upstream origin <branch>`).

---

## Important rules

- **Never commit without user approval of the commit message.**
- **Never push without explicit user confirmation.**
- Always replace `<PROJECT_DIR>` with the actual path provided by the user.
- If the path contains spaces, wrap it in quotes.
- On Windows paths use backslashes; on Unix use forward slashes — follow what the user provides.
- If git is not installed or the directory is not a git repo, inform the user clearly and stop.
