import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { SectionList } from './panels/SectionList';
import { useEditorStore } from './store';
import { resetEditorStore } from './testUtils';

beforeEach(resetEditorStore);

const titles = () => useEditorStore.getState().content.sections.map((s) => s.title);

describe('SectionList', () => {
  it('move buttons reorder sections', async () => {
    render(<SectionList />);
    const [first, second] = titles();
    await userEvent.click(screen.getByRole('button', { name: `Move ${second} up` }));
    expect(titles().slice(0, 2)).toEqual([second, first]);
  });

  it('visibility button toggles and updates its label', async () => {
    render(<SectionList />);
    const [first] = titles();
    await userEvent.click(screen.getByRole('button', { name: `Hide ${first}` }));
    expect(useEditorStore.getState().content.sections[0]?.visible).toBe(false);
    expect(screen.getByRole('button', { name: `Show ${first}` })).toBeInTheDocument();
  });

  it('adds a section of the chosen type', async () => {
    render(<SectionList />);
    await userEvent.selectOptions(screen.getByLabelText('New section type'), 'gallery');
    await userEvent.click(screen.getByRole('button', { name: 'Add section' }));
    expect(useEditorStore.getState().content.sections.at(-1)?.type).toBe('gallery');
  });

  it('editing a tags section stores one item per line', async () => {
    render(<SectionList />);
    const skills = useEditorStore.getState().content.sections.find((s) => s.type === 'tags');
    if (!skills) throw new Error('no tags section');
    await userEvent.click(screen.getByRole('button', { name: `Edit ${skills.title}` }));
    const box = screen.getByLabelText(`${skills.title} items, one per line`);
    await userEvent.clear(box);
    await userEvent.type(box, 'Go{Enter}Rust');
    const updated = useEditorStore.getState().content.sections.find((s) => s.id === skills.id);
    expect(updated).toMatchObject({ items: ['Go', 'Rust'] });
  });

  it('disables Add section once the 30-section limit is reached', async () => {
    const { addSection } = useEditorStore.getState();
    while (useEditorStore.getState().content.sections.length < 30) addSection('text');
    render(<SectionList />);
    expect(screen.getByRole('button', { name: 'Add section' })).toBeDisabled();
  });
});
