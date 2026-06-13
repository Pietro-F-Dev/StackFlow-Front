import { parseCsv, parseMoneyToCents, parseIntStrict } from "../src/lib/csv.ts";

let passed = 0;
let failed = 0;
const fail = (label, got, want) => {
  failed++;
  console.log(`FAIL ${label}\n  got:  ${JSON.stringify(got)}\n  want: ${JSON.stringify(want)}`);
};
const pass = (label) => {
  passed++;
  console.log(`PASS ${label}`);
};
const eq = (label, got, want) => {
  if (JSON.stringify(got) === JSON.stringify(want)) pass(label);
  else fail(label, got, want);
};

eq("simple comma", parseCsv("a,b,c\n1,2,3"), [["a","b","c"],["1","2","3"]]);
eq("semicolon", parseCsv("a;b;c\n1;2;3"), [["a","b","c"],["1","2","3"]]);
eq("tab", parseCsv("a\tb\tc\n1\t2\t3"), [["a","b","c"],["1","2","3"]]);
eq("crlf", parseCsv("a,b\r\n1,2\r\n"), [["a","b"],["1","2"]]);
eq("quoted comma", parseCsv('name,sku\n"Camiseta, P",CAM-001'), [["name","sku"],["Camiseta, P","CAM-001"]]);
eq("escaped quote", parseCsv('a,b\n"He said ""hi""",x'), [["a","b"],['He said "hi"','x']]);
eq("trailing empty", parseCsv("a,b,c\n1,,3"), [["a","b","c"],["1","","3"]]);
eq("skip blank lines", parseCsv("a,b\n\n1,2\n\n"), [["a","b"],["1","2"]]);
eq("BOM stripped", parseCsv("﻿a,b\n1,2"), [["a","b"],["1","2"]]);
eq("quoted newline", parseCsv('a,b\n"line1\nline2",x'), [["a","b"],["line1\nline2","x"]]);

eq("money integer cents", parseMoneyToCents("1500"), 1500);
eq("money pt-BR", parseMoneyToCents("15,00"), 1500);
eq("money pt-BR thousands", parseMoneyToCents("1.500,00"), 150000);
eq("money with R$", parseMoneyToCents("R$ 15,00"), 1500);
eq("money negative", parseMoneyToCents("-500"), -500);
eq("money negative pt-BR", parseMoneyToCents("-15,00"), -1500);
eq("money empty -> null", parseMoneyToCents(""), null);
eq("money garbage -> null", parseMoneyToCents("abc"), null);
eq("money zero", parseMoneyToCents("0"), 0);

eq("int valid", parseIntStrict("42"), 42);
eq("int zero", parseIntStrict("0"), 0);
eq("int negative", parseIntStrict("-5"), -5);
eq("int decimal -> null", parseIntStrict("3.5"), null);
eq("int empty -> null", parseIntStrict(""), null);
eq("int garbage -> null", parseIntStrict("foo"), null);

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
