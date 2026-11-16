import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { milletReady } from '../../src/data/scenarios';
import { DocumentsStep } from '../../src/features/journey/DocumentsStep';
import { lowConfidenceRabiesDocument, mismatchedRabiesDocument } from '../fixtures/documents';

afterEach(cleanup);

describe('simulated document precheck', () => {
  it('labels low-confidence recognition as a retake without implying approval', async () => {
    const user = userEvent.setup();
    render(<DocumentsStep currentProfile={milletReady} demoDocuments={[lowConfidenceRabiesDocument]} />);

    expect(screen.getByText('模拟材料预检')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /上传/ })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /疫苗记录/ }));

    expect(screen.getByText('需要重新拍摄')).toBeInTheDocument();
    expect(screen.getByText('62%')).toBeInTheDocument();
    expect(screen.getByText('米粒')).toBeInTheDocument();
    expect(screen.queryByText('官方审核通过')).not.toBeInTheDocument();
  });

  it('sends a name mismatch to human review', async () => {
    const user = userEvent.setup();
    render(<DocumentsStep currentProfile={milletReady} demoDocuments={[mismatchedRabiesDocument]} />);

    await user.click(screen.getByRole('button', { name: /疫苗记录/ }));

    expect(screen.getByText('需要人工复核')).toBeInTheDocument();
    expect(screen.getByText(/宠物姓名与演示档案不一致/)).toBeInTheDocument();
  });
});
