// LLM Provider and Model definitions with baseline 2026 fallback pricing.
// Live models and pricing are synced automatically from OpenRouter at runtime.

export const llmProviders = [
    {
        id: 'openai',
        name: 'OpenAI',
        logo: '🤖',
        models: [
            {
                id: 'openai/gpt-6.2-astra-pro',
                name: 'GPT-6.2 Astra Pro',
                inputCostPer1M: 8.00,
                outputCostPer1M: 40.00,
                contextWindow: 1050000,
                isNew: true,
                description: 'Flagship OpenAI frontier model for complex multi-step reasoning'
            },
            {
                id: 'openai/gpt-6.2-astra',
                name: 'GPT-6.2 Astra',
                inputCostPer1M: 8.00,
                outputCostPer1M: 40.00,
                contextWindow: 1050000,
                isNew: true,
                description: 'High-capability general-purpose frontier model'
            },
            {
                id: 'openai/gpt-6.2-sol',
                name: 'GPT-6.2 Sol',
                inputCostPer1M: 2.00,
                outputCostPer1M: 10.00,
                contextWindow: 1050000,
                isNew: true,
                description: 'Balanced price-performance model for production agentic workflows'
            },
            {
                id: 'openai/gpt-6.1-terra',
                name: 'GPT-6.1 Terra',
                inputCostPer1M: 1.00,
                outputCostPer1M: 5.00,
                contextWindow: 1050000,
                isNew: false,
                description: 'Cost-efficient high-throughput model for routing and extraction'
            }
        ]
    },
    {
        id: 'anthropic',
        name: 'Anthropic',
        logo: '🔷',
        models: [
            {
                id: 'anthropic/claude-fable-5.2',
                name: 'Claude Fable 5.2',
                inputCostPer1M: 8.00,
                outputCostPer1M: 40.00,
                contextWindow: 1000000,
                isNew: true,
                description: 'Latest Anthropic flagship model for long-horizon reasoning and synthesis'
            },
            {
                id: 'anthropic/claude-mythos-5.2',
                name: 'Claude Mythos 5.2',
                inputCostPer1M: 8.00,
                outputCostPer1M: 40.00,
                contextWindow: 1000000,
                isNew: true,
                description: 'Deep analytical and enterprise coding flagship'
            },
            {
                id: 'anthropic/claude-haiku-5.5',
                name: 'Claude Haiku 5.5',
                inputCostPer1M: 0.10,
                outputCostPer1M: 0.50,
                contextWindow: 1000000,
                isNew: true,
                description: 'Ultra-fast utility model ideal for classification and sub-agent tasks'
            }
        ]
    },
    {
        id: 'google',
        name: 'Google',
        logo: '🔵',
        models: [
            {
                id: 'google/gemini-4-neon',
                name: 'Gemini 4 Neon',
                inputCostPer1M: 3.00,
                outputCostPer1M: 15.00,
                contextWindow: 1048576,
                isNew: true,
                description: 'High-precision multimodal reasoning with 1M+ context'
            },
            {
                id: 'google/gemini-4-hydrogen',
                name: 'Gemini 4 Hydrogen',
                inputCostPer1M: 1.50,
                outputCostPer1M: 7.50,
                contextWindow: 1048576,
                isNew: true,
                description: 'Fast balanced Gemini 4 model for high-volume orchestration'
            },
            {
                id: 'google/gemini-4-carbon',
                name: 'Gemini 4 Carbon',
                inputCostPer1M: 4.00,
                outputCostPer1M: 20.00,
                contextWindow: 1048576,
                isNew: true,
                description: 'Heavy-duty analytical Gemini 4 model for deep context tasks'
            }
        ]
    },
    {
        id: 'mistral',
        name: 'Mistral AI',
        logo: '🌊',
        models: [
            {
                id: 'mistralai/mistral-large-4-0',
                name: 'Mistral Large 4',
                inputCostPer1M: 0.70,
                outputCostPer1M: 2.10,
                contextWindow: 1048576,
                isNew: true,
                description: 'Latest Mistral flagship with 1M context and low token cost'
            },
            {
                id: 'mistralai/pixtral-large-2502',
                name: 'Pixtral Large 2502',
                inputCostPer1M: 2.00,
                outputCostPer1M: 6.00,
                contextWindow: 128000,
                isNew: false,
                description: 'Multimodal document and vision understanding model'
            }
        ]
    },
    {
        id: 'deepseek',
        name: 'DeepSeek',
        logo: '🐋',
        models: [
            {
                id: 'deepseek/deepseek-v4.1-flash-1017',
                name: 'DeepSeek V4.1 Flash',
                inputCostPer1M: 0.045,
                outputCostPer1M: 0.20,
                contextWindow: 1048576,
                isNew: true,
                description: 'Ultra-low-cost utility model for high-scale sub-agent pipelines'
            }
        ]
    }
];

export const getProvider = (providerId, providerList = llmProviders) => {
    return providerList.find(p => p.id === providerId);
};

export const getModel = (providerId, modelId, providerList = llmProviders) => {
    const provider = getProvider(providerId, providerList);
    return provider?.models.find(m => m.id === modelId);
};

export const getAllModels = (providerList = llmProviders) => {
    return providerList.flatMap(provider =>
        provider.models.map(model => ({
            ...model,
            providerId: provider.id,
            providerName: provider.name
        }))
    );
};
