---
title: Architecture Status
document_id: ARCH-STATUS-001
category: architecture
version: 1.3
status: canonical
authority: governance
load_priority: always
owner: Setas de la Peña
last_reviewed: 2026-11-30
---

# Architecture Status

## Purpose

This document records the maturity state of the Setas de la Peña Knowledge System. It does not measure operational performance. It exists to formally declare that the repository architecture is complete, that governance is established, and to define the criteria under which the architecture may change.

---

## Current Status

| Component | Status |
|---|---|
| Repository | Production Ready |
| Architecture | Frozen |
| Governance | Established |
| Operational Knowledge | Active Development |
| Research | Continuous Development |
| AI Workflow Library | Operational |
| AI Retrieval Layer | Operational — hybrid `INDEX.yaml` catalog, generator and CI check (DEC-027) |

---

## Core Architecture

| Document | Purpose | Status | Authority |
|---|---|---|---|
| REPOSITORY_MAP | Canonical index of all repository components and navigation | Stable | Structural |
| SETAS_DE_LA_PENA_CANON | Foundational principles governing cultivation and decision-making | Stable | Canonical |
| AGENTS.md (repo root) | Operating contract for every coding agent | Stable | Agent Behavior (DEC-026) |
| knowledge_base/AGENTS.md | Knowledge Base reading and editing rules for agents | Stable | Agent Behavior (DEC-026) |
| EDITORIAL_GUIDELINES | Standards for document creation, formatting, and voice | Stable | Reference — subordinate to the two `AGENTS.md` (DEC-026) |
| SYSTEM_FLOW | Describes information flow across knowledge domains and tools | Stable | Structural |
| AI_AGENT_PROTOCOL | Agent behavior, document loading rules, response standards, and AI-native retrieval (§23, Phase 2) | Stable | Reference — subordinate to the two `AGENTS.md` (DEC-026) |
| IDENTIFIER_STANDARD | Document ID conventions and versioning rules | Stable | Governance |
| AI Workflow Library | Reusable prompt and workflow templates for cultivation operations | Operational | Workflow |
| SYSTEM_MAP | Single-page architectural synthesis; no independent authority (Phase 2) | Stable | Navigation |
| ROADMAP | Trajectory, maturity trend, and technical debt ledger (Phase 2) | Stable | Governance |
| CROSS_REFERENCE_STANDARD | Canonical-home determination and reference syntax (Phase 2) | Stable | Editorial |
| INDEX.yaml | Machine-readable document catalog: fields from frontmatter kept in sync by `scripts/generate_index.py`, judgment fields curated; `--check` in CI (DEC-027) | Operational | Data Catalog |
| INDEX_GENERATION_SPEC | Specification of the `INDEX.yaml` generator (v1.2, DEC-027) | Stable | Data Catalog |

---

## Repository Maturity

| Area | State (2026-11-30) | Evidence |
|---|---|---|
| Architecture | Stable; revised by decision when reality diverged | DEC-024, DEC-028, DEC-031, DEC-032 |
| Governance | Consolidated in the two `AGENTS.md` files | DEC-026, DEC-031 |
| Navigation | `REPOSITORY_MAP.md`, `SYSTEM_MAP.md`, `INDEX.yaml` | Audits DOC-0151 and DOC-0152 |
| Agent Behavior | Operating rules in the two `AGENTS.md` files | DEC-026 |
| Knowledge Domains | Parameters sourced; most not yet validated in Tenjo | `09_research/unresolved_questions.md` |
| Operational Knowledge | Growing; primary evidence lives in Setas OS | DEC-032 |
| Research | Growing | `09_research/literature_index.md` |
| Automation | ESP32/ESPHome + Home Assistant; Setas OS reads only | DEC-001; `field-os-simulador/setas-os/ARCHITECTURE.md` §5b |
| AI Retrieval Layer | Operational — catalog populated and verified in CI | DEC-027 |

No area carries a percentage: maturity is not measured, and an unmeasured percentage is the kind of claim the evidence rules forbid (DEC-032).

---

## Evolution Policy

The architecture is stable. No new architectural documents should be created unless a demonstrated operational need exists that cannot be addressed within the current structure.

Future development effort should prioritize:

- Validated operational knowledge derived from cultivation cycles
- Lessons learned from experiments and failures
- SOP refinement based on observed results
- Repository quality and traceability

Architectural changes require demonstrated operational need and formal review before implementation.

---

## Repository Growth Model

Knowledge should mature through evidence, not through anticipation.

```
Observation
    ↓
Repeated Observation
    ↓
Lesson Learned
    ↓
Decision
    ↓
SOP
    ↓
Knowledge Domain
    ↓
Stable Practice
    ↓
CANON  ← only when fundamental principles change
```

A single observation does not justify an SOP. A single SOP does not justify a canonical principle. Knowledge earns its position in the hierarchy through accumulation of evidence.

---

## Architectural Change Criteria

Architecture should only be modified when one of the following conditions is met:

1. Repeated operational evidence demonstrates a structural limitation in the current architecture.
2. Repository governance requires modification to reflect changes in how the organization operates.
3. A new capability cannot be represented within the existing architecture without distortion.

In all other cases, the existing architecture should be preserved.

**Applied precedents:**

| Decision | Criterion | Change |
|---|---|---|
| DEC-010 (2026-07-09) | #3 | Phase 2: machine-readable catalog and retrieval specification |
| DEC-011 → DEC-027 | #1 | `INDEX.yaml` as a hybrid, CI-verified artifact |
| DEC-024 | #2 | CANON v1.4: sequence rules as defaults with documented deviation |
| DEC-026, DEC-031 | #2 | Agent rules consolidated in the two `AGENTS.md` files; CANON v1.6 precedence |
| DEC-028 | #1 | CANON v1.5: biological thresholds pending |
| DEC-032 | #1 | System 2 is Setas OS; legacy identifiers registered |

---

## Success Criteria

Long-term success of the Knowledge System is measured by:

- Volume and quality of operational knowledge accumulated from real cultivation
- Traceability of decisions back to observations and evidence
- Reduction in repeated mistakes across cultivation cycles
- Improvement in decision quality over time
- Repository consistency maintained without frequent structural intervention
- Generation of organization-specific knowledge not available from external sources

Document count is not a success metric.

---

## Periodic Review

An architectural review should be conducted every six to twelve months. The review scope is:

- Repository health and navigability
- Workflow effectiveness and agent behavior accuracy
- Knowledge quality and source traceability
- Operational usefulness of accumulated documentation

The review should identify deficiencies to be corrected, not opportunities for structural expansion. Routine architectural redesign is not expected and should be treated as a signal of instability, not progress.

---

## Closing Principle

The value of the Setas de la Peña Knowledge System will no longer be determined by the number of documents it contains.

Its value will be determined by the quality, traceability, and operational usefulness of the knowledge accumulated through real cultivation experience.
