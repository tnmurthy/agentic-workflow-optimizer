import React from 'react';
import styled from 'styled-components';
import { ShieldCheck } from 'lucide-react';
import { formatNumber } from '../utils/calculations';

const Card = styled.div`
    background: var(--bg-card);
    border: 1px solid var(--glass-border);
    border-radius: var(--radius-lg);
    padding: var(--spacing-md);
    box-shadow: var(--shadow-md);
    margin-top: 0;
    height: 100%;
    display: flex;
    flex-direction: column;
`;

const Header = styled.div`
    display: flex;
    align-items: center;
    gap: 0.65rem;
    margin-bottom: var(--spacing-md);

    h3 {
        margin: 0;
        font-size: 1.15rem;
        color: var(--text-primary);
    }

    p {
        margin: 0.2rem 0 0 0;
        font-size: 0.85rem;
        color: var(--text-secondary);
    }
`;

const SvgWrap = styled.div`
    background: rgba(13, 11, 31, 0.45);
    border: 1px solid var(--glass-border);
    border-radius: var(--radius-md);
    padding: 0.5rem;
`;

/**
 * Pure-SVG Request Cache & Self-Healing Repair Funnel showing how incoming traffic
 * resolves across Two-Tier Cache, First-Pass Validation, Auto-Repair, and Human Escalation.
 */
const SelfHealingFunnel = ({
    monthlyRequests = 150000,
    cacheHitRate = 30,
    monoError = 14,
    agenticError = 1.5,
}) => {
    const incoming = Math.max(1, monthlyRequests);
    const cacheHits = Math.round(incoming * (cacheHitRate / 100));
    const llmEvaluated = Math.max(0, incoming - cacheHits);
    const schemaRepaired = Math.round(llmEvaluated * Math.max(0, (monoError - agenticError) / 100));
    const humanEscalated = Math.round(incoming * (agenticError / 100));
    const firstPassClean = Math.max(0, llmEvaluated - schemaRepaired - humanEscalated);

    const stages = [
        {
            name: '1. Incoming Requests',
            count: incoming,
            pct: 100,
            color: '#818CF8',
            note: '100% total traffic',
        },
        {
            name: '2. Live LLM Execution (Post-Cache)',
            count: llmEvaluated,
            pct: 100 - cacheHitRate,
            color: '#38BDF8',
            note: `${formatNumber(cacheHits)} served from cache (${cacheHitRate}%)`,
        },
        {
            name: '3. First-Pass Validated + Repaired',
            count: firstPassClean + schemaRepaired,
            pct: Math.max(10, 100 - cacheHitRate - agenticError),
            color: '#10B981',
            note: `${formatNumber(schemaRepaired)} faults auto-repaired by JSON guard`,
        },
        {
            name: '4. Residual Human QA Escalation',
            count: humanEscalated,
            pct: Math.max(4, agenticError),
            color: '#EF4444',
            note: `${agenticError}% residual vs ${monoError}% legacy monolithic`,
        },
    ];

    const centerX = 310;
    const maxBarW = 540;
    const rowH = 44;
    const rowGap = 16;

    return (
        <Card className="animate-fadeIn">
            <Header>
                <ShieldCheck size={22} style={{ color: 'var(--accent-success)' }} />
                <div>
                    <h3>Cache &amp; Self-Healing Pipeline Funnel</h3>
                    <p>Stage-by-stage traffic resolution from semantic cache short-circuit to automated schema repair</p>
                </div>
            </Header>

            <SvgWrap>
                <svg viewBox="0 0 820 264" width="100%" role="img" aria-label="Cache and Self-Healing Pipeline Funnel">
                    {stages.map((st, idx) => {
                        const y = 18 + idx * (rowH + rowGap);
                        const w = Math.max(24, (st.pct / 100) * maxBarW);
                        const x = centerX - w / 2;

                        return (
                            <g key={st.name}>
                                <rect
                                    x={x}
                                    y={y}
                                    width={w}
                                    height={rowH}
                                    rx="8"
                                    fill={st.color}
                                    fillOpacity="0.22"
                                    stroke={st.color}
                                    strokeWidth="1.5"
                                />
                                <text
                                    x={centerX}
                                    y={y + 18}
                                    textAnchor="middle"
                                    fill="#F3F4F6"
                                    fontSize="11.5"
                                    fontWeight="700"
                                >
                                    {st.name}
                                </text>
                                <text
                                    x={centerX}
                                    y={y + 34}
                                    textAnchor="middle"
                                    fill="#C4B5FD"
                                    fontSize="10.5"
                                    fontWeight="600"
                                >
                                    {formatNumber(st.count)} reqs/mo
                                </text>
                                <text
                                    x="598"
                                    y={y + 26}
                                    fill="#A7B3C6"
                                    fontSize="10.5"
                                    fontWeight="500"
                                >
                                    {st.note}
                                </text>
                            </g>
                        );
                    })}
                </svg>
            </SvgWrap>
        </Card>
    );
};

export default SelfHealingFunnel;
