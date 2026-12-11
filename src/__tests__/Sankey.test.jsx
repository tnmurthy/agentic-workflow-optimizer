import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, test, expect } from 'vitest';
import SankeyChart from '../components/SankeyChart';
import TokenFlowSankey from '../components/TokenFlowSankey';
import CostBreakdownSankey from '../components/CostBreakdownSankey';

describe('Sankey Diagrams', () => {
    test('SankeyChart renders SVG nodes, ribbon paths, and hover tooltip', () => {
        const nodes = [
            { id: 'in', label: 'Source', color: '#EF4444', column: 0 },
            { id: 'out1', label: 'Target A', color: '#10B981', column: 1 },
            { id: 'out2', label: 'Target B', color: '#818CF8', column: 1 },
        ];
        const links = [
            { source: 'in', target: 'out1', value: 70 },
            { source: 'in', target: 'out2', value: 30 },
        ];

        render(<SankeyChart nodes={nodes} links={links} ariaLabel="Unit test Sankey" />);

        expect(screen.getByRole('img', { name: 'Unit test Sankey' })).toBeInTheDocument();
        expect(screen.getByText('Source')).toBeInTheDocument();
        expect(screen.getByText('Target A')).toBeInTheDocument();
        expect(screen.getByText('Target B')).toBeInTheDocument();

        const firstBand = document.querySelector('svg path');
        expect(firstBand).not.toBeNull();
        fireEvent.mouseEnter(firstBand);
        expect(screen.getByText('Source → Target A')).toBeInTheDocument();
    });

    test('TokenFlowSankey renders default pipeline and adapts to tokenAnalysis', () => {
        const { rerender } = render(<TokenFlowSankey tokenAnalysis={null} />);
        expect(screen.getByText('Token Flow Visualization')).toBeInTheDocument();
        expect(screen.getByText('Monolithic Prompt')).toBeInTheDocument();
        expect(screen.getByText('57.5%')).toBeInTheDocument();

        rerender(
            <TokenFlowSankey
                tokenAnalysis={{
                    monolithicTokens: 1000,
                    agenticTokens: 250,
                    agenticBreakdown: [
                        { id: 1, name: 'Planner', actualTokens: 150, color: '#818CF8' },
                        { id: 2, name: 'Executor', actualTokens: 100, color: '#10B981' },
                    ],
                }}
            />
        );
        expect(screen.getByText('Planner')).toBeInTheDocument();
        expect(screen.getByText('75.0%')).toBeInTheDocument();
    });

    test('CostBreakdownSankey renders live monthly TCO flows', () => {
        render(
            <CostBreakdownSankey
                pricePerThousand={0.002}
                monthlyRequests={150000}
                laborRate={55}
                auditTime={12}
                monoError={14}
                agenticError={1.5}
                cacheHitRate={30}
                frontierMix={40}
                contractDiscount={15}
            />
        );

        expect(screen.getByText(/Cost & Savings Flow \(Sankey\)/i)).toBeInTheDocument();
        expect(screen.getByText('Monolithic TCO Baseline')).toBeInTheDocument();
        expect(screen.getByText('Reclaimed Labor Value')).toBeInTheDocument();
    });
});
