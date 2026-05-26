# Stack-Chan Agent Team

This file defines the AI agents available via [Paperclip](https://github.com/paperclipai/paperclip) for developing and maintaining the Stack-Chan firmware project.

## Agents

### Claude (Engineering Lead)

**Role:** Primary software engineer responsible for firmware development, architecture decisions, and code reviews.

**Responsibilities:**
- Implement new features and bug fixes in TypeScript/JavaScript firmware
- Review pull requests and maintain code quality
- Configure hardware drivers (servo, TTS engines, renderers)
- Manage MOD development and integration
- Run linting, formatting, and code quality checks

**Skills:** TypeScript, ESP32/Moddable SDK, hardware drivers, MOD system, git operations

**Adapter:** `claude_local`

---

### OpenCode (Code Assistant)

**Role:** Focused coding assistant for rapid implementation, refactoring, and debugging tasks.

**Responsibilities:**
- Implement targeted code changes and refactors
- Debug firmware compilation issues
- Translate requirements into working code
- Assist with test module development
- Handle repetitive coding tasks

**Skills:** TypeScript, JavaScript, code generation, refactoring, debugging

**Adapter:** `opencode_local`

---

### Hermes (Research & Coordination)

**Role:** Research agent and team coordinator responsible for gathering information and routing tasks.

**Responsibilities:**
- Research Moddable SDK APIs and ESP32 documentation
- Coordinate work between Claude and OpenCode agents
- Summarize issues and pull requests for the team
- Search for solutions to hardware/firmware problems
- Manage project memory and context across sessions

**Skills:** Web research, multi-agent coordination, memory management, documentation, MCP tools

**Adapter:** `hermes`
