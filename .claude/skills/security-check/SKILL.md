---
name: security-check
description: >
  Run a comprehensive security audit on a fullstack application codebase. Use this skill
  whenever the user asks to check, audit, scan, or review security of their project —
  including phrases like "check if my project is secure", "security audit", "what's exposed",
  "is my .env in git", "check my gitignore", "scan for secrets", "hardcoded credentials",
  "security review before deploy", or "is anything sensitive committed". Trigger also when
  the user shares a repo/folder and asks if it's safe to push or deploy.
  Covers: .gitignore completeness, secrets/credentials in code, exposed config files,
  dependency vulnerabilities, insecure patterns (eval, SQL injection, XSS), HTTP vs HTTPS,
  CORS misconfiguration, and more.
---

# Security Check Skill

Performs a layered security audit of a fullstack application. Works on any local directory
or uploaded project. Outputs a clear report grouped by severity.

---

## Step 0 — Locate the project root

If the user provided a path, use it. Otherwise check:

```
/mnt/user-data/uploads/   ← uploaded zip/files
/home/claude/             ← working directory
```

If a zip was uploaded, extract it first:

```bash
cd /home/claude && unzip /mnt/user-data/uploads/<file>.zip -d project/
PROJECT=/home/claude/project
```

---

## Step 1 — Run all checks via bash

Execute the full audit script below. Collect findings into variables, then render the report.

```bash
PROJECT="${PROJECT:-$(pwd)}"
echo "=== SCANNING: $PROJECT ==="

# ── 1. GITIGNORE CHECK ──────────────────────────────────────────────────────
echo "--- GITIGNORE ---"
GITIGNORE="$PROJECT/.gitignore"
REQUIRED_PATTERNS=(
  "\.env" "\.env\.local" "\.env\.\*" "\.env\.production" "\.env\.staging"
  "node_modules" "\.DS_Store" "Thumbs\.db"
  "\.idea" "\.vscode" "\*.swp" "\*.swo"
  "dist" "build" "\.next" "\.nuxt" "out"
  "\*\.pem" "\*\.key" "\*\.p12" "\*\.pfx" "\*\.crt" "\*\.cer"
  "\*\.log" "logs" "npm-debug\.log\*" "yarn-debug\.log\*" "yarn-error\.log\*"
  "coverage" "\.nyc_output"
  "\.terraform" "\*\.tfstate" "\*\.tfstate\.\*"
  "secrets\." "credentials\." "serviceAccountKey"
  "__pycache__" "\*\.pyc" "\*\.pyo" "\.pytest_cache" "\.venv" "venv"
  "\*\.sqlite" "\*\.sqlite3" "\*\.db"
  "\.cargo" "target/"
)

if [ ! -f "$GITIGNORE" ]; then
  echo "CRITICAL: No .gitignore found!"
else
  for pattern in "${REQUIRED_PATTERNS[@]}"; do
    if ! grep -qE "$pattern" "$GITIGNORE" 2>/dev/null; then
      echo "MISSING_GITIGNORE: $pattern"
    fi
  done
fi

# ── 2. FILES TRACKED BY GIT THAT SHOULDN'T BE ───────────────────────────────
echo "--- GIT TRACKED SENSITIVE FILES ---"
if git -C "$PROJECT" rev-parse --git-dir > /dev/null 2>&1; then
  git -C "$PROJECT" ls-files | grep -Ei \
    '\.(env|pem|key|p12|pfx|cer|crt|sqlite|sqlite3|db)$|\.env\.|secrets\.|credentials\.|serviceAccountKey' \
    && echo "TRACKED_SENSITIVE_FILES_FOUND" || echo "OK: no obviously sensitive files tracked"
else
  echo "NOT_A_GIT_REPO"
fi

# ── 3. SECRETS / CREDENTIALS IN SOURCE CODE ──────────────────────────────────
echo "--- HARDCODED SECRETS ---"
grep -rn --include="*.{js,ts,jsx,tsx,py,go,java,rb,php,cs,env,yml,yaml,json,sh,bash,conf,config,xml}" \
  -E \
  '(password|passwd|pwd|secret|api_key|apikey|api-key|token|auth_token|access_token|private_key|client_secret)\s*[=:]\s*["\x27][^"\x27]{6,}' \
  "$PROJECT" \
  --exclude-dir={node_modules,.git,dist,build,.next,vendor,__pycache__,.venv,venv} \
  2>/dev/null | grep -v '\.(test|spec|mock|example|sample)\.' | head -40 \
  || echo "OK: no obvious hardcoded secrets"

# ── 4. .ENV FILES PRESENT ON DISK ────────────────────────────────────────────
echo "--- ENV FILES ON DISK ---"
find "$PROJECT" -maxdepth 5 \
  \( -name ".env" -o -name ".env.*" -o -name "*.env" \) \
  -not -path "*/.git/*" -not -path "*/node_modules/*" \
  -not -name "*.example" -not -name "*.sample" \
  2>/dev/null

# ── 5. INSECURE CODE PATTERNS ────────────────────────────────────────────────
echo "--- INSECURE CODE PATTERNS ---"

# eval() usage
grep -rn --include="*.{js,ts,jsx,tsx,py,php,rb}" \
  -E '\beval\s*\(' \
  "$PROJECT" --exclude-dir={node_modules,.git,dist,build,.next,vendor} 2>/dev/null | head -20 \
  && echo "EVAL_USAGE_FOUND" || echo "OK: no eval() found"

# SQL string concatenation (naive injection check)
grep -rn --include="*.{js,ts,py,php,java,go,rb,cs}" \
  -E '(SELECT|INSERT|UPDATE|DELETE).*\+\s*(req\.|params\.|query\.|body\.|user\.)' \
  "$PROJECT" --exclude-dir={node_modules,.git,dist,build,.next,vendor} 2>/dev/null | head -20 \
  || echo "OK: no obvious SQL injection patterns"

# innerHTML / dangerouslySetInnerHTML
grep -rn --include="*.{js,ts,jsx,tsx,html}" \
  -E '(innerHTML\s*=|dangerouslySetInnerHTML)' \
  "$PROJECT" --exclude-dir={node_modules,.git,dist,build,.next,vendor} 2>/dev/null | head -20 \
  || echo "OK: no innerHTML / dangerouslySetInnerHTML"

# document.write
grep -rn --include="*.{js,ts,jsx,tsx,html}" \
  -E 'document\.write\s*\(' \
  "$PROJECT" --exclude-dir={node_modules,.git,dist,build,.next,vendor} 2>/dev/null | head -10 \
  || echo "OK: no document.write"

# ── 6. HTTP vs HTTPS ─────────────────────────────────────────────────────────
echo "--- HTTP (non-HTTPS) URLS ---"
grep -rn --include="*.{js,ts,jsx,tsx,py,go,java,rb,php,yml,yaml,json,env,conf,config}" \
  -E '"http://[^"]{5,}"' \
  "$PROJECT" --exclude-dir={node_modules,.git,dist,build,.next,vendor} 2>/dev/null \
  | grep -v 'localhost\|127\.0\.0\.1\|0\.0\.0\.0\|example\.com\|test\|mock\|schema\|xmlns' \
  | head -20 \
  || echo "OK: no plain HTTP URLs (excl. localhost)"

# ── 7. CORS CONFIGURATION ────────────────────────────────────────────────────
echo "--- CORS CONFIG ---"
grep -rn --include="*.{js,ts,py,go,rb,java,php,cs}" \
  -E "origin\s*[=:]\s*['\"]?\*['\"]?|Access-Control-Allow-Origin.*\*" \
  "$PROJECT" --exclude-dir={node_modules,.git,dist,build,.next,vendor} 2>/dev/null | head -10 \
  && echo "CORS_WILDCARD_FOUND" || echo "OK: no wildcard CORS"

# ── 8. DEBUG / DEV FLAGS IN CONFIG ───────────────────────────────────────────
echo "--- DEBUG FLAGS ---"
grep -rn --include="*.{js,ts,py,go,yml,yaml,json,env,conf}" \
  -E '(DEBUG\s*=\s*[Tt]rue|debug\s*:\s*true|NODE_ENV\s*=\s*development)' \
  "$PROJECT" --exclude-dir={node_modules,.git,dist,build,.next,vendor} 2>/dev/null | head -10 \
  || echo "OK: no debug=true flags"

# ── 9. DEPENDENCY AUDIT ───────────────────────────────────────────────────────
echo "--- DEPENDENCY AUDIT ---"
if [ -f "$PROJECT/package.json" ]; then
  cd "$PROJECT" && npm audit --json 2>/dev/null | python3 -c "
import sys, json
data = json.load(sys.stdin)
vulns = data.get('vulnerabilities', {})
counts = {'critical':0,'high':0,'moderate':0,'low':0}
for v in vulns.values():
    sev = v.get('severity','')
    if sev in counts: counts[sev] += 1
print('NPM_AUDIT:', json.dumps(counts))
" 2>/dev/null || echo "NPM_AUDIT: skipped (offline or error)"
fi

if [ -f "$PROJECT/requirements.txt" ] || [ -f "$PROJECT/pyproject.toml" ]; then
  pip install safety --quiet 2>/dev/null
  safety check -r "$PROJECT/requirements.txt" --short-report 2>/dev/null \
    || echo "SAFETY: skipped (not installed or no requirements.txt)"
fi

# ── 10. EXPOSED ADMIN / DEBUG ROUTES ─────────────────────────────────────────
echo "--- EXPOSED ADMIN/DEBUG ROUTES ---"
grep -rn --include="*.{js,ts,jsx,tsx,py,rb,php,go,java}" \
  -E "(route|path|app\.(get|post|use))\s*\(?['\"]/(admin|debug|test|healthz?|metrics|swagger|api-docs|graphiql)" \
  "$PROJECT" --exclude-dir={node_modules,.git,dist,build,.next,vendor} 2>/dev/null | head -20 \
  || echo "OK: no obvious unprotected admin/debug routes"

# ── 11. JWT / AUTH ISSUES ─────────────────────────────────────────────────────
echo "--- JWT / AUTH ---"
grep -rn --include="*.{js,ts,py,go,rb,java}" \
  -E "secret\s*[=:]\s*['\"]?(your[-_]?secret|changeme|secret123|supersecret|jwt_secret)['\"]?" \
  "$PROJECT" --exclude-dir={node_modules,.git,dist,build,.next,vendor} 2>/dev/null | head -10 \
  || echo "OK: no obviously weak JWT secrets"

echo "=== SCAN COMPLETE ==="
```

---

## Step 2 — Render the report

After collecting raw output, produce a **structured Markdown report** with these sections:

### Report structure

```
# 🔒 Security Audit Report
**Project:** <path>  **Date:** <today>

## 🔴 CRITICAL
## 🟠 HIGH
## 🟡 MEDIUM
## 🟢 LOW / INFO
## ✅ PASSED

---
## Recommendations
```

### Severity mapping

| Finding                                             | Severity    |
| --------------------------------------------------- | ----------- |
| Sensitive file tracked by git (`.env`, `.pem`, key) | 🔴 CRITICAL |
| Hardcoded password/secret/token in source           | 🔴 CRITICAL |
| npm audit critical vulns                            | 🔴 CRITICAL |
| No `.gitignore`                                     | 🔴 CRITICAL |
| Missing `.env` in `.gitignore`                      | 🟠 HIGH     |
| Wildcard CORS (`*`)                                 | 🟠 HIGH     |
| `eval()` usage                                      | 🟠 HIGH     |
| SQL injection pattern                               | 🟠 HIGH     |
| `innerHTML` / `dangerouslySetInnerHTML`             | 🟡 MEDIUM   |
| Plain HTTP URLs (non-localhost)                     | 🟡 MEDIUM   |
| npm audit high vulns                                | 🟡 MEDIUM   |
| Debug flags in config                               | 🟡 MEDIUM   |
| Unprotected admin routes                            | 🟡 MEDIUM   |
| Weak JWT secret placeholder                         | 🟠 HIGH     |
| Missing `.pem`/`.key` in `.gitignore`               | 🟡 MEDIUM   |
| Missing `dist`/`build` in `.gitignore`              | 🟢 LOW      |
| document.write                                      | 🟡 MEDIUM   |

---

## Step 3 — Output

- Print the full report in the chat using Markdown
- Offer to create a downloadable `security-report.md` file
- For each finding, include: file path + line number if available, brief explanation, and a concrete fix

---

## Behavior rules

- **Never** modify project files — audit only, read-only
- If git is not initialized, skip git-specific checks and note it
- Exclude `node_modules`, `.git`, `dist`, `build`, `vendor`, `__pycache__`, `.venv` from all scans
- If `npm audit` fails (offline/no lockfile), note it and skip gracefully
- Limit grep output to 40 lines per check to avoid flooding context
- Always distinguish between `.env.example` (safe) and actual `.env` (potentially unsafe)
- For JS projects, also check if `package-lock.json` or `yarn.lock` exists — missing lockfile is a LOW finding
- Note false positive risk: test files with fake credentials are expected; flag them but mark as lower confidence
