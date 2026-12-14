import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import App from '../../src/app/App';
import { sources } from '../../src/data/sources';
import { caseStudyChapters, evidenceRecords } from '../../src/data/caseStudy';

const titles = ['开场命题', '真实复杂性', '研究与边界', '业务系统', '核心闭环', 'AI 能力', '视觉系统', '可运行原型', '验证与迭代', '商业落点'];
afterEach(() => { cleanup(); window.history.replaceState({}, '', '/'); });

describe('evidence-led case study', () => {
  it('publishes the ordered narrative and honest disclosure before business claims', () => {
    window.history.replaceState({}, '', '/case-study');
    const { container } = render(<App />);
    expect([...container.querySelectorAll('[data-chapter] h2')].map((node) => node.textContent)).toEqual(titles);
    const disclosure = screen.getByText('PETWAY 是基于公开政策信息构建的独立概念项目，未与文中航空公司、酒店或公共机构合作。');
    expect(screen.getByText(/个人职责/)).toHaveTextContent(/产品定义.*视觉系统.*原型实现/);
    const claim = container.querySelector('[data-commercial-claim]')!;
    expect(claim).toHaveTextContent('设计假设');
    expect(disclosure.compareDocumentPosition(claim) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByText('测试尚未执行')).toBeVisible();
    expect(screen.getByText(/Other Air 曾被错误显示/)).toBeVisible();
    expect(container.textContent).not.toMatch(/[—–]/);
  });

  it('resolves chapter evidence, official sources, and product destinations', () => {
    const { container } = render(<App />);
    const chapters = container.querySelectorAll('[data-chapter]');
    expect(chapters).toHaveLength(10);
    for (const chapter of chapters) {
      const links = within(chapter as HTMLElement).getAllByRole('link').filter((link) => link.getAttribute('href')?.startsWith('#evidence-'));
      expect(links.length).toBeGreaterThan(0);
    }
    for (const chapter of caseStudyChapters) {
      for (const id of chapter.sourceIds) expect(sources.some((source) => source.id === id)).toBe(true);
      for (const id of chapter.evidenceIds) expect(evidenceRecords.some((record) => record.id === id)).toBe(true);
    }
    for (const anchor of container.querySelectorAll('a')) {
      const href = anchor.getAttribute('href')!;
      if (href.startsWith('#')) expect(document.getElementById(href.slice(1)), href).not.toBeNull();
      else if (!href.startsWith('https://') && !href.startsWith('/media/')) expect(['/prototype', '/admin', '/case-study', '/pawmemo', '/']).toContain(new URL(href, 'https://petway.test').pathname);
    }
    for (const source of container.querySelectorAll('[data-source-id]')) {
      expect(sources.some((record) => record.id === source.getAttribute('data-source-id'))).toBe(true);
    }
    for (const source of sources) expect(container.querySelector(`a[href="${source.url}"]`)).not.toBeNull();
    expect(screen.getByRole('link', { name: '打开完整原型', exact: true })).toHaveAttribute('href', '/prototype');
    expect(screen.getByRole('link', { name: '查看异常队列', exact: true })).toHaveAttribute('href', '/admin?view=exceptions');
    expect(screen.getByRole('link', { name: '查看生成评测', exact: true })).toHaveAttribute('href', '/admin?view=aigc');
    expect(container.querySelectorAll('figure[data-rejected]')).toHaveLength(2);
    expect(screen.getByText(/早期低保真结构/)).toBeVisible();
  });

  it('embeds the concept film with controls, captions, poster, and adjacent disclosure', () => {
    const { container } = render(<App />);
    const film = screen.getByLabelText('PETWAY 78 秒概念影片');
    expect(film).toHaveAttribute('controls');
    expect(film).toHaveAttribute('poster', '/media/film/petway-poster.webp');
    expect(film.querySelector('source')).toHaveAttribute('src', '/media/film/petway-concept.mp4');
    expect(film.querySelector('track')).toHaveAttribute('src', '/media/film/petway-concept.zh-CN.vtt');
    expect(film.querySelector('track')).not.toHaveAttribute('default');
    expect(container.querySelector('#film-disclosure')).toHaveTextContent('情境预演 · 非现场事实影像');
  });
});
