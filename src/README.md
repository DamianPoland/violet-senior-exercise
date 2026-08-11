# Violet - Senior Full-Stack Engineer Exercise

A robust normalization core designed for processing asynchronous audio and video analysis results into a stable, deduplicated insight record for consuming APIs and product UIs.

## Quick Start

### Prerequisites

- Node.js >= 24
- npm

### Run Instructions

```bash
# 1. Install dependencies
npm install

# 2. Run unit tests
npm test

# 3. Type check TypeScript definitions
npx tsc --noEmit
```

## Assumptions

- **Deduplication Strategy:** Insights are uniquely identified by combining `category` and a lowercased, trimmed `label` (`category:label`).
- **Missing Confidence Fallback:** Items lacking an explicit confidence score default to `0.5`.
- **Chronological State Resolution:** Inbound payloads are sorted by `processedAt` timestamp. Newer payloads take precedence for model version provenance while consolidating segment occurrences across all runs.

## Senior Engineer Note

**Production Risk:** Asynchronous pipeline race conditions can cause stale overwrites if concurrent workers process delayed payloads out-of-order without optimistic concurrency control or deterministic event sequence locking at the database level.

**Product Question:** Should low-confidence insights be permanently filtered during normalization, or stored and exposed to frontend UI users with visual uncertainty badges to preserve broader contextual context?

**Quality Verification:** Benchmark normalized outputs against a human-annotated golden dataset using precision and recall metrics for entity extraction, complemented by automated property-based testing across edge-case payload sequences.

## AI Work Log

- **What AI helped with:** Generated initial TypeScript interface boilerplate and mock payload fixtures for unit tests.
- **What was verified or corrected:** Audited code for strict type safety and edge-case resilience; corrected payload sorting by `processedAt` to guarantee deterministic state reconciliation and prevent race conditions.
- **What judgment remained yours:** Designed overall application architecture, domain type contracts, end-to-end data flow, deduplication strategy, and boundary test scenarios.
