---
name: git-new-branch
description: >
  Use this skill whenever the user wants to create a new git branch, switch to a new branch,
  or start working on a new feature/fix/task in a git repository. Trigger on phrases like
  "stwórz brancha", "nowy branch", "create branch", "utwórz gałąź", "zacznij nowy feature",
  "new branch for", "branch dla", or any variation asking to create or start a git branch.
---

# Git New Branch Skill

## Goal

Help the user create a new git branch with a clean, descriptive name — and immediately switch to it.
Claude suggests the branch name based on the task description; the user approves before anything is created.

---

## Step 1 — Get the repository path

Check if the conversation already contains a repository path (e.g. from a previous step or user message).

- If yes → use it as `PROJECT_DIR`, confirm with the user: "Używam ścieżki `<PROJECT_DIR>` — czy to poprawne?"
- If no → ask: "Podaj ścieżkę do repozytorium git (np. `/home/user/my-project` lub `C:\Users\name\my-project`)."

Do not proceed until `PROJECT_DIR` is confirmed.

---

## Step 2 — Verify it's a valid git repository

Run:

```bash
git -C "<PROJECT_DIR>" rev-parse --is-inside-work-tree
```

- If output is `true` → continue.
- If command fails → inform the user: "Podana ścieżka nie jest repozytorium git. Sprawdź ścieżkę i spróbuj ponownie."

---

## Step 3 — Show current branch and status

Run:

```bash
git -C "<PROJECT_DIR>" branch --show-current
git -C "<PROJECT_DIR>" status --short
```

Inform the user:

- which branch they're currently on
- whether there are any uncommitted changes (and warn them if so, as switching branches with uncommitted changes can cause issues)

---

## Step 4 — Ask for task description (if not already provided)

If the user hasn't described the task yet, ask:

> "Opisz krótko zadanie lub cel tego brancha (np. 'dodanie formularza logowania', 'naprawa błędu w koszyku')."

Use this description to suggest a branch name in the next step.

---

## Step 4b — Save a project memory about the planned work

After obtaining the task description, save a **project** memory in English summarizing what the user intends to do on this branch.

Use the Write tool to create (or update) a file in the memory directory:
`<CLAUDE_MEMORY_DIR>/project_<branch-slug>.md`

> The memory directory path is specific to your Claude Code installation. On Windows it is typically `C:\Users\<username>\.claude\projects\<encoded-project-path>\memory\`, on macOS/Linux `~/.claude/projects/<encoded-project-path>/memory/`.

Use this frontmatter format:

```markdown
---
name: Branch intent: <branch-name>
description: What the user plans to do on branch <branch-name>
type: project
---

**Branch:** `<branch-name>`
**Goal:** <one-sentence English summary of what the user wants to do>

**Why:** <reason or motivation if mentioned by the user, otherwise "not specified">
**How to apply:** Refer to this when the user asks what they were working on or resumes work on this branch.
```

Then add (or update) the pointer in `MEMORY.md`:

```
- [Branch intent: <branch-name>](project_<branch-slug>.md) — <one-line English summary>
```

Do this silently — do not announce it to the user unless they ask.

---

## Step 5 — Suggest a branch name

Based on the task description, propose a branch name following this convention:

```
<type>/<short-kebab-case-description>
```

Common types:

- `feature/` — nowa funkcjonalność
- `fix/` — naprawa błędu
- `refactor/` — refaktoryzacja kodu
- `docs/` — dokumentacja
- `chore/` — zadania techniczne (zależności, konfiguracja)
- `test/` — testy

Rules for the name:

- lowercase only
- words separated by hyphens (`-`)
- no spaces, no special characters
- max ~40 characters total
- descriptive but concise

Example suggestions:

- "dodanie formularza logowania" → `feature/add-login-form`
- "naprawa błędu w koszyku" → `fix/cart-bug`
- "aktualizacja zależności npm" → `chore/update-npm-dependencies`

Ask the user:

> "Proponuję nazwę brancha: `<suggested-name>`. Czy zatwierdzasz, chcesz ją zmienić, czy podasz własną?"

Wait for approval or a corrected name before proceeding.

---

## Step 6 — Create and switch to the branch

Once the name is approved, run:

```bash
git -C "<PROJECT_DIR>" checkout -b "<approved-branch-name>"
```

Show the user the output. On success, confirm:

> "Utworzono i przełączono na branch `<approved-branch-name>`. Możesz zaczynać pracę!"

---

## Step 7 — Offer to push the branch to remote (optional)

Ask:

> "Czy chcesz od razu wypchnąć nowy branch na zdalny serwer (`git push -u origin <branch-name>`)?"

- If **yes** → run `git -C "<PROJECT_DIR>" push -u origin "<approved-branch-name>"` and show the output.
- If **no** → stop. Remind the user they can push later with `git push -u origin <branch-name>`.

If push fails → show the exact error and suggest a fix.

---

## Important rules

- **Never create a branch without user approval of the name.**
- **Always switch to the new branch immediately after creating it.**
- Always replace `<PROJECT_DIR>` with the actual path provided or inferred from context.
- If the path contains spaces, wrap it in quotes.
- On Windows paths use backslashes; on Unix use forward slashes — follow what the user provides.
- If there are uncommitted changes on the current branch, warn the user before switching — they may want to stash or commit first.
- If a branch with the suggested name already exists, inform the user and suggest an alternative name.
