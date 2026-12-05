import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { getTemplate } from '../templates/registry';
import { TemplatePicker } from './panels/TemplatePicker';
import { useEditorStore } from './store';
import { resetEditorStore } from './testUtils';

beforeEach(resetEditorStore);

const state = () => useEditorStore.getState().content;

describe('TemplatePicker', () => {
  it("opens on the current look's group", () => {
    useEditorStore.getState().switchTemplate('creative-neon');
    render(<TemplatePicker />);
    expect(screen.getByRole('tab', { name: 'Creative / Designer' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.getByRole('radio', { name: /Neon/ })).toBeChecked();
  });

  it("follows the current look's group when the content changes elsewhere", async () => {
    render(<TemplatePicker />);
    useEditorStore.getState().replaceContent(getTemplate('business-clean').starterContent);
    expect(
      await screen.findByRole('tab', { name: 'Business / Consultant', selected: true }),
    ).toBeInTheDocument();
  });

  it("switching tabs shows that group's looks without changing the content", async () => {
    render(<TemplatePicker />);
    await userEvent.click(screen.getByRole('tab', { name: 'Other' }));
    for (const look of [/Minimal/, /Bold/, /Starfield/]) {
      expect(screen.getByRole('radio', { name: look })).toBeInTheDocument();
    }
    expect(state().template).toBe('developer');
  });

  it("picking a look in another group on a fresh editor loads that group's sample", async () => {
    render(<TemplatePicker />);
    await userEvent.click(screen.getByRole('tab', { name: 'Other' }));
    await userEvent.click(screen.getByRole('radio', { name: /Starfield/ }));
    expect(state().template).toBe('other-starfield');
    expect(state().profile.name).toBe('Riley Morgan');
  });

  it('after editing, picking a look keeps the content and a customised accent', async () => {
    useEditorStore.getState().setProfile({ name: 'Kim Lee' });
    useEditorStore.getState().setTheme({ accent: '#123456' });
    render(<TemplatePicker />);
    await userEvent.click(screen.getByRole('tab', { name: 'Business / Consultant' }));
    await userEvent.click(screen.getByRole('radio', { name: /Executive/ }));
    expect(state().template).toBe('business-executive');
    expect(state().profile.name).toBe('Kim Lee');
    expect(state().theme.accent).toBe('#123456');
  });
});
