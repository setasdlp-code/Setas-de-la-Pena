---
title: Identifier Standard
document_id: STD-001
category: project
version: 1.5
status: canonical
authority: technical_standard
load_priority: always
owner: Setas de la Peña
last_reviewed: 2026-12-24
---

# Identifier Standard

## 1. Purpose

This document defines the mandatory identification system for all persistent objects in the Setas de la Peña Knowledge System. It establishes the format, registry, governance rules, and traceability requirements that apply across biological, operational, and knowledge domains.

---

## 2. Scope

Every persistent object in this project receives a unique, permanent identifier. Temporary field observations that are not promoted to formal records are exempt.

Persistent objects include, without limitation: biological materials, laboratory records, production batches, harvests, equipment, sensors, raw materials, suppliers, experiments, observations, lessons learned, decisions, standard operating procedures, and repository documents.

---

## 3. Design Principles

| Principle | Definition |
|-----------|------------|
| Globally unique | No two objects share an identifier, ever. |
| Human readable | Identifiers can be read, spoken, and typed without ambiguity. |
| Stable | An identifier does not change after assignment. |
| Immutable | An identifier is never modified, corrected, or reformatted. |
| Concise | Identifiers are short enough for manual entry and physical labeling. |
| Scalable | The format supports growth without structural revision. |
| Location-independent | Physical location is not encoded in the identifier. |
| Date-independent | Dates are not encoded in the identifier. |
| Context-free | Species names, operator names, and equipment names are not encoded in the identifier. |
| Non-recyclable | An identifier retired with a deprecated object is never reassigned. |
| Single owner | Every identifier has exactly one owning record. |

---

## 4. Identifier Format

### 4.1 General Format

```
PREFIX-XXXX
```

Where:

- `PREFIX` is a registered alphabetic code (see Section 5).
- `XXXX` is a zero-padded sequential integer, minimum four digits.

### 4.2 Rules

- Sequential numbers begin at `0001` for each prefix and increment by one. `DOC` identifiers from `DOC-0180`
  are an exception: they increment by one inside a block reserved per branch, with gaps between blocks
  (§11.8, §11.9, DEC-036).
- Numbers do not reset on any calendar boundary.
- No dates, locations, species names, strain names, operator names, or equipment names are embedded in the identifier.
- All metadata belongs in the associated record, not in the identifier itself.
- Each identifier has exactly one owning record. No identifier may be claimed by more than one record.

### 4.3 Examples of valid identifiers

```
MC-0001
BL-0058
EXP-0003
SOP-0012
EQ-0007
```

---

## 5. Identifier Registry

The following prefixes are officially registered. All prefixes are reserved exclusively for their designated object type.

### 5.1 Biological Material

| Prefix | Object Type |
|--------|-------------|
| MC | Master Culture |
| WC | Working Culture |
| AG | Agar Plate |
| LC | Liquid Culture |
| GS | Grain Spawn |
| SB | Bulk Substrate Batch |
| BL | Fruiting Block |
| SP | Original Specimen |

### 5.2 Production & Commercial

| Prefix | Object Type |
|--------|-------------|
| BT | Production Batch |
| HV | Harvest |
| PK | Packaging Lot |
| CB | Customer Batch |
| QR | Quality Record |

### 5.3 Knowledge Records

| Prefix | Object Type |
|--------|-------------|
| EXP | Experiment |
| OBS | Observation |
| LL | Lesson Learned |
| DEC | Decision |
| SOP | Standard Operating Procedure |
| DOC | Repository Document |
| ARK | Active Research Knowledge entry (`09_research/active_research_knowledge.md`) |
| OAP | Operational AI Protocol (`10_ai_workflows/`) |
| TMP | Operational record template |

### 5.4 Infrastructure & Supply

| Prefix | Object Type |
|--------|-------------|
| EQ | Equipment |
| SNS | Sensor |
| RM | Raw Material |
| SUP | Supplier |
| ENV | Growing Environment (room, tent, chamber) |

### 5.5 Future Prefixes

New prefixes may be added by appending an entry to this registry. Adding a prefix does not require a version revision of this standard, provided the addition does not alter any existing prefix definition. All new prefixes must be registered before use.

### 5.6 Legacy Document Identifiers

Before DEC-032 (2026-11-30) several documents received a `document_id` outside the `DOC-####` format. They stay valid and permanent (§11.2–11.3): they are not renamed, and their prefixes are not used for new documents. Every new document uses `DOC-####`.

| Identifier | Document |
|---|---|
| `CANON-001` | `SETAS_DE_LA_PENA_CANON.md` |
| `AGENT-001`, `ARCH-KA-001`, `ARCH-STATUS-001`, `GOV-001`, `MAP-001`, `ROADMAP-001`, `SPEC-001`, `STD-001`, `SYS-001`, `SYSMAP-001`, `XREF-001` | Governance standards in `00_project/` |
| `TMP-001`, `TMP-002` | `06_operations/daily_operational_review_template.md`, `06_operations/daily_ai_review.md` |
| `DOC-OPS-COMM-001`, `DOC-PRC-001`, `DOC-SENSORES-2026-11-11` | `06_operations/operational_commissioning.md`, `07_business/procurement_cost_registry.md`, `05_equipment/asignacion_sensores_tres_modulos_2026-11-11.md` |
| `LAB-ROADMAP-001` | `03_spawn/laboratory_roadmap.md` |
| `ENV-RECIPE-SCHEMA-001`, `PHENOTYPE-DICTIONARY-001` | Experimental schemas in `09_research/` (unrelated to the `ENV` equipment prefix of §5.4) |
| `REF-0012`, `REF-0013`, `REF-0014` | Bibliographies in `references/` |
| `RES-2026-07-31`, `RES-2026-08-03`, `RES-2026-08-03-02`, `RES-INCUBADORA-PLACAS-2026-10-31`, `RES-SHI-EB-20261110`, `RESEARCH-ENV-MORPH-2026-08-28`, `RESEARCH-INSTALACION-20261104`, `RSRCH-OPS-COMM-001`, `RSRCH-STER-20261104`, `BIB-INSTALACION-20261104`, `BIB-STER-20261104` | Research documents in `09_research/` |

---

## 6. Parent-Child Relationships

### 6.1 Principle

Every child object references the identifier of its direct parent. This reference is recorded in the child's record metadata. The parent identifier is not encoded in the child's identifier.

### 6.2 Traceability Chain

A complete chain from biological origin to commercial delivery is expressed as a sequence of parent-child references:

```
MC-0004
  └─ WC-0012
       └─ AG-0048
            └─ LC-0007
                 └─ GS-0018
                      └─ SB-0032
                           └─ BL-0141
                                └─ HV-0026
                                     └─ CB-0009
```

### 6.3 Multiple Children

One parent may produce multiple children. Each child carries the same parent reference. The parent record does not enumerate its children; that relationship is resolved by querying child records.

---

## 7. Document References

### 7.1 Citation Format

When referencing an identifier within any document, use the identifier exactly as assigned:

```
See BL-0141 for block parameters.
Derived from MC-0004.
Authorized by DEC-0007.
```

### 7.2 Prohibited Practices

- Do not rename, abbreviate, or reformat a historical identifier.
- Do not recycle an identifier from a deprecated or destroyed object.
- Do not create informal aliases or shortened forms of identifiers in official records.

---

## 8. Biological Traceability

### 8.1 Lineage Requirements

Every production batch must be traceable, without interruption, to its biological origin. The complete lineage is:

```
Original Specimen (SP)
  └─ Master Culture (MC)
       └─ Working Culture (WC)
            └─ Agar Plate (AG) — optional intermediate
                 └─ Liquid Culture (LC) — optional intermediate
                      └─ Grain Spawn (GS)
                           └─ Bulk Substrate Batch (SB)
                                └─ Fruiting Block (BL)
                                     └─ Harvest (HV)
                                          └─ Packaging Lot (PK)
                                               └─ Customer Batch (CB)
```

Intermediate steps (AG, LC) are optional depending on the production route chosen. When omitted, the child references the nearest valid parent. No step in the registered chain may be skipped without a parent reference to the preceding step.

### 8.2 Traceability Breaks

A traceability break occurs when a child record does not reference a valid parent identifier. Traceability breaks must be documented and investigated. Material with an unresolvable lineage must be quarantined and flagged.

### 8.3 Genetic Identity

Species and strain information is stored as metadata in the Master Culture record (MC), not in the identifier. All downstream objects inherit genetic identity through the parent-child chain.

---

## 9. Operational Traceability

### 9.1 Scope

Operational traceability links physical infrastructure, personnel actions, and production outcomes.

### 9.2 Required Relationships

| Child Object | Required Parent Reference |
|---|---|
| Fruiting Block (BL) | Bulk Substrate Batch (SB) |
| Production Batch (BT) | Fruiting Block (BL) |
| Harvest (HV) | Production Batch (BT) |
| Packaging Lot (PK) | Harvest (HV) |
| Customer Batch (CB) | Packaging Lot (PK) |
| Quality Record (QR) | Production Batch (BT) or Harvest (HV) |
| Experiment (EXP) | Equipment (EQ), Substrate Batch (SB), or Growing Environment (ENV) as applicable |
| Observation (OBS) | Equipment (EQ), Fruiting Block (BL), or Growing Environment (ENV) as applicable |
| Sensor reading series | Sensor (SNS) and Equipment (EQ) |
| Lesson Learned (LL) | Observation (OBS) or Experiment (EXP) |
| Decision (DEC) | Lesson Learned (LL) or Experiment (EXP) |
| SOP revision | Authorizing Decision (DEC) |
| Sensor (SNS) | Equipment (EQ) or Growing Environment (ENV) |

### 9.3 Operator Attribution

Operator records are associated with objects through record metadata, not through the identifier structure.

---

## 10. Knowledge Traceability

### 10.1 Knowledge Chain

Knowledge generated in this system follows a defined progression. Identifiers connect each stage:

```
Observation (OBS)
  └─ Experiment (EXP)
       └─ Lesson Learned (LL)
            └─ Decision (DEC)
                 └─ SOP
                      └─ Knowledge Base (DOC)
```

### 10.2 Cross-Domain Links

An identifier from any domain may be referenced in a record from any other domain. Links are expressed in record metadata. A single observation may link to multiple experiments; a single decision may authorize multiple SOPs.

### 10.3 Retroactive Linkage

When a historical record is identified as the origin of a current object, the parent reference is added to the child record. Historical identifiers are not modified.

---

## 11. Identifier Governance

### 11.1 Permanence

Once assigned, an identifier is permanent. It survives:

- Document revisions
- File system reorganization
- Repository restructuring
- Software platform migrations
- Object deprecation or destruction

### 11.2 Immutability

An identifier is never modified, corrected, abbreviated, or reformatted after assignment. This applies regardless of typographic errors in the prefix, errors in sequencing, or later changes to naming conventions.

**What this protects is an assignment that was valid when it was made.** A record that writes an identifier already owned by another record (§11.7) has not assigned itself that identifier; it has made a claim that the standard never permitted. Removing such a claim is not a modification under this section, and the record that holds it is corrected under §11.7, not exempted under §11.8.

This distinction is not a loosening. It is the difference between the number a record was given and a number a record wrote down: §11.2 defends the first, and has nothing to say about the second. Without it the standard forbids the only available remedy for a collision while §11.7 forbids leaving the collision in place, so every correction is recorded as a violation and no procedure is ever written. That is what happened in December 2026 (§11.9).

### 11.2.1 Single pre-production migration (DEC-029)

The 50 equipment-registry identifiers created before this standard was enforced (for example `EQ-CHAMBER-MARTHA-001`) encoded names and dates, against §4.2 and §11.4. On 2026-11-28, before any production lot and with no identifier printed on labels or held outside the repository, they were reissued once as `ENV-####` (chambers and tents), `SNS-####` (sensors) and `EQ-####` (other equipment). This is the only exception to §11.2.

- The earlier identifier is kept in the record's `legacy_id` field and is never reissued (§11.3). Historical records that cite it (changelog entries, dated specifications) are preserved (§11.5) and resolve through `legacy_id`.
- Numbers already cited for the same objects in earlier repository versions were kept. Numbers previously cited for other units are not reassigned: `EQ-0004`, `EQ-0006`, `EQ-0007`, `EQ-0009`, `SNS-0002`, `SNS-0004` and `SNS-0006`.
- From this date `scripts/quality/check_repository.py` rejects any equipment identifier that does not match `PREFIX-####`.

### 11.3 Non-Reassignment

An identifier is never reassigned to a different object, regardless of the status of the original object. Once an identifier is assigned to one object, it belongs to that object in perpetuity.

### 11.4 Non-Encoding Requirement

Identifiers never encode dates, locations, species, strains, operator names, equipment names, or any other attribute that may change over the lifetime of the object. All such attributes are stored exclusively in the owning record.

### 11.5 Deprecation

When an object is deprecated, destroyed, or superseded, its identifier remains in the registry with a status of `deprecated`. The identifier is not removed from the registry. References to deprecated identifiers in other records are preserved.

### 11.6 Authority

The identifier registry (Section 5) is the sole authoritative source for valid prefixes. Identifiers using unregistered prefixes are invalid.

### 11.7 Single Ownership

Each identifier has exactly one owning record. The owning record is the primary source of truth for that object. No two records may claim ownership of the same identifier.

#### 11.7.1 Resolving a collision

When two records do claim one identifier, the standard — not the person who happens to read the gate's output — decides which one owns it.

**The owner is the record whose claim reached the default branch first**, by commit date on `main`. Every other claimant is corrected under §11.2: it takes a new identifier from a block reserved for the branch making the correction (§11.9), and its live cross-references are updated in the same commit.

Three consequences, stated so they are not re-derived each time:

- **The owner is not the record that was created first**, nor the one that carried the number longest, nor the one with fewer references. A record renumbered *into* an identifier owns it if that renumbering reached `main` before the other claim did.
- **Historical records that cite the corrected claim are preserved** (§11.5), as in §11.2.1. A changelog entry is the record of what happened on its date and is not rewritten; the correction is recorded as a new entry naming both numbers.
- **The corrected record carries no `legacy_id`** for the identifier it is leaving. `legacy_id` records an identifier that was the record's own (§11.2.1); an identifier owned by another record never was, and recording it would make the number resolve to two documents again, which is the condition this section exists to end.

`scripts/quality/check_repository.py` reports a duplicate `document_id` with both paths. It does not name the owner, because establishing one requires the commit history of both claims. Apply this section against that history before changing any file.

### 11.8 Registered Exceptions

An exception to this standard is valid only when a `DECISIONS.md` entry names the rule it departs from, the reason, and the rule that preserves permanence.

| Object | Format | Departs from | Permanence rule | Decision |
|---|---|---|---|---|
| Decision | `DEC-NNN` (three digits) | §4.1 minimum of four digits | Existing numbers are never re-padded; `DEC-1000` follows `DEC-999` | DEC-032 |
| Active Research Knowledge entry | `ARK-NNN` (three digits) | §4.1 minimum of four digits | Same as `DEC` | DEC-032 |
| Production batch (lot code) | `SDP-AAMMDD-ESP-Rnn`, generated by Setas OS; bag/block `<lot code>-Bnn` | §4.1 format, §11.4 non-encoding (inoculation date and species) | The opaque Setas OS record `id` is the permanent identifier; the lot code is never renamed, and corrections to date or species are recorded in the owning record | DEC-030 |
| Knowledge document (`DOC`) from `DOC-0180` | Sequential within a block reserved per branch; gaps between blocks | §4.2 «increment by one» | A block is never released or reassigned, even when exhausted or partly unused; an unused number inside a closed block is a number nobody used, not an available one (§11.3) | DEC-036 |

### 11.9 Block Reservation for `DOC` Identifiers (DEC-036)

Until `DOC-0179`, a `document_id` was assigned as "highest visible + 1". Each branch sees a different highest value, so two branches writing documents at the same time pick the same number, and the collision only surfaces at merge time, once references have been written. In December 2026 the same two documents collided twice in a row and were renumbered twice. Both renumberings were recorded at the time as violations of §11.2; under §11.2 as it now reads they were not, because the numbers those documents were moved off had already been assigned to other records and so were never theirs (DEC-037).

From `DOC-0180` every `DOC` identifier comes out of a block reserved for the branch that writes it:

- `knowledge_base/00_project/id_blocks.yaml` is the registry: `epoch`, `block_size`, and one entry per block with its range, branch, reservation date and status (`active`, `merged`, `exhausted`).
- `scripts/quality/reserve_id_block.py` is the only way to reserve. It allocates the next free block, reports the next free number inside the branch's block (`--next`), checks the branch's new documents against it (`--verify`), and lists the blocks (`--list`). The registry is not edited by hand.
- The branch commits the registry in its first commit, so a branch starting from it sees the reservation.
- `scripts/quality/check_repository.py` rejects any identifier from the epoch on that falls outside a reserved block, any overlapping blocks, and any block starting before the epoch.
- Identifiers up to `DOC-0179` precede this decision and are not reissued (§11.2).
- **The epoch bounds which numbers a new document may take, not only which numbers the gate checks.** A document created on or after the epoch takes its number from its branch's block whatever that number is. A number below the epoch is never available to it, however free it looks: below the epoch, "free" means nobody has published it *yet*, and a branch cannot see what another branch has already published there. This is the clause that was missing until 2026-12-30, and its absence is what let a document written on 2026-12-25 take `DOC-0179` — a number published on `main` the day before, and one the block system was never asked about, because `validate()` skips every number below the epoch.
- **`DOC-0180` is itself pre-epoch in provenance.** It was assigned by the superseded "highest visible + 1" rule on 2026-12-24, as the third renumbering of `09_research/auditoria_vacios_parametros_perito_2026-12-22.md`, and not drawn from the `DOC-0180`–`DOC-0199` block. It satisfies the gate because it falls inside that range by coincidence — the branch renumbering it is the branch that reserved the block. Had the renumbering landed on `DOC-0200`, the same gate would have rejected it. The number stands (§11.2); the coincidence is recorded here so it is not read as evidence that the epoch has always been enforced.

This does not remove the possibility of two branches reserving the same block from the same starting commit. That case produces a text conflict in the registry — an ordered list — and is resolved by moving the later branch's reservation, which is two lines rather than a renumbering of documents.

---

## 12. Future Compatibility

### 12.1 Design Intent

The identifier format defined in this standard is designed to remain valid and unmodified as the project adopts additional technologies. The format is compatible with, but does not depend on:

- Relational and document databases
- QR codes and barcodes applied to physical objects
- RFID tags on equipment and packaging
- IoT sensor networks
- Operational dashboards
- Automation and scripting systems
- ERP and inventory management platforms
- Laboratory Information Management Systems (LIMS)
- Manufacturing Execution Systems (MES)
- Digital twin platforms

### 12.2 Stability Guarantee

Adoption of any of the above technologies does not require modification of assigned identifiers. Systems that interface with this repository must accept identifiers in the `PREFIX-XXXX` format without transformation.

---

## 13. Digital Twin Readiness

A digital twin is a persistent virtual representation of a physical or conceptual object that reflects its current and historical state.

The identifier system defined in this standard is structurally compatible with digital twin architectures. Because every persistent object receives a unique, stable, and immutable identifier at the point of creation, that identifier can serve as the permanent anchor for a corresponding digital representation — regardless of the platform that hosts it.

Biological objects (specimens, cultures, blocks, harvests), operational objects (equipment, environments, sensors), and knowledge objects (experiments, decisions, SOPs) can each be represented as discrete entities in a digital twin system, linked by the same parent-child relationships defined in this standard.

The identifier does not change when a digital twin is created, updated, or migrated. The twin references the identifier; the identifier does not reference the twin.

This property ensures that physical records, repository documents, and digital representations remain permanently synchronized through a single, shared identification key.

---

## 14. Examples

### 14.1 Complete Biological Lifecycle

```
SP-0001          — Original specimen collected in the field
  └─ MC-0003     — Master culture isolated from SP-0001
       └─ AG-0017 — Agar plate expansion from MC-0003
            └─ GS-0009 — Grain spawn inoculated from AG-0017
                 └─ SB-0012 — Substrate batch prepared from GS-0009
                      └─ BL-0058 — Fruiting block from SB-0012
                           └─ BT-0022 — Production batch from BL-0058
                                └─ HV-0011 — Harvest from BT-0022
                                     └─ PK-0006 — Packaging lot from HV-0011
                                          └─ CB-0004 — Customer batch from PK-0006
```

### 14.2 Knowledge Lifecycle

```
OBS-0031         — Field observation: pinning delay at low CO₂
  └─ EXP-0008   — Controlled experiment on CO₂ concentration effect
       └─ LL-0005 — Lesson learned: minimum CO₂ threshold confirmed
            └─ DEC-0003 — Decision to revise FAE cycle parameters
                 └─ SOP-0004 — Updated FAE protocol
                      └─ DOC-0011 — Knowledge base article incorporating SOP-0004
```

### 14.3 Operational Cross-Domain Reference

```
ENV-0002         — Production chamber (Martha tent, Tenjo)
  └─ EQ-0005    — T7 environmental controller assigned to ENV-0002
       └─ SNS-0007 — SHT3x sensor assigned to EQ-0005
            └─ OBS-0031 — Anomalous reading that initiated EXP-0008
                 └─ QR-0003 — Quality record flagging batch BT-0022
```

### 14.4 Quality Traceability

```
BL-0058 — Fruiting block (parent SB-0012, origin MC-0003)
  └─ BT-0022 — Production batch
       └─ QR-0003 — Quality record: contamination flag, batch quarantined
            └─ OBS-0031 — Linked observation
                 └─ LL-0005 — Resulting lesson learned
```

---

## 15. Closing Principle

One identifier. One object. One owner. One history. Unlimited future relationships.

Identifiers preserve relationships, not meaning.

The meaning of an object — its species, location, date, operator, outcome — is stored in the record associated with the identifier. If meaning changes, the record is updated. The identifier does not change.

An identifier is a permanent address. Records are the content at that address.

---

*This document is canonical. It supersedes any prior informal naming conventions used in this repository.*
