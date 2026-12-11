// src/__tests__/App.test.jsx
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { test, expect } from 'vitest';
import App from '../App';

test('renders single-screen executive cockpit and architecture deep dive modules', () => {
    render(<App />);
    expect(screen.getByText(/Agentic ROI Engine/i)).toBeInTheDocument();
    expect(screen.getByText('Annual TCO Waterfall Bridge')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Cost Sankey/i }));
    expect(screen.getByText(/Cost & Savings Flow \(Sankey\)/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Value Flywheel/i }));
    expect(screen.getByText('Agentic Value Flywheel')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Bowtie/i }));
    expect(screen.getByText('Legacy-to-Agentic Bowtie Architecture')).toBeInTheDocument();

    // Switch to single-page Architecture Deep Dive cockpit
    fireEvent.click(screen.getByRole('tab', { name: /2\. Architecture Deep Dive/i }));
    expect(screen.getByText(/Cache & Self-Healing Pipeline Funnel/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /3\. Payload & Cost Sankeys/i }));
    expect(screen.getByText('Token Flow Visualization')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /5\. Live Models & Pareto/i }));
    expect(screen.getByText('LLM Provider Comparison')).toBeInTheDocument();
});
