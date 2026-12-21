# FitOS — Product and Engineering Specification

Status: Initial source of truth for the independent rebuild  
Target: Global, multi-tenant gym and fitness-club management SaaS  
Repository: 66why66/FitOS  
Working branch: rebuild/fitos-independent-v1

## 1. Product vision

FitOS is a reliable, international, multi-tenant platform for operating gyms, fitness studios, sports clubs, and their branches. It must support day-to-day operations online and provide carefully designed offline workflows through an installable Progressive Web App (PWA).

The application must be independent of Base44 at runtime. GitHub is the source-control home; production services must use documented, replaceable infrastructure and standard interfaces.

## 2. Non-negotiable product rules

- No fake, seeded, hard-coded, or fabricated business metrics in production screens. Show real database values or a useful empty state.
- A person's club relationship is not an authentication/security role.
- Every person record must require a relationship type: `student`, `trainer`, or `both`. A trainer may also be a student.
- Security roles and permissions are separate: platform owner, organization owner, administrator, manager, trainer, front-desk staff, finance staff, and member permissions must be explicit and server-enforced.
- Enforce tenant and branch boundaries on the server for every relevant read and write.
- Never report an offline payment as paid/confirmed. Queue it as pending until the server verifies it.
- Do not cache passwords, session secrets, payment credentials, or other secrets in browser storage or service-worker caches.
- All important operations must have validation, authorization, useful errors, auditability where appropriate, and automated tests.
- Avoid vendor lock-in. Base44 must not be required for authentication, database, API, hosting, or runtime.
- Do not claim a feature, test, migration, or deployment is complete unless it has actually been implemented and verified.

## 3. International product requirements

- English is the default language; support Persian and German, with architecture ready for additional locales.
- Full RTL/LTR support, including forms, navigation, tables, dialogs, charts, and responsive layouts.
- Locale-aware number, date, time, and currency formatting. Do not hard-code Persian digits or one currency globally.
- Organization-level currency, timezone, locale, week start, and regional settings.
- Store timestamps consistently (UTC) and render them in the organization's configured timezone.
- Store monetary values as integer minor units with an ISO 4217 currency code; never use floating-point arithmetic for money.
- Keep labels and translations out of business logic.

## 4. Organization and access model

- Multi-tenant organizations (gyms/clubs) with one or more branches.
- Users can belong to multiple organizations and have organization-specific roles.
- Branch-level access restrictions where configured.
- Invitations, account activation, secure login/logout, password reset, session management, rate limiting, and audit events.
- Server-side authorization on every protected endpoint; hiding a UI control is not authorization.
- Platform administration is separate from gym/organization administration.
- Prevent cross-tenant IDOR and data leakage; test tenant isolation explicitly.

## 5. Core modules

### 5.1 People, members, and CRM
- Create, view, edit, archive, search, filter, and export people.
- Required relationship type: student / trainer / both.
- Contact details, emergency contact, notes, tags, status, profile photo, and consent records as appropriate.
- Membership and training history.
- Duplicate detection and safe merge workflow.
- Preserve historical records when a person is archived.

### 5.2 Memberships and plans
- Configurable plans, durations, start/end dates, freezes, renewals, cancellations, grace periods, and status history.
- Support manual payment recording and pluggable online payment providers.
- Payment status must be explicit: pending, paid, failed, refunded, or cancelled.
- Receipts and immutable financial transaction history.
- Subscription entitlements and limits must be enforced by the backend, not only the UI.

### 5.3 Classes, schedules, and bookings
- Class types, recurring schedules, coaches, capacity, levels, rooms, and branch assignment.
- Member booking, cancellation windows, waitlists, attendance, and no-show tracking.
- Prevent capacity races with transactional server-side checks.
- Timezone-safe recurring schedules and daylight-saving handling.

### 5.4 Attendance
- Fast staff check-in and member check-in options such as QR, subject to secure validation.
- Online verification and offline pending check-ins.
- Idempotent synchronization to prevent duplicate attendance.
- Server reconciliation and clear conflict/error states after reconnect.

### 5.5 Trainers and staff
- Trainer profiles, qualifications, specialties, availability, assigned classes, and compensation configuration.
- Staff accounts, roles, permissions, shifts, and branch assignments.
- Trainer/student dual relationship must work without creating duplicate person records.

### 5.6 Finance and point of sale
- Income, expenses, categories, cash movements, invoices/receipts, refunds, and reconciliation.
- POS sales linked to products and inventory.
- Accurate reporting by date range, branch, category, and payment method.
- No silent edits to completed financial transactions; use reversal/adjustment records.

### 5.7 Buffet, products, and inventory
- Product catalog, categories, variants, prices, stock levels, stock movements, suppliers, and low-stock alerts.
- Each gym configures its own buffet menu and item prices.
- Sales update inventory transactionally.
- Track voids, refunds, and adjustments with audit history.

### 5.8 Communication
- In-app notifications and announcements.
- Email integration through a provider adapter.
- Notification preferences and delivery status.
- Never expose one tenant's communications to another.

### 5.9 Reports and dashboard
- Dashboard metrics must be calculated from actual authorized database records.
- Useful empty states when no data exists; never substitute demo values.
- Reports for members, active/expiring memberships, attendance, revenue, bookings, trainer activity, and inventory.
- Date range, branch, and timezone filters.
- Export permissions and privacy controls.

### 5.10 SaaS platform administration
- Organizations, branches, plans, subscriptions, trials, entitlements, invoices, payment events, and suspension/reactivation.
- Configurable global pricing and currency; no prices hard-coded into UI components.
- Platform owner dashboard and immutable audit trail.
- Tenant subscription state must not corrupt or delete customer data.

### 5.11 Settings and support
- Organization profile, branches, locale, timezone, currency, branding, roles, integrations, and data export.
- Help/support requests and operational audit logs.
- Document setup, backup, restore, and incident procedures.

## 6. Offline-first PWA

The product must be an installable PWA for Android, iOS (Safari Add to Home Screen), and desktop browsers.

Required:
- Web app manifest, correctly sized icons, service worker, HTTPS deployment, install metadata, and offline fallback.
- IndexedDB for explicitly approved local application data.
- A durable operation queue with unique operation IDs, retry/backoff, idempotency, and observable sync status.
- Sync engine with server acknowledgements, conflict detection, and deterministic resolution rules.
- Clearly label data as synced, pending, failed, or stale.
- Allow only safe, explicitly supported offline workflows (for example, viewing previously synchronized permitted records and queuing attendance).
- Do not promise that remote data, account changes, or payments are current while offline.
- Do not mark offline payment attempts as successful; reconcile only after authoritative server confirmation.
- Clear or securely isolate local tenant data on logout/account switch; avoid storing secrets.
- Handle expired sessions, multiple tabs, quota limits, browser storage eviction, and interrupted synchronization.
- Test reconnect, duplicate submissions, conflicts, clock/timezone changes, and offline-to-online recovery.

## 7. Technical direction

Retain and improve the existing standards-based stack where appropriate:
- Frontend: React + TypeScript + Vite.
- Backend: Node.js + TypeScript (Express may be retained or incrementally migrated).
- Database: PostgreSQL with versioned SQL migrations and constraints.
- API: versioned, validated REST endpoints with shared typed contracts where practical.
- Authentication: secure server-managed sessions or a well-justified equivalent; secure cookies and CSRF/origin protections.
- Validation: schemas at API boundaries.
- Tests: unit, integration, API, authorization/tenant-isolation, migration, and end-to-end tests.
- CI: GitHub Actions for lint, type-check, tests, and production build.
- Deployment: provider-neutral configuration and environment-variable documentation.

Prefer a modular monolith until real scale justifies service separation. Keep domain modules separated and avoid premature microservices.

## 8. Data and security engineering

- Use normalized relational tables, foreign keys, unique constraints, indexes, and explicit deletion/retention policies.
- Use database transactions for multi-step business operations.
- Add tenant_id / organization_id scoping and verify authorization in server-side query paths.
- Use password hashing with a modern, appropriately configured password-hashing algorithm.
- Protect against CSRF, XSS, SQL injection, brute force, session fixation, insecure direct object references, and mass assignment.
- Validate uploads, restrict file types/size, and use private object storage for private documents.
- Keep secrets only in environment/secret management; provide .env.example with placeholders only.
- Add audit logs for sensitive administrative and financial actions.
- Provide backup/restore and migration rollback/recovery guidance.
- Design for privacy, data minimization, export, retention, and deletion obligations across supported regions.

## 9. UX quality bar

- Professional, accessible, responsive UI for mobile, tablet, and desktop.
- Clear navigation and consistent design system.
- Loading, empty, success, validation, permission-denied, offline, and error states for every major workflow.
- Keyboard accessibility, semantic HTML, readable contrast, and clear focus states.
- Do not use decorative charts where they imply data that does not exist.
- Do not expose raw technical labels, broken images, placeholder copy, or demo content to customers.

## 10. Delivery phases and acceptance gates

1. **Audit and baseline:** inspect every tracked file, dependencies, migrations, current API routes, security configuration, deployment assumptions, and tests. Record findings before changing implementation.
2. **Architecture and data model:** agree on domain boundaries, schema, auth/roles, tenant model, and API contracts.
3. **Foundation:** environment setup, migrations, health checks, CI, logging, error handling, security baseline.
4. **Identity and tenancy:** registration/login, organizations, branches, invitations, roles, and tenant-isolation tests.
5. **Core club operations:** people, relationship types, memberships, classes/bookings, attendance.
6. **Commerce and finance:** payments, POS, buffet, inventory, finance, receipts.
7. **SaaS operations:** plans, entitlements, trials, billing events, platform administration.
8. **Internationalization and PWA:** locale/RTL/LTR, installability, offline data model, queue, sync, conflict handling.
9. **Quality and release:** end-to-end tests, accessibility, performance, security review, backup/restore rehearsal, documentation, and deployment checklist.

Do not skip acceptance gates. Every phase ends with evidence: changed files, migration notes, tests actually run, test results, and remaining risks.

## 11. Initial known gaps from the current main branch

These are observations from the initial source review, not a complete audit:
- The repository currently contains a React/TypeScript/Vite frontend and an Express/PostgreSQL backend; it is not an empty repository.
- The member creation UI currently asks for first name, last name, optional email, and optional phone only.
- The current member API schema and INSERT do not include a student/trainer/both relationship field.
- The README is still the default Vite template.
- The visible branch list currently contains only `main`; the rebuild work is isolated on `rebuild/fitos-independent-v1`.
- PWA/offline-first behavior has not yet been verified in the reviewed files.
- This is a partial review; do not treat uninspected routes, migrations, or deployment configuration as audited.

## 12. Working agreement

- Work in small, reviewable commits on the rebuild branch; never force-push or overwrite main.
- Before a destructive schema or data operation, explain impact and provide a safe migration/backup plan.
- Prefer additive, reversible migrations.
- Do not introduce paid dependencies or services without explicit approval.
- Never put real credentials, API keys, personal records, or production secrets in Git.
- Report exactly what was inspected, changed, and tested. If a tool cannot run a test, say so and provide the command for the user to run.
