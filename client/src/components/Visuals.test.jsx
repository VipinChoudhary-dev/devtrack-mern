import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StatusBadge, PriorityBadge } from './Visuals';

describe('issue indicators', () => {
  it('renders status and priority labels', () => {
    render(<><StatusBadge status="In Progress"/><PriorityBadge priority="Critical"/></>);
    expect(screen.getByText('In Progress')).toHaveClass('status-in-progress');
    expect(screen.getByText('Critical')).toHaveClass('priority-critical');
  });
});
