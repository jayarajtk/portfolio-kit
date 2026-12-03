import { describe, expect, it, vi } from 'vitest';
import { fullContentFixture } from '../../content/fixtures';
import { applyImport, type ApplyImportDeps } from './applyImport';

const assets = [
  { id: 'photo0001', blob: new Blob(['p']) },
  { id: 'resume001', blob: new Blob(['r']) },
];

function deps(overrides: Partial<ApplyImportDeps> = {}): ApplyImportDeps {
  return {
    put: vi.fn(async () => undefined),
    prune: vi.fn(async () => undefined),
    replace: vi.fn(),
    ...overrides,
  };
}

describe('applyImport', () => {
  it('stores new files, then replaces content, then removes files no longer used', async () => {
    const d = deps();
    await applyImport({ content: fullContentFixture(), assets }, d);
    expect(d.put).toHaveBeenCalledTimes(2);
    expect(d.replace).toHaveBeenCalledWith(fullContentFixture());
    expect(d.prune).toHaveBeenCalledWith(
      expect.arrayContaining(['photo0001', 'resume001', 'card00001', 'gallery01']),
    );
  });

  it('leaves current content and files alone when storing a file fails', async () => {
    const d = deps({
      put: vi
        .fn<ApplyImportDeps['put']>()
        .mockResolvedValueOnce(undefined)
        .mockRejectedValueOnce(new DOMException('full', 'QuotaExceededError')),
    });
    await expect(applyImport({ content: fullContentFixture(), assets }, d)).rejects.toThrow();
    expect(d.replace).not.toHaveBeenCalled();
    expect(d.prune).not.toHaveBeenCalled();
  });
});
