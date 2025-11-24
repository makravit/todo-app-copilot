# Feature: View Completed Tasks

## Summary
Display a list of all completed tasks ordered by completion date (most recent first).

## User Story
_As a user, I want to view all my completed tasks in a separate list so that I can review what I’ve accomplished and undo if needed. Each task should display its title, priority, due date (if set), and completed date. The list should be ordered by completed date (most recent first)._ 

## Acceptance Criteria (Gherkin)
- **AC1 List contents**
  - Given tasks exist
  - When viewing Completed list
  - Then show tasks with `completed=true` only, each displaying title, priority label, due date (if any), and completed date.
- **AC2 Ordering**
  - Order by `completedAt` desc (most recent first). Missing/invalid timestamps excluded by domain invariant.
- **AC3 Empty state**
  - If no completed tasks, show an accessible empty message.
- **AC4 Logging**
  - Log `{ event: 'list.completed.viewed', data: { count } }`.

## Non-Functional Requirements
- Accessible list; timestamps formatted in local time.

## Data Contracts
- None beyond domain.

## UI/UX
- `TaskList` (completed tab); undo action available on items.

## Architectural Impact
- `TaskService.getCompleted()` returns sorted list; pure function.

## Test Plan
### Unit
- Sorting by `completedAt` desc; timestamp parsing.
### Integration
- Service filters from repo; Local Storage read only.
### E2E
- Visual order based on `completedAt`; empty state rendering.

## Edge Cases
- Identical `completedAt` values: stable tie-breaker by title.

## Out of Scope
- Grouping by day/week.

## Prompts for Copilot Agent
- **Implementation:** “Create completed list via `TaskService.getCompleted()`.”
- **Testing:** “Unit sort checks; E2E visual assertions; undo action availability.”
