# Git & GitHub Quick Reference (Exp 10)

```bash
# Check status and commit history
git status
git log --oneline -n 10

# Stage and commit changes
git add .
git commit -m "feat: descriptive message"

# Sync with remote GitHub repo
git pull origin main
git push origin main

# Create and switch branch
git checkout -b feature-name
```

## Best Practices
- Always add `node_modules/` and `.env` to `.gitignore`.
- Commit `.env.example` with placeholder values instead of real secrets.
- Write clear, meaningful commit messages using prefixes (`feat:`, `fix:`, `docs:`, `test:`, `chore:`).
