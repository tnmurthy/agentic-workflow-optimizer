import React, { useMemo, useState } from 'react';
import styled from 'styled-components';
import { ScatterChart } from 'lucide-react';
import { agenticTotalTokens } from '../data/workflowData';
import { calculateCost, formatCurrency } from '../utils/calculations';

const Wrap = styled.div`
    margin-top: var(--spacing-xl);
    padding: var(--spacing-md);
    background: rgba(13, 11, 31, 0.45);
    border: 1px solid var(--glass-border);
    border-radius: var(--radius-md);
`;

const HeaderRow = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-bottom: 0.75rem;

    h3 {
        margin: 0;
        font-size: 1.08rem;
        display: flex;
        align-items: center;
        gap: 0.45rem;
    }

    p {
        margin: 0;
        font-size: 0.8rem;
        color: var(--text-secondary);
    }
`;

const Legend = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    font-size: 0.75rem;
    color: var(--text-secondary);
    margin-top: 0.5rem;

    span {
        display: inline-flex;
        align-items: center;
        gap: 0.3rem;
    }
`;

const PROVIDER_COLORS = {
    openai: '#10B981',
    anthropic: '#F59E0B',
    google: '#38BDF8',
    mistral: '#A78BFA',
    deepseek: '#EC4899',
    'x-ai': '#F97316',
    'meta-llama': '#6366F1',
};

/**
 * Pure-SVG Pareto Frontier Scatter Chart plotting synced LLM models by
 * Agentic Cost per 1K requests (log-scaled X) vs Context Window (Y).
 */
const ModelParetoChart = ({ providers = [], selectedModelId = '', onSelectPoint }) => {
    const [hoveredId, setHoveredId] = useState(null);

    const points = useMemo(() => {
        const list = [];
        providers.forEach((p) => {
            (p.models || []).forEach((m) => {
                const blendedPer1K = ((m.inputCostPer1M + m.outputCostPer1M) / 2) / 1000;
                const cost1KRequests = calculateCost(agenticTotalTokens * 1000, blendedPer1K);
                list.push({
                    id: m.id,
                    providerId: p.id,
                    providerName: p.name,
                    name: m.name,
                    cost1KRequests,
                    blendedPer1K,
                    contextK: Math.round((m.contextWindow || 128000) / 1000),
                    isNew: Boolean(m.isNew),
                    color: PROVIDER_COLORS[p.id] || '#818CF8',
                });
            });
        });
        return list;
    }, [providers]);

    const { laidOut, xTicks, yTicks, paretoPath } = useMemo(() => {
        const left = 64;
        const right = 785;
        const top = 28;
        const bottom = 264;

        const logs = points.map((pt) => Math.log10(Math.max(pt.cost1KRequests, 0.05)));
        const minLog = logs.length ? Math.floor(Math.min(...logs) * 2) / 2 : -1;
        const maxLog = logs.length ? Math.ceil(Math.max(...logs) * 2) / 2 : 2;
        const logSpan = Math.max(0.5, maxLog - minLog);

        const maxCtx = Math.max(256, ...points.map((pt) => pt.contextK));
        const toX = (cost) => {
            const lv = Math.log10(Math.max(cost, 0.05));
            return left + ((lv - minLog) / logSpan) * (right - left);
        };
        const toY = (ctxK) => bottom - (ctxK / maxCtx) * (bottom - top);

        const positioned = points.map((pt) => ({
            ...pt,
            x: toX(pt.cost1KRequests),
            y: toY(pt.contextK),
        }));

        // Compute upper-left Pareto frontier (lowest cost for given or larger context)
        const byCostAsc = [...positioned].sort((a, b) => a.cost1KRequests - b.cost1KRequests);
        const frontier = [];
        let bestCtx = -1;
        byCostAsc.forEach((pt) => {
            if (pt.contextK > bestCtx) {
                frontier.push(pt);
                bestCtx = pt.contextK;
            }
        });
        const path = frontier.length > 1
            ? frontier.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`).join(' ')
            : '';

        const xTickVals = [0.1, 0.5, 1, 5, 10, 25, 50].filter(
            (v) => Math.log10(v) >= minLog - 0.1 && Math.log10(v) <= maxLog + 0.1
        );
        const yTickVals = [128, 512, 1024, Math.round(maxCtx)];

        return {
            laidOut: positioned,
            xTicks: xTickVals.map((v) => ({ v, x: toX(v) })),
            yTicks: [...new Set(yTickVals)].map((v) => ({ v, y: toY(v) })),
            paretoPath: path,
        };
    }, [points]);

    const active = laidOut.find((pt) => pt.id === hoveredId) || laidOut.find((pt) => pt.id === selectedModelId);

    return (
        <Wrap>
            <HeaderRow>
                <div>
                    <h3>
                        <ScatterChart size={18} style={{ color: 'var(--accent-primary)' }} />
                        Live Model Cost vs. Context Pareto Frontier
                    </h3>
                    <p>Top-left models offer maximum context window at lowest agentic cost per 1,000 requests</p>
                </div>
                {active && (
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-primary)', fontWeight: 600 }}>
                        {active.providerName} · {active.name}: {formatCurrency(active.cost1KRequests)}/1K reqs · {active.contextK.toLocaleString()}K ctx
                    </div>
                )}
            </HeaderRow>

            <svg viewBox="0 0 820 306" width="100%" role="img" aria-label="Model Cost vs Context Pareto Frontier">
                {/* Gridlines */}
                {yTicks.map((t) => (
                    <g key={`y-${t.v}`}>
                        <line x1="64" y1={t.y} x2="785" y2={t.y} stroke="rgba(167,179,198,0.14)" strokeDasharray="3 3" />
                        <text x="56" y={t.y + 4} textAnchor="end" fill="#A7B3C6" fontSize="10">
                            {t.v >= 1000 ? `${(t.v / 1000).toFixed(1)}M` : `${t.v}K`}
                        </text>
                    </g>
                ))}
                {xTicks.map((t) => (
                    <g key={`x-${t.v}`}>
                        <line x1={t.x} y1="28" x2={t.x} y2="264" stroke="rgba(167,179,198,0.14)" strokeDasharray="3 3" />
                        <text x={t.x} y="282" textAnchor="middle" fill="#A7B3C6" fontSize="10">
                            ${t.v}
                        </text>
                    </g>
                ))}

                {/* Axes labels */}
                <text x="424" y="299" textAnchor="middle" fill="#A7B3C6" fontSize="10.5" fontWeight="600">
                    Agentic Cost per 1,000 Requests (Log Scale)
                </text>

                {/* Pareto frontier line */}
                {paretoPath && (
                    <path
                        d={paretoPath}
                        fill="none"
                        stroke="#10B981"
                        strokeWidth="1.8"
                        strokeDasharray="5 4"
                        opacity="0.7"
                    />
                )}

                {/* Scatter points */}
                {laidOut.map((pt) => {
                    const isSelected = pt.id === selectedModelId;
                    const isHovered = pt.id === hoveredId;
                    return (
                        <g
                            key={pt.id}
                            style={{ cursor: 'pointer' }}
                            onMouseEnter={() => setHoveredId(pt.id)}
                            onMouseLeave={() => setHoveredId(null)}
                            onClick={() => onSelectPoint && onSelectPoint(pt)}
                        >
                            <circle
                                cx={pt.x}
                                cy={pt.y}
                                r={isSelected || isHovered ? 7.5 : pt.isNew ? 6 : 4.8}
                                fill={pt.color}
                                stroke={isSelected || isHovered ? '#FFFFFF' : 'rgba(7,6,20,0.9)'}
                                strokeWidth={isSelected || isHovered ? 2 : 1}
                                opacity={hoveredId && !isHovered ? 0.45 : 0.92}
                            />
                            {(isSelected || isHovered) && (
                                <text
                                    x={pt.x + 10}
                                    y={pt.y + 3}
                                    fill="#F3F4F6"
                                    fontSize="10.5"
                                    fontWeight="700"
                                    style={{
                                        paintOrder: 'stroke',
                                        stroke: 'rgba(7, 6, 20, 0.92)',
                                        strokeWidth: '3.5px',
                                    }}
                                >
                                    {pt.name}
                                </text>
                            )}
                        </g>
                    );
                })}
            </svg>

            <Legend>
                {providers.map((p) => (
                    <span key={p.id}>
                        <i style={{ width: 9, height: 9, borderRadius: '50%', background: PROVIDER_COLORS[p.id] || '#818CF8', display: 'inline-block' }} />
                        {p.name}
                    </span>
                ))}
                <span style={{ marginLeft: 'auto', color: '#34D399' }}>--- Pareto Efficiency Frontier</span>
            </Legend>
        </Wrap>
    );
};

export default ModelParetoChart;
