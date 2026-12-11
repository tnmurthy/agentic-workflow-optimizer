import React, { useState } from 'react';
import styled from 'styled-components';
import { GitMerge } from 'lucide-react';
import { monolithicTokens, agenticTotalTokens } from '../data/workflowData';
import {
    calculateCostWithEngine,
    calculateLaborSavings,
    formatCurrency,
    formatNumber,
} from '../utils/calculations';

const Card = styled.div`
    background: var(--bg-card);
    border: 1px solid var(--glass-border);
    border-radius: var(--radius-lg);
    padding: var(--spacing-md);
    box-shadow: var(--shadow-md);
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
    background: rgba(13, 11, 31, 0.45);
    border: 1px solid var(--glass-border);
    border-radius: var(--radius-md);
    padding: 0.4rem;
`;

const CaptionRow = styled.div`
    margin-top: var(--spacing-sm);
    display: flex;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.5rem;
    font-size: 0.78rem;
    color: var(--text-secondary);

    strong {
        color: var(--text-primary);
    }
`;

/**
 * Pure-SVG Bowtie Architecture Diagram:
 * Left Wing (Monolithic Risk & Cost Drivers) -> Central Orchestration Knot -> Right Wing (Agentic Value Outcomes)
 */
const BowtieDiagram = ({
    pricePerThousand = 0.002,
    monthlyRequests = 150000,
    laborRate = 55,
    auditTime = 12,
    monoError = 14,
    agenticError = 1.5,
    cacheHitRate = 30,
    frontierMix = 40,
    contractDiscount = 15,
}) => {
    const [hoveredSide, setHoveredSide] = useState(null);

    const monoTokenCost = calculateCostWithEngine(monolithicTokens, pricePerThousand, 0, contractDiscount);
    const monoMonthlyLlm = monoTokenCost * monthlyRequests;
    const monoMonthlyLabor = (monoError / 100) * (auditTime / 60) * laborRate * monthlyRequests;

    const utilityPrice = pricePerThousand / 8;
    const blendedPrice = (frontierMix / 100) * pricePerThousand + (1 - frontierMix / 100) * utilityPrice;
    const agenticTokenCost = calculateCostWithEngine(agenticTotalTokens, blendedPrice, cacheHitRate, contractDiscount);
    const agenticMonthlyLlm = agenticTokenCost * monthlyRequests;

    const laborObj = calculateLaborSavings(monthlyRequests, monoError, agenticError, auditTime, laborRate);
    const tokenReductionPct = (((monolithicTokens - agenticTotalTokens) / monolithicTokens) * 100).toFixed(0);
    const monthlyGrossSavings = Math.max(0, (monoMonthlyLlm - agenticMonthlyLlm) + laborObj.monthlySavings);

    const leftDrivers = [
        { label: 'Monolithic Prompt Bloat', val: `${formatNumber(monolithicTokens)} tok/req`, y: 58 },
        { label: 'Unthrottled LLM Spend', val: `${formatCurrency(monoMonthlyLlm)}/mo`, y: 122 },
        { label: `Schema Failure (${monoError}%)`, val: `${formatCurrency(monoMonthlyLabor)}/mo QA`, y: 186 },
        { label: 'Linear FTE Scaling Risk', val: `${formatNumber(Math.round((monoError / 100) * monthlyRequests))} audits/mo`, y: 250 },
    ];

    const rightOutcomes = [
        { label: 'Scoped Agent Payload', val: `${formatNumber(agenticTotalTokens)} tok (-${tokenReductionPct}%)`, y: 58 },
        { label: 'Tiered + Cached Spend', val: `${formatCurrency(agenticMonthlyLlm)}/mo`, y: 122 },
        { label: `Self-Healed Accuracy`, val: `${(100 - agenticError).toFixed(1)}% SLA`, y: 186 },
        { label: 'Capacity Reclaimed', val: `${formatNumber(laborObj.hoursSaved)} hrs/mo`, y: 250 },
    ];

    const knotX = 480;
    const knotY = 154;

    return (
        <Card className="animate-fadeIn">
            <Header>
                <GitMerge size={20} style={{ color: 'var(--accent-secondary)' }} />
                <div>
                    <h3>Legacy-to-Agentic Bowtie Architecture</h3>
                    <p>How orchestration controls compress monolithic cost &amp; risk into scalable operational leverage</p>
                </div>
            </Header>

            <SvgWrap>
                <svg viewBox="0 0 960 308" width="100%" role="img" aria-label="Legacy to Agentic Bowtie Diagram">
                    <defs>
                        <linearGradient id="bowtie-left" x1="0" y1="0" x2="1" y2="0">
                            <stop offset="0%" stopColor="#EF4444" stopOpacity="0.45" />
                            <stop offset="100%" stopColor="#818CF8" stopOpacity="0.28" />
                        </linearGradient>
                        <linearGradient id="bowtie-right" x1="0" y1="0" x2="1" y2="0">
                            <stop offset="0%" stopColor="#818CF8" stopOpacity="0.28" />
                            <stop offset="100%" stopColor="#10B981" stopOpacity="0.45" />
                        </linearGradient>
                    </defs>

                    {/* Column headers */}
                    <text x="123" y="20" textAnchor="middle" fill="#FCA5A5" fontSize="11" fontWeight="800" letterSpacing="0.8">
                        LEGACY MONOLITHIC DRIVERS
                    </text>
                    <text x={knotX} y="20" textAnchor="middle" fill="#C4B5FD" fontSize="11" fontWeight="800" letterSpacing="0.8">
                        AGENTIC CONTROL KNOT
                    </text>
                    <text x="837" y="20" textAnchor="middle" fill="#6EE7B7" fontSize="11" fontWeight="800" letterSpacing="0.8">
                        OPTIMIZED OUTCOMES
                    </text>

                    {/* Bowtie converging left wing */}
                    <polygon
                        points={`228,44 ${knotX - 78},${knotY - 22} ${knotX - 78},${knotY + 22} 228,266`}
                        fill="url(#bowtie-left)"
                        opacity={hoveredSide === 'right' ? 0.35 : 0.85}
                        onMouseEnter={() => setHoveredSide('left')}
                        onMouseLeave={() => setHoveredSide(null)}
                    />

                    {/* Bowtie expanding right wing */}
                    <polygon
                        points={`${knotX + 78},${knotY - 22} 732,44 732,266 ${knotX + 78},${knotY + 22}`}
                        fill="url(#bowtie-right)"
                        opacity={hoveredSide === 'left' ? 0.35 : 0.85}
                        onMouseEnter={() => setHoveredSide('right')}
                        onMouseLeave={() => setHoveredSide(null)}
                    />

                    {/* Individual Bezier flow lines into knot */}
                    {leftDrivers.map((d, i) => (
                        <g key={`l-${i}`}>
                            <path
                                d={`M 228 ${d.y} C 330 ${d.y}, 350 ${knotY}, ${knotX - 78} ${knotY}`}
                                fill="none"
                                stroke="#EF4444"
                                strokeOpacity="0.65"
                                strokeWidth="2"
                            />
                            <rect
                                x="18"
                                y={d.y - 22}
                                width="210"
                                height="44"
                                rx="8"
                                fill="rgba(22, 19, 48, 0.92)"
                                stroke="rgba(239, 68, 68, 0.55)"
                                strokeWidth="1.2"
                            />
                            <text x="30" y={d.y - 3} fill="#F3F4F6" fontSize="12" fontWeight="700">
                                {d.label}
                            </text>
                            <text x="30" y={d.y + 14} fill="#FCA5A5" fontSize="11" fontWeight="700">
                                {d.val}
                            </text>
                        </g>
                    ))}

                    {/* Individual Bezier flow lines out of knot */}
                    {rightOutcomes.map((o, i) => (
                        <g key={`r-${i}`}>
                            <path
                                d={`M ${knotX + 78} ${knotY} C 610 ${knotY}, 630 ${o.y}, 732 ${o.y}`}
                                fill="none"
                                stroke="#10B981"
                                strokeOpacity="0.7"
                                strokeWidth="2"
                            />
                            <rect
                                x="732"
                                y={o.y - 22}
                                width="210"
                                height="44"
                                rx="8"
                                fill="rgba(22, 19, 48, 0.92)"
                                stroke="rgba(16, 185, 129, 0.55)"
                                strokeWidth="1.2"
                            />
                            <text x="744" y={o.y - 3} fill="#F3F4F6" fontSize="12" fontWeight="700">
                                {o.label}
                            </text>
                            <text x="744" y={o.y + 14} fill="#6EE7B7" fontSize="11" fontWeight="700">
                                {o.val}
                            </text>
                        </g>
                    ))}

                    {/* Central Orchestration Knot */}
                    <rect
                        x={knotX - 78}
                        y={knotY - 60}
                        width="156"
                        height="120"
                        rx="14"
                        fill="rgba(24, 20, 56, 0.98)"
                        stroke="#818CF8"
                        strokeWidth="2.2"
                    />
                    <text x={knotX} y={knotY - 35} textAnchor="middle" fill="#818CF8" fontSize="11" fontWeight="800">
                        CONTROL LAYER
                    </text>
                    <text x={knotX} y={knotY - 14} textAnchor="middle" fill="#F3F4F6" fontSize="12" fontWeight="700">
                        1. 5-Agent Chunking
                    </text>
                    <text x={knotX} y={knotY + 4} textAnchor="middle" fill="#F3F4F6" fontSize="12" fontWeight="700">
                        2. {cacheHitRate}% Cache Hit
                    </text>
                    <text x={knotX} y={knotY + 22} textAnchor="middle" fill="#F3F4F6" fontSize="12" fontWeight="700">
                        3. Schema Auto-Repair
                    </text>
                    <text x={knotX} y={knotY + 44} textAnchor="middle" fill="#10B981" fontSize="12" fontWeight="800">
                        +{formatCurrency(monthlyGrossSavings)}/mo
                    </text>
                </svg>
            </SvgWrap>

            <CaptionRow>
                <span>
                    <strong>Left Wing:</strong> Uncompressed context &amp; manual QA exposure
                </span>
                <span>
                    <strong>Knot:</strong> {frontierMix}% frontier / {100 - frontierMix}% utility routing + {cacheHitRate}% cache
                </span>
                <span>
                    <strong>Right Wing:</strong> {formatCurrency(monthlyGrossSavings * 12)}/yr gross value unlocked
                </span>
            </CaptionRow>
        </Card>
    );
};

export default BowtieDiagram;
