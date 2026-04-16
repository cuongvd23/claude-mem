import { describe, it, expect } from 'bun:test';
import { readFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '../..');

/**
 * Regression tests for issue #1947.
 *
 * OpenCode's plugin SDK requires tool args to be Zod schemas (z.ZodRawShape).
 * Plain objects crash at runtime with:
 *   TypeError: undefined is not an object (evaluating 'schema._zod.def')
 */
describe('OpenCode Plugin - Zod tool args (#1947)', () => {
  const sourceFile = path.join(
    projectRoot,
    'src/integrations/opencode-plugin/index.ts',
  );

  it('should import from @opencode-ai/plugin', () => {
    const content = readFileSync(sourceFile, 'utf-8');
    expect(content).toMatch(/@opencode-ai\/plugin/);
  });

  it('should use z.string() for tool args, not plain objects', () => {
    const content = readFileSync(sourceFile, 'utf-8');
    expect(content).toContain('z.string()');
    // Must NOT have the old plain-object pattern inside args
    expect(content).not.toMatch(/args:\s*\{[^}]*type:\s*["']string["']/);
  });

  it('should not use the ToolDefinition satisfies assertion', () => {
    const content = readFileSync(sourceFile, 'utf-8');
    expect(content).not.toContain('satisfies ToolDefinition');
  });

  it('esbuild config should mark @opencode-ai/plugin as external', () => {
    const buildScript = readFileSync(
      path.join(projectRoot, 'scripts/build-hooks.js'),
      'utf-8',
    );
    const opencodeSection = buildScript.slice(
      buildScript.indexOf('Building OpenCode plugin'),
    );
    expect(opencodeSection).toContain("'@opencode-ai/plugin'");
  });
});
