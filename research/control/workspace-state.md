# Workspace State — allocation and compatibility

| Field | Value |
|---|---|
| Workspace ID | W-GTM-RESEARCH-001 |
| Convention version | 1.0 |
| Last issued project number | 7 |
| Last issued concept number | 3 |
| Unresolved recovery | none; PRJ-0007 BrightCHAMPS book completed and validated, ready for user review with evidence qualifications; acceptance pending. Prior sequential usefulness revisions for PRJ-0003, PRJ-0001, and PRJ-0002 were reconciled. |

## Allocation invariants

- Persist counter increments before creating records; issued numbers remain spent even after a failed write.
- On restart, compare counters against records and any allocation journal; if inconsistent, halt and reconcile without issuing duplicates.
- Do not claim concurrency safety or atomic multi-file commits.


