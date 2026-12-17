import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import App from '../src/App.jsx';

afterEach(() => cleanup());
beforeEach(() => localStorage.clear());

describe('App', () => {
  it('renders the brief form and sample briefs', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /your hiring brief/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /generate hiring plan/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /react developer/i })).toBeInTheDocument();
  });
  it('generates an editable plan from a brief', () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText(/^hiring brief$/i), { target: { value: 'Hire a senior React developer in Karachi, hybrid, UTC+5, TypeScript, PKR 250,000, urgent.' } });
    fireEvent.click(screen.getByRole('button', { name: /generate hiring plan/i }));
    expect(screen.getByRole('heading', { name: /screening questions/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /candidate scorecard/i })).toBeInTheDocument();
    expect(screen.getByText(/brief completeness/i)).toBeInTheDocument();
  });
  it('saves a generated plan to history', () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText(/^hiring brief$/i), { target: { value: 'Need a remote data analyst with SQL and Excel, urgent.' } });
    fireEvent.click(screen.getByRole('button', { name: /generate hiring plan/i }));
    fireEvent.click(screen.getByRole('button', { name: /save plan/i }));
    expect(screen.getByRole('button', { name: /saved/i })).toBeInTheDocument();
    expect(localStorage.getItem('hirebrief:history:v1')).toContain('Data Analyst');
  });
});
