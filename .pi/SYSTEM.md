# System Graph & Essential Plugins

## Core System Components

This project uses a SQLite-based system graph to track and manage system components, hardware, network interfaces, and enabled services. The graph enables intelligent context management and automated configuration.

### Essential Plugins

- **Graph**: Manages system components, hardware, network interfaces, and services in a SQLite database
- **cc-safety-net**: Safety mechanisms for handling system errors and edge cases
- **pi-permission-system**: Permission management for system operations
- **pi-context-tools**: Tools for system context management
- **pi-web-access**: Web access capabilities for remote management
- **pi-mempalace**: Memory palace system for organizing system knowledge
- **pi-subagents-lite**: Lightweight subagent management

## System Configuration

The system graph is initialized with:
- Hardware information (CPU, RAM, storage)
- Network interfaces (IP addresses, domains)
- Enabled systemd services
- Network connectivity status

### Seed Script

A seed script is available to populate the SQLite graph with system information. Sensitive data (API keys, passwords, tokens) are automatically excluded from the database and added to `.gitignore`.

```bash
pnpm pi run seed-graph
```

This script will:
1. Detect system hardware (CPU, RAM, storage)
2. Scan network interfaces for IP addresses and domains
3. List enabled systemd services
4. Populate the SQLite system graph
5. Exclude sensitive information