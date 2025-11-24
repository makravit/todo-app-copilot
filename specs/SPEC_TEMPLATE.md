# Feature: <TITLE>

## Summary
Briefly explain what this feature does and why it matters.

## User Story
_As a <role>, I want <capability> so that <benefit>._

## Acceptance Criteria (Gherkin)
- Given ... When ... Then ...
- Add all edge cases and ordering rules explicitly.

## Non-Functional Requirements
- Performance, accessibility, and UX notes.

## Data Contracts
### Domain model changes
- e.g., new fields, enums, invariants.
### Storage schema
- Local Storage keys, version changes, migrations.
### Events/Logging
- Which actions must be logged; event names & payload shape.

## UI/UX
- Components; states (loading/empty/error); responsive behavior; accessibility.

## Architectural Impact
- Modules to create/modify (domain, infra, service, ui).
- DI updates (ports/adapters/services).

## Test Plan
### Unit
- Functions and branches to cover; expected inputs/outputs.
### Integration
- Repository interactions with Local Storage.
### E2E (Cypress)
- User flows; selectors via roles/names; assertions.

## Edge Cases
- Enumerate special conditions.

## Out of Scope
- Anything explicitly not included.

## Prompts for Copilot Agent
- Implementation prompt
- Testing prompt
