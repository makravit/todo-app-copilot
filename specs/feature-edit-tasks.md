# Feature: Edit Tasks

## Summary
Allow users to edit an existing task’s title, due date, and priority.

## User Story
_As a user, I want to edit an existing task’s title, due date, and priority so that I can update its details if something changes._

## Acceptance Criteria (Gherkin)
- **AC1 Edit existing**
  - Given a task exists
  - When the user opens an edit form and changes title/priority/due date
  - Then the task updates persistently and the list re-renders with new ordering.
- **AC2 Validation**
  - Title must be non-empty <= 200 chars; invalid dates rejected.
- **AC3 Logging**
  - On success, log `{ event: 'task.edited', data: { id, before, after } }` (no sensitive data beyond title/priority/dueDate).
- **AC4 NotFound**
  - If task id doesn’t exist, return `NotFound` error and show toast.

## Non-Functional Requirements
- Inline edit or modal, keyboard accessible.

## Data Contracts
- No schema changes; `update(task)` writes full task.

## UI/UX
- `TaskItem` -> Edit button opens `TaskForm` pre-populated.
- Focus management returns to edited item.

## Architectural Impact
- `TaskService.update(task)` with validation and reorder.

## Test Plan
### Unit
- Validation paths; updates maintain invariants; ordering recalculated.
### Integration
- Repo update persists; emits proper logs.
### E2E
- Edit a task; list updates; Local Storage reflects change.

## Edge Cases
- Changing priority affects list order; dueDate removed (set null).

## Out of Scope
- Bulk edit.

## Prompts for Copilot Agent
- **Implementation:** “Add edit flow in `TaskItem` + `TaskService.update`.”
- **Testing:** “Unit/integration/E2E for edit scenarios & NotFound.”
