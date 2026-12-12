import { readFileSync, existsSync } from "node:fs";

const fail = (message) => {
  console.error("Release metadata error: " + message);
  process.exit(1);
};
const parseSemVer = (value) => {
  const match = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/.exec(value ?? "");
  return match ? { core: match.slice(1, 4).map(Number), pre: match[4] ? match[4].split(".") : null } : null;
};
const compare = (left, right) => {
  for (let i = 0; i < 3; i++) if (left.core[i] !== right.core[i]) return left.core[i] > right.core[i] ? 1 : -1;
  if (!left.pre && !right.pre) return 0;
  if (!left.pre) return 1;
  if (!right.pre) return -1;
  for (let i = 0; i < Math.max(left.pre.length, right.pre.length); i++) {
    if (left.pre[i] === undefined) return -1;
    if (right.pre[i] === undefined) return 1;
    const ln = /^\d+$/.test(left.pre[i]), rn = /^\d+$/.test(right.pre[i]);
    if (ln && rn && Number(left.pre[i]) !== Number(right.pre[i])) return Number(left.pre[i]) > Number(right.pre[i]) ? 1 : -1;
    if (ln !== rn) return ln ? -1 : 1;
    if (left.pre[i] !== right.pre[i]) return left.pre[i] > right.pre[i] ? 1 : -1;
  }
  return 0;
};

if (!existsSync("package.json") || !existsSync("package-lock.json") || !existsSync("docs/CHANGELOG.md")) {
  fail("package.json, package-lock.json and docs/CHANGELOG.md are required.");
}
const pkg = JSON.parse(readFileSync("package.json", "utf8"));
const lock = JSON.parse(readFileSync("package-lock.json", "utf8"));
const version = pkg.version;
const current = parseSemVer(version);
if (!current || version === "0.0.0") fail("package.json must contain a valid, non-placeholder SemVer version.");
if (lock.version !== version || lock.packages?.[""]?.version !== version) {
  fail("package-lock.json root version and packages[''].version must both equal " + version + ".");
}
const changelog = readFileSync("docs/CHANGELOG.md", "utf8");
const headings = [...changelog.matchAll(/^##\s+(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)(?:\s|$)/gm)].map((match) => match[1]);
if (headings[0] !== version) fail("The first dated changelog release heading must match package version " + version + ".");
if (!/^##\s+\S+\s+—\s+\d{4}-\d{2}-\d{2}\s*$/m.test(changelog)) {
  fail("The current changelog entry must include an ISO date.");
}
if (headings[1]) {
  const previous = parseSemVer(headings[1]);
  if (!previous || compare(current, previous) <= 0) {
    fail("The current version must be greater than the previous changelog version " + headings[1] + ".");
  }
}
console.log("Release metadata passed: " + pkg.name + " " + version + ".");
