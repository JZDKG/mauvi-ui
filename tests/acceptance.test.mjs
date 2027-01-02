import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";
import { actions, elsewhere, notices } from "./acceptance.cases.ts";

/** Every `on*` prop of every exported component, with the type it may return. */
function callbacks() {
  const host = { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} };
  const { options } = ts.getParsedCommandLineOfConfigFile("tsconfig.json", {}, host);
  const program = ts.createProgram(["src/index.ts"], options);
  const checker = program.getTypeChecker();
  const found = new Map();
  for (const symbol of checker.getExportsOfModule(checker.getSymbolAtLocation(program.getSourceFile("src/index.ts")))) {
    const target = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
    if (!/^[A-Z]/.test(symbol.name) || !(target.flags & ts.SymbolFlags.Function)) continue;
    const type = checker.getTypeOfSymbolAtLocation(target, target.valueDeclaration);
    const props = type.getCallSignatures()[0]?.getParameters()[0];
    if (!props) continue;
    const parts = checker.getTypeOfSymbolAtLocation(props, target.valueDeclaration);
    for (const part of parts.isUnion() ? parts.types : [parts])
      for (const prop of checker.getPropertiesOfType(part)) {
        const declaration = prop.valueDeclaration ?? prop.declarations?.[0];
        if (!/^on[A-Z]/.test(prop.name) || !declaration || /node_modules/.test(declaration.getSourceFile().fileName)) continue;
        const value = checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(prop, declaration));
        const returns = (value.isUnion() ? value.types : [value])
          .flatMap((t) => t.getCallSignatures())
          .map((signature) => checker.typeToString(signature.getReturnType()));
        found.set(symbol.name + "." + prop.name, [...(found.get(symbol.name + "." + prop.name) ?? []), ...returns]);
      }
  }
  return found;
}

const found = callbacks();
const tested = [...new Set(actions.map(({ on }) => on)), ...Object.keys(elsewhere)];
const noticed = Object.values(notices).flat();

test("every public callback has an acceptance decision", () => {
  const known = [...tested, ...noticed];
  assert.deepEqual(known.filter((name, i) => known.indexOf(name) !== i), [], "listed twice");
  assert.deepEqual(known.filter((name) => !found.has(name)), [], "no longer exists");
  assert.deepEqual(
    [...found.keys()].filter((name) => !known.includes(name)),
    [],
    "add a case to `actions` in tests/acceptance.cases.ts, or explain in `notices` why the host has nothing to answer",
  );
});

test("the types tell the host that a request can be answered", () => {
  assert.deepEqual(tested.filter((name) => found.get(name)?.every((type) => type === "void")), []);
});

test("requests covered elsewhere really are", () => {
  for (const [name, file] of Object.entries(elsewhere)) {
    const source = readFileSync(new URL(file, import.meta.url), "utf8");
    const [component, callback] = name.split(".");
    assert.ok(source.includes(component) && source.includes(callback), name + " in " + file);
  }
});
