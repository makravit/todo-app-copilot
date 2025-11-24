# Feature: Mark as Complete

## Summary
Enable marking a task as completed, recording completion date.

## User Story
_As a user, I want to mark a task as completed so that I can see what I’ve accomplished. When completed, the task should record the completion date._

## Acceptance Criteria (Gherkin)
- **AC1 Toggle complete**
  - Given a pending task
  - When the user clicks complete
  - Then set `completed=true` and `completedAt=now (ISO)` and persist.
- **AC2 Logging**
  - Log `{ event: 'task.completed', data: { id, completedAt } }`.
- **AC3 Ordering impact**
  - Task leaves Pending list and appears in Completed list ordered by `completedAt` desc.

## Non-Functional Requirements
- Deterministic time in tests via clock mocking.

## Data Contracts
- No schema changes; field updates as per domain.

## UI/UX
- Checkbox or button in `TaskItem`; visual style changes when completed.

## Architectural Impact
- `TaskService.complete(id, now)` sets fields and persists.

## Test Plan
### Unit
- Ensure timestamp set once; id lookup; state transitions.
### Integration
- Persisted correctly; logs emitted.
### E2E
- Complete a task; see it move to Completed list.

## Edge Cases
- Completing an already completed task is a no-op.

## Out of Scope
- Partial completion / subtasks.

## Prompts for Copilot Agent
- **Implementation:** “Add complete toggle and service method; update lists.”
- **Testing:** “Unit/integration/E2E with mocked clock.”
