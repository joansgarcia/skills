#!/usr/bin/env node
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { parseArgs } from "node:util";

const REPO = resolve(import.meta.dirname, "..");
const RESOURCES = join(REPO, "resources");
const INDEX = "README.md";

const ENTRY_RE = /^- \[(?<name>[^\]]+)\]\((?<url>[^)\s]+)\)(?<description>.*)$/;
const LINK_RE = /\[[^\]]*\]\((?<target>[^)\s]+)\)/g;
const CODE_RE = /`[^`]*`/g;
const HEADING_RE = /^(?<level>#{1,6})\s+(?<title>.+?)\s*$/;

const PROBE_CONCURRENCY = 8;
const PROBE_TIMEOUT_MS = 10_000;
const HEAD_REJECTED_STATUSES = [403, 405];

const USAGE = `Maintain resources/: add entries to category files and check them for problems.

Each category is a Markdown file in resources/ (e.g. front-end-development.md)
with a '# Title' and '## Subsection' headings containing entries of the form
'- [Name](url) Short description'.

Usage:
  pnpm resources categories          list category files and subsections
  pnpm resources check               format, duplicates and local paths
  pnpm resources check --online      also test each URL over HTTP
  pnpm resources add <category> <subsection> <url> <name> <description>

Example:
  pnpm resources add front-end-development "Design" \\
      "https://example.com" "Name" "Short description"`;

interface NewEntry {
  category: string;
  subsection: string;
  url: string;
  name: string;
  description: string;
}

interface Heading {
  level: string;
  title: string;
}

class UsageError extends Error {}

try {
  process.exitCode = await main(process.argv.slice(2));
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = error instanceof UsageError || isParseArgsError(error) ? 2 : 1;
}

async function main(argv: string[]): Promise<number> {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      online: { type: "boolean", default: false },
      help: { type: "boolean", short: "h", default: false },
    },
  });
  if (values.help) {
    console.log(USAGE);
    return 0;
  }

  const [command, ...args] = positionals;
  if (values.online && command !== "check") {
    throw new UsageError("--online is only valid with 'check'");
  }
  switch (command) {
    case "check":
      expectArgumentCount(args, 0);
      return check(values.online);
    case "categories":
      expectArgumentCount(args, 0);
      return categories();
    case "add": {
      expectArgumentCount(args, 5);
      const [category = "", subsection = "", url = "", name = "", description = ""] = args;
      return add({ category, subsection, url, name, description });
    }
    default:
      throw new UsageError(USAGE);
  }
}

async function check(online: boolean): Promise<number> {
  const problems: string[] = [];
  const seenUrls = new Map<string, string>();

  for (const path of [join(RESOURCES, INDEX), ...categoryFiles()]) {
    for (const [index, line] of readLines(path).entries()) {
      const where = `${relative(REPO, path)}:${index + 1}`;
      if (basename(path) !== INDEX && line.startsWith("- [")) {
        problems.push(...checkEntry(line, where, seenUrls));
      }
      problems.push(...checkLinks(line, where, path));
    }
  }

  if (online) {
    problems.push(...(await probeAll(seenUrls)));
  }

  if (problems.length > 0) {
    console.log(problems.join("\n"));
    console.log(`\n${problems.length} problem(s) found.`);
    return 1;
  }
  console.log(`OK: ${seenUrls.size} unique links, no problems found.`);
  return 0;
}

function add({ category, subsection, url, name, description }: NewEntry): number {
  const path = categoryPath(category);
  const lines = readLines(path);
  const wanted = subsection.replace(/^#+/, "").trim().toLowerCase();

  const headingIndex = lines.findIndex((line) => {
    const heading = parseHeading(line);
    return heading?.level === "##" && heading.title.toLowerCase() === wanted;
  });
  if (headingIndex === -1) {
    throw new Error(`Subsection '${subsection}' not found in ${relative(REPO, path)}`);
  }

  const sectionStart = headingIndex + 1;
  const nextHeading = lines.findIndex((line, i) => i >= sectionStart && parseHeading(line));
  const sectionEnd = nextHeading === -1 ? lines.length : nextHeading;
  const lastEntry = lines.findLastIndex(
    (line, i) => i >= sectionStart && i < sectionEnd && line.startsWith("- ["),
  );

  const entry = `- [${name}](${url}) ${description}`.trimEnd();
  const sectionIsEmpty = lastEntry === -1;
  const insertAt = sectionIsEmpty ? sectionStart + 1 : lastEntry + 1;
  if (sectionIsEmpty) {
    lines.splice(sectionStart, 0, "", entry);
  } else {
    lines.splice(insertAt, 0, entry);
  }

  writeFileSync(path, `${lines.join("\n")}\n`);
  console.log(`Added to ${relative(REPO, path)} > ${subsection} (line ${insertAt + 1}): ${entry}`);
  return 0;
}

function categories(): number {
  for (const path of categoryFiles()) {
    console.log(basename(path, ".md"));
    for (const [index, line] of readLines(path).entries()) {
      const heading = parseHeading(line);
      if (heading?.level === "##") {
        console.log(`  L${index + 1}: ${heading.title}`);
      }
    }
  }
  return 0;
}

function checkEntry(line: string, where: string, seenUrls: Map<string, string>): string[] {
  const { name, url, description } = ENTRY_RE.exec(line)?.groups ?? {};
  if (name === undefined || url === undefined) {
    return [`${where}: malformed entry, expected '- [Name](url) description'`];
  }

  const problems: string[] = [];
  if (!description?.trim()) {
    problems.push(`${where}: missing description for '${name}'`);
  }
  const firstSeen = seenUrls.get(url);
  if (firstSeen === undefined) {
    seenUrls.set(url, where);
  } else {
    problems.push(`${where}: duplicate URL also at ${firstSeen}: ${url}`);
  }
  return problems;
}

function checkLinks(line: string, where: string, path: string): string[] {
  const problems: string[] = [];
  for (const match of line.replace(CODE_RE, "").matchAll(LINK_RE)) {
    const target = match.groups?.target ?? "";
    if (/^(#|mailto:|tel:|https?:\/\/)/.test(target)) {
      continue;
    }
    if (/^[a-z]+:/.test(target)) {
      problems.push(`${where}: unsupported link target: ${target}`);
      continue;
    }
    const [localPath = ""] = target.split("#");
    if (!existsSync(resolve(dirname(path), localPath))) {
      problems.push(`${where}: local path does not exist: ${target}`);
    }
  }
  return problems;
}

async function probeAll(seenUrls: Map<string, string>): Promise<string[]> {
  const targets = [...seenUrls].filter(([url]) => url.startsWith("http"));
  const results: (string | null)[] = targets.map(() => null);
  const queue = targets.entries();

  const worker = async (): Promise<void> => {
    for (const [index, [url, where]] of queue) {
      const failure = await probe(url);
      results[index] = failure && `${where}: ${failure}: ${url}`;
    }
  };
  await Promise.all(Array.from({ length: PROBE_CONCURRENCY }, worker));

  return results.filter((result) => result !== null);
}

async function probe(url: string): Promise<string | null> {
  try {
    const head = await requestStatus(url, "HEAD");
    const status = HEAD_REJECTED_STATUSES.includes(head) ? await requestStatus(url, "GET") : head;
    return status < 400 ? null : `HTTP ${status}`;
  } catch (error) {
    return `unreachable (${describeNetworkError(error)})`;
  }
}

async function requestStatus(url: string, method: "HEAD" | "GET"): Promise<number> {
  const response = await fetch(url, {
    method,
    headers: { "User-Agent": "resources-tool/1.0" },
    signal: AbortSignal.timeout(PROBE_TIMEOUT_MS),
  });
  await response.body?.cancel();
  return response.status;
}

function describeNetworkError(error: unknown): string {
  if (!(error instanceof Error)) {
    return String(error);
  }
  return error.cause instanceof Error ? error.cause.message : error.message;
}

function categoryFiles(): string[] {
  return readdirSync(RESOURCES)
    .filter((name) => name.endsWith(".md") && name !== INDEX)
    .sort()
    .map((name) => join(RESOURCES, name));
}

function categoryPath(category: string): string {
  const wanted = basename(category, ".md");
  const files = categoryFiles();
  const path = files.find((file) => basename(file, ".md") === wanted);
  if (path === undefined) {
    const available = files.map((file) => basename(file, ".md")).join(", ");
    throw new Error(`Category not found: '${category}'. Available: ${available}`);
  }
  return path;
}

function readLines(path: string): string[] {
  return readFileSync(path, "utf8")
    .replace(/\r?\n$/, "")
    .split(/\r?\n/);
}

function parseHeading(line: string): Heading | null {
  const { level, title } = HEADING_RE.exec(line)?.groups ?? {};
  return level === undefined || title === undefined ? null : { level, title };
}

function expectArgumentCount(args: string[], count: number): void {
  if (args.length !== count) {
    throw new UsageError(`Expected ${count} argument(s), got ${args.length}.\n\n${USAGE}`);
  }
}

function isParseArgsError(error: unknown): boolean {
  return (
    error instanceof Error && "code" in error && String(error.code).startsWith("ERR_PARSE_ARGS")
  );
}
