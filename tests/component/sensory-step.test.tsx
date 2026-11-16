import '@testing-library/jest-dom/vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { SensoryStep } from '../../src/features/journey/SensoryStep';

afterEach(cleanup);

describe('sensory preview disclosure', () => {
  it('separates authored stimulus guidance from live facts', () => {
    render(<SensoryStep petName="米粒" />);

    const figures = screen.getAllByRole('figure');
    expect(figures).toHaveLength(2);
    for (const figure of figures) {
      expect(within(figure).getByText('情境预演 · 非现场事实影像')).toBeInTheDocument();
    }
    expect(screen.getByText(/不是现场监测数据/)).toBeInTheDocument();
    expect(screen.getByText(/宠物高度视角/)).toBeInTheDocument();

    const overlays = screen.getByRole('list', { name: '情境刺激示意' });
    expect(within(overlays).getByText(/噪声较高/)).toBeInTheDocument();
    expect(within(overlays).getByText(/灯光变化/)).toBeInTheDocument();
    expect(within(overlays).getByText(/人流增加/)).toBeInTheDocument();

    expect(screen.getByRole('heading', { name: '为米粒提前准备' })).toBeInTheDocument();
    expect(screen.getByText(/提前播放相似环境声/)).toBeInTheDocument();
    expect(screen.getByText(/不是实时测量/)).toBeInTheDocument();
  });

  it('stacks sensory cards through the tablet collision range', () => {
    const css = readFileSync(join(process.cwd(), 'src/styles/global.css'), 'utf8');
    const responsiveBlock = css.match(/@media \(max-width: 50rem\) \{[\s\S]*?\.sensory-overlays \{[\s\S]*?position: static;/);

    expect(responsiveBlock).not.toBeNull();
  });
});
