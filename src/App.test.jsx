import { render, screen, fireEvent, within, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import App from './App';
import { pickAssignee } from './lib/smartAssign';

function advanceTimers(ms = 1000) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

describe('Smart Kanban Board', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
  });

  it('uses a safe fallback assignee for tasks with no keyword match', () => {
    expect(pickAssignee('Write a release note')).toBe('Jordan');
  });

  it('matches analytics-related tasks to Mina', () => {
    expect(pickAssignee('Ship analytics dashboard')).toBe('Mina');
  });

  it('prevents duplicate assignment clicks while a task is still loading', async () => {
    render(<App />);

    const targetCard = screen.getByText('Prepare launch checklist').closest('article');
    const assignButton = within(targetCard).getByRole('button', { name: /ai smart assign/i });

    fireEvent.click(assignButton);
    fireEvent.click(assignButton);

    expect(screen.getByText(/assigning/i)).toBeInTheDocument();

    advanceTimers();

    expect(within(targetCard).getByText('Nia')).toBeInTheDocument();
  });
});
