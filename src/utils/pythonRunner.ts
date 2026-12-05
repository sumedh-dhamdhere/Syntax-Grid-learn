export interface PythonResult {
  ok: boolean;
  stdout: string[];
  error?: string;
  line?: number;
}

type PyValue =
  | null
  | boolean
  | number
  | string
  | PyValue[]
  | PySet
  | PyDict
  | PyFunction;

class PySet {
  items: PyValue[];
  constructor(initial: PyValue[] = []) {
    this.items = [];
    for (const v of initial) this.add(v);
  }
  has(val: PyValue): boolean {
    return this.items.some((x) => pyEqual(x, val));
  }
  add(val: PyValue): void {
    if (!this.has(val)) this.items.push(val);
  }
  remove(val: PyValue): void {
    const idx = this.items.findIndex((x) => pyEqual(x, val));
    if (idx === -1) throw new Error(`KeyError: ${pyRepr(val)}`);
    this.items.splice(idx, 1);
  }
}

class PyDict {
  entries: Map<string, { key: PyValue; value: PyValue }>;
  constructor(pairs: [PyValue, PyValue][] = []) {
    this.entries = new Map();
    for (const [k, v] of pairs) this.set(k, v);
  }
  private keyTag(key: PyValue): string {
    return `${typeof key}:${String(key)}`;
  }
  get(key: PyValue, fallback: PyValue = null): PyValue {
    const found = this.entries.get(this.keyTag(key));
    return found ? found.value : fallback;
  }
  set(key: PyValue, value: PyValue): void {
    this.entries.set(this.keyTag(key), { key, value });
  }
  has(key: PyValue): boolean {
    return this.entries.has(this.keyTag(key));
  }
  keys(): PyValue[] {
    return Array.from(this.entries.values()).map((e) => e.key);
  }
  values(): PyValue[] {
    return Array.from(this.entries.values()).map((e) => e.value);
  }
  items(): PyValue[] {
    return Array.from(this.entries.values()).map((e) => [e.key, e.value]);
  }
}

interface PyFunction {
  kind: 'fn';
  name: string;
  params: string[];
  body: Stmt[];
  closure: Env;
}

type Env = Map<string, PyValue>;

interface LineEntry {
  indent: number;
  text: string;
  lineNo: number;
}

type Stmt =
  | { kind: 'expr'; expr: string; lineNo: number }
  | { kind: 'assign'; target: string; op: string; expr: string; lineNo: number }
  | { kind: 'return'; expr: string | null; lineNo: number }
  | { kind: 'break'; lineNo: number }
  | { kind: 'continue'; lineNo: number }
  | { kind: 'pass'; lineNo: number }
  | {
      kind: 'if';
      branches: { cond: string | null; body: Stmt[]; lineNo: number }[];
      lineNo: number;
    }
  | { kind: 'for'; target: string; iter: string; body: Stmt[]; lineNo: number }
  | { kind: 'while'; cond: string; body: Stmt[]; lineNo: number }
  | { kind: 'def'; name: string; params: string[]; body: Stmt[]; lineNo: number }
  | { kind: 'try'; tryBody: Stmt[]; exceptBody: Stmt[]; exceptVar?: string; lineNo: number };

class ReturnSignal {
  value: PyValue;
  constructor(value: PyValue) {
    this.value = value;
  }
}
class BreakSignal {}
class ContinueSignal {}

function pyEqual(a: PyValue, b: PyValue): boolean {
  if (a === b) return true;
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((item, idx) => pyEqual(item, b[idx]));
  }
  return false;
}

function pyTruthy(v: PyValue): boolean {
  if (v === null || v === false || v === 0 || v === '') return false;
  if (Array.isArray(v)) return v.length > 0;
  if (v instanceof PySet) return v.items.length > 0;
  if (v instanceof PyDict) return v.entries.size > 0;
  return true;
}

function pyRepr(v: PyValue): string {
  if (v === null) return 'None';
  if (v === true) return 'True';
  if (v === false) return 'False';
  if (typeof v === 'number') return String(v);
  if (typeof v === 'string') return `'${v}'`;
  if (Array.isArray(v)) return `[${v.map(pyRepr).join(', ')}]`;
  if (v instanceof PySet) {
    return v.items.length === 0 ? 'set()' : `{${v.items.map(pyRepr).join(', ')}}`;
  }
  if (v instanceof PyDict) {
    const parts = Array.from(v.entries.values()).map(
      (e) => `${pyRepr(e.key)}: ${pyRepr(e.value)}`
    );
    return `{${parts.join(', ')}}`;
  }
  return `<function ${v.name}>`;
}

function pyStr(v: PyValue): string {
  if (typeof v === 'string') return v;
  return pyRepr(v);
}

function stripComment(line: string): string {
  let quote: string | null = null;
  let escaped = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\') {
      escaped = true;
      continue;
    }
    if (quote) {
      if (ch === quote) quote = null;
    } else {
      if (ch === '"' || ch === "'") quote = ch;
      else if (ch === '#') return line.slice(0, i);
    }
  }
  return line;
}

function tokenizeLines(source: string): LineEntry[] {
  const raw = source.replace(/\r\n/g, '\n').split('\n');
  const entries: LineEntry[] = [];
  for (let i = 0; i < raw.length; i++) {
    const cleaned = stripComment(raw[i]).replace(/\s+$/, '');
    if (!cleaned.trim()) continue;
    const indentMatch = cleaned.match(/^ */);
    const indent = indentMatch ? indentMatch[0].length : 0;
    entries.push({
      indent,
      text: cleaned.trim(),
      lineNo: i + 1,
    });
  }
  return entries;
}

function parseBlock(lines: LineEntry[], pos: { i: number }, minIndent: number): Stmt[] {
  const stmts: Stmt[] = [];
  while (pos.i < lines.length) {
    const cur = lines[pos.i];
    if (cur.indent < minIndent) break;
    if (cur.indent > minIndent && stmts.length === 0) {
      throw new Error(`IndentationError on line ${cur.lineNo}: unexpected indent`);
    }
    if (cur.indent !== minIndent) break;

    const text = cur.text;
    const lineNo = cur.lineNo;

    if (text.startsWith('def ') && text.endsWith(':')) {
      const m = text.match(/^def\s+([A-Za-z_]\w*)\s*\(([^)]*)\)\s*:$/);
      if (!m) throw new Error(`SyntaxError on line ${lineNo}: invalid function definition`);
      pos.i++;
      const blockIndent = pos.i < lines.length ? lines[pos.i].indent : minIndent + 2;
      if (blockIndent <= minIndent) throw new Error(`IndentationError on line ${lineNo}: expected an indented block`);
      const body = parseBlock(lines, pos, blockIndent);
      const params = m[2].trim() ? m[2].split(',').map((p) => p.trim()) : [];
      stmts.push({ kind: 'def', name: m[1], params, body, lineNo });
      continue;
    }

    if (text.startsWith('if ') && text.endsWith(':')) {
      const branches: { cond: string | null; body: Stmt[]; lineNo: number }[] = [];
      const cond = text.slice(3, -1).trim();
      pos.i++;
      const firstIndent = pos.i < lines.length ? lines[pos.i].indent : minIndent + 2;
      if (firstIndent <= minIndent) throw new Error(`IndentationError on line ${lineNo}: expected an indented block`);
      branches.push({ cond, body: parseBlock(lines, pos, firstIndent), lineNo });

      while (pos.i < lines.length && lines[pos.i].indent === minIndent) {
        const nextText = lines[pos.i].text;
        const nextLineNo = lines[pos.i].lineNo;
        if (nextText.startsWith('elif ') && nextText.endsWith(':')) {
          pos.i++;
          const bi = pos.i < lines.length ? lines[pos.i].indent : minIndent + 2;
          branches.push({
            cond: nextText.slice(5, -1).trim(),
            body: parseBlock(lines, pos, bi),
            lineNo: nextLineNo,
          });
        } else if (nextText === 'else:') {
          pos.i++;
          const bi = pos.i < lines.length ? lines[pos.i].indent : minIndent + 2;
          branches.push({
            cond: null,
            body: parseBlock(lines, pos, bi),
            lineNo: nextLineNo,
          });
          break;
        } else {
          break;
        }
      }
      stmts.push({ kind: 'if', branches, lineNo });
      continue;
    }

    if (text.startsWith('for ') && text.endsWith(':')) {
      const m = text.match(/^for\s+(.+?)\s+in\s+(.+):$/);
      if (!m) throw new Error(`SyntaxError on line ${lineNo}: invalid for loop`);
      pos.i++;
      const bi = pos.i < lines.length ? lines[pos.i].indent : minIndent + 2;
      if (bi <= minIndent) throw new Error(`IndentationError on line ${lineNo}: expected an indented block`);
      const body = parseBlock(lines, pos, bi);
      stmts.push({ kind: 'for', target: m[1].trim(), iter: m[2].trim(), body, lineNo });
      continue;
    }

    if (text.startsWith('while ') && text.endsWith(':')) {
      const cond = text.slice(6, -1).trim();
      pos.i++;
      const bi = pos.i < lines.length ? lines[pos.i].indent : minIndent + 2;
      if (bi <= minIndent) throw new Error(`IndentationError on line ${lineNo}: expected an indented block`);
      const body = parseBlock(lines, pos, bi);
      stmts.push({ kind: 'while', cond, body, lineNo });
      continue;
    }

    if (text === 'try:') {
      pos.i++;
      const bi = pos.i < lines.length ? lines[pos.i].indent : minIndent + 2;
      const tryBody = parseBlock(lines, pos, bi);
      let exceptBody: Stmt[] = [];
      let exceptVar: string | undefined;
      if (pos.i < lines.length && lines[pos.i].indent === minIndent && lines[pos.i].text.startsWith('except')) {
        const exText = lines[pos.i].text;
        const asMatch = exText.match(/as\s+([A-Za-z_]\w*)\s*:$/);
        if (asMatch) exceptVar = asMatch[1];
        pos.i++;
        const ebi = pos.i < lines.length ? lines[pos.i].indent : minIndent + 2;
        exceptBody = parseBlock(lines, pos, ebi);
      }
      stmts.push({ kind: 'try', tryBody, exceptBody, exceptVar, lineNo });
      continue;
    }

    pos.i++;
    if (text === 'pass') {
      stmts.push({ kind: 'pass', lineNo });
    } else if (text === 'break') {
      stmts.push({ kind: 'break', lineNo });
    } else if (text === 'continue') {
      stmts.push({ kind: 'continue', lineNo });
    } else if (text === 'return' || text.startsWith('return ')) {
      const expr = text === 'return' ? null : text.slice(7).trim();
      stmts.push({ kind: 'return', expr, lineNo });
    } else {
      const assignIdx = findTopLevelAssignment(text);
      if (assignIdx) {
        stmts.push({
          kind: 'assign',
          target: text.slice(0, assignIdx.start).trim(),
          op: assignIdx.op,
          expr: text.slice(assignIdx.end).trim(),
          lineNo,
        });
      } else {
        stmts.push({ kind: 'expr', expr: text, lineNo });
      }
    }
  }
  return stmts;
}

function findTopLevelAssignment(
  text: string
): { start: number; end: number; op: string } | null {
  let depth = 0;
  let quote: string | null = null;
  let escaped = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\') {
      escaped = true;
      continue;
    }
    if (quote) {
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === '(' || ch === '[' || ch === '{') depth++;
    else if (ch === ')' || ch === ']' || ch === '}') depth--;
    else if (depth === 0) {
      const two = text.slice(i, i + 2);
      if (two === '+=' || two === '-=' || two === '*=' || two === '/=') {
        return { start: i, end: i + 2, op: two };
      }
      if (ch === '=' && text[i + 1] !== '=' && text[i - 1] !== '!' && text[i - 1] !== '<' && text[i - 1] !== '>') {
        return { start: i, end: i + 1, op: '=' };
      }
    }
  }
  return null;
}

function splitTopLevel(input: string, sep = ','): string[] {
  const parts: string[] = [];
  let depth = 0;
  let quote: string | null = null;
  let escaped = false;
  let last = 0;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\') {
      escaped = true;
      continue;
    }
    if (quote) {
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === '(' || ch === '[' || ch === '{') depth++;
    else if (ch === ')' || ch === ']' || ch === '}') depth--;
    else if (depth === 0 && input.slice(i, i + sep.length) === sep) {
      parts.push(input.slice(last, i).trim());
      i += sep.length - 1;
      last = i + 1;
    }
  }
  const tail = input.slice(last).trim();
  if (tail || parts.length > 0) parts.push(tail);
  return parts.filter((p) => p.length > 0);
}

function findTopLevelKeyword(expr: string, kw: string): number {
  let depth = 0;
  let quote: string | null = null;
  let escaped = false;
  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\') {
      escaped = true;
      continue;
    }
    if (quote) {
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === '(' || ch === '[' || ch === '{') depth++;
    else if (ch === ')' || ch === ']' || ch === '}') depth--;
    else if (depth === 0 && expr.startsWith(kw, i)) {
      const before = i === 0 ? ' ' : expr[i - 1];
      const after = i + kw.length >= expr.length ? ' ' : expr[i + kw.length];
      if (!/\w/.test(before) && !/\w/.test(after)) return i;
    }
  }
  return -1;
}

function findTopLevelBinary(expr: string, ops: string[]): { idx: number; op: string } | null {
  let depth = 0;
  let quote: string | null = null;
  let escaped = false;
  let found: { idx: number; op: string } | null = null;
  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\') {
      escaped = true;
      continue;
    }
    if (quote) {
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === '(' || ch === '[' || ch === '{') depth++;
    else if (ch === ')' || ch === ']' || ch === '}') depth--;
    else if (depth === 0) {
      for (const op of ops) {
        if (expr.startsWith(op, i)) {
          const isWord = /^[a-z]+$/.test(op.trim());
          if (isWord) {
            const before = i === 0 ? ' ' : expr[i - 1];
            const after = i + op.length >= expr.length ? ' ' : expr[i + op.length];
            if (/\w/.test(before) || /\w/.test(after)) continue;
          }
          // Skip unary +/- at start or after another operator
          if ((op === '+' || op === '-') && (i === 0 || /[+\-*/%(,[=<>]/.test(expr.slice(0, i).trim().slice(-1)))) {
            continue;
          }
          found = { idx: i, op };
          i += op.length - 1;
          break;
        }
      }
    }
  }
  return found;
}

export function runPythonCode(source: string): PythonResult {
  const stdout: string[] = [];
  const globalEnv: Env = new Map();
  let steps = 0;
  const MAX_STEPS = 5000;

  function tick(lineNo: number) {
    steps++;
    if (steps > MAX_STEPS) {
      throw new Error(`Execution limit exceeded (${MAX_STEPS} steps) near line ${lineNo}. Check for an infinite loop.`);
    }
  }

  function lookup(name: string, env: Env): PyValue {
    if (env.has(name)) return env.get(name)!;
    if (globalEnv.has(name)) return globalEnv.get(name)!;
    if (name === 'True') return true;
    if (name === 'False') return false;
    if (name === 'None') return null;
    throw new Error(`NameError: name '${name}' is not defined`);
  }

  function toIterable(val: PyValue): PyValue[] {
    if (Array.isArray(val)) return val;
    if (val instanceof PySet) return val.items;
    if (val instanceof PyDict) return val.keys();
    if (typeof val === 'string') return Array.from(val);
    throw new Error(`TypeError: '${typeof val}' object is not iterable`);
  }

  function evalFString(template: string, env: Env, lineNo: number): string {
    return template.replace(/\{([^}]+)\}/g, (_, inner) => {
      const val = evalExpr(inner.trim(), env, lineNo);
      return pyStr(val);
    });
  }

  function callBuiltinOrFn(fnVal: PyValue | string, args: PyValue[], lineNo: number): PyValue {
    if (typeof fnVal === 'string') {
      switch (fnVal) {
        case 'print':
          stdout.push(args.map(pyStr).join(' '));
          return null;
        case 'len': {
          const item = args[0];
          if (typeof item === 'string' || Array.isArray(item)) return item.length;
          if (item instanceof PySet) return item.items.length;
          if (item instanceof PyDict) return item.entries.size;
          throw new Error('TypeError: object has no len()');
        }
        case 'range': {
          let start = 0;
          let stop = 0;
          let step = 1;
          if (args.length === 1) stop = Number(args[0]);
          else if (args.length === 2) {
            start = Number(args[0]);
            stop = Number(args[1]);
          } else if (args.length >= 3) {
            start = Number(args[0]);
            stop = Number(args[1]);
            step = Number(args[2]);
          }
          const out: number[] = [];
          if (step > 0) {
            for (let i = start; i < stop; i += step) out.push(i);
          } else if (step < 0) {
            for (let i = start; i > stop; i += step) out.push(i);
          }
          return out;
        }
        case 'sum':
          return toIterable(args[0]).reduce<number>((acc, x) => acc + Number(x), 0);
        case 'min': {
          const arr = toIterable(args[0]).map(Number);
          return Math.min(...arr);
        }
        case 'max': {
          const arr = toIterable(args[0]).map(Number);
          return Math.max(...arr);
        }
        case 'sorted':
          return [...toIterable(args[0])].sort((a, b) => (a! > b! ? 1 : a! < b! ? -1 : 0));
        case 'enumerate':
          return toIterable(args[0]).map((val, idx) => [idx, val]);
        case 'zip': {
          const a = toIterable(args[0]);
          const b = toIterable(args[1]);
          const n = Math.min(a.length, b.length);
          const out: PyValue[] = [];
          for (let i = 0; i < n; i++) out.push([a[i], b[i]]);
          return out;
        }
        case 'list':
          return args.length ? [...toIterable(args[0])] : [];
        case 'set':
          return args.length ? new PySet(toIterable(args[0])) : new PySet();
        case 'dict':
          return new PyDict();
        case 'int':
          return Math.trunc(Number(args[0]));
        case 'float':
          return Number(args[0]);
        case 'str':
          return pyStr(args[0]);
        case 'bool':
          return pyTruthy(args[0]);
        case 'abs':
          return Math.abs(Number(args[0]));
        case 'round':
          return args.length > 1
            ? Number(Number(args[0]).toFixed(Number(args[1])))
            : Math.round(Number(args[0]));
        case 'type': {
          const v = args[0];
          if (v === null) return "<class 'NoneType'>";
          if (typeof v === 'boolean') return "<class 'bool'>";
          if (typeof v === 'number') return Number.isInteger(v) ? "<class 'int'>" : "<class 'float'>";
          if (typeof v === 'string') return "<class 'str'>";
          if (Array.isArray(v)) return "<class 'list'>";
          if (v instanceof PySet) return "<class 'set'>";
          if (v instanceof PyDict) return "<class 'dict'>";
          return "<class 'function'>";
        }
      }
    }
    if (fnVal && typeof fnVal === 'object' && 'kind' in fnVal && fnVal.kind === 'fn') {
      const localEnv: Env = new Map(fnVal.closure);
      fnVal.params.forEach((p, idx) => {
        const [pName, defExpr] = p.split('=').map((s) => s.trim());
        localEnv.set(
          pName,
          idx < args.length ? args[idx] : defExpr ? evalExpr(defExpr, fnVal.closure, lineNo) : null
        );
      });
      try {
        execBlock(fnVal.body, localEnv);
      } catch (sig) {
        if (sig instanceof ReturnSignal) return sig.value;
        throw sig;
      }
      return null;
    }
    throw new Error(`TypeError: object is not callable`);
  }

  function evalMethodCall(obj: PyValue, method: string, args: PyValue[]): PyValue {
    if (Array.isArray(obj)) {
      if (method === 'append') {
        obj.push(args[0]);
        return null;
      }
      if (method === 'pop') {
        return args.length ? obj.splice(Number(args[0]), 1)[0] ?? null : obj.pop() ?? null;
      }
      if (method === 'extend') {
        obj.push(...toIterable(args[0]));
        return null;
      }
      if (method === 'sort') {
        obj.sort((a, b) => (a! > b! ? 1 : a! < b! ? -1 : 0));
        return null;
      }
      if (method === 'reverse') {
        obj.reverse();
        return null;
      }
    }
    if (obj instanceof PyDict) {
      if (method === 'get') return obj.get(args[0], args[1] ?? null);
      if (method === 'keys') return obj.keys();
      if (method === 'values') return obj.values();
      if (method === 'items') return obj.items();
    }
    if (obj instanceof PySet) {
      if (method === 'add') {
        obj.add(args[0]);
        return null;
      }
      if (method === 'remove') {
        obj.remove(args[0]);
        return null;
      }
    }
    if (typeof obj === 'string') {
      if (method === 'upper') return obj.toUpperCase();
      if (method === 'lower') return obj.toLowerCase();
      if (method === 'strip') return obj.trim();
      if (method === 'split') return args.length ? obj.split(String(args[0])) : obj.trim().split(/\s+/);
      if (method === 'join') return toIterable(args[0]).map(pyStr).join(obj);
      if (method === 'replace') return obj.split(String(args[0])).join(String(args[1]));
    }
    throw new Error(`AttributeError: '${typeof obj}' object has no attribute '${method}'`);
  }

  function isWrappedParens(expr: string): boolean {
    if (!expr.startsWith('(') || !expr.endsWith(')')) return false;
    let depth = 0;
    let quote: string | null = null;
    for (let i = 0; i < expr.length; i++) {
      const ch = expr[i];
      if (quote) {
        if (ch === quote && expr[i - 1] !== '\\') quote = null;
        continue;
      }
      if (ch === '"' || ch === "'") quote = ch;
      else if (ch === '(') depth++;
      else if (ch === ')') {
        depth--;
        if (depth === 0 && i < expr.length - 1) return false;
      }
    }
    return depth === 0;
  }

  function evalExpr(raw: string, env: Env, lineNo: number): PyValue {
    const expr = raw.trim();
    if (!expr) return null;

    if (isWrappedParens(expr)) {
      const inner = expr.slice(1, -1);
      const tupleParts = splitTopLevel(inner, ',');
      if (tupleParts.length > 1) return tupleParts.map((p) => evalExpr(p, env, lineNo));
      return evalExpr(inner, env, lineNo);
    }

    // Ternary: a if cond else b
    const ifIdx = findTopLevelKeyword(expr, 'if');
    if (ifIdx > 0) {
      const elseIdx = findTopLevelKeyword(expr.slice(ifIdx), 'else');
      if (elseIdx > 0) {
        const aExpr = expr.slice(0, ifIdx).trim();
        const condExpr = expr.slice(ifIdx + 2, ifIdx + elseIdx).trim();
        const bExpr = expr.slice(ifIdx + elseIdx + 4).trim();
        return pyTruthy(evalExpr(condExpr, env, lineNo))
          ? evalExpr(aExpr, env, lineNo)
          : evalExpr(bExpr, env, lineNo);
      }
    }

    // Logical OR / AND
    const orHit = findTopLevelBinary(expr, ['or']);
    if (orHit) {
      const left = evalExpr(expr.slice(0, orHit.idx), env, lineNo);
      return pyTruthy(left) ? left : evalExpr(expr.slice(orHit.idx + 2), env, lineNo);
    }
    const andHit = findTopLevelBinary(expr, ['and']);
    if (andHit) {
      const left = evalExpr(expr.slice(0, andHit.idx), env, lineNo);
      return !pyTruthy(left) ? left : evalExpr(expr.slice(andHit.idx + 3), env, lineNo);
    }

    if (expr.startsWith('not ') && findTopLevelBinary(expr, ['==', '!=']) === null) {
      return !pyTruthy(evalExpr(expr.slice(4), env, lineNo));
    }

    // Comparisons
    const cmpHit = findTopLevelBinary(expr, ['==', '!=', '<=', '>=', '<', '>', 'not in', 'in', 'is not', 'is']);
    if (cmpHit) {
      const l = evalExpr(expr.slice(0, cmpHit.idx), env, lineNo);
      const r = evalExpr(expr.slice(cmpHit.idx + cmpHit.op.length), env, lineNo);
      switch (cmpHit.op) {
        case '==':
          return pyEqual(l, r);
        case '!=':
          return !pyEqual(l, r);
        case '<':
          return Number(l) < Number(r);
        case '<=':
          return Number(l) <= Number(r);
        case '>':
          return Number(l) > Number(r);
        case '>=':
          return Number(l) >= Number(r);
        case 'is':
          return l === r;
        case 'is not':
          return l !== r;
        case 'in': {
          if (typeof r === 'string') return r.includes(String(l));
          if (Array.isArray(r)) return r.some((x) => pyEqual(x, l));
          if (r instanceof PySet) return r.has(l);
          if (r instanceof PyDict) return r.has(l);
          return false;
        }
        case 'not in': {
          if (typeof r === 'string') return !r.includes(String(l));
          if (Array.isArray(r)) return !r.some((x) => pyEqual(x, l));
          if (r instanceof PySet) return !r.has(l);
          if (r instanceof PyDict) return !r.has(l);
          return true;
        }
      }
    }

    // Addition / subtraction
    const addHit = findTopLevelBinary(expr, ['+', '-']);
    if (addHit) {
      const l = evalExpr(expr.slice(0, addHit.idx), env, lineNo);
      const r = evalExpr(expr.slice(addHit.idx + 1), env, lineNo);
      if (addHit.op === '+') {
        if (typeof l === 'string' && typeof r === 'string') return l + r;
        if (Array.isArray(l) && Array.isArray(r)) return [...l, ...r];
        return Number(l) + Number(r);
      }
      return Number(l) - Number(r);
    }

    // Multiplication / division / modulo / floor div
    const mulHit = findTopLevelBinary(expr, ['//', '**', '*', '/', '%']);
    if (mulHit) {
      const l = evalExpr(expr.slice(0, mulHit.idx), env, lineNo);
      const r = evalExpr(expr.slice(mulHit.idx + mulHit.op.length), env, lineNo);
      if (mulHit.op === '*') {
        if (typeof l === 'string' && typeof r === 'number') return l.repeat(r);
        return Number(l) * Number(r);
      }
      if (mulHit.op === '/') return Number(l) / Number(r);
      if (mulHit.op === '//') return Math.floor(Number(l) / Number(r));
      if (mulHit.op === '%') return Number(l) % Number(r);
      if (mulHit.op === '**') return Math.pow(Number(l), Number(r));
    }

    // Unary negative
    if (expr.startsWith('-')) {
      return -Number(evalExpr(expr.slice(1), env, lineNo));
    }

    // f-strings
    if ((expr.startsWith('f"') && expr.endsWith('"')) || (expr.startsWith("f'") && expr.endsWith("'"))) {
      return evalFString(expr.slice(2, -1), env, lineNo);
    }

    // Standard strings
    if (
      (expr.startsWith('"') && expr.endsWith('"') && !expr.slice(1, -1).includes('"')) ||
      (expr.startsWith("'") && expr.endsWith("'") && !expr.slice(1, -1).includes("'"))
    ) {
      return expr.slice(1, -1).replace(/\\n/g, '\n').replace(/\\t/g, '\t');
    }

    // Numbers
    if (/^\d+(\.\d+)?$/.test(expr)) {
      return Number(expr);
    }

    // List literal or list comprehension
    if (expr.startsWith('[') && expr.endsWith(']')) {
      const inner = expr.slice(1, -1).trim();
      if (!inner) return [];
      const forIdx = findTopLevelKeyword(inner, 'for');
      if (forIdx > 0) {
        const mapExpr = inner.slice(0, forIdx).trim();
        const rest = inner.slice(forIdx + 3).trim();
        const inIdx = findTopLevelKeyword(rest, 'in');
        const target = rest.slice(0, inIdx).trim();
        const afterIn = rest.slice(inIdx + 2).trim();
        const filterIdx = findTopLevelKeyword(afterIn, 'if');
        const iterExpr = filterIdx > 0 ? afterIn.slice(0, filterIdx).trim() : afterIn;
        const filterExpr = filterIdx > 0 ? afterIn.slice(filterIdx + 2).trim() : null;
        const items = toIterable(evalExpr(iterExpr, env, lineNo));
        const out: PyValue[] = [];
        for (const item of items) {
          const child = new Map(env);
          child.set(target, item);
          if (!filterExpr || pyTruthy(evalExpr(filterExpr, child, lineNo))) {
            out.push(evalExpr(mapExpr, child, lineNo));
          }
        }
        return out;
      }
      return splitTopLevel(inner, ',').map((item) => evalExpr(item, env, lineNo));
    }

    // Dict or Set literal
    if (expr.startsWith('{') && expr.endsWith('}')) {
      const inner = expr.slice(1, -1).trim();
      if (!inner) return new PyDict();
      const entries = splitTopLevel(inner, ',');
      if (entries[0].includes(':')) {
        const dict = new PyDict();
        for (const entry of entries) {
          const colon = entry.indexOf(':');
          const k = evalExpr(entry.slice(0, colon), env, lineNo);
          const v = evalExpr(entry.slice(colon + 1), env, lineNo);
          dict.set(k, v);
        }
        return dict;
      }
      return new PySet(entries.map((item) => evalExpr(item, env, lineNo)));
    }

    // Function/Method call or subscript trailing chain
    const callMatch = expr.match(/^(.+)\(([^()]*|\([^()]*\)|.*)\)$/);
    if (callMatch) {
      // Find matching opening paren for the final ')'
      let depth = 0;
      let quote: string | null = null;
      let openIdx = -1;
      for (let i = expr.length - 1; i >= 0; i--) {
        const ch = expr[i];
        if (quote) {
          if (ch === quote && expr[i - 1] !== '\\') quote = null;
          continue;
        }
        if (ch === '"' || ch === "'") quote = ch;
        else if (ch === ')') depth++;
        else if (ch === '(') {
          depth--;
          if (depth === 0) {
            openIdx = i;
            break;
          }
        }
      }
      if (openIdx > 0) {
        const callee = expr.slice(0, openIdx).trim();
        const argStr = expr.slice(openIdx + 1, -1).trim();
        const args = argStr ? splitTopLevel(argStr, ',').map((a) => evalExpr(a, env, lineNo)) : [];
        const dotIdx = callee.lastIndexOf('.');
        if (dotIdx > 0) {
          const obj = evalExpr(callee.slice(0, dotIdx), env, lineNo);
          const method = callee.slice(dotIdx + 1).trim();
          return evalMethodCall(obj, method, args);
        }
        const builtins = ['print', 'len', 'range', 'sum', 'min', 'max', 'sorted', 'enumerate', 'zip', 'list', 'set', 'dict', 'int', 'float', 'str', 'bool', 'abs', 'round', 'type'];
        if (builtins.includes(callee)) {
          return callBuiltinOrFn(callee, args, lineNo);
        }
        const fnVal = evalExpr(callee, env, lineNo);
        return callBuiltinOrFn(fnVal, args, lineNo);
      }
    }

    // Indexing e.g. arr[0] or d["key"]
    if (expr.endsWith(']')) {
      let depth = 0;
      let openIdx = -1;
      for (let i = expr.length - 1; i >= 0; i--) {
        if (expr[i] === ']') depth++;
        else if (expr[i] === '[') {
          depth--;
          if (depth === 0) {
            openIdx = i;
            break;
          }
        }
      }
      if (openIdx > 0) {
        const base = evalExpr(expr.slice(0, openIdx), env, lineNo);
        const keyRaw = expr.slice(openIdx + 1, -1).trim();
        if (keyRaw.includes(':')) {
          const [sRaw, eRaw] = keyRaw.split(':');
          const arr = toIterable(base);
          const s = sRaw.trim() ? Number(evalExpr(sRaw, env, lineNo)) : 0;
          const e = eRaw.trim() ? Number(evalExpr(eRaw, env, lineNo)) : arr.length;
          return typeof base === 'string' ? base.slice(s, e) : arr.slice(s, e);
        }
        const key = evalExpr(keyRaw, env, lineNo);
        if (base instanceof PyDict) return base.get(key);
        if (Array.isArray(base) || typeof base === 'string') {
          const idx = Number(key);
          const resolved = idx < 0 ? base.length + idx : idx;
          return base[resolved] ?? null;
        }
      }
    }

    // Simple identifier
    if (/^[A-Za-z_]\w*$/.test(expr)) {
      return lookup(expr, env);
    }

    throw new Error(`SyntaxError on line ${lineNo}: cannot evaluate '${expr}'`);
  }

  function assignTarget(target: string, value: PyValue, env: Env, lineNo: number) {
    if (target.endsWith(']')) {
      const openIdx = target.lastIndexOf('[');
      const base = evalExpr(target.slice(0, openIdx), env, lineNo);
      const key = evalExpr(target.slice(openIdx + 1, -1), env, lineNo);
      if (base instanceof PyDict) {
        base.set(key, value);
        return;
      }
      if (Array.isArray(base)) {
        base[Number(key)] = value;
        return;
      }
    }
    const targets = splitTopLevel(target, ',');
    if (targets.length > 1) {
      const vals = toIterable(value);
      targets.forEach((t, idx) => env.set(t.trim(), vals[idx] ?? null));
      return;
    }
    env.set(target, value);
  }

  function execBlock(stmts: Stmt[], env: Env): void {
    for (const stmt of stmts) {
      tick(stmt.lineNo);
      switch (stmt.kind) {
        case 'pass':
          break;
        case 'break':
          throw new BreakSignal();
        case 'continue':
          throw new ContinueSignal();
        case 'return':
          throw new ReturnSignal(stmt.expr ? evalExpr(stmt.expr, env, stmt.lineNo) : null);
        case 'expr':
          evalExpr(stmt.expr, env, stmt.lineNo);
          break;
        case 'assign': {
          const rhs = evalExpr(stmt.expr, env, stmt.lineNo);
          if (stmt.op === '=') {
            assignTarget(stmt.target, rhs, env, stmt.lineNo);
          } else {
            const cur = evalExpr(stmt.target, env, stmt.lineNo);
            let next: PyValue = cur;
            if (stmt.op === '+=') {
              next =
                typeof cur === 'string' && typeof rhs === 'string'
                  ? cur + rhs
                  : Number(cur) + Number(rhs);
            } else if (stmt.op === '-=') next = Number(cur) - Number(rhs);
            else if (stmt.op === '*=') next = Number(cur) * Number(rhs);
            else if (stmt.op === '/=') next = Number(cur) / Number(rhs);
            assignTarget(stmt.target, next, env, stmt.lineNo);
          }
          break;
        }
        case 'if': {
          for (const br of stmt.branches) {
            if (br.cond === null || pyTruthy(evalExpr(br.cond, env, br.lineNo))) {
              execBlock(br.body, env);
              break;
            }
          }
          break;
        }
        case 'for': {
          const items = toIterable(evalExpr(stmt.iter, env, stmt.lineNo));
          for (const item of items) {
            tick(stmt.lineNo);
            assignTarget(stmt.target, item, env, stmt.lineNo);
            try {
              execBlock(stmt.body, env);
            } catch (sig) {
              if (sig instanceof ContinueSignal) continue;
              if (sig instanceof BreakSignal) break;
              throw sig;
            }
          }
          break;
        }
        case 'while': {
          while (pyTruthy(evalExpr(stmt.cond, env, stmt.lineNo))) {
            tick(stmt.lineNo);
            try {
              execBlock(stmt.body, env);
            } catch (sig) {
              if (sig instanceof ContinueSignal) continue;
              if (sig instanceof BreakSignal) break;
              throw sig;
            }
          }
          break;
        }
        case 'def': {
          env.set(stmt.name, {
            kind: 'fn',
            name: stmt.name,
            params: stmt.params,
            body: stmt.body,
            closure: env,
          });
          break;
        }
        case 'try': {
          try {
            execBlock(stmt.tryBody, env);
          } catch (err) {
            if (err instanceof ReturnSignal || err instanceof BreakSignal || err instanceof ContinueSignal) {
              throw err;
            }
            if (stmt.exceptVar && err instanceof Error) {
              env.set(stmt.exceptVar, err.message);
            }
            execBlock(stmt.exceptBody, env);
          }
          break;
        }
      }
    }
  }

  try {
    const lines = tokenizeLines(source);
    if (lines.length === 0) return { ok: true, stdout: [] };
    const ast = parseBlock(lines, { i: 0 }, lines[0].indent);
    execBlock(ast, globalEnv);
    return { ok: true, stdout };
  } catch (err) {
    return {
      ok: false,
      stdout,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}
