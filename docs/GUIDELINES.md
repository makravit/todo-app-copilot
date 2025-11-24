# To-Do App — Engineering & Testing Guidelines (SDD + Copilot Agent Mode)

> **Goal**: Enable a repeatable *Spec‑Driven Development (SDD)* workflow using GitHub Copilot Agent Mode to produce a high‑quality, test‑first TODO Single Page Application (SPA) that persists to browser Local Storage. This document acts as the source of truth for architecture, testing, and code quality.

---

## 1) Spec‑Driven Development (SDD) with Copilot Agent Mode

**Workflow**
1. Write/Refine a feature spec in `/specs/feature-*.md` using `/specs/SPEC_TEMPLATE.md`.
2. Ask Copilot Agent to:
   - Generate unit tests and E2E specs from acceptance criteria.
   - Generate implementation code to satisfy tests.
3. Run tests. If any fail, refine the spec or implementation. Iterate until green.
4. Perform code reviews focusing on architecture, test coverage, and UX/accessibility.

**Principles**
- Specs are single source of truth (SSOT).
- Tests first (TDD). Unit tests drive domain and service layers; E2E tests cover critical user journeys.
- Keep implementation minimal to satisfy specs and tests.
- Prefer automated refactors guided by tests.

**Copilot Agent prompts — examples**
- *Implementation:* “Use `/specs/feature-add-tasks.md` and `/docs/GUIDELINES.md`. Generate domain/service/components and update Local Storage repository to pass the listed tests.”
- *Testing:* “From acceptance criteria in `/specs/feature-view-pending.md`, create Vitest + RTL specs and Cypress flows; aim for 100% coverage and align with logging & error handling.”

---

## 2) Tech Stack & Project Structure

**Tech**
- **Frontend:** React 18 + Vite, TypeScript, TailwindCSS, shadcn/ui
- **Storage:** Browser Local Storage (MVP)
- **Testing:** Vitest + React Testing Library; Cypress for E2E

**Suggested project layout**
```
src/
  app/
    App.tsx
    routes.tsx
    providers/
      DiProvider.tsx          # DI container via React context
      ErrorBoundary.tsx
  features/
    tasks/
      domain/
        Task.ts               # types, Priority enum
        Result.ts             # Result<E, T> helpers
        ports/
          TaskRepository.ts   # interface for storage
      infra/
        LocalStorageTaskRepository.ts
        Logger.ts             # structured logging wrapper
      state/
        TaskService.ts        # business logic; orchestrates repo
      ui/
        TaskForm.tsx
        TaskList.tsx
        TaskItem.tsx
        Filters.tsx
      tests/
        unit/                 # Vitest unit & integration tests
shared/
  hooks/
  utils/

cypress/
  e2e/

specs/
  SPEC_TEMPLATE.md
  feature-*.md

docs/
  GUIDELINES.md
```

---

## 3) Domain Model & Data Contracts

**Task**
```ts
export type Priority = 1 | 2 | 3; // High=1, Medium=2, Low=3
export interface Task {
  id: string;               // uuid
  title: string;            // non-empty
  priority: Priority;       // 1|2|3
  dueDate?: string | null;  // ISO date string (YYYY-MM-DD); optional
  completed: boolean;       // false by default
  completedAt?: string|null;// ISO datetime (YYYY-MM-DDTHH:mm:ssZ) when completed
}
```

**Local Storage schema**
- Key: `todo.app.tasks.v1`
- Value: JSON `{ version: 1, tasks: Task[] }`
- **Migrations:** If schema changes, bump `version` and include an idempotent migration step. Use *blue‑green style swap*: load, validate, write to a new key `todo.app.tasks.v{n}`, verify, then atomically swap the active key reference (`todo.app.active`).

---

## 4) Dependency Injection (DI)

**Ports & Adapters**
- Define `TaskRepository` interface (port) with CRUD + state toggles.
- Provide `LocalStorageTaskRepository` adapter for MVP.
- Use `DiProvider` React context to inject `TaskService` and `Logger` across UI.

**TaskRepository (suggested)**
```ts
export interface TaskRepository {
  listAll(): Promise<Task[]>;
  add(task: Task): Promise<void>;
  update(task: Task): Promise<void>;
  delete(id: string): Promise<void>;
}
```

**TaskService**
- Pure business rules: validation, ordering, toggling completion, filtering.
- Returns `Result<T, AppError>` or throws only on programmer errors.

---

## 5) Error Handling & Logging

**Error model**
```ts
export type AppErrorKind = 'ValidationError' | 'StorageError' | 'NotFound' | 'Unknown';
export interface AppError { kind: AppErrorKind; message: string; cause?: unknown; }
```

**Result helpers** to avoid exceptions for expected failures.

**Logging**
- `Logger` with levels: debug/info/warn/error.
- Structured logs `{ event, data }` for key actions (add/edit/delete/toggle).
- Avoid PII; be mindful of local environment.

**UI Handling**
- `ErrorBoundary` for unexpected errors.
- Non-blocking toast alerts for validation/operational issues.

---

## 6) Ordering, Filtering & Business Rules

- **Priority order:** High=1, Medium=2, Low=3 (ascending numeric).
- **Pending list ordering:** by priority asc, then by `dueDate` asc (nulls last).
- **Completed list ordering:** by `completedAt` desc (most recent first).
- **Completion toggle:** when marking complete set `completed=true` and `completedAt=now (ISO)`; when undoing set `completed=false` and clear `completedAt=null`.
- **Validation:** `title` non-empty <= 200 chars; `dueDate` must be valid `YYYY-MM-DD` and `>=` today optional; priority must be 1|2|3.

---

## 7) UI/UX Guidelines

- Use shadcn/ui primitives for inputs, lists, buttons, toasts.
- Accessibility: ARIA roles for lists; keyboard navigation; focus management on form submit.
- Empty states: informative messages for no pending/completed tasks.
- Responsive: mobile-first; list density adjusts via Tailwind classes.
- Date input type `date`; store ISO date (no time); display in locale format.

---

## 8) Testing Strategy (TDD, 100% Coverage)

**Targets**
- Vitest coverage thresholds: `branches:100, functions:100, lines:100, statements:100`.
- Unit tests for domain & service (pure functions preferred).
- Integration tests for repository interacting with `localStorage`.
- E2E tests (Cypress): core user journeys per feature spec.

**Practices**
- Testing Library: interact via user events; assert visible output.
- Fixture helpers for tasks; deterministic dates via clock mocking.
- Use Cypress `data-testid` attributes sparingly; prefer accessible roles/names.

---

## 9) Performance & Maintainability

- TypeScript `strict` mode; avoid `any`.
- Keep components small and cohesive; lift state to service where appropriate.
- Memoize heavy computations; stable `key`s for list items.
- Linting: ESLint + Prettier; Husky pre-commit hooks.
- Conventional Commits for changelog-friendly history.

---

## 10) Security & Privacy

- Local-only; no network calls.
- Do not store secrets.
- Respect user privacy; no tracking.

---

## 11) CI (Optional for MVP)

- GitHub Actions: run `vitest --coverage` and `cypress run` in headless mode.
- Upload coverage reports as artifacts.

---

## 12) Definition of Done (per feature)

- Spec complete and approved.
- Unit + E2E tests implemented, all green.
- Code aligns with this guideline.
- Accessibility & UX reviewed.
- Logs audited for meaningful events.
