# Tasks: Smart Kanban Board

**Input**: Design documents from `/specs/001-smart-kanban-board/`

**Prerequisites**: plan.md (required), spec.md (required for user stories)

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create the React + TypeScript + Tailwind foundation for the MVP board.

- [ ] T001 Create the initial app structure under src/components/, src/lib/, src/data/, and src/types/
- [ ] T002 Initialize a React + TypeScript app shell with Tailwind CSS and dark-mode styling support
- [ ] T003 [P] Add the shared Tailwind theme tokens and premium dark dashboard styling in src/index.css and tailwind.config.*

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Establish the shared board model and reusable UI boundaries before story implementation.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [ ] T004 Create the shared task type and initial mock data in src/types/task.ts and src/data/mockTasks.ts
- [ ] T005 Implement the flat task-array state container in src/components/KanbanBoard.tsx so all board updates flow through a single source of truth
- [ ] T006 Implement derived board columns from the task array in src/components/KanbanBoard.tsx and src/components/Column.tsx
- [ ] T007 Implement per-task loading state and timeout cleanup hooks in src/components/KanbanBoard.tsx and src/components/TaskCard.tsx
- [ ] T008 [P] Add a lightweight error boundary and fallback UI for assignment failures in src/components/ErrorBoundary.tsx and src/App.tsx

**Checkpoint**: Foundation ready - user story implementation can now begin.

---

## Phase 3: User Story 1 - Review and manage work at a glance (Priority: P1) 🎯 MVP

**Goal**: Deliver the polished three-column board experience that lets a user understand work at a glance.

**Independent Test**: Open the board and verify the three columns are visible with the correct task cards in the expected columns.

### Implementation for User Story 1

- [ ] T009 [P] [US1] Build the three-column dashboard layout and render the initial mock tasks in src/components/KanbanBoard.tsx and src/components/Column.tsx
- [ ] T010 [US1] Render each task card with a priority badge and the current status in src/components/TaskCard.tsx
- [ ] T011 [US1] Wire the board shell into src/App.tsx so the MVP screen loads as the primary view

**Checkpoint**: User Story 1 should be fully functional and independently testable.

---

## Phase 4: User Story 2 - Move tasks through the workflow (Priority: P2)

**Goal**: Let a user advance tasks between columns through a direct interaction without breaking the single-state model.

**Independent Test**: Move a card from To Do to In Progress and then to Done, and verify the board updates correctly without duplicate or stale state.

### Implementation for User Story 2

- [ ] T012 [P] [US2] Add click-to-move task actions that update the task status in src/components/TaskCard.tsx and src/components/KanbanBoard.tsx
- [ ] T013 [US2] Prevent no-op moves and keep the filtered columns in sync after every status change in src/components/KanbanBoard.tsx

**Checkpoint**: User Stories 1 and 2 should both work independently.

---

## Phase 5: User Story 3 - Use AI Smart Assign for faster task ownership (Priority: P2)

**Goal**: Deliver the AI Smart Assign interaction with a per-card loading state, keyword-based recommendation, and safe fallback.

**Independent Test**: Trigger AI Smart Assign on a card, observe the loading state, and verify the recommended assignee appears or the fallback is used.

### Implementation for User Story 3

- [ ] T014 [P] [US3] Implement the smart assignment helper and fallback mapping in src/lib/smartAssign.ts
- [ ] T015 [US3] Connect the assign button to the task's loading flag and assignee update flow in src/components/TaskCard.tsx and src/components/KanbanBoard.tsx
- [ ] T016 [US3] Ensure only the selected task shows loading feedback and that stale timers are cleared safely during assignment updates in src/components/KanbanBoard.tsx

**Checkpoint**: All user stories should now be independently functional.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Tighten the experience and confirm the MVP stays lean and consistent.

- [ ] T017 [P] Refine the dark-mode spacing, hover states, and visual hierarchy across src/components/TaskCard.tsx and src/components/Column.tsx
- [ ] T018 Verify the board remains responsive and that the task-array state, derived columns, and per-task loading hooks all behave correctly end to end
- [ ] T019 [P] Update the feature documentation and quickstart notes in specs/001-smart-kanban-board/quickstart.md if needed

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Story 1 (Phase 3)**: Depends on Foundational completion
- **User Story 2 (Phase 4)**: Depends on Foundational completion and can build on the same board state
- **User Story 3 (Phase 5)**: Depends on Foundational completion and the board shell from User Story 1
- **Polish (Phase 6)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational - no dependencies on other stories
- **User Story 2 (P2)**: Can start after Foundational and should remain independently testable
- **User Story 3 (P2)**: Can start after Foundational and the board shell from User Story 1

### Parallel Opportunities

- T003 can run in parallel with T001/T002
- T004 and T008 can be worked on in parallel once the shared scaffolding exists
- T009 and T014 can proceed in parallel after the foundational state work is done
- T012 and T015 are independent implementation paths for different user stories

---

## Implementation Strategy

### MVP First

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1
4. Validate the board shell before expanding into workflow and AI interactions

### Incremental Delivery

1. Establish the flat task-array model and derived columns
2. Deliver the static board view and card presentation
3. Add workflow movement between columns
4. Add the AI Smart Assign experience with per-task loading and fallback behavior
