import fs from "node:fs";
import path from "node:path";

const EXTENSIONS = new Set([".tsx", ".jsx", ".ts", ".js"]);
const SKIP_DIRS = new Set(["node_modules", "dist", "build", "out", ".next", ".turbo", ".git", "coverage", "storybook-static"]);

const PALETTE =
  "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
const COLOR_PREFIX = "bg|text|border|ring|fill|stroke|from|via|to|outline|divide|decoration|shadow|accent|caret";

const RULES = [
  {
    id: "arbitrary-color",
    re: /\b[\w-]+-\[(?:#[0-9a-fA-F]{3,8}|(?:rgb|rgba|hsl|hsla|oklch|oklab|lab|lch)\()/,
    message: "Tailwind 任意色值：改用語意 token（bg-primary、text-muted-foreground…），見 references/tokens.md",
  },
  {
    id: "hex-literal",
    re: /["'`]#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{8})["'`]/,
    message: "寫死的 HEX 色碼：改用 token class，或在 style 中用 var(--primary) 等 CSS 變數",
  },
  {
    id: "default-palette",
    re: new RegExp(`\\b(?:${COLOR_PREFIX})-(?:${PALETTE})-(?:50|100|200|300|400|500|600|700|800|900|950)\\b`),
    message: "Tailwind 預設色票：改用語意 token；灰階全部帶靛藍調，沒有 gray-*／slate-*",
  },
  {
    id: "pure-black",
    re: /\b(?:bg|text|border|ring|fill|stroke)-black\b/,
    message: "純黑：內文用 text-foreground，次要用 text-muted-foreground",
  },
  {
    id: "letter-spacing",
    re: /(?<![\w-])-?tracking-(?:(?:tighter|tight|normal|wide|wider|widest)(?![\w-])|\[|\()/,
    message: "字距一律 0：移除 tracking-*（只有登入頁品牌副標例外，該行加 coss-ui-ignore）",
  },
  {
    id: "default-shadow",
    re: /(?<![\w-])shadow-(?:2xs|xs|sm|md|lg|xl|2xl)(?![\w-])/,
    message: "陰影只給浮層：用 shadow-menu／shadow-float，一般面板不加陰影",
  },
  {
    id: "viewport-height",
    re: /(?<![\w-])(?:min-)?h-screen(?![\w-])|\b100vh\b/,
    message: "手機網址列會讓高度溢出：改用 h-dvh／min-h-svh，見 references/ux-rules.md「8. 視窗高度、safe area 與捲動」",
  },
  {
    id: "transition-all",
    re: /\btransition-(?:all(?![\w-])|\[all[,_\]])/,
    message: "列出實際變化的屬性（transition-[background-color,box-shadow]），不用 transition-all，見 references/ux-rules.md「12. 動態」",
  },
  {
    id: "font-weight",
    re: /\bfont-(?:bold|extrabold|black)\b/,
    message: "字重只用 400／500／600：標題與按鈕用 font-semibold，內文用預設",
  },
  {
    id: "as-child",
    re: /\basChild\b/,
    message: "Base UI 沒有 asChild：改用 render，例如 <DialogTrigger render={<Button />}>",
  },
  {
    id: "radix-state-selector",
    re: /\bdata-\[state=(?:open|closed|checked|unchecked|active|inactive|on|off)\]/,
    message: "Base UI 的狀態屬性是 data-open、data-checked…，不是 data-[state=…]",
  },
  {
    id: "local-ui-import",
    re: /from\s+["']@\/components\/ui\//,
    message: "組件一律從 @coss-app/ui/components/<名稱> 引用，不要引用或複製本地副本",
  },
  {
    id: "disable-zoom",
    re: /user-scalable\s*=\s*(?:no|0)|maximum-scale\s*=\s*1(?:\.0)?(?![\d.])|\buserScalable\s*:\s*(?:false|0|["']no["'])|\bmaximumScale\s*:\s*1(?![\d.])/,
    message: "不停用縮放：移除 user-scalable=no、maximum-scale=1（含 Next.js viewport 的 userScalable、maximumScale），見 references/ux-rules.md「5. 觸控與輸入」",
  },
  {
    id: "positive-tabindex",
    re: /\btabIndex\s*=\s*(?:\{\s*)?["']?[1-9]|\btabindex\s*=\s*["']?[1-9]/,
    message: "tabindex 不用大於 0：順序靠 DOM 排列，見 references/ux-rules.md「13. 可及性」",
  },
  {
    id: "prevent-paste",
    re: /onPaste\s*=\s*\{[^}]*preventDefault|onpaste\s*=\s*["'][^"']*return\s+false/i,
    message: "任何欄位都不擋貼上（WCAG 3.3.8）：移除 onPaste 的 preventDefault，見 references/ux-rules.md「6. 表單行為」",
  },
  {
    id: "vague-button-label",
    re: /<(?:Button|\w*Action|\w*Close|\w*Cancel)\b[^>]*>\s*(?:確定|OK)\s*</,
    message: "按鈕寫「動詞＋受詞」（「刪除工單」「儲存變更」），不寫「確定」「OK」，見 references/ux-rules.md「彈窗結構」與「11. 文案」",
  },
];

const FILE_RULES = [
  {
    id: "overlay-close-path",
    open: /<AlertDialogContent\b/,
    need: /AlertDialogCancel/,
    message: "AlertDialog 須有 AlertDialogCancel（取消），見 references/ux-rules.md「彈窗結構」。內容抽到別的檔案時在該行加 coss-ui-ignore",
  },
  {
    id: "overlay-close-path",
    open: /<DrawerContent\b/,
    need: /DrawerClose/,
    message: "底部 Drawer 須有 DrawerClose（取消或關閉），見 references/ux-rules.md「彈窗結構」。內容抽到別的檔案時在該行加 coss-ui-ignore",
  },
];

const IGNORE = /coss-ui-ignore/;

function* walk(target) {
  const stat = fs.statSync(target, { throwIfNoEntry: false });
  if (!stat) {
    console.error(`找不到：${target}`);
    process.exitCode = 2;
    return;
  }
  if (stat.isFile()) {
    if (EXTENSIONS.has(path.extname(target))) yield target;
    return;
  }
  for (const entry of fs.readdirSync(target, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name) && !entry.name.startsWith(".")) yield* walk(path.join(target, entry.name));
    } else if (EXTENSIONS.has(path.extname(entry.name))) {
      yield path.join(target, entry.name);
    }
  }
}

const targets = process.argv.slice(2);
const roots = targets.length > 0 ? targets : ["."];
const violations = [];
let scanned = 0;

for (const root of roots) {
  for (const file of walk(root)) {
    scanned++;
    const lines = fs.readFileSync(file, "utf8").split("\n");
    const text = lines.join("\n");
    lines.forEach((line, i) => {
      if (IGNORE.test(line)) return;
      for (const rule of FILE_RULES) {
        if (rule.open.test(line) && !rule.need.test(text)) violations.push(`${path.relative(process.cwd(), file) || file}:${i + 1}  [${rule.id}] ${rule.message}\n    ${line.trim().slice(0, 140)}`);
      }
    });
    lines.forEach((line, i) => {
      if (IGNORE.test(line)) return;
      for (const rule of RULES) {
        if (rule.re.test(line)) violations.push(`${path.relative(process.cwd(), file) || file}:${i + 1}  [${rule.id}] ${rule.message}\n    ${line.trim().slice(0, 140)}`);
      }
    });
  }
}

if (violations.length > 0) {
  console.error(violations.join("\n"));
  console.error(`\n共 ${violations.length} 處違規（掃描 ${scanned} 個檔案）。刻意例外請在該行加 coss-ui-ignore。`);
  process.exit(1);
}
if (process.exitCode !== 2) console.log(`沒有發現違規（掃描 ${scanned} 個檔案）`);
