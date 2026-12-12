import React from 'react';
import styled from 'styled-components';
import { agents, monolithicTokens, agenticTotalTokens } from '../data/workflowData';

/* Responsive pipeline: one column per agent when there is room, wraps cleanly below.
   Order is conveyed by the STEP n badge, so no connector arrows are left dangling at wrapped row ends. */
const Pipeline = styled.ol`
    list-style: none;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(112px, 1fr));
    gap: 0.75rem;
    margin: 0 0 var(--spacing-lg);
    padding: 0;
`;

const Step = styled.li`
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    padding: 0.75rem;
    border: 1px solid var(--glass-border);
    border-top: 3px solid ${({ $color }) => $color};
    border-radius: var(--radius-md);
    background: linear-gradient(180deg, ${({ $color }) => $color}1F 0%, transparent 70%), var(--bg-card);

    .step-no {
        font-size: var(--fs-xs);
        font-weight: 700;
        letter-spacing: 0.08em;
        color: ${({ $color }) => $color};
    }
    .step-name { font-size: var(--fs-base); font-weight: 700; color: var(--text-primary); line-height: 1.25; }
    .step-role { font-size: var(--fs-sm); color: var(--text-secondary); }
    .step-tokens { margin-top: auto; align-self: flex-start; white-space: nowrap; padding: 0.25rem 0.6rem; font-size: var(--fs-xs); font-variant-numeric: tabular-nums; }
`;

const Compare = styled.dl`
    margin: var(--spacing-md) 0 0;
    padding: var(--spacing-md);
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 0.35rem var(--spacing-md);
    background: var(--bg-tertiary);
    border-radius: var(--radius-md);
    border-left: 4px solid var(--accent-warning);

    dt { color: var(--text-secondary); }
    dd { margin: 0; font-weight: 700; font-variant-numeric: tabular-nums; }
`;

const WorkflowDiagram = () => (
    <div className="card animate-fadeIn">
        <div className="card-header">
            <h2>Workflow Pipeline (Orchestration)</h2>
            <p>Modular agents working together to process requests efficiently</p>
        </div>

        <div className="card-body">
            <Pipeline aria-label="Agent pipeline, in execution order">
                {agents.map((agent, index) => (
                    <Step key={agent.id} $color={agent.color} title={agent.description}>
                        <span className="step-no">STEP {index + 1}</span>
                        <span className="step-name">{agent.name}</span>
                        <span className="step-role">{agent.role}</span>
                        <span className="badge badge-primary step-tokens">{agent.tokens} tokens</span>
                    </Step>
                ))}
            </Pipeline>

            <div style={{
                textAlign: 'center',
                padding: 'var(--spacing-md)',
                background: 'var(--gradient-success)',
                borderRadius: 'var(--radius-md)'
            }}>
                <h3 style={{ marginBottom: '0.25rem', color: 'white', fontSize: 'var(--fs-md)' }}>Total Pipeline Tokens</h3>
                <p style={{ fontSize: '2rem', fontWeight: 800, color: 'white', marginBottom: 0, fontVariantNumeric: 'tabular-nums' }}>
                    {agenticTotalTokens} tokens
                </p>
            </div>

            <Compare>
                <dt>Monolithic approach</dt>
                <dd>{monolithicTokens.toLocaleString('en-US')} tokens / request</dd>
                <dt>Agentic pipeline</dt>
                <dd>{agenticTotalTokens.toLocaleString('en-US')} tokens / request</dd>
            </Compare>
        </div>
    </div>
);

export default WorkflowDiagram;
