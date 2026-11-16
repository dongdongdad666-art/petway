import '@testing-library/jest-dom/vitest';
import { render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import App from '../../src/app/App';

afterEach(() => window.history.replaceState({}, '', '/'));

describe('application shell', () => {
  it('discloses that PETWAY is an independent concept', () => {
    render(<App />);
    expect(screen.getByText(/独立概念项目/)).toBeInTheDocument();
    expect(screen.getByText(/未与文中航空公司、酒店或公共机构合作/)).toBeInTheDocument();
  });

  it('links only the progress destination mounted on the page', () => {
    window.history.replaceState({}, '', '/prototype');
    const { container } = render(<App />);
    const rail = within(container).getByRole('navigation', { name: '出行准备进度' });

    expect(within(rail).getByRole('link', { name: '建立条件' })).toHaveAttribute('href', '#profile');
    expect(within(rail).queryByRole('link', { name: '匹配资格' })).not.toBeInTheDocument();
  });
});
