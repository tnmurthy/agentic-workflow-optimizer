import React, { useState } from 'react';
import styled from 'styled-components';
import { BarChart3 } from 'lucide-react';
import { monolithicTokens, agenticTotalTokens } from '../data/workflowData';
import {
    calculateCostWithEngine,
    calculateLaborSavings,
    calculateOpEx,
    formatCurrency,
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
    background: rgba(13, 11, 31, 0.45);
    border: 1px solid var(--glass-border);
    border-radius: var(--radius-md);
    padding: 0.4rem;
    flex: 1;
    display: flex;
    align-items: center;

    svg {
        width: 100%;
        max-height: 295px;
    }
`;

const DetailBanner = styled.div`
    margin-top: var(--spacing-sm);
    padding: 0.55rem 0.75rem;
    border-radius: var(--radius-sm);
    background: rgba(16, 185, 129, 0.08);
    border-left: 3px solid var(--accent-success);
    font-size: 0.78rem;
    color: var(--text-secondary);

    strong {
        color: var(--text-primary);
    }
`;

const formatCompactCurrency = (val) => {
    const abs = Math.abs(val);
    const sign = val < 0 ? '-' : '';
    if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(2)}M`;
    if (abs >= 1_000) return `${sign}$${(abs / 1_000).toFixed(1)}K`;
    return `${sign}$${abs.toFixed(0)}`;
};

/**
 * Pure-SVG Annual TCO Waterfall Bridge from Monolithic Baseline to Net Agentic TCO.
 */
const TcoWaterfall = ({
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
    const [hoveredStep, setHoveredStep] = useState(null);

    // Annualized baselines & exact delta decomposition
    const monoAnnualLlm =
        calculateCostWithEngine(monolithicTokens, pricePerThousand, 0, contractDiscount) * monthlyRequests * 12;
    const monoAnnualLabor =
        (monoError / 100) * (auditTime / 60) * laborRate * monthlyRequests * 12;
    const monoAnnualTotal = monoAnnualLlm + monoAnnualLabor;

    // Step 1 savings: Payload compression alone (2000 -> 850 tokens at full price)
    const compressedOnlyLlm =
        calculateCostWithEngine(agenticTotalTokens, pricePerThousand, 0, contractDiscount) * monthlyRequests * 12;
    const payloadSavings = Math.max(0, monoAnnualLlm - compressedOnlyLlm);

    // Step 2 savings: Tiered model routing + Semantic caching
    const utilityPrice = pricePerThousand / 8;
    const blendedPrice = (frontierMix / 100) * pricePerThousand + (1 - frontierMix / 100) * utilityPrice;
    const agenticAnnualLlm =
        calculateCostWithEngine(agenticTotalTokens, blendedPrice, cacheHitRate, contractDiscount) * monthlyRequests * 12;
    const routingCacheSavings = Math.max(0, compressedOnlyLlm - agenticAnnualLlm);

    // Step 3 savings: Reclaimed manual audit labor
    const laborObj = calculateLaborSavings(monthlyRequests, monoError, agenticError, auditTime, laborRate);
    const laborSavingsAnnual = laborObj.monthlySavings * 12;

    // Step 4 cost: Ongoing Agentic OpEx Maintenance
    const annualOpEx = calculateOpEx(implCost, maintenancePercent) * 12;

    const agenticAnnualLabor =
        (agenticError / 100) * (auditTime / 60) * laborRate * monthlyRequests * 12;
    const netAgenticAnnualTco = agenticAnnualLlm + agenticAnnualLabor + annualOpEx;

    const steps = [
        {
            label: 'Mono TCO',
            sub: 'Baseline',
            start: 0,
            end: monoAnnualTotal,
            delta: monoAnnualTotal,
            color: '#EF4444',
            kind: 'total',
            info: `Annual Monolithic TCO: ${formatCurrency(monoAnnualLlm)} LLM + ${formatCurrency(monoAnnualLabor)} QA labor.`,
        },
        {
            label: 'Payload',
            sub: 'Chunking',
            start: monoAnnualTotal,
            end: monoAnnualTotal - payloadSavings,
            delta: -payloadSavings,
            color: '#10B981',
            kind: 'delta',
            info: `Token compression (${monolithicTokens} → ${agenticTotalTokens}) cuts ${formatCurrency(payloadSavings)}/yr.`,
        },
        {
            label: 'Cache+Tier',
            sub: 'Routing',
            start: monoAnnualTotal - payloadSavings,
            end: monoAnnualTotal - payloadSavings - routingCacheSavings,
            delta: -routingCacheSavings,
            color: '#34D399',
            kind: 'delta',
            info: `${cacheHitRate}% semantic cache + ${100 - frontierMix}% utility routing saves ${formatCurrency(routingCacheSavings)}/yr.`,
        },
        {
            label: 'Labor QA',
            sub: 'Reclaimed',
            start: monoAnnualTotal - payloadSavings - routingCacheSavings,
            end: monoAnnualTotal - payloadSavings - routingCacheSavings - laborSavingsAnnual,
            delta: -laborSavingsAnnual,
            color: '#059669',
            kind: 'delta',
            info: `Automated schema repair avoids ${monoError - agenticError}% error audits, reclaiming ${formatCurrency(laborSavingsAnnual)}/yr.`,
        },
        {
            label: 'OpEx',
            sub: 'Maint.',
            start: netAgenticAnnualTco - annualOpEx,
            end: netAgenticAnnualTco,
            delta: annualOpEx,
            color: '#F59E0B',
            kind: 'delta',
            info: `Annual agent pipeline maintenance & observability (${maintenancePercent}% of CapEx): +${formatCurrency(annualOpEx)}/yr.`,
        },
        {
            label: 'Agentic TCO',
            sub: 'Net Run',
            start: 0,
            end: netAgenticAnnualTco,
            delta: netAgenticAnnualTco,
            color: '#818CF8',
            kind: 'total',
            info: `Final Agentic Annual TCO (${formatCurrency(netAgenticAnnualTco)}/yr) — net annual savings of ${formatCurrency(monoAnnualTotal - netAgenticAnnualTco)}.`,
        },
    ];

    const maxVal = Math.max(monoAnnualTotal, netAgenticAnnualTco, 1);
    const chartTop = 34;
    const chartBottom = 266;
    const chartHeight = chartBottom - chartTop;
    const toY = (val) => chartBottom - (Math.max(0, val) / maxVal) * chartHeight;

    const colWidth = 60;
    const startX = 24;
    const gap = 14;
    const activeInfo = hoveredStep !== null ? steps[hoveredStep]?.info : steps[3].info;

    return (
        <Card className="animate-fadeIn">
            <Header>
                <BarChart3 size={20} style={{ color: 'var(--accent-success)' }} />
                <div>
                    <h3>Annual TCO Waterfall Bridge</h3>
                    <p>Dollar-by-dollar drop from monolithic cost to net agentic run rate</p>
                </div>
            </Header>

            <SvgWrap>
                <svg viewBox="0 0 460 320" width="100%" role="img" aria-label="Annual TCO Waterfall Bridge">
                    {/* Horizontal baseline */}
                    <line x1="16" y1={chartBottom} x2="448" y2={chartBottom} stroke="rgba(167, 179, 198, 0.25)" strokeWidth="1" />

                    {steps.map((s, idx) => {
                        const x = startX + idx * (colWidth + gap);
                        const yTop = Math.min(toY(s.start), toY(s.end));
                        const yBot = Math.max(toY(s.start), toY(s.end));
                        const barH = Math.max(6, yBot - yTop);
                        const next = steps[idx + 1];
                        const connectorY = toY(s.end);

                        return (
                            <g
                                key={s.label}
                                style={{ cursor: 'pointer' }}
                                onMouseEnter={() => setHoveredStep(idx)}
                                onMouseLeave={() => setHoveredStep(null)}
                            >
                                {next && (
                                    <line
                                        x1={x + colWidth}
                                        y1={connectorY}
                                        x2={x + colWidth + gap}
                                        y2={connectorY}
                                        stroke="rgba(167, 179, 198, 0.4)"
                                        strokeDasharray="3 3"
                                        strokeWidth="1"
                                    />
                                )}
                                <rect
                                    x={x}
                                    y={yTop}
                                    width={colWidth}
                                    height={barH}
                                    rx="4"
                                    fill={s.color}
                                    opacity={hoveredStep === null || hoveredStep === idx ? 0.92 : 0.45}
                                />
                                <text
                                    x={x + colWidth / 2}
                                    y={yTop - 6}
                                    textAnchor="middle"
                                    fill="#F3F4F6"
                                    fontSize="11"
                                    fontWeight="700"
                                >
                                    {formatCompactCurrency(s.delta)}
                                </text>
                                <text
                                    x={x + colWidth / 2}
                                    y={chartBottom + 16}
                                    textAnchor="middle"
                                    fill="#F3F4F6"
                                    fontSize="11"
                                    fontWeight="700"
                                >
                                    {s.label}
                                </text>
                                <text
                                    x={x + colWidth / 2}
                                    y={chartBottom + 30}
                                    textAnchor="middle"
                                    fill="#A7B3C6"
                                    fontSize="10"
                                >
                                    {s.sub}
                                </text>
                            </g>
                        );
                    })}
                </svg>
            </SvgWrap>

            <DetailBanner>
                <strong>Bridge Insight:</strong> {activeInfo}
            </DetailBanner>
        </Card>
    );
};

export default TcoWaterfall;
