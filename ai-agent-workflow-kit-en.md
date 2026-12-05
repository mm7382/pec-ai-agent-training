# AI Agent Workflow Kit

https://mm7382.github.io/pec-ai-agent-training/ai-agent-workflow-kit.html#english

## Task brief

- Goal: What should be delivered, and what decision will it support?
- Context: What does the person or agent taking over need to know?
- Sources: Which materials may be used, and which must be excluded?
- Boundaries: What must not be changed, inferred, or promised?
- Done when: Specify the format, acceptance evidence, and when to stop for human review.

## Independent code review

```text
Ticket and expected behavior:
Base commit → commit to review:
Changed files or diff:

Acceptance criteria:
- [ ] Expected result for the main case:
- [ ] Expected result for a control case:
- [ ] Existing behavior to preserve:

Author evidence (command, result, and remaining gaps):

Reviewer: inspect the named commit and return one verdict per criterion.
PASS: cite the evidence.
FAIL: give the file and line, defect type, and exact condition for passing.
BLOCKED: name the missing evidence or decision.
Keep the review read-only. After a fix, recheck affected criteria and dependencies.
```

## Reviewed shared memory

Replace the sample with a shareable project decision. Check the source and effective date, then mark the note approved and name the reviewer.

```markdown
---
id: choose-report-format
status: proposed
source: docs/decisions/reporting.md
validFrom: 2026-12-05
supersedes:
reviewedBy:
---
# Decision
Use Markdown for weekly reports so reviewers can compare changes in Git.

# Evidence
The project team recorded this choice in docs/decisions/reporting.md.

# When to reconsider
Review if the team requires comments inside a shared document.
```

- [ ] Both agents cite the same approved decision.
- [ ] Both agents ignore a newer contradicting draft while it awaits review.
- [ ] Both agents say they have no approved record when evidence is missing.
