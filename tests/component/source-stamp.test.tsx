import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SourceStamp } from '../../src/components/SourceStamp';

const source = {
  id: 'official-source',
  owner: 'Official policy owner',
  title: 'Official pet travel policy',
  url: 'https://example.com/pet-policy',
  retrievedAt: '2026-09-07',
};

describe('SourceStamp', () => {
  it('shows the policy source URL with its provenance metadata', () => {
    render(
      <SourceStamp
        source={source}
        effectiveLabel="2026-08-01 起生效"
        appliesTo="示例航线"
      />,
    );

    expect(screen.getByText(source.url)).toHaveAttribute('href', source.url);
    expect(screen.getByText(source.owner)).toBeInTheDocument();
    expect(screen.getByText(source.retrievedAt)).toBeInTheDocument();
    expect(screen.getByText('2026-08-01 起生效')).toBeInTheDocument();
    expect(screen.getByText('示例航线')).toBeInTheDocument();
  });
});
