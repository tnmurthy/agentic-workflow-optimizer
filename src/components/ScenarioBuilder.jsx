import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { Settings, Plus, Trash2, Save, RotateCcw, Sparkles, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { agents as defaultAgents, monolithicTokens } from '../data/workflowData';
import { formatNumber } from '../utils/calculations';

const PALETTE = ['#6366f1', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#14b8a6', '#f97316'];

const TEMPLATES = [
    {
        id: 'lean',
        label: 'Lean 3-Agent (450 tok)',
        name: 'Lean 3-Agent Router',
        agents: [
            { id: 1, name: 'Classifier Agent', tokens: 100, role: 'Intent Routing', color: '#10b981' },
            { id: 2, name: 'Extractor Agent', tokens: 200, role: 'Context Extraction', color: '#6366f1' },
            { id: 3, name: 'Output Agent', tokens: 150, role: 'Formatted Response', color: '#8b5cf6' },
        ],
    },
    {
        id: 'standard',
        label: '5-Agent Standard (850 tok)',
        name: '5-Agent Standard Pipeline',
        agents: defaultAgents.map((a) => ({ ...a })),
    },
    {
        id: 'rag_guard',
        label: 'RAG + Guard (1,100 tok)',
        name: 'Enterprise RAG + Schema Guard',
        agents: [
            { id: 1, name: 'Retriever Agent', tokens: 400, role: 'Vector Lookup', color: '#6366f1' },
            { id: 2, name: 'Reranker Agent', tokens: 200, role: 'Relevance Filter', color: '#38bdf8' },
            { id: 3, name: 'Synthesizer Agent', tokens: 250, role: 'Draft Generation', color: '#8b5cf6' },
            { id: 4, name: 'Schema Validator', tokens: 150, role: 'JSON Auto-Repair', color: '#10b981' },
            { id: 5, name: 'Final Output', tokens: 100, role: 'Delivery', color: '#f59e0b' },
        ],
    },
];

const STORAGE_KEY = 'agentic-scenarios';

const PillRow = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    margin-bottom: 0.6rem;
`;

const PillBtn = styled.button`
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    padding: 0.28rem 0.6rem;
    font-size: 0.72rem;
    font-weight: 700;
    border-radius: var(--radius-sm);
    border: 1px solid ${({ $active }) => ($active ? 'var(--accent-primary)' : 'var(--glass-border)')};
    background: ${({ $active }) => ($active ? 'rgba(129, 140, 248, 0.2)' : 'var(--bg-tertiary)')};
    color: ${({ $active }) => ($active ? '#fff' : 'var(--text-secondary)')};
    cursor: pointer;
    transition: all var(--transition-base);

    &:hover {
        border-color: var(--accent-primary);
        color: #fff;
    }
`;

const KpiStrip = styled.div`
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 0.45rem;
    margin-bottom: 0.6rem;
`;

const MiniStat = styled.div`
    background: ${({ $bg }) => $bg || 'var(--bg-tertiary)'};
    border: 1px solid var(--glass-border);
    border-radius: var(--radius-sm);
    padding: 0.4rem 0.5rem;
    text-align: center;

    .label {
        font-size: 0.68rem;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: ${({ $labelColor }) => $labelColor || 'var(--text-secondary)'};
        font-weight: 700;
    }

    .val {
        font-size: 1.15rem;
        font-weight: 800;
        color: ${({ $valColor }) => $valColor || 'var(--text-primary)'};
        font-variant-numeric: tabular-nums;
        line-height: 1.15;
    }
`;

const AgentTable = styled.div`
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    max-height: 235px;
    overflow-y: auto;
    padding-right: 0.15rem;
`;

const AgentRow = styled.div`
    display: grid;
    grid-template-columns: 14px minmax(105px, 1.1fr) minmax(95px, 1fr) minmax(110px, 1.2fr) 28px;
    align-items: center;
    gap: 0.4rem;
    padding: 0.32rem 0.45rem;
    background: rgba(13, 11, 31, 0.45);
    border: 1px solid var(--glass-border);
    border-radius: var(--radius-sm);

    @media (max-width: 640px) {
        grid-template-columns: 14px 1fr 1fr;
    }
`;

const InlineInput = styled.input`
    width: 100%;
    padding: 0.25rem 0.4rem;
    font-size: 0.75rem;
    background: var(--bg-secondary);
    border: 1px solid var(--glass-border);
    border-radius: 4px;
    color: var(--text-primary);

    &:focus {
        outline: none;
        border-color: var(--accent-primary);
    }
`;

const ColorDot = styled.button`
    width: 12px;
    height: 12px;
    border-radius: 50%;
    border: 1px solid rgba(255, 255, 255, 0.45);
    background: ${({ $color }) => $color};
    cursor: pointer;
    padding: 0;
`;

const ScenarioBuilder = ({ onApplyScenario }) => {
    const [scenarioName, setScenarioName] = useState('5-Agent Standard Pipeline');
    const [activeTemplateId, setActiveTemplateId] = useState('standard');
    const [agents, setAgents] = useState(() => defaultAgents.map((a) => ({ ...a })));
    const [nextId, setNextId] = useState(6);
    const [savedList, setSavedList] = useState([]);

    useEffect(() => {
        try {
            const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
            if (Array.isArray(raw)) setSavedList(raw);
        } catch {
            // Ignore restricted storage environments
        }
    }, []);

    const totalTokens = agents.reduce((sum, a) => sum + Number(a.tokens || 0), 0);
    const reduction = ((monolithicTokens - totalTokens) / monolithicTokens) * 100;

    const applyTemplate = (tpl) => {
        setActiveTemplateId(tpl.id);
        setScenarioName(tpl.name);
        setAgents(tpl.agents.map((a) => ({ ...a })));
        setNextId(tpl.agents.length + 1);
    };

    const addAgent = () => {
        const newAgent = {
            id: nextId,
            name: `Agent ${nextId}`,
            tokens: 100,
            role: 'Custom Stage',
            color: PALETTE[nextId % PALETTE.length],
        };
        setActiveTemplateId('custom');
        setAgents([...agents, newAgent]);
        setNextId(nextId + 1);
    };

    const updateAgent = (id, field, value) => {
        setActiveTemplateId('custom');
        setAgents(agents.map((a) => (a.id === id ? { ...a, [field]: value } : a)));
    };

    const cycleColor = (id, currentColor) => {
        const idx = PALETTE.indexOf(currentColor);
        const nextColor = PALETTE[(idx + 1) % PALETTE.length];
        updateAgent(id, 'color', nextColor);
    };

    const deleteAgent = (id) => {
        if (agents.length <= 1) {
            toast.error('Keep at least 1 agent in the pipeline.');
            return;
        }
        setActiveTemplateId('custom');
        setAgents(agents.filter((a) => a.id !== id));
    };

    const resetToDefault = () => {
        applyTemplate(TEMPLATES[1]);
        toast.success('Reset to 5-Agent Standard Pipeline');
    };

    const saveScenario = () => {
        const trimmed = scenarioName.trim() || 'Custom Workflow';
        const entry = {
            name: trimmed,
            agents: agents.map((a) => ({ ...a })),
            createdAt: new Date().toISOString(),
        };
        const updated = [entry, ...savedList.filter((s) => s.name !== trimmed)].slice(0, 6);
        setSavedList(updated);
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        } catch {
            // Non-blocking in restricted environments
        }
        toast.success(`Saved "${trimmed}" (${formatNumber(totalTokens)} tokens)`);
    };

    const loadSaved = (entry) => {
        setScenarioName(entry.name);
        setAgents((entry.agents || []).map((a, idx) => ({ ...a, id: a.id || idx + 1 })));
        setNextId((entry.agents?.length || 1) + 1);
        setActiveTemplateId('custom');
        toast.success(`Loaded "${entry.name}"`);
    };

    const removeSaved = (e, name) => {
        e.stopPropagation();
        const updated = savedList.filter((s) => s.name !== name);
        setSavedList(updated);
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        } catch {
            // Non-blocking
        }
    };

    return (
        <div className="card animate-fadeIn">
            <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <div className="flex items-center gap-sm">
                    <Settings size={18} style={{ color: 'var(--accent-primary)' }} />
                    <div>
                        <h2>Scenario Builder</h2>
                        <p>Compact pipeline templates &amp; custom token budgets</p>
                    </div>
                </div>
                {onApplyScenario && (
                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => onApplyScenario(agents, scenarioName)}
                        style={{ padding: '0.35rem 0.7rem', fontSize: '0.75rem', gap: '0.3rem' }}
                    >
                        <Sparkles size={13} />
                        Sync to Sankey
                    </button>
                )}
            </div>

            <div className="card-body">
                {/* 1-Click Pipeline Templates */}
                <PillRow aria-label="Pipeline templates">
                    {TEMPLATES.map((tpl) => (
                        <PillBtn
                            key={tpl.id}
                            type="button"
                            $active={activeTemplateId === tpl.id}
                            onClick={() => applyTemplate(tpl)}
                        >
                            {tpl.label}
                        </PillBtn>
                    ))}
                </PillRow>

                {/* Scenario Name + Add Agent row */}
                <div style={{ display: 'flex', gap: '0.45rem', marginBottom: '0.55rem' }}>
                    <InlineInput
                        type="text"
                        aria-label="Scenario Name"
                        value={scenarioName}
                        onChange={(e) => setScenarioName(e.target.value)}
                        placeholder="Scenario name..."
                        style={{ flex: 1, padding: '0.35rem 0.55rem', fontSize: '0.78rem' }}
                    />
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={addAgent}
                        style={{ padding: '0.35rem 0.65rem', fontSize: '0.74rem', gap: '0.25rem' }}
                    >
                        <Plus size={13} />
                        Add Agent
                    </button>
                </div>

                {/* Compact 3-Tile Metrics */}
                <KpiStrip>
                    <MiniStat>
                        <div className="label">Agents</div>
                        <div className="val" style={{ color: 'var(--accent-primary)' }}>{agents.length}</div>
                    </MiniStat>
                    <MiniStat>
                        <div className="label">Total Tokens</div>
                        <div className="val" style={{ color: 'var(--accent-success)' }}>{formatNumber(totalTokens)}</div>
                    </MiniStat>
                    <MiniStat
                        $bg={reduction > 0 ? 'var(--gradient-success)' : 'rgba(239, 68, 68, 0.2)'}
                        $labelColor={reduction > 0 ? 'rgba(255,255,255,0.9)' : 'var(--text-secondary)'}
                        $valColor={reduction > 0 ? '#ffffff' : 'var(--accent-danger)'}
                    >
                        <div className="label">vs Monolithic</div>
                        <div className="val">
                            {reduction >= 0 ? '-' : '+'}{Math.abs(reduction).toFixed(1)}%
                        </div>
                    </MiniStat>
                </KpiStrip>

                {/* Compact 1-Line Agent Rows */}
                <AgentTable>
                    {agents.map((agent) => (
                        <AgentRow key={agent.id}>
                            <ColorDot
                                type="button"
                                $color={agent.color}
                                onClick={() => cycleColor(agent.id, agent.color)}
                                title="Cycle stage color"
                                aria-label={`Cycle color for ${agent.name}`}
                            />
                            <InlineInput
                                type="text"
                                aria-label={`Agent name ${agent.id}`}
                                value={agent.name}
                                onChange={(e) => updateAgent(agent.id, 'name', e.target.value)}
                                placeholder="Agent name"
                            />
                            <InlineInput
                                type="text"
                                aria-label={`Agent role ${agent.id}`}
                                value={agent.role}
                                onChange={(e) => updateAgent(agent.id, 'role', e.target.value)}
                                placeholder="Role"
                            />
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                <input
                                    type="range"
                                    aria-label={`Tokens for ${agent.name}`}
                                    min="10"
                                    max="600"
                                    step="10"
                                    value={agent.tokens}
                                    onChange={(e) => updateAgent(agent.id, 'tokens', parseInt(e.target.value, 10) || 10)}
                                    style={{ flex: 1, accentColor: agent.color, cursor: 'pointer' }}
                                />
                                <span style={{ fontSize: '0.74rem', fontWeight: 700, minWidth: '42px', textAlign: 'right', fontVariantNumeric: 'tabular-nums', color: 'var(--text-primary)' }}>
                                    {agent.tokens}t
                                </span>
                            </div>
                            <button
                                type="button"
                                onClick={() => deleteAgent(agent.id)}
                                aria-label={`Delete ${agent.name}`}
                                style={{
                                    background: 'rgba(239, 68, 68, 0.14)',
                                    border: '1px solid rgba(239, 68, 68, 0.35)',
                                    borderRadius: '4px',
                                    padding: '0.25rem',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer',
                                }}
                            >
                                <Trash2 size={13} style={{ color: 'var(--accent-danger)' }} />
                            </button>
                        </AgentRow>
                    ))}
                </AgentTable>

                {/* Save / Reset & Saved Pills */}
                <div style={{ display: 'flex', gap: '0.45rem', marginTop: '0.6rem', alignItems: 'center', flexWrap: 'wrap' }}>
                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={saveScenario}
                        style={{ padding: '0.38rem 0.75rem', fontSize: '0.76rem', gap: '0.3rem' }}
                    >
                        <Save size={13} />
                        Save Scenario
                    </button>
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={resetToDefault}
                        style={{ padding: '0.38rem 0.75rem', fontSize: '0.76rem', gap: '0.3rem' }}
                    >
                        <RotateCcw size={13} />
                        Reset
                    </button>

                    {savedList.length > 0 && (
                        <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap', marginLeft: 'auto' }}>
                            {savedList.map((s) => (
                                <PillBtn
                                    key={s.name}
                                    type="button"
                                    onClick={() => loadSaved(s)}
                                    title={`Load ${s.name}`}
                                >
                                    {s.name}
                                    <X
                                        size={11}
                                        onClick={(e) => removeSaved(e, s.name)}
                                        aria-label={`Remove ${s.name}`}
                                    />
                                </PillBtn>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ScenarioBuilder;
