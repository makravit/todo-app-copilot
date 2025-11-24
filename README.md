<div align="center">

# To-Do App — Spec‑Driven Development + TDD

Lightweight, test-first React + TypeScript Single Page Application for managing TODO tasks, built using a **Spec‑Driven Development (SDD)** workflow. Each feature begins life as a markdown spec; tests are generated from the spec; implementation is written strictly to satisfy those tests.

</div>

---

## 1. Project Idea & Goals

Provide a focused example of: 
1. Spec‑Driven Development (SDD) with GitHub Copilot as an assisting agent.  
2. Clean, layered architecture (domain / state / infra / UI) and ports & adapters.  
3. High test coverage (unit, integration, E2E) guiding safe refactors.  
4. Local-first persistence (Browser Local Storage) with clear migration strategy.  

---

## 2. Why Spec‑Driven Development (SDD)?

Traditional TODO demos skip rigor. Here every feature is captured as an executable specification (markdown in `specs/`). Those specs are the **single source of truth** driving:
- Domain & service behavior (unit + integration tests)
- UI flows (Cypress E2E)
- Logging, validation, ordering rules

SDD benefits: shared language, reduced ambiguity, safer evolution, faster onboarding.

---

## 3. SDD Workflow

1. Create or refine a spec: copy `specs/SPEC_TEMPLATE.md` to `specs/feature-<name>.md` and fill in each section.  
2. From Acceptance Criteria & Test Plan, write/fine‑tune Vitest + Cypress tests (or ask Copilot to scaffold).  
3. Implement the minimal code to make tests pass (TDD discipline).  
4. Iterate: failing tests => adjust implementation or spec; specs always win.  
5. Refactor confidently with green tests + preserved coverage thresholds.  

Key files:
- `docs/GUIDELINES.md` – authoritative engineering, architecture & testing guidelines.
- `specs/SPEC_TEMPLATE.md` – structure for all new feature specs.
- `specs/feature-*.md` – concrete feature specs (e.g. adding tasks).

---

## 4. Architecture Overview

```
src/
	app/
		App.tsx
		providers/
			DiProvider.tsx      # Dependency injection (service + logger)
			ErrorBoundary.tsx   # Global error containment
	features/
		tasks/
			domain/             # Entities, value objects, Result helpers, ports
				Task.ts
				Result.ts
				ports/TaskRepository.ts
			infra/              # Adapters & side effects
				LocalStorageTaskRepository.ts
				Logger.ts
			state/              # Application/business logic orchestration
				TaskService.ts
			ui/                 # React components
				TaskForm.tsx
				TaskList.tsx
				TaskItem.tsx
			tests/              # Unit & integration (Vitest)
				unit/*.spec.ts
				integration/*.integration.spec.ts
	shared/
		toast/ToastContext.tsx

cypress/                  # E2E tests (specs in cypress/e2e)
specs/                    # Markdown specifications
docs/GUIDELINES.md        # Engineering & testing guide
```

Layering Principles:
- **Domain**: Pure types + invariants; no framework imports.
- **State (Service)**: Orchestrates domain operations & validation, returns `Result` objects.
- **Infra (Adapters)**: I/O (Local Storage, logging). Implements ports.
- **UI**: React components using injected services via context.

---

## 5. Domain Concepts

`Task` is the central entity (see `Task.ts`). Ordering rules, validation constraints, and completion logic are specified in `docs/GUIDELINES.md` and feature specs.

`Result.ts` implements a simple algebraic result type to avoid exceptions for expected failures (e.g., validation errors) and make flows explicit.

Ports & Adapters pattern: `TaskRepository` (port) -> `LocalStorageTaskRepository` (adapter).

Storage Key: Data persists under `todo.app.tasks.v1`.

---

## 6. Logging & Error Handling

`infra/Logger.ts` wraps structured logging. Significant events (e.g. `task.added`) are derived directly from specs. UI surfaces recoverable errors via non-blocking toasts (`ToastContext`). Catastrophic errors are contained by `ErrorBoundary`.

---

## 7. Tech Stack

| Layer            | Tech |
|------------------|------|
| Build / Dev      | Vite, TypeScript |
| UI               | React 18, TailwindCSS, Radix primitives (via shadcn/ui pattern) |
| State / Domain   | TypeScript, Functional helpers |
| Persistence      | Browser Local Storage |
| Testing (Unit/Int)| Vitest + React Testing Library |
| Testing (E2E)    | Cypress |
| Coverage         | `@vitest/coverage-v8` |

---

## 8. Getting Started

Prerequisites: Node 18+ and `npm`.

Install dependencies:
```bash
npm install
```

Run dev server:
```bash
npm run dev
```

Open: http://localhost:5173 (default Vite port; confirm in terminal).

Production build & local preview:
```bash
npm run build && npm run preview
```

---

## 9. Testing

All test commands are defined in `package.json` scripts.

### 9.1 Unit & Integration (Vitest)
Run once (CI style):
```bash
npm test
```
Watch mode (TDD loop):
```bash
npm run test:watch
```
Coverage report (unit + integration):
```bash
npm run coverage
```
**Direct coverage with Vitest (alternative):**
```bash
npx vitest run --coverage
```
Use this when you want to run tests with coverage analysis directly via Vitest CLI. This bypasses npm scripts and provides the same coverage reporting as `npm run coverage`. Useful for debugging coverage issues, CI/CD pipelines, or when you need more control over Vitest execution parameters.

Outputs coverage summary + HTML report (usually under `coverage/`). Integration tests live under `features/tasks/tests/integration/` and exercise adapters + service with `localStorage` simulation.

### 9.2 E2E (Cypress)
Interactive runner:
```bash
npm run cy:open
```
Headless (CI):
```bash
npm run cy:run
```
Add new E2E specs under `cypress/e2e/*.cy.ts` guided by the corresponding feature markdown spec.

### 9.3 Test Conventions
- Unit tests: one concept per spec file, deterministic, fast.
- Integration: span port + adapter + service boundary; may mock time (e.g. completion timestamp).
- E2E: user-centric flows based on Gherkin acceptance criteria.
- Prefer accessible queries (`getByRole`, `findByText`) over test IDs; reserve `data-testid` for edge cases.

---

## 10. Coverage Strategy

Goal: near‑100% for domain & service; adapters covered by integration; UI logic (forms, ordering) covered by unit + E2E synergy.

Thresholds can be enforced by configuring Vitest (see `vitest.config.ts`), e.g.:
```ts
coverage: { lines: 100, functions: 100, branches: 100, statements: 100 }
```

---

## 11. Adding a New Feature

1. Copy `specs/SPEC_TEMPLATE.md` ⇒ `specs/feature-<new>.md`.  
2. Fill sections thoroughly (Acceptance Criteria, Data Contracts, Edge Cases).  
3. Generate / write unit tests (domain/service) + integration + Cypress flows.  
4. Implement minimal code (domain types → service methods → UI components).  
5. Run `npm test`, `npm run coverage`, `npm run cy:run`.  
6. Refactor if needed; keep tests green; update spec for any clarifications.  

If behavior diverges, update the spec first, then adjust tests + code.

---

## 12. Result Type Pattern

`Result` encapsulates success or failure without throwing for expected domain issues.
Typical usage in a service method:
```ts
const outcome = taskService.add(params);
if (!outcome.ok) return toast.error(outcome.error.message);
```
Encourages explicit, testable flows and simpler branching.

---

## 13. Quality & Conventions

- TypeScript `strict` mode; no untyped `any` in domain/service layers.
- Small, focused React components; state lifted to services, not deep component trees.
- Pure functions in domain folder → easy unit testing.
- Structured logging only for meaningful events.
- Accessibility: forms labeled, keyboard reachability, semantic roles.
- Styling via Tailwind utility classes; design tokens centralized in `tailwind.config.js`.
 - UI refinements: grid-aligned form (`TaskForm`), consistent control heights (40px), size variants for buttons (`size="sm"|"md"`), improved empty states, and accessible action tooltips wrapped by a global `TooltipProvider`.

---

## 14. Roadmap / Possible Enhancements

- Advanced filtering & saved views
- Tagging or categorization
- Local Storage schema migrations (version >1)
- Export/import tasks (JSON)
- Sync option (remote persistence) while preserving offline first
- Performance profiling & memoization strategies beyond MVP

---

## 15. Troubleshooting

| Issue | Tip |
|-------|-----|
| Tests fail randomly | Ensure deterministic date/time (mock Date where needed). |
| Cypress cannot find elements | Prefer accessible queries; verify component text not hidden. |
| Coverage missing UI lines | Add explicit unit tests for rendering branches; E2E doesn’t count. |
| Local Storage stale data | Clear via DevTools Application tab or `localStorage.clear()` in console. |

---

## 16. License

Educational/demo purposes — integrate into your own projects freely (no explicit license text provided yet).

---

## 17. Attributions

Inspired by common clean architecture, ports & adapters, and TDD patterns; assisted by GitHub Copilot for scaffolding & iteration.

---

## Quick Commands Cheat Sheet

```bash
# Install
npm install

# Dev server
npm run dev

# Unit + integration tests (single run)
npm test

# Watch tests
npm run test:watch

# Coverage
npm run coverage

# Cypress interactive
npm run cy:open

# Cypress headless
npm run cy:run
```

---

Happy building — start with a spec, let tests guide the rest! 🚀

