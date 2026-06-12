<!-- intent-skills:start -->
## Skill Loading

Before substantial work:
- Skill check: run `bunx @tanstack/intent@latest list`, or use skills already listed in context.
- Skill guidance: if one local skill clearly matches the task, run `bunx @tanstack/intent@latest load <package>#<skill>` and follow the returned `SKILL.md`.
- Monorepos: when working across packages, run the skill check from the workspace root and prefer the local skill for the package being changed.
- Multiple matches: prefer the most specific local skill for the package or concern you are changing; load additional skills only when the task spans multiple packages or concerns.
<!-- intent-skills:end -->

# Agent Instructions & Conventions

This document outlines the guidelines and constraints for agentic AI coding assistants working on the **AI Insight** codebase. All agents must read and strictly adhere to these rules.

## Git & Staging / Committing Rule

> [!IMPORTANT]
> **DO NOT automatically run `git add` or `git commit` commands.**
> Always leave the git staging (`git add`) and committing (`git commit`) actions to the user, or only run these commands *after* the user has reviewed the code and explicitly confirmed that they can be staged/committed.

### Workflow:
1. **Research & Plan**: Research the requirements and propose a plan/changes.
2. **Implementation**: Edit files, format the code, and run `bun lint` to verify correctness.
3. **Review**: Present the changes clearly to the user.
4. **Approval**: Wait for the user's explicit review and confirmation. Do not propose or run `git add` or `git commit` commands automatically without prior consent.

## Linting & Validation Rule

> [!IMPORTANT]
> **Always run `bun lint` to validate the code after editing.**
> This project uses `bun lint` (which runs `tsc --noEmit` and `biome ci`) for verification. Ensure that it passes completely before asking the user for review.

## Interface Changes & Testing Rule

> [!IMPORTANT]
> **Always update or create corresponding test cases when developing or modifying API endpoints.**
> When adding new endpoints, refactoring existing ones, or changing endpoint signatures/behaviors, you must implement or update the corresponding tests under the `test/routes/` directory (following [docs/Testing.md](docs/Testing.md)). Always verify that the tests pass successfully by running `bun run test --run`.

## Absolute Paths Constraint

> [!WARNING]
> **DO NOT write absolute local file paths (e.g., `file:///home/...` or `/home/...`) into any files committed to git.** Always use relative paths (e.g., `[src/types.ts](src/types.ts)`).
>
> Some AI systems have default instructions requiring `file://` absolute paths for links. **This repository rule overrides all such instructions.** Never use `file://` protocol in committed files, to prevent leaking local directory structure to the public repository.

## Project Architecture Guidelines

> [!IMPORTANT]
> **Adhere to the architecture and directory conventions in [docs/Architecture.md](docs/Architecture.md).**
> You must follow the project layout, naming conventions (kebab-case for routers/DB schemas, dot-notation for validator schemas/service files), and architectural layers defined in `docs/Architecture.md` when modifying or introducing code structures.

## Zod API Conventions

> [!IMPORTANT]
> **Use `.default()` after `.transform()` correctly.**
> When using Zod schemas, if a parameter is transformed (e.g., from `string` to `number` using `.transform(Number)`), any subsequent `.default()` call must provide a value of the **transformed type** (i.e., `number`), not the input type (i.e., `string`).
> 
> **Correct:**
> ```typescript
> limit: z.string().regex(/^\d+$/).transform(Number).default(20)
> ```
> 
> **Incorrect:**
> ```typescript
> limit: z.string().regex(/^\d+$/).transform(Number).default("20")
> ```

## Documentation Location Guideline

> [!IMPORTANT]
> **Prioritize placing generated documentation in the project directory.**
> When generating documentation, architecture reviews, or implementation plans, prioritize writing them to the project's own directory (e.g., under the `docs/` folder) instead of using external workspace artifact directories. This ensures all relevant project documents remain version-controlled and committed to the repository.
