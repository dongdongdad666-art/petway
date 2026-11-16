import '@testing-library/jest-dom/vitest';
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ProgressRail } from '../../src/components/ProgressRail';

describe('ProgressRail', () => {
  it('marks only the active stage in the six-stage journey', () => {
    render(<ProgressRail activeStep={3} />);

    expect(screen.getAllByRole('listitem')).toHaveLength(6);
    expect(screen.getByText('感官预演').closest('li')).toHaveAttribute('aria-current', 'step');
    expect(document.querySelectorAll('[aria-current="step"]')).toHaveLength(1);
  });

  it('links only stages whose destination is available', () => {
    const { container } = render(<ProgressRail activeStep={3} availableSteps={['profile']} />);
    const rail = within(container);

    expect(rail.getAllByRole('link')).toHaveLength(1);
    expect(rail.getByRole('link', { name: /建立条件/ })).toHaveAttribute('href', '#profile');
    expect(rail.queryByRole('link', { name: /匹配资格/ })).not.toBeInTheDocument();
  });

  it('exposes completed stages with visible and accessible text', () => {
    const { container } = render(<ProgressRail activeStep={3} availableSteps={['profile']} />);
    const rail = within(container);

    expect(rail.getAllByText('已完成')).toHaveLength(3);
    expect(rail.getByRole('listitem', { name: '建立条件，已完成' })).toBeInTheDocument();
    expect(rail.getByRole('listitem', { name: '匹配资格，已完成' })).toBeInTheDocument();
  });
});
