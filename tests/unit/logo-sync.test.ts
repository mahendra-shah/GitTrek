import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { LOGO_MARK_SHAPES, LOGO_COLORS } from '../../src/lib/logo';

// The mark exists as shared JSX (src/lib/logo.tsx) and as static copies that can't import it.
// These checks fail if someone edits one and forgets the others.
const PATHS = 'M9 9 16 16M23 9 16 16M16 16v8';
const NODES = ['x="6" y="6" width="6" height="6"', 'x="20" y="6" width="6" height="6"', 'x="13" y="21" width="6" height="6"'];
const read = (p: string) => readFileSync(resolve(process.cwd(), p), 'utf8').toLowerCase();

describe('GitTrek mark stays in sync everywhere', () => {
  const shared = renderToStaticMarkup(createElement('svg', null, LOGO_MARK_SHAPES)).toLowerCase();

  it('shared JSX has the converge paths, three nodes and the brand colours', () => {
    expect(shared).toContain(PATHS.toLowerCase());
    for (const n of NODES) expect(shared).toContain(n);
    expect(shared).toContain(LOGO_COLORS.tile);
    expect(shared).toContain(LOGO_COLORS.ink);
  });

  it.each(['src/app/icon.svg', 'public/banner.svg'])('%s uses the same shapes and colours', (file) => {
    const svg = read(file);
    expect(svg).toContain(PATHS.toLowerCase());
    for (const n of NODES) expect(svg).toContain(n);
    expect(svg).toContain(LOGO_COLORS.tile);
    expect(svg).toContain(LOGO_COLORS.ink);
  });

  it('no old orange brand colour is left in the static brand assets', () => {
    for (const file of ['src/app/icon.svg', 'public/banner.svg']) {
      expect(read(file)).not.toMatch(/f97316/);
    }
  });
});
