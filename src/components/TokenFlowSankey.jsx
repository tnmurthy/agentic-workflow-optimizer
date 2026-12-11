import React, { useMemo } from 'react';
import styled from 'styled-components';
import { TrendingDown, Info } from 'lucide-react';
import SankeyChart from './SankeyChart';
import { agents as defaultAgents, monolithicTokens as defaultMonolithicTokens, agenticTotalTokens as defaultAgenticTokens } from '../data/workflowData';
import { formatNumber } from '../utils/calculations';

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
    background: rgba(129, 140, 248, 0.08);
    border-left: 4px solid var(--accent-primary);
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

const StatsGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(135px, 1fr));
    gap: var(--spacing-sm);
    margin-top: var(--spacing-md);
`;

const StatCard = styled.div`
    background: ${(props) => props.$bgColor || 'var(--bg-tertiary)'};
    padding: var(--spacing-sm) var(--spacing-md);
    border-radius: var(--radius-md);
    border: 1px solid var(--glass-border);
    text-align: center;

    .label {
        font-size: 0.72rem;
        color: var(--text-secondary);
        text-transform: uppercase;
        letter-spacing: 0.5px;
        margin-bottom: 0.25rem;
    }

    .value {
        font-size: 1.35rem;
        font-weight: 700;
        color: ${(props) => props.$color || 'var(--text-primary)'};
        margin: 0;
    }
`;

const TokenFlowSankey = ({ tokenAnalysis }) => {
    const data = useMemo(() => {
        if (!tokenAnalysis) {
            return {
                inputTokens: defaultMonolithicTokens,
                agenticTokens: defaultAgenticTokens,
                prunedTokens: Math.max(0, defaultMonolithicTokens - defaultAgenticTokens),
                agents: defaultAgents.map((a) => ({
                    id: `agent-${a.id}`,
                    name: a.name,
                    tokens: a.tokens,
                    color: a.color,
                })),
            };
        }

        const inputTokens = Math.max(1, tokenAnalysis.monolithicTokens || defaultMonolithicTokens);
        const agentsData = (tokenAnalysis.agenticBreakdown || []).map((agent, idx) => ({
            id: `agent-${agent.id || idx}`,
            name: agent.name,
            tokens: Math.max(1, agent.actualTokens ?? agent.tokens ?? 0),
            color: agent.color || '#818CF8',
        }));

        const agenticTokens =
            tokenAnalysis.agenticTokens ||
            agentsData.reduce((sum, a) => sum + a.tokens, 0);

        return {
            inputTokens,
            agenticTokens,
            prunedTokens: Math.max(0, inputTokens - agenticTokens),
            agents: agentsData,
        };
    }, [tokenAnalysis]);

    const { nodes, links } = useMemo(() => {
        const sankeyNodes = [
            {
                id: 'monolithic-input',
                label: 'Monolithic Prompt',
                sublabel: `${formatNumber(data.inputTokens)} tokens`,
                color: '#EF4444',
                column: 0,
            },
            {
                id: 'agentic-router',
                label: 'Agentic Pipeline',
                sublabel: `${formatNumber(data.agenticTokens)} tokens`,
                color: '#818CF8',
                column: 1,
            },
            ...(data.prunedTokens > 0
                ? [
                      {
                          id: 'pruned-tokens',
                          label: 'Context Pruned',
                          sublabel: `${formatNumber(data.prunedTokens)} saved`,
                          color: '#10B981',
                          column: 2,
                      },
                  ]
                : []),
            ...data.agents.map((agent) => ({
                id: agent.id,
                label: agent.name,
                sublabel: `${formatNumber(agent.tokens)} tok`,
                color: agent.color,
                column: 2,
            })),
            {
                id: 'final-output',
                label: 'Validated Output',
                sublabel: `${formatNumber(data.agenticTokens)} tok total`,
                color: '#A78BFA',
                column: 3,
            },
        ];

        const sankeyLinks = [
            {
                source: 'monolithic-input',
                target: 'agentic-router',
                value: data.agenticTokens,
            },
            ...(data.prunedTokens > 0
                ? [
                      {
                          source: 'monolithic-input',
                          target: 'pruned-tokens',
                          value: data.prunedTokens,
                      },
                  ]
                : []),
            ...data.agents.map((agent) => ({
                source: 'agentic-router',
                target: agent.id,
                value: agent.tokens,
            })),
            ...data.agents.map((agent) => ({
                source: agent.id,
                target: 'final-output',
                value: agent.tokens,
            })),
        ];

        return { nodes: sankeyNodes, links: sankeyLinks };
    }, [data]);

    const reduction = ((data.prunedTokens / Math.max(data.inputTokens, 1)) * 100).toFixed(1);

    return (
        <Container>
            <Card className="animate-fadeIn">
                <Header>
                    <TrendingDown size={26} style={{ color: 'var(--accent-primary)' }} />
                    <div>
                        <h3>Token Flow Visualization</h3>
                        <p>How monolithic payload compresses across specialized agents</p>
                    </div>
                </Header>

                <InfoBox>
                    <Info size={16} style={{ color: 'var(--accent-primary)', flexShrink: 0, marginTop: '2px' }} />
                    <p>
                        Hover any band or node to inspect exact token routing from monolithic input to
                        pruned context and specialized agent stages.
                    </p>
                </InfoBox>

                <SankeyChart
                    nodes={nodes}
                    links={links}
                    height={360}
                    formatValue={(val) => `${formatNumber(Math.round(val))} tokens`}
                    ariaLabel="Token flow Sankey diagram"
                />

                <StatsGrid>
                    <StatCard $bgColor="rgba(239, 68, 68, 0.1)">
                        <div className="label">Monolithic Input</div>
                        <div className="value" style={{ color: '#EF4444' }}>
                            {formatNumber(data.inputTokens)}
                        </div>
                    </StatCard>
                    <StatCard $bgColor="rgba(129, 140, 248, 0.1)">
                        <div className="label">Agentic Pipeline</div>
                        <div className="value" style={{ color: '#818CF8' }}>
                            {formatNumber(data.agenticTokens)}
                        </div>
                    </StatCard>
                    <StatCard $bgColor="rgba(16, 185, 129, 0.1)">
                        <div className="label">Tokens Pruned</div>
                        <div className="value" style={{ color: '#10B981' }}>
                            {formatNumber(data.prunedTokens)}
                        </div>
                    </StatCard>
                    <StatCard $bgColor="var(--gradient-success)">
                        <div className="label" style={{ color: 'white' }}>Token Reduction</div>
                        <div className="value" style={{ color: 'white' }}>{reduction}%</div>
                    </StatCard>
                </StatsGrid>
            </Card>
        </Container>
    );
};

export default TokenFlowSankey;
