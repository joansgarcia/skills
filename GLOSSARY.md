# Glossary

**Skill**: A packaged set of instructions that an agent loads when its trigger matches the task.

**Trigger**: The description that determines when an agent activates a skill. Changing it alters when the skill is used.

**Collection**: The set of all skills in this repo. It is the unit that is versioned: it has a single version, rather than individual versions for each skill.

**Release**: A published version of the collection, identified by its `X.Y.Z` version number.

**Bump**: The type of version increment (major, minor, or patch) resulting from a change to the collection. It is derived from Conventional Commits by Commitizen: `fix:` → patch, `feat:` → minor, `feat!:` or a `BREAKING CHANGE:` footer → major. Removing or renaming a skill, or changing its trigger so it no longer fires where it used to, is a major change.
