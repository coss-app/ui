const noComments = {
  meta: {
    type: "problem",
    schema: [],
    messages: { comment: "程式碼不得有註釋。把知識寫成 lint／測試，或放進 .claude/rules。" },
  },
  create(context) {
    const sourceCode = context.sourceCode;
    const report = () => {
      const comments = sourceCode.getAllComments?.() ?? sourceCode.comments ?? [];
      for (const comment of comments) {
        context.report({ loc: comment.loc, messageId: "comment" });
      }
    };
    return { Program: report, StyleSheet: report };
  },
};

const MENU_LABEL = /^(DropdownMenu|ContextMenu|Menubar)Label$/;
const MENU_GROUP = /^(DropdownMenu|ContextMenu|Menubar)(Radio)?Group$/;

const elementName = (element) => element.openingElement?.name?.name;

const menuLabelInGroup = {
  meta: {
    type: "problem",
    schema: [],
    messages: { outside: "{{name}} 須放在對應的 *Group 內（Base UI 的 Menu Label 依賴 Group context）。" },
  },
  create(context) {
    return {
      JSXElement(node) {
        const name = elementName(node);
        if (!name || !MENU_LABEL.test(name)) return;
        const hasGroup = context.sourceCode
          .getAncestors(node)
          .some((ancestor) => ancestor.type === "JSXElement" && MENU_GROUP.test(elementName(ancestor) ?? ""));
        if (!hasGroup) context.report({ node, messageId: "outside", data: { name } });
      },
    };
  },
};

const SELECTED_STATE = /data-checked|aria-pressed|data-pressed|data-selected|data-\[selected|data-\[state=(on|selected)|range-start|range-end|selected-single/;
const INFO_COLOR = /^(bg|text|border|ring|fill)-info(-muted|-subtle|-foreground)?(\/\d+)?$/;
const SUCCESS_HOVER = /^(hover|aria-expanded):bg-success-muted$/;

const selectedUsesPrimary = {
  meta: {
    type: "problem",
    schema: [],
    messages: {
      info: "選中／勾選狀態用 primary／primary-muted，不用 info（info 只給連結與資訊提示）：{{token}}",
      success: "outline 的 hover／展開底色用 primary-muted，success-muted 只給成功狀態：{{token}}",
    },
  },
  create(context) {
    const check = (node, value) => {
      for (const token of value.split(/\s+/)) {
        const index = token.lastIndexOf(":");
        const variants = token.slice(0, index + 1);
        const utility = token.slice(index + 1);
        if (INFO_COLOR.test(utility) && SELECTED_STATE.test(variants)) {
          context.report({ node, messageId: "info", data: { token } });
        } else if (SUCCESS_HOVER.test(token)) {
          context.report({ node, messageId: "success", data: { token } });
        }
      }
    };
    return {
      Literal(node) {
        if (typeof node.value === "string") check(node, node.value);
      },
      TemplateElement(node) {
        check(node, node.value.raw);
      },
    };
  },
};

const jsxName = (element) => element.openingElement?.name?.name;

const CLOSE_NAME = /^(Dialog|Sheet|Drawer|AlertDialog)(Close|Cancel)$/;
const CLOSE_REQUIRED = {
  AlertDialogContent: /^AlertDialogCancel$/,
  DrawerContent: /^DrawerClose$/,
  DialogContent: CLOSE_NAME,
  SheetContent: CLOSE_NAME,
};
const EXTERNAL_SOURCE = /^[^.@~]|^@(?!\/)/;

const collectJsx = (node, out) => {
  if (!node || typeof node.type !== "string") return;
  if (node.type === "JSXElement" || node.type === "JSXFragment") {
    out.push(node);
    return;
  }
  for (const key of Object.keys(node)) {
    if (key === "parent") continue;
    const value = node[key];
    if (Array.isArray(value)) value.forEach((item) => collectJsx(item, out));
    else if (value && typeof value.type === "string") collectJsx(value, out);
  }
};

const isChildrenExpression = (expression) =>
  (expression.type === "Identifier" && expression.name === "children") ||
  (expression.type === "MemberExpression" && expression.property?.name === "children");

const overlayClosePath = {
  meta: {
    type: "problem",
    schema: [],
    messages: {
      missing: "{{name}} 內須有關閉路徑（{{need}}）。內容抽成共用組件時不受此限。",
    },
  },
  create(context) {
    const imported = new Map();
    return {
      ImportDeclaration(node) {
        for (const specifier of node.specifiers) imported.set(specifier.local.name, String(node.source.value));
      },
      JSXElement(node) {
        const name = jsxName(node);
        const required = CLOSE_REQUIRED[name];
        if (!required) return;
        const hidesClose = node.openingElement.attributes.some(
          (attr) => attr.type === "JSXAttribute" && attr.name.name === "showCloseButton" && attr.value?.expression?.value === false,
        );
        if ((name === "DialogContent" || name === "SheetContent") && !hidesClose) return;
        let satisfied = false;
        let opaque = false;
        const visit = (child) => {
          if (child.type === "JSXExpressionContainer") {
            if (child.expression.type === "JSXEmptyExpression") return;
            if (isChildrenExpression(child.expression)) {
              opaque = true;
              return;
            }
            const inner = [];
            collectJsx(child.expression, inner);
            inner.forEach(visit);
            return;
          }
          if (child.type !== "JSXElement" && child.type !== "JSXFragment") return;
          if (child.type === "JSXElement") {
            const childName = jsxName(child);
            if (childName && required.test(childName)) satisfied = true;
            if (childName === "DialogFooter" && child.openingElement.attributes.some((attr) => attr.type === "JSXAttribute" && attr.name.name === "showCloseButton")) satisfied = true;
            if (childName && /^[A-Z]/.test(childName)) {
              const source = imported.get(childName);
              if (source === undefined || !EXTERNAL_SOURCE.test(source)) opaque = true;
            }
            child.openingElement.attributes.forEach((attr) => {
              if (attr.type === "JSXAttribute" && attr.value?.type === "JSXExpressionContainer") {
                const inner = [];
                collectJsx(attr.value.expression, inner);
                inner.forEach(visit);
              }
            });
          }
          child.children.forEach(visit);
        };
        node.children.forEach(visit);
        if (!satisfied && !opaque) {
          const need = name === "AlertDialogContent" ? "AlertDialogCancel" : name === "DrawerContent" ? "DrawerClose" : "DialogClose／SheetClose 或 DialogFooter showCloseButton";
          context.report({ node, messageId: "missing", data: { name, need } });
        }
      },
    };
  },
};

export default {
  meta: { name: "coss" },
  rules: {
    "no-comments": noComments,
    "menu-label-in-group": menuLabelInGroup,
    "selected-uses-primary": selectedUsesPrimary,
    "overlay-close-path": overlayClosePath,
  },
};
