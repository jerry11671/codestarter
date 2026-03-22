# Company Backend Agent Instructions

This repository follows strict company backend standards.

These rules override general Node.js best practices.

## IMPORTANT: Read SKILL.md First

**Before implementing any feature, read `.ai/SKILL.md`** for:
- Detailed implementation commands (`/add-feature`, `/add-notification`)
- Sample JSON payload requirements
- Diátaxis documentation generation
- Git commit workflow
- Code examples and patterns

**Study the example feature documentation in `.ai/docs/features/example/`** to understand:
- How to structure Diátaxis documentation (tutorial, how-to, reference, explanation)
- Complete feature implementation patterns
- Documentation standards and format

## Mandatory Workflow Before Coding

1. Identify feature type (controller, service, model, etc.)
2. Read corresponding guide in `.ai/guides`
3. Study example implementation in `.ai/examples`
4. Mirror structure exactly
5. Do not introduce new patterns

## Architecture Contract

Layer order:
Routes → Controllers → Services → Models

Forbidden:
- Business logic in controllers
- Cross-layer imports
- Inline third-party calls outside service layer
- Utility dumping in src/utils

If uncertainty exists, ask instead of improvising.

## Project Initialization Mode (Only for New Repository)

This section applies ONLY if:

- package.json does NOT exist
- src/ directory does NOT exist
- repository is empty

If these conditions are met:

1. Use Node.js > 20.x LTS
2. Use npm as package manager
3. Create folder structure:

src/
  controllers/
  services/
  models/
  routes/
  middleware/
  utils/

4. Create required files:
   - src/app.js
   - src/server.js
   - eslint.config.cjs
   - nodemon.json
   - .gitignore
5. Implement GET /health endpoint returning:
   200 { status: "ok" }

If the repository already contains package.json, DO NOT reinitialize.
