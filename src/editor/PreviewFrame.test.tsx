import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { getTemplate } from '../templates/registry';
import { PREVIEW_READY, PREVIEW_UPDATE } from '../shared/messages';
import { PreviewFrame } from './preview/PreviewFrame';

const content = getTemplate('developer').starterContent;

function setup() {
  render(<PreviewFrame content={content} />);
  const iframe = screen.getByTitle('Site preview') as HTMLIFrameElement;
  const target = iframe.contentWindow;
  if (!target) throw new Error('iframe has no window');
  const post = vi.spyOn(target, 'postMessage').mockImplementation(() => undefined);
  return { target, post };
}

describe('PreviewFrame', () => {
  it('posts an update after receiving ready from the same origin', async () => {
    const { target, post } = setup();
    window.dispatchEvent(
      new MessageEvent('message', {
        data: { type: PREVIEW_READY },
        origin: window.location.origin,
        source: target,
      }),
    );
    await waitFor(() =>
      expect(post).toHaveBeenCalledWith(
        expect.objectContaining({ type: PREVIEW_UPDATE, content }),
        window.location.origin,
      ),
    );
  });

  it('ignores ready from another origin', async () => {
    const { target, post } = setup();
    window.dispatchEvent(
      new MessageEvent('message', {
        data: { type: PREVIEW_READY },
        origin: 'http://evil.test',
        source: target,
      }),
    );
    await new Promise((resolve) => setTimeout(resolve, 250));
    expect(post).not.toHaveBeenCalled();
  });

  it('switches the frame to phone width', async () => {
    setup();
    screen.getByRole('button', { name: 'Mobile' }).click();
    await waitFor(() => expect(screen.getByTitle('Site preview')).toHaveStyle({ width: '390px' }));
  });
});
