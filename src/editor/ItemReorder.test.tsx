import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { SectionList } from './panels/SectionList';
import { useEditorStore } from './store';
import { resetEditorStore } from './testUtils';

beforeEach(resetEditorStore);

function experience() {
  const section = useEditorStore.getState().content.sections.find((s) => s.type === 'timeline');
  if (section?.type !== 'timeline') throw new Error('no timeline section');
  return section;
}

describe('reordering list items', () => {
  it('moves highlights together with their entry, and blurring does not mix them up', async () => {
    const [first, second] = experience().items;
    render(<SectionList />);
    await userEvent.click(screen.getByRole('button', { name: `Edit ${experience().title}` }));
    await userEvent.click(screen.getByRole('button', { name: 'Move Entry 2 up' }));

    const boxes = screen.getAllByLabelText('Highlights, one per line');
    expect(boxes[0]).toHaveValue(second?.details.join('\n'));
    expect(boxes[1]).toHaveValue(first?.details.join('\n'));

    await userEvent.click(boxes[0] as HTMLElement);
    await userEvent.tab();
    expect(experience().items[0]).toEqual(second);
    expect(experience().items[1]).toEqual(first);
  });

  it('keeps the right highlights after removing an entry', async () => {
    const [, second] = experience().items;
    render(<SectionList />);
    await userEvent.click(screen.getByRole('button', { name: `Edit ${experience().title}` }));
    await userEvent.click(screen.getByRole('button', { name: 'Remove Entry 1' }));
    expect(screen.getAllByLabelText('Highlights, one per line')[0]).toHaveValue(
      second?.details.join('\n'),
    );
  });
});
