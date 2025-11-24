# Feature: View Pending Tasks

## Summary
Display a list of all pending (not completed) tasks ordered by priority and due date.

## User Story
_As a user, I want to view all my pending tasks in a list so that I can focus on what still needs to be done. Each task should display its title, priority, and due date (if set). The list should be ordered by priority (High = 1, Medium = 2, Low = 3) and then by due date ascending._

## Acceptance Criteria (Gherkin)
- **AC1 List contents**
  - Given tasks exist
  - When viewing Pending list
  - Then show tasks with `completed=false` only, each displaying title, priority label, and due date (if any).
- **AC2 Ordering**
  - Order by `priority` asc (1,2,3), then `dueDate` asc; tasks with no due date appear after those with due dates within the same priority.
- **AC3 Empty state**
  - If no pending tasks, show an accessible empty message.
- **AC4 Logging**
  - Log `{ event: 'list.pending.viewed', data: { count } }`.

## Non-Functional Requirements
- Accessible list with proper roles; performant rendering.

## Data Contracts
- None beyond domain.

## UI/UX
- `TaskList` component with filters; badges for priority; due date formatted.

## Architectural Impact
- `TaskService.getPending()` returns sorted list; pure function facilitates testing.

## Test Plan
### Unit
- Sorting comparator correctness across combinations.
### Integration
- Service pulls from repo and filters; Local Storage unchanged.
### E2E
- Visual order based on priority/due date; empty state when applicable.

## Edge Cases
- Mixed priorities and due dates; null due dates; same date ordering stable by title.

## Out of Scope
- Custom sort preferences.

## Prompts for Copilot Agent
- **Implementation:** “Create sorted pending list via `TaskService.getPending()`.”
- **Testing:** “Unit comparator exhaustive cases; E2E visual assertions.”
