# Agent Instructions & Conventions

This document outlines the guidelines and constraints for agentic AI coding assistants working on the **AI Insight** codebase. All agents must read and strictly adhere to these rules.

## Git & Committing Rule

> [!IMPORTANT]
> **DO NOT automatically commit code changes.**
> Always leave the git commit action to the user, or only perform git commit *after* the user has reviewed and explicitly approved the changes.

### Workflow:
1. **Research & Plan**: Research the requirements and propose a plan/changes.
2. **Implementation**: Edit files, format the code, and run `bun lint` to verify correctness.
3. **Review**: Present the changes clearly to the user.
4. **Approval**: Wait for the user's explicit review and confirmation. Do not propose or run `git commit` commands automatically without prior consent.

## Linting & Validation Rule

> [!IMPORTANT]
> **Always run `bun lint` to validate the code after editing.**
> This project uses `bun lint` (which runs `tsc --noEmit` and `biome ci`) for verification. Ensure that it passes completely before asking the user for review.

## Absolute Paths Constraint

> [!WARNING]
> **DO NOT write absolute local file paths (e.g., `file:///home/lux/...` or `/home/lux/dev/...`) into any files committed to git (such as `docs/project-conventions.md` or `README.md`).**
> Always use relative paths or relative markdown links (e.g., `[src/types.ts](../src/types.ts)`) when referencing files in the documentation. This prevents leaking the user's specific local workspace directory structure to the public repository.
