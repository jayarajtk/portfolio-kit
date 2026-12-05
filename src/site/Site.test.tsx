import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { Content } from '../content/schema';
import { fullContentFixture } from '../content/fixtures';
import { getTemplate } from '../templates/registry';
import type { AssetResolver } from './contentSource';
import { Site } from './Site';

const noAssets = () => undefined;

function renderSite(content: Content, resolveAsset: AssetResolver = noAssets) {
  return render(<Site content={content} resolveAsset={resolveAsset} />);
}

describe('Site', () => {
  it('renders name, headline and every visible section title', () => {
    const content = getTemplate('developer').starterContent;
    renderSite(content);
    expect(screen.getByRole('heading', { level: 1, name: content.profile.name })).toBeVisible();
    expect(screen.getByText(content.profile.headline)).toBeInTheDocument();
    for (const section of content.sections) {
      expect(screen.getByRole('heading', { level: 2, name: section.title })).toBeInTheDocument();
    }
  });

  it('does not render hidden sections', () => {
    const content = fullContentFixture();
    renderSite(content);
    expect(screen.queryByRole('heading', { level: 2, name: 'Gallery' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Gallery' })).toBeNull();
  });

  it('hides empty sections and blank links', () => {
    const content: Content = {
      ...fullContentFixture(),
      profile: {
        ...fullContentFixture().profile,
        email: '',
        phone: '',
        photo: undefined,
        resume: undefined,
        links: [{ label: 'Empty', url: '' }],
      },
      sections: [
        { id: 'a', type: 'text', title: 'Empty About', visible: true, body: '   ' },
        { id: 'b', type: 'tags', title: 'Empty Skills', visible: true, items: [] },
        { id: 'c', type: 'contact', title: 'Empty Contact', visible: true, body: '' },
      ],
    };
    const { container } = renderSite(content);
    expect(screen.queryByRole('heading', { level: 2 })).toBeNull();
    expect(container.querySelector('a[href=""]')).toBeNull();
    expect(container.querySelector('img')).toBeNull();
    expect(screen.queryByRole('link', { name: 'Empty' })).toBeNull();
  });

  it('renders text body with blank lines as separate paragraphs', () => {
    const content = fullContentFixture();
    renderSite(content);
    const section = screen.getByRole('heading', { level: 2, name: 'About' }).closest('section');
    if (!section) throw new Error('section missing');
    expect(within(section).getByText('Hello.').tagName).toBe('P');
    expect(within(section).getByText('Second.').tagName).toBe('P');
  });

  it('renders user text containing <script> as literal text', () => {
    const content = fullContentFixture();
    content.profile.name = '<script>alert(1)</script>';
    const { container } = renderSite(content);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      '<script>alert(1)</script>',
    );
    expect(container.querySelector('script')).toBeNull();
  });

  it('uses resolved asset URLs for the photo with the person name as alt text', () => {
    const content = fullContentFixture();
    renderSite(content, (ref) => (ref === 'asset:photo0001' ? 'media/photo0001.webp' : undefined));
    expect(screen.getByRole('img', { name: content.profile.name })).toHaveAttribute(
      'src',
      'media/photo0001.webp',
    );
  });

  it('shows the contact section with email even when its body is empty', () => {
    const content = fullContentFixture();
    content.sections = [{ id: 'c', type: 'contact', title: 'Reach me', visible: true, body: '' }];
    renderSite(content);
    const section = screen.getByRole('heading', { level: 2, name: 'Reach me' }).closest('section');
    if (!section) throw new Error('section missing');
    expect(within(section).getByRole('link', { name: /alex@example.com/ })).toHaveAttribute(
      'href',
      'mailto:alex@example.com',
    );
  });

  it('skips blank timeline entries and cards that were added but never filled in', () => {
    const content = fullContentFixture();
    content.sections = [
      {
        id: 't',
        type: 'timeline',
        title: 'Blank Timeline',
        visible: true,
        items: [{ title: ' ', subtitle: '', period: '', details: [''] }],
      },
      {
        id: 'c',
        type: 'cards',
        title: 'Projects',
        visible: true,
        items: [
          { title: '', subtitle: '', description: '', url: '' },
          { title: 'Real card', subtitle: '', description: '', url: '' },
        ],
      },
    ];
    const { container } = renderSite(content);
    expect(screen.queryByRole('heading', { level: 2, name: 'Blank Timeline' })).toBeNull();
    expect(container.querySelectorAll('article')).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 3, name: 'Real card' })).toBeInTheDocument();
  });

  it('styles the contact email like the other contact links so it stays readable', () => {
    const content = fullContentFixture();
    content.sections = [{ id: 'c', type: 'contact', title: 'Contact', visible: true, body: '' }];
    renderSite(content);
    const section = screen.getByRole('heading', { level: 2, name: 'Contact' }).closest('section');
    if (!section) throw new Error('section missing');
    const email = within(section).getByRole('link', { name: /alex@example.com/ });
    const github = within(section).getByRole('link', { name: 'GitHub' });
    expect(email.className).toBe(github.className);
  });
});
