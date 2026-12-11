// src/__tests__/App.test.jsx
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { test, expect } from 'vitest';
import App from '../App';

test('renders single-screen executive cockpit and switches visual lenses', () => {
    render(<App />);
    expect(screen.getByText(/Agentic ROI Engine/i)).toBeInTheDocument();
    expect(screen.getByText('Annual TCO Waterfall Bridge')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Cost Sankey/i }));
    expect(screen.getByText(/Cost & Savings Flow \(Sankey\)/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Value Flywheel/i }));
    expect(screen.getByText('Agentic Value Flywheel')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Bowtie/i }));
    expect(screen.getByText('Legacy-to-Agentic Bowtie Architecture')).toBeInTheDocument();
});
