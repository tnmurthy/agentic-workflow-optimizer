import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, test, expect, vi } from 'vitest';
import AgenticFlywheel from '../components/AgenticFlywheel';
import BowtieDiagram from '../components/BowtieDiagram';
import TcoWaterfall from '../components/TcoWaterfall';
import ModelParetoChart from '../components/ModelParetoChart';
import SelfHealingFunnel from '../components/SelfHealingFunnel';

describe('Executive & Architecture Visuals', () => {
    test('AgenticFlywheel renders 5 stages and updates active detail on click', () => {
        render(<AgenticFlywheel cacheHitRate={35} monoError={14} agenticError={1.5} />);

        expect(screen.getByRole('img', { name: /Agentic Value Flywheel/i })).toBeInTheDocument();
        expect(screen.getByText('1. Chunk & Route')).toBeInTheDocument();
        expect(screen.getByText('35% cache hits')).toBeInTheDocument();

        fireEvent.click(screen.getByText('2. Semantic Cache'));
        expect(screen.getByText(/Two-tier memory \+ localStorage cache/i)).toBeInTheDocument();
    });

    test('BowtieDiagram renders legacy drivers, central knot, and optimized outcomes', () => {
        render(<BowtieDiagram cacheHitRate={30} monoError={14} agenticError={1.5} />);

        expect(screen.getByRole('img', { name: /Legacy to Agentic Bowtie Diagram/i })).toBeInTheDocument();
        expect(screen.getByText('LEGACY MONOLITHIC DRIVERS')).toBeInTheDocument();
        expect(screen.getByText('AGENTIC CONTROL KNOT')).toBeInTheDocument();
        expect(screen.getByText('OPTIMIZED OUTCOMES')).toBeInTheDocument();
        expect(screen.getByText('2. 30% Cache Hit')).toBeInTheDocument();
    });

    test('TcoWaterfall renders baseline, savings steps, OpEx, and net Agentic TCO', () => {
        render(<TcoWaterfall monthlyRequests={150000} cacheHitRate={30} />);

        expect(screen.getByRole('img', { name: /Annual TCO Waterfall Bridge/i })).toBeInTheDocument();
        expect(screen.getByText('Mono TCO')).toBeInTheDocument();
        expect(screen.getByText('Labor QA')).toBeInTheDocument();
        expect(screen.getByText('Agentic TCO')).toBeInTheDocument();
    });

    test('ModelParetoChart plots synced provider models and supports selection', () => {
        const onSelectPoint = vi.fn();
        const providers = [
            {
                id: 'openai',
                name: 'OpenAI',
                models: [
                    { id: 'openai/gpt-6.2-sol', name: 'GPT-6.2 Sol', inputCostPer1M: 2, outputCostPer1M: 10, contextWindow: 1050000, isNew: true },
                ],
            },
            {
                id: 'google',
                name: 'Google',
                models: [
                    { id: 'google/gemini-4-hydrogen', name: 'Gemini 4 Hydrogen', inputCostPer1M: 1.5, outputCostPer1M: 7.5, contextWindow: 1048576, isNew: true },
                ],
            },
        ];

        render(<ModelParetoChart providers={providers} selectedModelId="openai/gpt-6.2-sol" onSelectPoint={onSelectPoint} />);

        expect(screen.getByRole('img', { name: /Model Cost vs Context Pareto Frontier/i })).toBeInTheDocument();
        expect(screen.getByText('GPT-6.2 Sol')).toBeInTheDocument();

        const chartSvg = screen.getByRole('img', { name: /Model Cost vs Context Pareto Frontier/i });
        const circles = chartSvg.querySelectorAll('circle');
        expect(circles.length).toBe(2);
        fireEvent.click(circles[1]);
        expect(onSelectPoint).toHaveBeenCalledTimes(1);
    });

    test('SelfHealingFunnel renders all 4 pipeline stages with cache and repair metrics', () => {
        render(<SelfHealingFunnel monthlyRequests={100000} cacheHitRate={30} monoError={14} agenticError={1.5} />);

        expect(screen.getByRole('img', { name: /Cache and Self-Healing Pipeline Funnel/i })).toBeInTheDocument();
        expect(screen.getByText('1. Incoming Requests')).toBeInTheDocument();
        expect(screen.getByText('100,000 reqs/mo')).toBeInTheDocument();
        expect(screen.getByText(/30,000 served from cache \(30%\)/i)).toBeInTheDocument();
    });
});
