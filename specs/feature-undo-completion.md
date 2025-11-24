# Feature: Undo Task Completion

## Summary
Allow users to undo completion, clearing the completion date.

## User Story
_As a user, I want to undo a task completion so that I can correct mistakes if I accidentally mark a task as done. When undone, the completion date should be cleared._

## Acceptance Criteria (Gherkin)
- **AC1 Undo complete**
  - Given a completed task
  - When the user clicks undo
  - Then set `completed=false` and `completedAt=null` and persist.
- **AC2 Logging**
  - Log `{ event: 'task.uncompleted', data: { id } }`.
- **AC3 Ordering impact**
  - Task appears back in Pending list ordered by priority/dueDate.

## Non-Functional Requirements
- Deterministic sorting after undo.

## Data Contracts
- No schema changes.

## UI/UX
- Button/checkbox to undo; visual style returns to pending.

## Architectural Impact
- `TaskService.undo(id)` sets fields and persists.

## Test Plan
### Unit
- State transition and nulling timestamp.
### Integration
- Persistence update; logs emitted.
### E2E
- Undo a completed task; see it move back to Pending list.

## Edge Cases
- Undo on a non-completed task is a no-op.

## Out of Scope
- Audit history of toggles.

## Prompts for Copilot Agent
- **Implementation:** “Implement undo toggle and service method.”
- **Testing:** “Unit/integration/E2E undo scenarios.”
