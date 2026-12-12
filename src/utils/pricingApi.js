import { llmProviders as staticFallbackProviders } from '../data/llmProviders';

const CACHE_KEY = 'token_optimizer_pricing_data_v2';
const CACHE_TTL = 6 * 60 * 60 * 1000; // 6 hours in milliseconds

const PROVIDER_META = {
    openai: { id: 'openai', name: 'OpenAI', logo: '🤖', prefix: 'openai/' },
    anthropic: { id: 'anthropic', name: 'Anthropic', logo: '🔷', prefix: 'anthropic/' },
    google: { id: 'google', name: 'Google', logo: '🔵', prefix: 'google/' },
    mistralai: { id: 'mistral', name: 'Mistral AI', logo: '🌊', prefix: 'mistralai/' },
    deepseek: { id: 'deepseek', name: 'DeepSeek', logo: '🐋', prefix: 'deepseek/' },
    'x-ai': { id: 'x-ai', name: 'xAI', logo: '⚡', prefix: 'x-ai/' },
    'meta-llama': { id: 'meta-llama', name: 'Meta Llama', logo: '🦙', prefix: 'meta-llama/' },
};

const MAX_MODELS_PER_PROVIDER = 8;

const cleanDisplayName = (rawName, modelId) => {
    if (!rawName) return modelId.split('/')[1] || modelId;
    return rawName.replace(/^(OpenAI|Anthropic|Google|Mistral|DeepSeek|xAI|Meta):\s*/i, '').trim();
};

const isEligibleTextModel = (apiModel) => {
    if (!apiModel || !apiModel.id || apiModel.id.includes(':')) return false;

    const outputMods = apiModel.architecture?.output_modalities;
    if (Array.isArray(outputMods) && outputMods.length > 0) {
        const hasText = outputMods.includes('text');
        const generatesMedia = outputMods.some((m) => m === 'image' || m === 'video' || m === 'audio');
        if (!hasText || generatesMedia) return false;
    }

    const promptCost = parseFloat(apiModel.pricing?.prompt);
    const completionCost = parseFloat(apiModel.pricing?.completion);
    if (Number.isNaN(promptCost) || Number.isNaN(completionCost)) return false;
    if (promptCost < 0 || completionCost < 0) return false;

    return true;
};

/**
 * Transforms live OpenRouter /api/v1/models payload into grouped provider objects,
 * discovering newly released models automatically sorted newest-first.
 */
export const buildProvidersFromOpenRouter = (openRouterModels = []) => {
    const grouped = new Map();
    Object.values(PROVIDER_META).forEach((meta) => {
        grouped.set(meta.id, { ...meta, models: [] });
    });

    const sixtyDaysAgoSec = Math.floor(Date.now() / 1000) - 60 * 24 * 60 * 60;

    openRouterModels.forEach((apiModel) => {
        if (!isEligibleTextModel(apiModel)) return;
        const [rawOrg] = apiModel.id.split('/');
        const meta = PROVIDER_META[rawOrg];
        if (!meta) return;

        const inputCostPer1M = parseFloat((parseFloat(apiModel.pricing.prompt) * 1_000_000).toFixed(4));
        const outputCostPer1M = parseFloat((parseFloat(apiModel.pricing.completion) * 1_000_000).toFixed(4));
        const created = Number(apiModel.created) || 0;

        const rawDesc = (apiModel.description || '').split('\n')[0].trim();
        const shortDesc =
            rawDesc.length > 110
                ? `${rawDesc.slice(0, 107).trim()}...`
                : rawDesc || `Live synced ${meta.name} model via OpenRouter`;

        grouped.get(meta.id).models.push({
            id: apiModel.id,
            name: cleanDisplayName(apiModel.name, apiModel.id),
            inputCostPer1M,
            outputCostPer1M,
            contextWindow: apiModel.context_length || 128000,
            created,
            isNew: created >= sixtyDaysAgoSec,
            description: shortDesc,
        });
    });

    const result = [];
    grouped.forEach((provider) => {
        if (provider.models.length === 0) {
            const fallback = staticFallbackProviders.find((p) => p.id === provider.id);
            if (fallback) result.push(fallback);
            return;
        }

        const sorted = provider.models
            .sort((a, b) => (b.created || 0) - (a.created || 0))
            .slice(0, MAX_MODELS_PER_PROVIDER);

        result.push({
            id: provider.id,
            name: provider.name,
            logo: provider.logo,
            models: sorted,
        });
    });

    return result.length > 0 ? result : staticFallbackProviders;
};

/**
 * Loads live model catalog & pricing from OpenRouter (with 6h cache and forceRefresh option).
 * Returns { providers, syncedAt, source }.
 */
export const fetchLatestPricing = async ({ forceRefresh = false } = {}) => {
    if (!forceRefresh) {
        try {
            const cached = localStorage.getItem(CACHE_KEY);
            if (cached) {
                const parsed = JSON.parse(cached);
                if (
                    parsed &&
                    Array.isArray(parsed.data) &&
                    parsed.data.length > 0 &&
                    Date.now() - parsed.timestamp < CACHE_TTL
                ) {
                    return {
                        providers: parsed.data,
                        syncedAt: parsed.timestamp,
                        source: 'openrouter-cache',
                    };
                }
            }
        } catch {
            // Ignore storage access failures in headless/restricted environments
        }
    }

    try {
        const response = await fetch('https://openrouter.ai/api/v1/models');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const json = await response.json();
        const providers = buildProvidersFromOpenRouter(json?.data || []);
        const now = Date.now();

        try {
            localStorage.setItem(
                CACHE_KEY,
                JSON.stringify({
                    timestamp: now,
                    data: providers,
                })
            );
        } catch {
            // Ignore localStorage quota/availability errors
        }

        return {
            providers,
            syncedAt: now,
            source: 'openrouter-live',
        };
    } catch {
        return {
            providers: staticFallbackProviders,
            syncedAt: null,
            source: 'fallback',
        };
    }
};
