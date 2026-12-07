import { URL } from 'node:url';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import ts from 'typescript';
const root = new URL('../', import.meta.url);
const files = [
  'Config',
  'ProductsRepository',
  'CatalogRepository',
  'ClientContent',
  'ClientCatalog',
  'Response',
  'Code',
  'Diagnostics',
];
const source = files
  .map((file) => readFileSync(new URL(`apps/apps-script/src/${file}.js`, root), 'utf8'))
  .join('\n\n');
const result = ts.transpileModule(source, {
  compilerOptions: {
    target: ts.ScriptTarget.ES2017,
    module: ts.ModuleKind.None,
    removeComments: true,
  },
  reportDiagnostics: true,
});
if (result.diagnostics?.some((item) => item.category === ts.DiagnosticCategory.Error))
  throw new Error('No se pudo preparar Apps Script');
mkdirSync(new URL('dist/', root), { recursive: true });
writeFileSync(
  new URL('dist/MOMO-Codigo-Apps-Script.txt', root),
  '// MOMO: reemplazar Código.gs completo. Entorno V8.\n' + result.outputText,
);
