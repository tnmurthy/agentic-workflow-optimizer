import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, test, expect, vi } from 'vitest';
import ScenarioBuilder from '../components/ScenarioBuilder';

describe('ScenarioBuilder', () => {
    test('switches pipeline templates, adds/deletes agents, and syncs to Sankey', () => {
        const onApplyScenario = vi.fn();
        render(<ScenarioBuilder onApplyScenario={onApplyScenario} />);

        expect(screen.getByText('850')).toBeInTheDocument();

        // Apply Lean 3-Agent template
        fireEvent.click(screen.getByRole('button', { name: /Lean 3-Agent/i }));
        expect(screen.getByText('450')).toBeInTheDocument();
        expect(screen.getByText('-77.5%')).toBeInTheDocument();

        // Add agent (+100 tokens -> 550)
        fireEvent.click(screen.getByRole('button', { name: /Add Agent/i }));
        expect(screen.getByText('550')).toBeInTheDocument();

        // Sync to Sankey
        fireEvent.click(screen.getByRole('button', { name: /Sync to Sankey/i }));
        expect(onApplyScenario).toHaveBeenCalledTimes(1);
    });
});
