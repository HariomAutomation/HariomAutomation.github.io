# Sprint Test Plan — DriveFlow Car Rental & AI Policy QA Sandbox

**Author:** Hariom Prajapati (QA Automation Engineer)  
**Target Release:** v1.4 — Checkout Pricing Engine & RAG Policy Assistant  
**Framework:** Playwright (TypeScript POM) + REST API (`APIRequestContext`) + GitHub Actions CI  

---

## 1. Objective & Scope

Ensure end-to-end functional correctness, pricing accuracy, backend persistence, and AI guardrail safety across the DriveFlow Car Rental booking workflow and RAG Policy Assistant prior to release.

### In Scope
- **Fleet Discovery & Filtering:** Category filter (`ALL`, `Sedan`, `SUV`, `EV`), `Available only` toggle, and disabled state for vehicles under maintenance.
- **Checkout & Fare Calculation:** Live UI fare preview and server-side fare computation (`baseFare + insuranceFee - discountInr`), case-insensitive `SAVE10` promo discount on base fare only, and booking ID generation (`BK-XXXX`).
- **REST API Contracts & Auth Chaining:** `POST /api/auth/token` Bearer token generation, `GET /api/vehicles`, `POST /api/bookings`, `GET /api/bookings/:id`, `DELETE /api/bookings/:id`, and HTTP error handling (`400`, `401`, `404`, `409`).
- **RAG & LLM Policy Assistant:** Citation groundedness (`POL-REFUND-01`, `POL-PROMO-02`, `POL-LC-03`), out-of-scope safe refusal, SLA latency (`< 1000ms`), and prompt-injection blocking.
- **Responsive Viewport:** Desktop (`1280x720`) and Mobile (`390x844`) zero-overflow layout verification.

### Out of Scope
- Third-party payment gateway settlement (mocked locally in sandbox).
- Load/stress benchmarking beyond single-request API latency SLAs.

---

## 2. Test Strategy & Split

| Layer | Coverage Focus | Execution Mode |
| --- | --- | --- |
| **UI E2E (POM + Fixtures)** | Fleet filter, form validation, data-driven checkout, mobile viewport | Automated (`car-rental-e2e.spec.ts`, 7 specs) |
| **REST API & Utility Suite** | Schema contracts, Bearer token chaining, `401`/`409`/`400`/`404` negatives, `qaToolkit` boundaries | Automated (`car-rental-api.spec.ts`, `qa-toolkit.spec.ts`, 8 specs) |
| **AI / RAG Evals** | Grounded citation tokens, out-of-scope refusal, prompt-injection guardrails | Automated (`rag-evaluation.spec.ts`, 10 specs) |
| **Exploratory & Triage** | Session-based edge cases, trace/screenshot review, JIRA root-cause logging | Manual Exploratory + Trace Viewer |

---

## 3. Risks & Mitigations

1. **Discount Miscalculation Risk:** Applying `SAVE10` to `baseFare + insuranceFee` instead of `baseFare` only.  
   *Mitigation:* Explicit server-side contract assertions (`assertBookingContract`) + data-driven scenarios with insurance enabled.
2. **Maintenance Vehicle Race Condition:** User submitting a booking for a vehicle marked `available: false`.  
   *Mitigation:* UI disables selection button AND API enforces `409 Conflict`.
3. **LLM Hallucination / Prompt Injection:** Model inventing refund amounts or leaking system instructions.  
   *Mitigation:* Deterministic golden dataset (`ragEvalDataset.json`) asserting citation IDs, fact tokens, and injection block flags.

---

## 4. Entry & Exit Criteria

- **Entry Criteria:** `npm run typecheck` passes with zero errors; sandbox health endpoint `GET /api/health` returns `200 OK`.
- **Exit Criteria:** 100% pass rate across `ui-chromium`, `api`, and `ai-eval` Playwright projects in GitHub Actions; zero open P1/Critical defects; live HTML report deployed to `gh-pages`.
