# Feature: Add Tasks

## Summary
Enable users to create new tasks with title, optional due date, and priority.

## User Story
_As a user, I want to add a new task with a title, optional due date, and priority (High, Medium, Low) so that I can organize my work effectively._

## Acceptance Criteria (Gherkin)
- **AC1 Valid create**
  - Given the add task form is visible
  - And the user enters a non-empty title (<= 200 chars), selects a priority (High/Medium/Low), and optionally a valid due date (YYYY-MM-DD)
  - When the user submits the form
  - Then a new task is created with `completed=false` and `completedAt=null`
  - And the task appears in the Pending list in the correct order
  - And the task is persisted in Local Storage.
- **AC2 Defaults**
  - Given the user submits with no priority selected
  - Then default priority is Medium (2).
- **AC3 Validation**
  - Given title is empty or whitespace
  - When submitting
  - Then the form shows a validation error and no task is created.
- **AC4 Date validation**
  - Given an invalid date string
  - When submitting
  - Then the form shows a validation error and no task is created.
- **AC5 Logging**
  - On success, log `{ event: 'task.added', data: { id, title, priority, dueDate } }`.

## Non-Functional Requirements
- Accessible form; keyboard-friendly; responsive.
- Instant feedback with toast on success/failure.

## Data Contracts
### Domain
- `Task` type as defined in GUIDELINES; defaults enforced.
### Storage
- Persist to key `todo.app.tasks.v1`.
### Events/Logging
- `task.added` with minimal payload; errors as `StorageError` or `ValidationError`.

## UI/UX
- Components: `TaskForm` (title, priority select, date input), `TaskList` auto-refresh.
- Empty state messaging when no tasks.

## Architectural Impact
- Implement `TaskService.add(title, priority, dueDate)` that returns `Result<Task, AppError>`.
- Update `LocalStorageTaskRepository.add`.

## Test Plan
### Unit
- `TaskService.add` validates title length, priority default, date format.
- Ensure created task has correct defaults.
### Integration
- Repository correctly writes to Local Storage; id generation deterministic under mock.
### E2E
- Fill form and submit; task visible in pending list; Local Storage contains task.

## Edge Cases
- Leading/trailing whitespace in title.
- Very long title (201 chars) should fail.
- Due date in the past is allowed (organizational flexibility), but must be valid format.

## Out of Scope
- Reminders/notifications.

## Prompts for Copilot Agent
- **Implementation:** “Create `TaskForm`, `TaskService.add`, and repo `add` to satisfy AC1–AC5.”
- **Testing:** “Write Vitest/RTL for validation and creation; Cypress flow for add task.”
