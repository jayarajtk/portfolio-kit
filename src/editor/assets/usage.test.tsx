import { render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { toAssetRef } from '../../content/assetRef';
import { EditorShell } from '../EditorShell';
import { useEditorStore } from '../store';
import { resetEditorStore } from '../testUtils';
import { clearAssets, getAsset, putAssetWithId } from './db';
import { MAX_PDF_BYTES } from './limits';
import { addUpload } from './upload';
import { pruneUnusedAssets, usedAssetBytes } from './usage';
import { StorageMeter } from './StorageMeter';

const pdf = (size: number) => new Blob([new Uint8Array(size)], { type: 'application/pdf' });

beforeEach(async () => {
  resetEditorStore();
  await clearAssets();
});

describe('upload storage accounting', () => {
  it('counts only files the content uses', async () => {
    await putAssetWithId('used00000001', pdf(100));
    await putAssetWithId('unused000001', pdf(5000));
    useEditorStore.getState().setProfile({ resume: toAssetRef('used00000001') });
    expect(await usedAssetBytes()).toBe(100);
  });

  it('lets someone upload again after replacing a big file several times', async () => {
    for (let i = 0; i < 4; i++) {
      await putAssetWithId(`replaced0000${i}`, pdf(MAX_PDF_BYTES));
    }
    const file = new File([new Uint8Array(MAX_PDF_BYTES)], 'cv.pdf', { type: 'application/pdf' });
    await expect(addUpload(file, 'pdf')).resolves.toMatch(/^asset:/);
  });

  it('pruneUnusedAssets deletes files the content no longer uses', async () => {
    await putAssetWithId('keep00000001', pdf(1));
    await putAssetWithId('drop00000001', pdf(1));
    await pruneUnusedAssets(['keep00000001']);
    expect(await getAsset('keep00000001')).toBeDefined();
    expect(await getAsset('drop00000001')).toBeUndefined();
  });

  it('the editor removes unused files when it opens', async () => {
    await putAssetWithId('orphan000001', pdf(1));
    await putAssetWithId('photo0000001', new Blob(['p'], { type: 'image/webp' }));
    useEditorStore.getState().setProfile({ photo: toAssetRef('photo0000001') });
    render(<EditorShell />);
    await waitFor(async () => expect(await getAsset('orphan000001')).toBeUndefined());
    expect(await getAsset('photo0000001')).toBeDefined();
  });

  it('shows how much upload space is used', async () => {
    await putAssetWithId('used00000001', pdf(2 * 1024 * 1024));
    useEditorStore.getState().setProfile({ resume: toAssetRef('used00000001') });
    render(<StorageMeter />);
    expect(await screen.findByText('Uploads: 2.0 MB of 20 MB used')).toBeInTheDocument();
  });
});
