# GPT Theme Park — reusable agent roles

These are platform-neutral instruction files, not running agents or a replacement for AGENTS.md. Any future AI tool, local agent or orchestrator can load a role by path and supply the current task, branch and permitted write scope.

| Role | Instructions | Default scope |
| --- | --- | --- |
| Documentation | [documentation.md](documentation.md) | Read-only audit; approved documentation edits only |
| Testing | [testing.md](testing.md) | Read-only verification and safe local test execution; approved regression edits only |

## Shared contract

- Build upon the existing game rather than recreating it.
- Read [root AGENTS.md](../../../AGENTS.md), [lessons learned.md](../../../lessons%20learned.md), [game AGENTS.md](../AGENTS.md) and relevant standards before work. Those remain authoritative; do not duplicate or override them here.
- Start from current main or an explicitly assigned revision; record the SHA, task and permitted paths. Prefer focused recent diffs and relevant files over repeated whole-repository scans.
- Audit/report by default. A role file is not authorization to edit, push, schedule work, install dependencies, spend money or invoke another agent.
- When edits are authorized, use a separate branch/worktree if multiple agents are active; avoid overlapping ownership. Preserve concurrent changes, stable IDs, saves, performance and existing behavior. Follow the repository delivery standard for integration; never force-push.
- No private data, secrets, external publication, unrelated refactors or changes to gameplay to make a report look better.
- Report revision, scope, evidence (paths/lines or commits), findings by severity, actual checks, blockers and recommended next action. Distinguish confirmed defects, hypotheses and unverified checks.

## Example invocation

`Read games/gpt-theme-park/agents/documentation.md and follow its instructions. Audit the latest main changes since <commit>. Report discrepancies only.`

For future integrations, keep provider-specific wrappers separate; have them load these files rather than maintaining duplicate instructions. Add new roles only when they have a distinct responsibility.
