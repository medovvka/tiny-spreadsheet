import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

const I = process.env.MAKEFUN_INPUT_DIR || '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const err = (e: string): never => {
  throw { e };
};
const fin = (x: number) => (Number.isFinite(x) ? x : err('#NUM!'));
const NUM_RE = /^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const TOK_RE = /\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const REF_RE = /\$?([A-Z])\$?([1-9]\d{0,2})(?::\$?([A-Z])\$?([1-9]\d{0,2}))?(?![\w.(])/g;

const toNum = (v: any): number => {
  if (typeof v === 'number') return v;
  if (v === null) return 0;
  if (typeof v === 'boolean') return +v;
  const m = NUM_RE.exec(v);
  if (!m) err('#VALUE!');
  return m![2] ? +m![1] / 100 : +m![1];
};

const toText = (v: any): string => {
  if (typeof v === 'string') return v;
  if (v === null) return '';
  if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
  return '' + (+v.toPrecision(15) || 0);
};

const toBool = (v: any): boolean => {
  if (typeof v === 'boolean') return v;
  if (v === null) return false;
  if (typeof v === 'number') return v !== 0;
  const u = v.toUpperCase();
  if (u === 'TRUE') return true;
  if (u === 'FALSE') return false;
  return err('#VALUE!');
};

const rank = (v: any) => (typeof v === 'number' ? 0 : typeof v === 'string' ? 1 : 2);

const order = (a: any, b: any): number => {
  if (a === null && b === null) return 0;
  if (a === null) a = typeof b === 'number' ? 0 : typeof b === 'string' ? '' : false;
  else if (b === null) b = typeof a === 'number' ? 0 : typeof a === 'string' ? '' : false;
  const ra = rank(a);
  const rb = rank(b);
  if (ra !== rb) return ra - rb;
  if (ra === 1) {
    a = a.toLowerCase();
    b = b.toLowerCase();
  }
  return a < b ? -1 : a > b ? 1 : 0;
};

const cellAt = (s: string): [number, number] => [s.charCodeAt(0) - 64, +s.slice(1)];

function solve(text: string): string {
  const cells = new Map<number, any>();
  const formulas: any[] = [];

  for (const line of text.split('\n')) {
    if (!line) continue;
    const t = line.indexOf('\t');
    const ref = line.slice(0, t);
    const s = line.slice(t + 1);
    const [c, r] = cellAt(ref);
    const k = r * 32 + c;
    if (s[0] === '=') {
      const cell = { ref, c, r, k, src: s.slice(1), f: 1, v: undefined as any, fn: null as any };
      cells.set(k, cell);
      formulas.push(cell);
    } else {
      const v =
        s[0] === "'"
          ? s.slice(1)
          : s === 'TRUE'
            ? true
            : s === 'FALSE'
              ? false
              : /^-?\d+(\.\d+)?$/.test(s)
                ? +s
                : s;
      cells.set(k, { ref, c, r, k, f: 0, v });
    }
  }

  // Static dependency graph & cycle detection
  const deps = new Map<number, Set<number>>();
  for (const cell of formulas) {
    const out = new Set<number>();
    const clean = cell.src.replace(/"(?:[^"]|"")*"/g, '');
    for (const m of clean.matchAll(REF_RE)) {
      const c1 = m[1].charCodeAt(0) - 64;
      const r1 = +m[2];
      const c2 = m[3] ? m[3].charCodeAt(0) - 64 : c1;
      const r2 = m[4] ? +m[4] : r1;
      const lc = Math.min(c1, c2), hc = Math.max(c1, c2);
      const lr = Math.min(r1, r2), hr = Math.max(r1, r2);
      for (const g of formulas) {
        if (g.c >= lc && g.c <= hc && g.r >= lr && g.r <= hr) out.add(g.k);
      }
    }
    deps.set(cell.k, out);
  }

  const reaches = (u: number, target: number, seen: Set<number>): boolean => {
    for (const v of deps.get(u)!) {
      if (v === target) return true;
      if (!seen.has(v)) {
        seen.add(v);
        if (reaches(v, target, seen)) return true;
      }
    }
    return false;
  };
  for (const cell of formulas) {
    if (reaches(cell.k, cell.k, new Set())) cell.v = { e: '#CIRC!' };
  }

  const raw = (c: number, r: number): any => {
    const x = cells.get(r * 32 + c);
    if (!x) return null;
    if (x.v === undefined) {
      try {
        x.v = (x.fn ||= compile(x.src))() ?? 0;
      } catch (e) {
        x.v = e;
      }
    }
    return x.v;
  };

  const val = (c: number, r: number): any => {
    const v = raw(c, r);
    if (v?.e) throw v;
    return v;
  };

  const rangeCells = (q: number[], fn: (c: number, r: number) => any) => {
    const out = [];
    for (let r = q[1]; r <= q[3]; r++) {
      for (let c = q[0]; c <= q[2]; c++) out.push(fn(c, r));
    }
    return out;
  };

  const numbers = (args: any[]): number[] => {
    const out: number[] = [];
    for (const a of args) {
      if (a.r) {
        for (const v of rangeCells(a.r, val)) if (typeof v === 'number') out.push(v);
      } else {
        out.push(toNum(a()));
      }
    }
    return out;
  };

  const lookup = (v: any, list: any[], t: number): number => {
    let found = -1;
    for (let k = 0; k < list.length; k++) {
      const x = list[k];
      if (x === null || x.e || typeof x !== typeof v) continue;
      const o = order(x, v);
      if (t === 0) {
        if (o === 0) return k;
      } else if (t > 0 ? o <= 0 : o >= 0) {
        found = k;
      } else break;
    }
    return found;
  };

  const checkLen = (a: any[], lo: number, hi: number) => {
    if (a.length < lo || a.length > hi) err('#VALUE!');
  };

  const side = (a: any[], left: boolean) => {
    checkLen(a, 1, 2);
    const t = toText(a[0]());
    const n = a[1] ? Math.trunc(toNum(a[1]())) : 1;
    if (n < 0) err('#VALUE!');
    return left ? t.slice(0, n) : n ? t.slice(-n) : '';
  };

  const part = (a: any[], k: number) => {
    checkLen(a, 1, 1);
    const n = Math.floor(toNum(a[0]()));
    if (!(n >= 61 && n <= 2958465)) err('#NUM!');
    return parseInt(new Date((n - 25569) * 864e5).toISOString().split('-')[k]);
  };

  const F: Record<string, (a: any[]) => any> = {
    SUM: (a) => fin(numbers(a).reduce((s, x) => s + x, 0)),
    AVERAGE: (a) => {
      const xs = numbers(a);
      if (!xs.length) err('#DIV/0!');
      return fin(xs.reduce((s, x) => s + x, 0) / xs.length);
    },
    MIN: (a) => {
      const xs = numbers(a);
      return xs.length ? xs.reduce((m, x) => (x < m ? x : m)) : 0;
    },
    MAX: (a) => {
      const xs = numbers(a);
      return xs.length ? xs.reduce((m, x) => (x > m ? x : m)) : 0;
    },
    COUNT: (a) => {
      let n = 0;
      for (const x of a) {
        if (x.r) {
          for (const v of rangeCells(x.r, raw)) if (typeof v === 'number') n++;
        } else {
          try {
            const v = x();
            if (v !== null && (typeof v !== 'string' || (toNum(v), true))) n++;
          } catch {}
        }
      }
      return n;
    },
    IF: (a) => {
      checkLen(a, 2, 3);
      return toBool(a[0]()) ? a[1]() : a[2] ? a[2]() : false;
    },
    VLOOKUP: (a) => {
      checkLen(a, 3, 4);
      const v = a[0]();
      if (v === null) err('#N/A');
      const q = a[1].r || err('#VALUE!');
      const col = Math.trunc(toNum(a[2]()));
      const approx = a[3] ? toBool(a[3]()) : true;
      if (col < 1) err('#VALUE!');
      if (col > q[2] - q[0] + 1) err('#REF!');
      const k = lookup(v, rangeCells([q[0], q[1], q[0], q[3]], raw), approx ? 1 : 0);
      return k < 0 ? err('#N/A') : val(q[0] + col - 1, q[1] + k);
    },
    INDEX: (a) => {
      checkLen(a, 2, 3);
      const q = a[0].r || err('#VALUE!');
      let r = Math.trunc(toNum(a[1]()));
      let c = a[2] ? Math.trunc(toNum(a[2]())) : 1;
      if (!a[2] && q[1] === q[3] && q[2] > q[0]) {
        c = r;
        r = 1;
      }
      if (r < 1 || c < 1) err('#VALUE!');
      if (r > q[3] - q[1] + 1 || c > q[2] - q[0] + 1) err('#REF!');
      return val(q[0] + c - 1, q[1] + r - 1);
    },
    MATCH: (a) => {
      checkLen(a, 2, 3);
      const v = a[0]();
      if (v === null) err('#N/A');
      const q = a[1].r || err('#VALUE!');
      const t = a[2] ? Math.sign(Math.trunc(toNum(a[2]()))) : 1;
      if (q[1] !== q[3] && q[0] !== q[2]) err('#N/A');
      const k = lookup(v, rangeCells(q, raw), t);
      return k < 0 ? err('#N/A') : k + 1;
    },
    CONCAT: (a) => {
      let s = '';
      for (const x of a) {
        for (const v of x.r ? rangeCells(x.r, val) : [x()]) s += toText(v);
      }
      return s;
    },
    LEFT: (a) => side(a, true),
    RIGHT: (a) => side(a, false),
    LEN: (a) => {
      checkLen(a, 1, 1);
      return toText(a[0]()).length;
    },
    DATE: (a) => {
      checkLen(a, 3, 3);
      const y = Math.trunc(toNum(a[0]()));
      const m = Math.trunc(toNum(a[1]()));
      const d = Math.trunc(toNum(a[2]()));
      if (y < 1900 || y > 9999) err('#NUM!');
      const s = Date.UTC(y, m - 1, d) / 864e5 + 25569;
      return s >= 61 && s <= 2958465 ? s : err('#NUM!');
    },
    YEAR: (a) => part(a, 0),
    MONTH: (a) => part(a, 1),
    DAY: (a) => part(a, 2),
  };

  const bin = (op: string, a: any, b: any): any => {
    if (op === '&') return toText(a) + toText(b);
    if (op === '=' || op === '<>' || op === '<' || op === '>' || op === '<=' || op === '>=') {
      const o = order(a, b);
      return op === '=' ? o === 0 : op === '<>' ? o !== 0 : op === '<' ? o < 0 : op === '>' ? o > 0 : op === '<=' ? o <= 0 : o >= 0;
    }
    const x = toNum(a);
    const y = toNum(b);
    if (op === '+') return fin(x + y);
    if (op === '-') return fin(x - y);
    if (op === '*') return fin(x * y);
    if (op === '/') return y === 0 ? err('#DIV/0!') : fin(x / y);
    if (x === 0 && y === 0) return err('#NUM!');
    if (x === 0 && y < 0) return err('#DIV/0!');
    return fin(x ** y);
  };

  const compile = (src: string) => {
    const ts: RegExpExecArray[] = [];
    TOK_RE.lastIndex = 0;
    let m;
    while (TOK_RE.lastIndex < src.length && (m = TOK_RE.exec(src))) ts.push(m);
    let i = 0;
    const isOp = (v: string) => ts[i]?.[5] === v;
    const mkBin = (next: () => any, ops: string[]) => () => {
      let a = next();
      while (ts[i] && ops.includes(ts[i][5])) {
        const op = ts[i++][5];
        const left = a;
        const right = next();
        a = () => bin(op, left(), right());
      }
      return a;
    };
    const prim = (): any => {
      const t = ts[i++];
      if (t[1]) {
        const v = +t[1];
        return () => v;
      }
      if (t[2]) {
        const v = t[2].slice(1, -1).replaceAll('""', '"');
        return () => v;
      }
      if (t[3]) {
        const [p, q] = t[3].replaceAll('$', '').split(':');
        const a = cellAt(p);
        if (!q) {
          return Object.assign(() => val(a[0], a[1]), { r: [a[0], a[1], a[0], a[1]] });
        }
        const b = cellAt(q);
        return Object.assign(() => err('#VALUE!'), {
          r: [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])],
        });
      }
      if (t[4]) {
        const w = t[4].toUpperCase();
        if (isOp('(')) {
          i++;
          const args = [];
          if (!isOp(')')) {
            args.push(cmp());
            while (isOp(',')) {
              i++;
              args.push(cmp());
            }
          }
          i++;
          return () => (F[w] ? F[w](args) : err('#NAME?'));
        }
        if (w === 'TRUE' || w === 'FALSE') {
          const b = w === 'TRUE';
          return () => b;
        }
        return () => err('#NAME?');
      }
      const e = cmp();
      i++;
      return e;
    };
    const unary = (): any => {
      if (isOp('-') || isOp('+')) {
        const op = ts[i++][5];
        const a = unary();
        return op === '+' ? () => a() : () => { const x = toNum(a()); return x === 0 ? 0 : -x; };
      }
      return prim();
    };
    const pct = (): any => {
      let a = unary();
      while (isOp('%')) {
        i++;
        const prev = a;
        a = () => toNum(prev()) / 100;
      }
      return a;
    };
    const cmp = mkBin(mkBin(mkBin(mkBin(mkBin(pct, ['^']), ['*', '/']), ['+', '-']), ['&']), ['=', '<>', '<', '>', '<=', '>=']);
    return cmp();
  };

  const fmt = (v: any): string =>
    v?.e ? v.e : typeof v === 'boolean' ? (v ? 'TRUE' : 'FALSE') : typeof v === 'string' ? JSON.stringify(v) : String(v || 0);

  return formulas.map((cell) => `${cell.ref}\t${fmt(raw(cell.c, cell.r))}\n`).join('');
}

for (const id of readdirSync(I)) {
  mkdirSync(`${O}/${id}`, { recursive: true });
  writeFileSync(`${O}/${id}/values.txt`, solve(readFileSync(`${I}/${id}/workbook.txt`, 'utf8')));
}
