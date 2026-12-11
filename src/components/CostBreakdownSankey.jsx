import React, { useMemo } from 'react';
import styled from 'styled-components';
import { DollarSign, Info } from 'lucide-react';
import SankeyChart from './SankeyChart';
import { monolithicTokens, agenticTotalTokens, defaultPricing } from '../data/workflowData';
import { calculateCostWithEngine, calculateLaborSavings, formatCurrency } from '../utils/calculations';

const Container = styled.div`
    margin: var(--spacing-md) 0;
`;

const Card = styled.div`
    background: var(--bg-card);
    border: 1px solid var(--glass-border);
    border-radius: var(--radius-lg);
    padding: var(--spacing-lg);
    box-shadow: var(--shadow-md);
`;

const Header = styled.div`
    display: flex;
    align-items: center;
    gap: var(--spacing-sm);
    margin-bottom: var(--spacing-md);

    h3 {
        margin: 0;
        color: var(--text-primary);
        font-size: 1.2rem;
    }

    p {
        margin: 0.25rem 0 0 0;
        color: var(--text-secondary);
        font-size: 0.88rem;
    }
`;

const InfoBox = styled.div`
    background: rgba(16, 185, 129, 0.08);
    border-left: 4px solid var(--accent-success);
    padding: var(--spacing-sm) var(--spacing-md);
    border-radius: var(--radius-sm);
    margin-bottom: var(--spacing-md);
    display: flex;
    align-items: flex-start;
    gap: var(--spacing-sm);

    p {
        margin: 0;
        font-size: 0.85rem;
        color: var(--text-secondary);
    }
`;

const StatsRow = styled.div`
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(175px, 1fr));
    gap: var(--spacing-md);
    margin-top: var(--spacing-md);
`;

const StatCard = styled.div`
    background: ${(props) => props.$bgColor || 'var(--bg-tertiary)'};
    padding: var(--spacing-md);
    border-radius: var(--radius-md);
    border: 1px solid var(--glass-border);
    text-align: center;

    .label {
        font-size: 0.72rem;
        color: var(--text-secondary);
        text-transform: uppercase;
        letter-spacing: 0.5px;
        margin-bottom: 0.35rem;
    }

    .value {
        font-size: 1.45rem;
        font-weight: 700;
        color: ${(props) => props.$color || 'var(--text-primary)'};
        margin: 0;
    }

    .subtext {
        font-size: 0.78rem;
        color: var(--text-secondary);
        margin-top: 0.2rem;
    }
`;

const CostBreakdownSankey = ({
    costData,
    pricePerThousand = defaultPricing.pricePerThousandTokens,
    monthlyRequests = 150000,
    laborRate = 55,
    auditTime = 12,
    monoError = 14,
    agenticError = 1.5,
    cacheHitRate = 30,
    frontierMix = 40,
    contractDiscount = 15,
}) => {
    const metrics = useMemo(() => {
        if (costData) {
            const monoLlm = costData.monolithicCost || 1.2;
            const agenticLlm = costData.agenticCost || 0.45;
            const llmSavings = Math.max(0, monoLlm - agenticLlm);
            return {
                unitSuffix: '',
                monoLlmCost: monoLlm,
                monoLaborCost: 0,
                monolithicTotal: monoLlm,
                agenticLlmCost: agenticLlm,
                agenticLaborCost: 0,
                agenticTotal: agenticLlm,
                llmSavings,
                laborSavings: 0,
                totalSavings: llmSavings,
            };
        }

        const monoTokenUnit = calculateCostWithEngine(monolithicTokens, pricePerThousand, 0, contractDiscount);
        const monoLlmCost = monoTokenUnit * monthlyRequests;
        const monoLaborCost = (monoError / 100) * (auditTime / 60) * laborRate * monthlyRequests;

        const utilityPrice = pricePerThousand / 8;
        const blendedPrice =
            (frontierMix / 100) * pricePerThousand + (1 - frontierMix / 100) * utilityPrice;
        const agenticTokenUnit = calculateCostWithEngine(
            agenticTotalTokens,
            blendedPrice,
            cacheHitRate,
            contractDiscount
        );
        const agenticLlmCost = agenticTokenUnit * monthlyRequests;
        const agenticLaborCost = (agenticError / 100) * (auditTime / 60) * laborRate * monthlyRequests;

        const laborObj = calculateLaborSavings(
            monthlyRequests,
            monoError,
            agenticError,
            auditTime,
            laborRate
        );

        const llmSavings = Math.max(0, monoLlmCost - agenticLlmCost);
        const laborSavings = Math.max(0, laborObj.monthlySavings);
        const monolithicTotal = monoLlmCost + monoLaborCost;
        const agenticTotal = agenticLlmCost + agenticLaborCost;

        return {
            unitSuffix: '/mo',
            monoLlmCost,
            monoLaborCost,
            monolithicTotal,
            agenticLlmCost,
            agenticLaborCost,
            agenticTotal,
            llmSavings,
            laborSavings,
            totalSavings: Math.max(0, monolithicTotal - agenticTotal),
        };
    }, [
        costData,
        pricePerThousand,
        monthlyRequests,
        laborRate,
        auditTime,
        monoError,
        agenticError,
        cacheHitRate,
        frontierMix,
        contractDiscount,
    ]);

    const { nodes, links } = useMemo(() => {
        const sankeyNodes = [
            ...(metrics.monoLlmCost > 0
                ? [
                      {
                          id: 'mono-llm',
                          label: 'Monolithic LLM Spend',
                          sublabel: `${formatCurrency(metrics.monoLlmCost)}${metrics.unitSuffix}`,
                          color: '#EF4444',
                          column: 0,
                      },
                  ]
                : []),
            ...(metrics.monoLaborCost > 0
                ? [
                      {
                          id: 'mono-labor',
                          label: 'Manual QA Audit Labor',
                          sublabel: `${formatCurrency(metrics.monoLaborCost)}${metrics.unitSuffix}`,
                          color: '#F59E0B',
                          column: 0,
                      },
                  ]
                : []),
            {
                id: 'baseline-total',
                label: 'Monolithic TCO Baseline',
                sublabel: `${formatCurrency(metrics.monolithicTotal)}${metrics.unitSuffix}`,
                color: '#EC4899',
                column: 1,
            },
            ...(metrics.agenticLlmCost > 0
                ? [
                      {
                          id: 'agentic-llm',
                          label: 'Agentic LLM Spend',
                          sublabel: `${formatCurrency(metrics.agenticLlmCost)}${metrics.unitSuffix}`,
                          color: '#818CF8',
                          column: 2,
                      },
                  ]
                : []),
            ...(metrics.agenticLaborCost > 0
                ? [
                      {
                          id: 'agentic-labor',
                          label: 'Residual QA Audit',
                          sublabel: `${formatCurrency(metrics.agenticLaborCost)}${metrics.unitSuffix}`,
                          color: '#A78BFA',
                          column: 2,
                      },
                  ]
                : []),
            ...(metrics.llmSavings > 0
                ? [
                      {
                          id: 'llm-savings',
                          label: 'Token & Cache Savings',
                          sublabel: `${formatCurrency(metrics.llmSavings)}${metrics.unitSuffix}`,
                          color: '#10B981',
                          column: 2,
                      },
                  ]
                : []),
            ...(metrics.laborSavings > 0
                ? [
                      {
                          id: 'labor-savings',
                          label: 'Reclaimed Labor Value',
                          sublabel: `${formatCurrency(metrics.laborSavings)}${metrics.unitSuffix}`,
                          color: '#34D399',
                          column: 2,
                      },
                  ]
                : []),
        ];

        const sankeyLinks = [
            ...(metrics.monoLlmCost > 0
                ? [{ source: 'mono-llm', target: 'baseline-total', value: metrics.monoLlmCost }]
                : []),
            ...(metrics.monoLaborCost > 0
                ? [{ source: 'mono-labor', target: 'baseline-total', value: metrics.monoLaborCost }]
                : []),
            ...(metrics.agenticLlmCost > 0
                ? [{ source: 'baseline-total', target: 'agentic-llm', value: metrics.agenticLlmCost }]
                : []),
            ...(metrics.agenticLaborCost > 0
                ? [{ source: 'baseline-total', target: 'agentic-labor', value: metrics.agenticLaborCost }]
                : []),
            ...(metrics.llmSavings > 0
                ? [{ source: 'baseline-total', target: 'llm-savings', value: metrics.llmSavings }]
                : []),
            ...(metrics.laborSavings > 0
                ? [{ source: 'baseline-total', target: 'labor-savings', value: metrics.laborSavings }]
                : []),
        ];

        return { nodes: sankeyNodes, links: sankeyLinks };
    }, [metrics]);

    const savingsPercent =
        metrics.monolithicTotal > 0
            ? ((metrics.totalSavings / metrics.monolithicTotal) * 100).toFixed(1)
            : '0.0';

    return (
        <Container>
            <Card className="animate-fadeIn">
                <Header>
                    <DollarSign size={26} style={{ color: 'var(--accent-success)' }} />
                    <div>
                        <h3>Cost &amp; Savings Flow (Sankey)</h3>
                        <p>Live distribution from monolithic TCO baseline into agentic spend and reclaimed value</p>
                    </div>
                </Header>

                <InfoBox>
                    <Info size={16} style={{ color: 'var(--accent-success)', flexShrink: 0, marginTop: '2px' }} />
                    <p>
                        Tracks how monthly LLM token spend and manual error-audit labor shift into
                        compressed agentic spend and hard savings as you adjust ROI levers.
                    </p>
                </InfoBox>

                <SankeyChart
                    nodes={nodes}
                    links={links}
                    height={360}
                    formatValue={(val) => `${formatCurrency(val)}${metrics.unitSuffix}`}
                    ariaLabel="Cost and savings breakdown Sankey diagram"
                />

                <StatsRow>
                    <StatCard $bgColor="rgba(239, 68, 68, 0.1)">
                        <div className="label">Monolithic TCO</div>
                        <div className="value" style={{ color: '#EF4444' }}>
                            {formatCurrency(metrics.monolithicTotal)}
                        </div>
                        <div className="subtext">{metrics.unitSuffix ? 'per month' : 'baseline'}</div>
                    </StatCard>

                    <StatCard $bgColor="rgba(129, 140, 248, 0.1)">
                        <div className="label">Agentic TCO</div>
                        <div className="value" style={{ color: '#818CF8' }}>
                            {formatCurrency(metrics.agenticTotal)}
                        </div>
                        <div className="subtext">{metrics.unitSuffix ? 'per month' : 'optimized'}</div>
                    </StatCard>

                    <StatCard $bgColor="var(--gradient-success)">
                        <div className="label" style={{ color: 'white' }}>Gross Savings</div>
                        <div className="value" style={{ color: 'white' }}>
                            {formatCurrency(metrics.totalSavings)}
                        </div>
                        <div className="subtext" style={{ color: 'rgba(255,255,255,0.9)' }}>
                            {savingsPercent}% reduction{metrics.unitSuffix}
                        </div>
                    </StatCard>
                </StatsRow>
            </Card>
        </Container>
    );
};

export default CostBreakdownSankey;
