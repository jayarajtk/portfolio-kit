import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from './App';
import { UploadError } from './assets/upload';
import { UploadField } from './fields/UploadField';
import { useEditorStore } from './store';
import { resetEditorStore } from './testUtils';

beforeEach(resetEditorStore);

describe('App', () => {
  it('editing the name field updates the store', async () => {
    render(<App />);
    const name = screen.getByLabelText('Full name');
    await userEvent.clear(name);
    await userEvent.type(name, 'Kim Lee');
    expect(useEditorStore.getState().content.profile.name).toBe('Kim Lee');
  });

  it('choosing a template on a fresh editor shows that template sample', async () => {
    render(<App />);
    await userEvent.click(screen.getByRole('tab', { name: 'Healthcare' }));
    await userEvent.click(screen.getByRole('radio', { name: /Helix/ }));
    expect(useEditorStore.getState().content.template).toBe('healthcare');
    expect(useEditorStore.getState().content.profile.name).toBe('Sam Okafor');
  });

  it('choosing a template after editing keeps what the person typed', async () => {
    render(<App />);
    const name = screen.getByLabelText('Full name');
    await userEvent.clear(name);
    await userEvent.type(name, 'Kim Lee');
    await userEvent.click(screen.getByRole('tab', { name: 'Healthcare' }));
    await userEvent.click(screen.getByRole('radio', { name: /Helix/ }));
    expect(useEditorStore.getState().content.template).toBe('healthcare');
    expect(useEditorStore.getState().content.profile.name).toBe('Kim Lee');
  });

  it('warns when the accent colour has poor contrast', async () => {
    render(<App />);
    useEditorStore.getState().setTheme({ accent: '#ffff00', mode: 'light' });
    expect(await screen.findByText(/hard to read/i)).toBeInTheDocument();
  });

  it('lets you type a new accent colour code character by character', async () => {
    render(<App />);
    const code = screen.getByLabelText('Accent colour code');
    await userEvent.clear(code);
    await userEvent.type(code, '#123456');
    expect(code).toHaveValue('#123456');
    expect(useEditorStore.getState().content.theme.accent).toBe('#123456');
  });

  it('keeps a half-typed link visible without saving it, then saves it once valid', async () => {
    render(<App />);
    const url = screen.getAllByLabelText('Link URL')[0];
    if (!url) throw new Error('no link field');
    const saved = () => useEditorStore.getState().content.profile.links[0]?.url;
    await userEvent.clear(url);
    await userEvent.type(url, 'mysite');
    expect(url).toHaveValue('mysite');
    expect(saved()).toBe('');
    await userEvent.type(url, '.com');
    await userEvent.tab();
    expect(url).toHaveValue('https://mysite.com');
    expect(saved()).toBe('https://mysite.com');
  });

  it('limits text lengths in the form to what can be saved', () => {
    render(<App />);
    expect(screen.getByLabelText('Full name')).toHaveAttribute('maxLength', '200');
  });

  it("the readability warning uses the look's own background", async () => {
    render(<App />);
    useEditorStore.getState().switchTemplate('educator-chalkboard');
    useEditorStore.getState().setTheme({ accent: '#fde68a', mode: 'dark' });
    expect(screen.queryByText(/hard to read/i)).toBeNull();
    useEditorStore.getState().setTheme({ accent: '#1f3a2e' });
    expect(await screen.findByText(/hard to read/i)).toBeInTheDocument();
  });

  it('shows an error for a link without an allowed scheme', async () => {
    render(<App />);
    const url = screen.getAllByLabelText('Link URL')[0];
    if (!url) throw new Error('no link field');
    await userEvent.clear(url);
    await userEvent.type(url, 'javascript:alert(1)');
    expect(screen.getByText(/Links must start with/)).toBeInTheDocument();
  });
});

describe('UploadField', () => {
  it('upload error code too-large shows a readable message', async () => {
    const upload = async () => {
      throw new UploadError('too-large', 'big');
    };
    render(
      <UploadField
        label="Résumé"
        kind="pdf"
        value={undefined}
        onChange={() => undefined}
        upload={upload}
      />,
    );
    await userEvent.upload(
      screen.getByLabelText('Résumé'),
      new File(['x'], 'cv.pdf', { type: 'application/pdf' }),
    );
    expect(await screen.findByRole('alert')).toHaveTextContent(/too big/i);
  });
});
