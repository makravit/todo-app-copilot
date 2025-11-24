# Feature: Delete Tasks

## Summary
Allow users to delete tasks.

## User Story
_As a user, I want to delete a task so that I can remove items I no longer need._

## Acceptance Criteria (Gherkin)
- **AC1 Delete existing**
  - Given a task exists
  - When the user clicks delete and confirms
  - Then the task is removed and the list updates.
- **AC2 Logging**
  - Log `{ event: 'task.deleted', data: { id } }`.
- **AC3 NotFound**
  - If id missing, return `NotFound` and do not mutate storage.

## Non-Functional Requirements
- Confirmation dialog to prevent accidental deletion.

## Data Contracts
- No schema changes; delete by id.

## UI/UX
- `TaskItem` -> Delete button -> confirm modal.

## Architectural Impact
- `TaskService.delete(id)`; repo `delete(id)`.

## Test Plan
### Unit
- Deletion removes item; NotFound path.
### Integration
- Local Storage updated accordingly.
### E2E
- Delete flow, confirmation, and list state update.

## Edge Cases
- Deleting a completed task.

## Out of Scope
- Undo delete (trash bin).

## Prompts for Copilot Agent
- **Implementation:** “Implement delete with confirm; update repo/service; logging.”
- **Testing:** “Unit/Integration/E2E delete scenarios.”
