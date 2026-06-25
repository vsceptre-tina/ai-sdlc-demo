# Implementation Plan: Smart Kanban Board

**Branch**: `001-smart-kanban-board` | **Date**: 2026-06-25 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/001-smart-kanban-board/spec.md`

**Note**: This plan reflects the refined MVP scope approved by the virtual CEO and the Constitution v1.0.0.

## Summary

Build a single-page React kanban board with a premium dark-mode dashboard, three lightweight workflow columns, draggable-style card movement, and a single-click AI Smart Assign interaction powered by a small local keyword-matching helper. The implementation stays intentionally lean and avoids extra infrastructure or speculative features.

## Design Details

### State Model

The board MUST be driven by a single flat array of task objects stored in one React state value. Each task object contains:

- `id`: stable string identifier
- `title`: human-readable task label
- `description`: short supporting copy
- `status`: one of `todo`, `in_progress`, or `done`
- `assignee`: string or `null` for no current assignment
- `isLoading`: boolean flag that controls the local spinner for that card only

This makes the board a single source of truth and prevents duplicated column arrays from drifting out of sync.

### Derived Columns

The three visible columns MUST be derived dynamically from the single task array using standard React array filtering.

```text
const todoTasks = tasks.filter(task => task.status === 'todo')
const inProgressTasks = tasks.filter(task => task.status === 'in_progress')
const doneTasks = tasks.filter(task => task.status === 'done')
```

No separate column state is allowed. Moving a card updates the relevant task's `status` field and the filtered columns re-render automatically.

### Per-Task Loading Control

The loading spinner MUST live inside each task object via `isLoading`. Only the clicked task should display the spinner. Clicking one card MUST NOT freeze or spin the entire board.

```text
onAssign(taskId) {
  if (task.isLoading) return
  setTasks(prev => prev.map(task =>
    task.id === taskId ? { ...task, isLoading: true } : task
  ))
}
```

After the simulated 1-second delay, the helper resolves a mock assignee and updates only that task's `assignee` and `isLoading` state.

### Concurrency Protection

The assignment flow MUST guard against duplicate clicks and stale timers.

- If a task is already `isLoading`, the button MUST ignore additional clicks.
- A pending timeout MUST be stored in a ref so it can be cleared when the component unmounts or if a new assignment begins for the same task.
- The cleanup path MUST clear the timeout before the component unmounts to avoid React state updates after unmount.

```text
const timeoutRef = useRef<number | null>(null)

useEffect(() => () => {
  if (timeoutRef.current) window.clearTimeout(timeoutRef.current)
}, [])
```

### Component Responsibilities

- `KanbanBoard`: owns the single `tasks` state, derives columns, and coordinates move and assign actions.
- `Column`: renders one column and receives the filtered task list for that status.
- `TaskCard`: renders the task content, priority badge, and the assign button for that task.
- `AISmartAssignButton`: renders the button and triggers the assign action without managing board state itself.

### Error Handling

The implementation MUST include a simple fallback path for assignment failures or ambiguous keyword matches. If the helper cannot confidently match a task, it MUST return a safe default assignee rather than leaving the UI in a broken loading state.

## Technical Context

**Language/Version**: TypeScript with React (modern React app baseline)

**Primary Dependencies**: React, Tailwind CSS, TypeScript

**Storage**: Local component state only; no backend persistence required for MVP

**Testing**: Minimal component-level verification via React testing approach if available; no separate backend test suite required

**Target Platform**: Web browser

**Project Type**: Web application

**Performance Goals**: Fast first render and smooth UI feedback for card movement and AI assignment interactions

**Constraints**: Must remain simple, local-first, and compatible with the Constitution's Tailwind-first, library-first, lean-scope rules

**Scale/Scope**: Single screen, three columns, a small set of mock tasks, and one AI interaction flow

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- UI work MUST use Tailwind CSS and preserve the intended dark-mode dashboard experience.
- New behaviors MUST be implemented in a library-first shape with error boundaries and fallback states.
- The plan MUST avoid speculative features, premature abstractions, and unnecessary dependencies.

## Project Structure

### Documentation (this feature)

```text
specs/001-smart-kanban-board/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
└── tasks.md
```

### Source Code (repository root)

```text
src/
├── components/
│   ├── KanbanBoard.tsx
│   ├── Column.tsx
│   ├── TaskCard.tsx
│   └── AISmartAssignButton.tsx
├── lib/
│   └── smartAssign.ts
├── App.tsx
└── main.tsx
```

**Structure Decision**: Use a single React view with four simple components and a small local utility for the AI assignment logic. No separate backend or complex state layer is required for this MVP.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

No violations. The architecture remains intentionally narrow and aligned with the constitution.

## GSTACK REVIEW REPORT

| Runs | Status | Findings |
| --- | --- | --- |
| Architecture | Needs changes | The plan is lean, but it does not yet define a single source of truth for task state. Card movement and AI assignment must both update the same task record rather than splitting state across columns, cards, or a parallel assignment map. |
| Code Quality | Needs changes | The assignment flow needs an explicit guard against double-clicks and stale timers. A single `assigningTaskId` or per-task loading flag is safer than a global loading flag, and the timeout should be cleaned up on re-render or unmount. |
| Tests | Needs changes | The plan needs explicit coverage for move-to-same-column no-op, successful assignment, fallback assignment, and rapid repeated clicks on the same button. |
| Performance | Needs changes | The 1-second simulated delay is fine, but the implementation should avoid unnecessary re-renders and should clear any pending timeout before a new assignment starts. |

### Architecture notes

Use one task-state model and derive columns from status, not from separate column arrays. The assignment button should update the task's assignee in place and then re-render from the same task list.

```text
Task[] (single source of truth)
├── onMove(taskId, nextStatus) -> update one task record
└── onAssign(taskId) -> set loading for that task -> after 1s -> update assignee -> clear loading
```

### Recommended implementation guardrails

- Keep `tasks` as the only mutable board state.
- Derive `columns` from `tasks` using status values (`todo`, `inProgress`, `done`).
- Use a per-task loading flag such as `assigningTaskId` rather than a separate assignment array.
- Prevent duplicate assignment runs by ignoring clicks while that task is already loading.
- Clear any pending timeout when the component unmounts or when a new assignment starts.

### Verdict

VERDICT: NEEDS CHANGES

NO UNRESOLVED DECISIONS
