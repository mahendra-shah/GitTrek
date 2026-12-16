import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { TagInput } from '../../src/components/TagInput';

const setup = (value: string[] = []) => {
  const onChange = vi.fn();
  render(<TagInput id="labels" noun="label" value={value} onChange={onChange} suggestions={['bug', 'good first issue', 'help wanted']} />);
  const input = screen.getByRole('combobox');
  fireEvent.focus(input);
  return { onChange, input };
};

describe('TagInput', () => {
  // Issue #14: the old menu closed on a 150ms blur timer, so a slow mouse-up lost the click.
  it('adds a suggestion on mousedown, before any blur can close the menu', () => {
    const { onChange } = setup(['good first issue']);
    fireEvent.mouseDown(screen.getByRole('option', { name: 'bug' }));
    expect(onChange).toHaveBeenCalledWith(['good first issue', 'bug']);
  });

  it('adds a custom value with Enter and offers it as an explicit option', () => {
    const { onChange, input } = setup();
    fireEvent.change(input, { target: { value: 'needs-triage' } });
    expect(screen.getByText(/Add custom label/)).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('No common label matches');
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onChange).toHaveBeenCalledWith(['needs-triage']);
  });

  it('uses canonical casing and ignores duplicates', () => {
    const { onChange, input } = setup(['bug']);
    fireEvent.change(input, { target: { value: 'BUG' } });
    expect(screen.getByRole('status')).toHaveTextContent('already selected');
    fireEvent.change(input, { target: { value: 'Help Wanted' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onChange).toHaveBeenCalledWith(['bug', 'help wanted']);
  });

  it('removes the last tag with Backspace on an empty input', () => {
    const { onChange, input } = setup(['bug', 'help wanted']);
    fireEvent.keyDown(input, { key: 'Backspace' });
    expect(onChange).toHaveBeenCalledWith(['bug']);
  });
});
