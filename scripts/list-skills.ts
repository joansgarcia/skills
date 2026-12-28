#!/usr/bin/env node
import { globSync } from "node:fs";
import { resolve } from "node:path";

const REPO = resolve(import.meta.dirname, "..");

const skills = globSync("**/SKILL.md", {
  cwd: REPO,
  exclude: ["**/node_modules/**"],
}).sort();

console.log(skills.join("\n"));
