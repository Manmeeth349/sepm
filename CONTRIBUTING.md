# Contributing (GitHub Flow — Case 55 L3.3)

This repository uses **GitHub Flow**:

1. Create a descriptive feature branch from `main`:
   ```bash
   git checkout -b feat/visit-validation-rule
   ```
2. Commit focused, atomic changes using synthetic test data only.
3. Never commit secrets, `.env` files, or real patient identifiers.
4. Open a Pull Request targeting `main` and ensure all checks in `.github/workflows/ci.yml` (`npm run lint`, `npm run build`, and `pytest`) pass.
5. Require at least one human code review against the AI Code-Review Checklist (T5.3) before merging.
