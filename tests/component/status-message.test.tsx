import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StatusMessage } from '../../src/components/StatusMessage';

describe('StatusMessage', () => {
  it('pairs the human-review label with its message', () => {
    render(<StatusMessage status="human-review">政策需要人工确认</StatusMessage>);

    expect(screen.getByText('需要人工确认')).toBeInTheDocument();
    expect(screen.getByText('政策需要人工确认')).toBeInTheDocument();
  });
});
