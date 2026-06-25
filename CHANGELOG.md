# Changelog

## v1.0.0 - 2026-06-25

### Added
- Built a production-ready Smart Kanban Board MVP with task movement across Todo, In Progress, and Done columns.
- Added AI-assisted assignee suggestions with keyword matching and a safe fallback assignee.
- Added per-task async loading states to prevent duplicate assignment clicks and race-condition issues.
- Added automated Vitest coverage for assignment matching and loading-state behavior.

### Verification
- 3/3 automated unit tests passed.
- Production build completed successfully with `npm run build`.
- Async state orchestration issues were resolved and verified.
