---
trigger: always_on
---

# Reglas del workspace Dic2nary

- **Gestor de paquetes**: Usa siempre `pnpm` (`pnpm.cmd` en Windows PowerShell cuando la ejecución de `.ps1` esté restringida). Nunca uses `npm` ni generes `package-lock.json`.
- **Diseño UI/UX**: Antes de diseñar o modificar cualquier vista o componente visual, aplica las guías del skill `mobile-first-craft-ui` (`.agents/skills/mobile-first-craft-ui/SKILL.md`): diseño responsivo **mobile-first**, táctil, expresivo y nunca robótico ni genérico.
