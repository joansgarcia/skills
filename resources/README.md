# Resources

Inspirations. Assets. Utilities.

Each category lives in its own file. Entries use the format `- [Name](url) Short description`.

## Categories

- [Front-End Development](./front-end-development.md) Design, Agent Skills, Components & Animation, Portfolios, Icons, Wireframing, Extensions, Mermaid
- [Open Source](./open-source.md) Company Portals, Agents Skills
- [Blogs](./blogs.md) Agents
- [Roadmaps](./roadmaps.md) Design System, Algorithms, Architecture

## Maintenance

Use [`scripts/resources-tool.ts`](../scripts/resources-tool.ts) to add entries and check links:

```bash
pnpm resources categories
pnpm resources add front-end-development "Design" "https://example.com" "Name" "Short description"
pnpm resources check            # format, duplicates and local paths
pnpm resources check --online   # also test each URL over HTTP
```
