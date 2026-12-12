import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, test, expect } from 'vitest';
import { buildProvidersFromOpenRouter } from '../utils/pricingApi';
import ProviderComparison from '../components/ProviderComparison';

describe('Live OpenRouter Model Discovery', () => {
    test('discovers newly released text models, excludes media/variants, and sorts newest first', () => {
        const nowSec = Math.floor(Date.now() / 1000);
        const mockApiModels = [
            {
                id: 'openai/gpt-4o-old',
                name: 'OpenAI: GPT-4o Old',
                created: nowSec - 200 * 86400,
                context_length: 128000,
                architecture: { output_modalities: ['text'] },
                pricing: { prompt: '0.0000025', completion: '0.00001' },
            },
            {
                id: 'openai/gpt-6.2-astra-pro',
                name: 'OpenAI: GPT-6.2 Astra Pro',
                created: nowSec - 5 * 86400,
                context_length: 1050000,
                architecture: { output_modalities: ['text'] },
                pricing: { prompt: '0.000008', completion: '0.00004' },
            },
            {
                id: 'openai/gpt-6.2-astra-pro:batch',
                name: 'OpenAI: GPT-6.2 Astra Pro (batch)',
                created: nowSec - 5 * 86400,
                context_length: 1050000,
                architecture: { output_modalities: ['text'] },
                pricing: { prompt: '0.000004', completion: '0.00002' },
            },
            {
                id: 'google/gemini-nano-banana-3',
                name: 'Google: Nano Banana 3',
                created: nowSec - 1 * 86400,
                context_length: 131072,
                architecture: { output_modalities: ['image', 'text'] },
                pricing: { prompt: '0.0000015', completion: '0.0000075' },
            },
            {
                id: 'google/gemini-4-hydrogen',
                name: 'Google: Gemini 4 Hydrogen',
                created: nowSec - 2 * 86400,
                context_length: 1048576,
                architecture: { output_modalities: ['text'] },
                pricing: { prompt: '0.0000015', completion: '0.0000075' },
            },
        ];

        const providers = buildProvidersFromOpenRouter(mockApiModels);
        const openai = providers.find((p) => p.id === 'openai');
        const google = providers.find((p) => p.id === 'google');

        expect(openai.models[0].id).toBe('openai/gpt-6.2-astra-pro');
        expect(openai.models[0].name).toBe('GPT-6.2 Astra Pro');
        expect(openai.models[0].isNew).toBe(true);
        expect(openai.models[0].inputCostPer1M).toBe(8);
        expect(openai.models[0].outputCostPer1M).toBe(40);
        expect(openai.models.some((m) => m.id.includes(':batch'))).toBe(false);

        expect(google.models.some((m) => m.id.includes('nano-banana'))).toBe(false);
        expect(google.models[0].id).toBe('google/gemini-4-hydrogen');
    });

    test('ProviderComparison renders dynamically passed live providers', () => {
        const customProviders = [
            {
                id: 'openai',
                name: 'OpenAI',
                logo: '🤖',
                models: [
                    {
                        id: 'openai/gpt-99-live',
                        name: 'GPT-99 Live',
                        inputCostPer1M: 1.5,
                        outputCostPer1M: 6.0,
                        contextWindow: 2000000,
                        isNew: true,
                        description: 'Freshly discovered OpenRouter model',
                    },
                ],
            },
        ];

        render(
            <ProviderComparison
                providers={customProviders}
                pricingSyncInfo={{ source: 'openrouter-live', syncedAt: Date.now(), isSyncing: false }}
            />
        );

        expect(screen.getAllByText(/GPT-99 Live/i).length).toBeGreaterThan(0);
        expect(screen.getByText(/Live OpenRouter Sync/i)).toBeInTheDocument();
    });
});
