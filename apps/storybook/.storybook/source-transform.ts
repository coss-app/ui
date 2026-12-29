const storySources = import.meta.glob<string>("../stories/*.stories.tsx", {
  query: "?raw",
  import: "default",
});

type Decl = { name: string; code: string };

const declCache = new Map<string, Decl[]>();

function parseTopLevelDecls(source: string): Decl[] {
  const lines = source.split("\n");
  const decls: Decl[] = [];
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^(?:export\s+)?(?:function\s+(\w+)|const\s+(\w+)\b|type\s+(\w+)\b)/);
    if (!m) continue;
    const name = m[1] ?? m[2] ?? m[3];
    if (name === "meta" || name === "Story") continue;
    let end = i;
    if (m[1]) {
      while (end < lines.length && !/^}\s*$/.test(lines[end])) end++;
    } else {
      while (end < lines.length - 1) {
        if (/;\s*$/.test(lines[end]) && !lines[end + 1].trim()) break;
        end++;
      }
    }
    decls.push({ name, code: lines.slice(i, end + 1).join("\n").replace(/^export\s+/, "") });
    i = end;
  }
  declCache.set(source, decls);
  return decls;
}

async function declsOf(fileName: string | undefined): Promise<Decl[]> {
  const key = Object.keys(storySources).find(
    (k) => fileName && k.endsWith(fileName.replace(/^\.\/stories\//, "/")),
  );
  if (!key) return [];
  const source = await storySources[key]();
  return declCache.get(source) ?? parseTopLevelDecls(source);
}

function dedent(text: string) {
  const lines = text.split("\n");
  const indents = lines
    .slice(1)
    .filter((l) => l.trim())
    .map((l) => l.match(/^ */)![0].length);
  const min = indents.length ? Math.min(...indents) : 0;
  return [lines[0], ...lines.slice(1).map((l) => l.slice(min))].join("\n");
}

function unwrapRender(code: string) {
  const m = code.match(/^\{[\s\S]*?\n {2}render:\s*\([^)]*\)\s*=>\s*([\s\S]*?)\s*\}$/);
  if (!m) return code;
  let body = m[1];
  const paren = body.match(/^\(\s*([\s\S]*?)\s*\)$/);
  if (paren && body.trimStart().startsWith("(")) body = paren[1];
  return dedent(body);
}

function withHelpers(code: string, decls: Decl[]) {
  if (!decls.length) return code;
  const used = new Set<string>();
  const visit = (text: string) => {
    for (const d of decls) {
      if (used.has(d.name) || !new RegExp(`\\b${d.name}\\b`).test(text)) continue;
      used.add(d.name);
      visit(d.code);
    }
  };
  visit(code);
  const helpers = decls.filter((d) => used.has(d.name));
  if (!helpers.length) return code;
  return `${helpers.map((d) => d.code).join("\n\n")}\n\n${code}`;
}

export async function transformSource(
  code: string,
  context: { parameters?: { fileName?: string } },
) {
  const unwrapped = unwrapRender(code);
  return withHelpers(unwrapped, await declsOf(context.parameters?.fileName));
}
