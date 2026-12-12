import React, { useState } from 'react';
import styled from 'styled-components';
import { RefreshCw } from 'lucide-react';
import { monolithicTokens, agenticTotalTokens } from '../data/workflowData';
import {
    calculateCostWithEngine,
    calculateLaborSavings,
    calculateOpEx,
    formatCurrency,
    formatNumber,
} from '../utils/calculations';

const Card = styled.div`
    background: var(--bg-card);
    border: 1px solid var(--glass-border);
    border-radius: var(--radius-lg);
    padding: var(--spacing-md);
    box-shadow: var(--shadow-md);
    display: flex;
    flex-direction: column;
    height: 100%;
`;

const Header = styled.div`
    display: flex;
    align-items: center;
    gap: 0.6rem;
    margin-bottom: var(--spacing-sm);

    h3 {
        margin: 0;
        font-size: 1rem;
        font-weight: 700;
        color: var(--text-primary);
    }

    p {
        margin: 0.15rem 0 0 0;
        font-size: 0.78rem;
        color: var(--text-secondary);
    }
`;

const SvgWrap = styled.div`
    position: relative;
    background: rgba(13, 11, 31, 0.45);
    border: 1px solid var(--glass-border);
    border-radius: var(--radius-md);
    padding: 0.4rem;
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;

    svg {
        width: 100%;
        max-height: 295px;
    }
`;

const DetailBanner = styled.div`
    margin-top: var(--spacing-sm);
    padding: 0.55rem 0.75rem;
    border-radius: var(--radius-sm);
    background: rgba(129, 140, 248, 0.08);
    border-left: 3px solid var(--accent-primary);
    font-size: 0.78rem;
    color: var(--text-secondary);

    strong {
        color: var(--text-primary);
    }
`;

/**
 * Pure-SVG 5-stage Agentic Value Flywheel driven by live ROI levers.
 */
const AgenticFlywheel = ({
    pricePerThousand = 0.002,
    monthlyRequests = 150000,
    laborRate = 55,
    auditTime = 12,
    monoError = 14,
    agenticError = 1.5,
    implCost = 60000,
    cacheHitRate = 30,
    frontierMix = 40,
    contractDiscount = 15,
    maintenancePercent = 15,
}) => {
    const [activeIdx, setActiveIdx] = useState(0);

    const monoTokenCost = calculateCostWithEngine(monolithicTokens, pricePerThousand, 0, contractDiscount);
    const utilityPrice = pricePerThousand / 8;
    const blendedPrice = (frontierMix / 100) * pricePerThousand + (1 - frontierMix / 100) * utilityPrice;
    const agenticTokenCost = calculateCostWithEngine(agenticTotalTokens, blendedPrice, cacheHitRate, contractDiscount);
    const annualTokenSavings = (monoTokenCost - agenticTokenCost) * monthlyRequests * 12;

    const laborObj = calculateLaborSavings(monthlyRequests, monoError, agenticError, auditTime, laborRate);
    const annualOpEx = calculateOpEx(implCost, maintenancePercent) * 12;
    const annualNetSavings = annualTokenSavings + laborObj.monthlySavings * 12 - annualOpEx;
    const compressionPct = (((monolithicTokens - agenticTotalTokens) / monolithicTokens) * 100).toFixed(0);

    const stages = [
        {
            title: '1. Chunk & Route',
            metric: `${compressionPct}% fewer tokens`,
            detail: `Splits ${formatNumber(monolithicTokens)} monolithic tokens into ${formatNumber(agenticTotalTokens)} scoped agent tokens (${100 - frontierMix}% utility tier).`,
            color: '#818CF8',
        },
        {
            title: '2. Semantic Cache',
            metric: `${cacheHitRate}% cache hits`,
            detail: `Two-tier memory + localStorage cache short-circuits ${cacheHitRate}% of repeat sub-steps at zero LLM cost.`,
            color: '#38BDF8',
        },
        {
            title: '3. Schema Guard',
            metric: `${agenticError}% error rate`,
            detail: `Auto-repairing schema validators slash output faults from ${monoError}% down to ${agenticError}% before escalation.`,
            color: '#A78BFA',
        },
        {
            title: '4. Labor Reclaimed',
            metric: `${formatNumber(Math.round(laborObj.hoursSaved * 12))} hrs/yr`,
            detail: `Eliminates ${formatNumber(laborObj.errorsAvoided * 12)} manual audits/yr, reclaiming ${formatCurrency(laborObj.monthlySavings * 12)}/yr in capacity.`,
            color: '#10B981',
        },
        {
            title: '5. Compound ROI',
            metric: `${formatCurrency(annualNetSavings)}/yr`,
            detail: `Net annual surplus funds migration of the next 3–5 enterprise workflows with sub-linear cost growth.`,
            color: '#F59E0B',
        },
    ];

    const cx = 210;
    const cy = 165;
    const radius = 104;

    const nodePositions = stages.map((stage, i) => {
        const angle = (-Math.PI / 2) + (i * 2 * Math.PI) / stages.length;
        return {
            ...stage,
            index: i,
            x: cx + radius * Math.cos(angle),
            y: cy + radius * Math.sin(angle),
        };
    });

    const arcPaths = nodePositions.map((curr, i) => {
        const next = nodePositions[(i + 1) % nodePositions.length];
        const a1 = Math.atan2(curr.y - cy, curr.x - cx) + 0.34;
        const a2 = Math.atan2(next.y - cy, next.x - cx) - 0.34;
        const x1 = cx + radius * Math.cos(a1);
        const y1 = cy + radius * Math.sin(a1);
        const x2 = cx + radius * Math.cos(a2);
        const y2 = cy + radius * Math.sin(a2);
        return {
            id: `arc-${i}`,
            d: `M ${x1} ${y1} A ${radius} ${radius} 0 0 1 ${x2} ${y2}`,
            color: curr.color,
        };
    });

    const selected = stages[activeIdx] || stages[0];

    return (
        <Card className="animate-fadeIn">
            <Header>
                <RefreshCw size={20} style={{ color: 'var(--accent-primary)' }} />
                <div>
                    <h3>Agentic Value Flywheel</h3>
                    <p>Compounding efficiency loop — hover or click any stage</p>
                </div>
            </Header>

            <SvgWrap>
                <svg viewBox="0 0 420 330" width="100%" role="img" aria-label="Agentic Value Flywheel diagram">
                    <defs>
                        <marker id="flywheel-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                            <path d="M 0 1 L 8 5 L 0 9 z" fill="#A78BFA" />
                        </marker>
                    </defs>

                    {/* Subtle inner orbit */}
                    <circle
                        cx={cx}
                        cy={cy}
                        r={radius}
                        fill="none"
                        stroke="rgba(129, 140, 248, 0.14)"
                        strokeWidth="1.5"
                        strokeDasharray="4 4"
                    />

                    {/* Curved directional flywheel connectors */}
                    {arcPaths.map((arc, idx) => (
                        <path
                            key={arc.id}
                            d={arc.d}
                            fill="none"
                            stroke={activeIdx === idx ? arc.color : 'rgba(167, 139, 250, 0.55)'}
                            strokeWidth={activeIdx === idx ? 3.2 : 2.2}
                            markerEnd="url(#flywheel-arrow)"
                        />
                    ))}

                    {/* Center flywheel core */}
                    <circle
                        cx={cx}
                        cy={cy}
                        r="48"
                        fill="rgba(22, 19, 48, 0.92)"
                        stroke="rgba(129, 140, 248, 0.45)"
                        strokeWidth="1.5"
                    />
                    <text x={cx} y={cy - 10} textAnchor="middle" fill="#A7B3C6" fontSize="11" fontWeight="700">
                        NET VALUE
                    </text>
                    <text x={cx} y={cy + 9} textAnchor="middle" fill="#10B981" fontSize="14" fontWeight="800">
                        {formatCurrency(annualNetSavings)}
                    </text>
                    <text x={cx} y={cy + 25} textAnchor="middle" fill="#A7B3C6" fontSize="11">
                        per year
                    </text>

                    {/* 5 Flywheel nodes */}
                    {nodePositions.map((node) => {
                        const isActive = activeIdx === node.index;
                        return (
                            <g
                                key={node.title}
                                style={{ cursor: 'pointer' }}
                                onMouseEnter={() => setActiveIdx(node.index)}
                                onClick={() => setActiveIdx(node.index)}
                            >
                                <rect
                                    x={node.x - 62}
                                    y={node.y - 24}
                                    width="124"
                                    height="48"
                                    rx="10"
                                    fill={isActive ? 'rgba(30, 27, 66, 0.98)' : 'rgba(18, 16, 38, 0.92)'}
                                    stroke={node.color}
                                    strokeWidth={isActive ? 2.2 : 1.2}
                                />
                                <text
                                    x={node.x}
                                    y={node.y - 4}
                                    textAnchor="middle"
                                    fill="#F3F4F6"
                                    fontSize="11.5"
                                    fontWeight="700"
                                >
                                    {node.title}
                                </text>
                                <text
                                    x={node.x}
                                    y={node.y + 13}
                                    textAnchor="middle"
                                    fill={node.color}
                                    fontSize="11.5"
                                    fontWeight="800"
                                >
                                    {node.metric}
                                </text>
                            </g>
                        );
                    })}
                </svg>
            </SvgWrap>

            <DetailBanner>
                <strong>{selected.title}:</strong> {selected.detail}
            </DetailBanner>
        </Card>
    );
};

export default AgenticFlywheel;
