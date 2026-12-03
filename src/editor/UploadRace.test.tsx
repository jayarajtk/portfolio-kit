import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AssetRef } from '../content/assetRef';
import { addUpload } from './assets/upload';
import { SectionList } from './panels/SectionList';
import { useEditorStore } from './store';
import { resetEditorStore } from './testUtils';

vi.mock('./assets/upload', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./assets/upload')>()),
  addUpload: vi.fn(),
}));

function deferredUpload() {
  let resolve: (ref: AssetRef) => void = () => undefined;
  vi.mocked(addUpload).mockImplementationOnce(() => new Promise<AssetRef>((r) => (resolve = r)));
  return (ref: AssetRef) => resolve(ref);
}

const image = () => new File(['x'], 'a.jpg', { type: 'image/jpeg' });
const section = (type: string) =>
  useEditorStore.getState().content.sections.find((s) => s.type === type);

beforeEach(() => {
  resetEditorStore();
  vi.mocked(addUpload).mockReset();
});

describe('edits made while an upload is running', () => {
  it('keeps a card description typed during the upload', async () => {
    const finish = deferredUpload();
    render(<SectionList />);
    await userEvent.click(screen.getByRole('button', { name: `Edit ${section('cards')?.title}` }));
    await userEvent.upload(screen.getAllByLabelText('Image (optional)')[0] as HTMLElement, image());
    await userEvent.type(screen.getAllByLabelText('Description')[0] as HTMLElement, ' More.');
    finish('asset:aaaaaaaa1111');
    await waitFor(() => {
      const cards = section('cards');
      expect(cards?.type === 'cards' && cards.items[0]?.image).toBe('asset:aaaaaaaa1111');
    });
    const cards = section('cards');
    expect(cards?.type === 'cards' && cards.items[0]?.description).toMatch(/ More\.$/);
  });

  it('keeps both images when two cards upload at the same time', async () => {
    const finishFirst = deferredUpload();
    const finishSecond = deferredUpload();
    render(<SectionList />);
    await userEvent.click(screen.getByRole('button', { name: `Edit ${section('cards')?.title}` }));
    const inputs = screen.getAllByLabelText('Image (optional)');
    await userEvent.upload(inputs[0] as HTMLElement, image());
    await userEvent.upload(inputs[1] as HTMLElement, image());
    finishFirst('asset:aaaaaaaa1111');
    finishSecond('asset:bbbbbbbb2222');
    await waitFor(() => {
      const cards = section('cards');
      expect(cards?.type === 'cards' && cards.items.map((i) => i.image)).toEqual([
        'asset:aaaaaaaa1111',
        'asset:bbbbbbbb2222',
      ]);
    });
  });

  it('keeps a section title changed while gallery photos upload', async () => {
    useEditorStore.getState().addSection('gallery');
    const finish = deferredUpload();
    render(<SectionList />);
    await userEvent.click(screen.getByRole('button', { name: 'Edit Gallery' }));
    await userEvent.upload(screen.getByLabelText('Add photos'), image());
    const title = screen.getAllByLabelText('Section title')[0] as HTMLElement;
    await userEvent.clear(title);
    await userEvent.type(title, 'Photos');
    finish('asset:cccccccc3333');
    await waitFor(() => {
      const gallery = section('gallery');
      expect(gallery?.type === 'gallery' && gallery.items.map((i) => i.image)).toEqual([
        'asset:cccccccc3333',
      ]);
    });
    expect(section('gallery')?.title).toBe('Photos');
  });
});
