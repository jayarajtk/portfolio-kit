import { describe, expect, it } from 'vitest';
import { collectEntryFiles, type ViteManifest } from './manifest';

const manifest: ViteManifest = {
  'site/index.html': {
    file: 'assets/site-1.js',
    imports: ['_shared.js'],
    dynamicImports: ['src/hero.tsx'],
    css: ['assets/site-1.css'],
  },
  'index.html': { file: 'assets/editor-1.js', imports: ['_shared.js', '_editor-only.js'] },
  '_shared.js': { file: 'assets/shared-1.js', css: ['assets/shared-1.css'] },
  '_editor-only.js': { file: 'assets/editor-only-1.js' },
  'src/hero.tsx': { file: 'assets/hero-1.js', imports: ['_three.js', '_shared.js'] },
  '_three.js': {
    file: 'assets/three-1.js',
    imports: ['src/hero.tsx'],
    assets: ['assets/font.woff2'],
  },
};

describe('collectEntryFiles', () => {
  it('follows imports and dynamicImports, includes css and assets, and dedupes', () => {
    expect(collectEntryFiles(manifest, 'site/index.html').sort()).toEqual(
      [
        'assets/site-1.js',
        'assets/site-1.css',
        'assets/shared-1.js',
        'assets/shared-1.css',
        'assets/hero-1.js',
        'assets/three-1.js',
        'assets/font.woff2',
      ].sort(),
    );
  });

  it('does not include files only the editor uses', () => {
    expect(collectEntryFiles(manifest, 'site/index.html')).not.toContain('assets/editor-only-1.js');
  });

  it('throws for an unknown entry', () => {
    expect(() => collectEntryFiles(manifest, 'nope.html')).toThrow(/nope\.html/);
  });
});
