# Resources

Inspirations. Assets. Utilities.

Each category lives in its own file. Entries use the format `- [Name](url) Short description`.

## Categories

- [Front-End Development](./front-end-development.md) Design, Agent Skills, Components & Animation, Portfolios, Icons, Wireframing, Extensions, Mermaid
- [Open Source](./open-source.md) Company Portals, Agents Skills
- [Blogs](./blogs.md) Agents
- [Roadmaps](./roadmaps.md) Design System, Algorithms, Architecture

## Maintenance

Use [`scripts/resources_tool.py`](../scripts/resources_tool.py) to add entries and check links:

```bash
python3 scripts/resources_tool.py categories
python3 scripts/resources_tool.py add front-end-development "Design" "https://example.com" "Name" "Short description"
python3 scripts/resources_tool.py check            # format, duplicates and local paths
python3 scripts/resources_tool.py check --online   # also test each URL over HTTP
```
