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

    // Layout: labels live in their own columns so small bars (e.g. 1.5% escalation) never collide with text.
    // viewBox is sized to the card (~620px) so SVG text renders at its true 12-13px, not scaled down.
    const labelRight = 220;   // right edge of the stage-name column
    const trackX = 234;       // funnel track start
    const trackW = 150;       // funnel track width
    const centerX = trackX + trackW / 2;
    const noteX = trackX + trackW + 14;
    const rowH = 48;
    const rowGap = 12;
    const wrap = (s, max = 30) => {
        const words = String(s).split(' ');
        const lines = [''];
        words.forEach((w) => {
            const cur = lines[lines.length - 1];
            if ((cur + ' ' + w).trim().length > max && cur) lines.push(w);
            else lines[lines.length - 1] = (cur + ' ' + w).trim();
        });
        return lines.slice(0, 3);
    };

    return (
        <Card className="animate-fadeIn">
            <Header>
                <ShieldCheck size={20} style={{ color: 'var(--accent-success)' }} />
                <div>
                    <h3>Cache &amp; Self-Healing Pipeline Funnel</h3>
                    <p>Stage-by-stage traffic resolution from semantic cache short-circuit to automated schema repair</p>
                </div>
            </Header>

            <SvgWrap>
                <svg viewBox="0 0 620 242" width="100%" role="img" aria-label="Cache and Self-Healing Pipeline Funnel">
                    {stages.map((st, idx) => {
                        const y = 10 + idx * (rowH + rowGap);
                        const w = Math.max(14, (st.pct / 100) * trackW);
                        const x = centerX - w / 2;
                        const label = st.name;

                        return (
                            <g key={st.name}>
                                <text x={labelRight} y={y + 20} textAnchor="end" fill="#F3F4F6" fontSize="12" fontWeight="700">
                                    {label}
                                </text>
                                <text x={labelRight} y={y + 38} textAnchor="end" fill="#C4B5FD" fontSize="12" fontWeight="600" style={{ fontVariantNumeric: 'tabular-nums' }}>
                                    {formatNumber(st.count)} reqs/mo
                                </text>

                                <rect x={trackX} y={y} width={trackW} height={rowH} rx="8" fill="#FFFFFF" fillOpacity="0.03" />
                                <rect
                                    x={x}
                                    y={y}
                                    width={w}
                                    height={rowH}
                                    rx="8"
                                    fill={st.color}
                                    fillOpacity="0.3"
                                    stroke={st.color}
                                    strokeWidth="1.5"
                                />

                                <text x={noteX} fill="#A7B3C6" fontSize="12" fontWeight="500">
                                    {wrap(st.note).map((line, li, arr) => (
                                        <tspan key={li} x={noteX} y={y + rowH / 2 + 4 + (li - (arr.length - 1) / 2) * 15}>{line}</tspan>
                                    ))}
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
