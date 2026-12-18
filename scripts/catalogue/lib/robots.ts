/** Enough of robots.txt to honour it: the `*` group, wildcards, longest rule wins. */
export function isAllowed(robots: string, path: string): boolean {
  const rules: { allow: boolean; pattern: string }[] = [];
  let applies = false;
  let readingAgents = false;
  for (const line of robots.split("\n")) {
    const match = /^\s*(user-agent|allow|disallow)\s*:\s*([^#]*)/i.exec(line);
    if (!match) continue;
    const key = match[1].toLowerCase();
    const value = match[2].trim();
    if (key === "user-agent") {
      applies = (readingAgents && applies) || value === "*";
      readingAgents = true;
    } else {
      readingAgents = false;
      if (applies && value) rules.push({ allow: key === "allow", pattern: value });
    }
  }
  const matches = rules.filter(({ pattern }) =>
    new RegExp(`^${pattern.replace(/[.+?^{}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*")}`).test(path),
  );
  matches.sort((a, b) => b.pattern.length - a.pattern.length || Number(b.allow) - Number(a.allow));
  return matches[0]?.allow ?? true;
}
