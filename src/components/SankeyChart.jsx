import React, { useMemo, useState } from 'react';
import styled from 'styled-components';

const ChartWrapper = styled.div`
    position: relative;
    width: 100%;
    overflow: hidden;
    border-radius: var(--radius-md);
    background: rgba(13, 11, 31, 0.45);
    border: 1px solid var(--glass-border);
    padding: 0.5rem;
`;

const StyledSvg = styled.svg`
    width: 100%;
    max-height: none;
    height: auto;
    display: block;
    user-select: none;
`;

const TooltipBox = styled.div`
    position: absolute;
    pointer-events: none;
    z-index: 10;
    background: rgba(15, 13, 35, 0.96);
    border: 1px solid rgba(129, 140, 248, 0.45);
    border-radius: var(--radius-sm);
    padding: 0.45rem 0.7rem;
    font-size: 0.78rem;
    color: var(--text-primary);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45);
    white-space: nowrap;
    transform: translate(-50%, -115%);
    left: ${({ $x }) => $x}%;
    top: ${({ $y }) => $y}%;

    .title {
        font-weight: 700;
        color: #f3f4f6;
        margin-bottom: 0.1rem;
    }

    .value {
        color: var(--accent-secondary);
        font-weight: 600;
    }
`;

const VIEWBOX_WIDTH = 680; // ≈ card width, so SVG text renders near its true size
const NODE_WIDTH = 14;
const PADDING_X = 24;
const PADDING_Y = 24;
const NODE_GAP = 18;
const MIN_NODE_HEIGHT = 20;

/**
 * Pure-SVG Sankey diagram renderer with zero external runtime script dependencies.
 * Works under strict CSP and matches the dark Obsidian Purple Glass theme.
 */
const SankeyChart = ({
    nodes = [],
    links = [],
    height = 380,
    viewBoxWidth = VIEWBOX_WIDTH,
    formatValue = (val) => Number(val).toLocaleString(),
    ariaLabel = 'Sankey flow diagram',
}) => {
    const [hoveredLinkIdx, setHoveredLinkIdx] = useState(null);
    const [hoveredNodeId, setHoveredNodeId] = useState(null);

    const layout = useMemo(() => {
        if (!nodes.length || !links.length) {
            return { laidOutNodes: [], laidOutLinks: [], maxCol: 0 };
        }

        const safeLinks = links.filter((l) => Number(l.value) > 0);
        const nodeMap = new Map();
        nodes.forEach((n, idx) => {
            nodeMap.set(n.id, {
                ...n,
                order: idx,
                inSum: 0,
                outSum: 0,
                column: typeof n.column === 'number' ? n.column : null,
            });
        });

        safeLinks.forEach((l) => {
            const src = nodeMap.get(l.source);
            const tgt = nodeMap.get(l.target);
            if (src && tgt) {
                src.outSum += Number(l.value);
                tgt.inSum += Number(l.value);
            }
        });

        // Infer columns via longest-path BFS if any node lacks an explicit column
        const needsColumns = Array.from(nodeMap.values()).some((n) => n.column === null);
        if (needsColumns) {
            nodeMap.forEach((n) => {
                if (n.column === null) n.column = 0;
            });
            for (let pass = 0; pass < nodes.length; pass++) {
                let changed = false;
                safeLinks.forEach((l) => {
                    const src = nodeMap.get(l.source);
                    const tgt = nodeMap.get(l.target);
                    if (src && tgt && tgt.column <= src.column) {
                        tgt.column = src.column + 1;
                        changed = true;
                    }
                });
                if (!changed) break;
            }
        }

        const columns = new Map();
        let maxCol = 0;
        nodeMap.forEach((n) => {
            maxCol = Math.max(maxCol, n.column);
            if (!columns.has(n.column)) columns.set(n.column, []);
            columns.get(n.column).push(n);
        });

        const usableWidth = viewBoxWidth - PADDING_X * 2 - NODE_WIDTH;
        const colStep = maxCol > 0 ? usableWidth / maxCol : 0;
        const usableHeight = height - PADDING_Y * 2;

        // Compute global scale factor from the heaviest column so widths stay comparable across columns
        let globalScale = Infinity;
        columns.forEach((colNodes) => {
            const totalWeight = colNodes.reduce(
                (acc, n) => acc + Math.max(n.inSum, n.outSum, 0.0001),
                0
            );
            const availForBars = Math.max(
                40,
                usableHeight - Math.max(0, colNodes.length - 1) * NODE_GAP
            );
            globalScale = Math.min(globalScale, availForBars / totalWeight);
        });

        const positionedNodes = new Map();

        columns.forEach((colNodes, colIdx) => {
            colNodes.sort((a, b) => a.order - b.order);

            const rawHeights = colNodes.map((n) => {
                const weight = Math.max(n.inSum, n.outSum, 0.0001);
                return Math.max(MIN_NODE_HEIGHT, weight * globalScale);
            });

            const totalBarsHeight = rawHeights.reduce((a, b) => a + b, 0);
            const totalGaps = Math.max(0, colNodes.length - 1) * NODE_GAP;
            const fitScale =
                totalBarsHeight + totalGaps > usableHeight
                    ? (usableHeight - totalGaps) / Math.max(totalBarsHeight, 1)
                    : 1;

            const adjustedHeights = rawHeights.map((h) => h * fitScale);
            const blockHeight = adjustedHeights.reduce((a, b) => a + b, 0) + totalGaps;
            let cursorY = PADDING_Y + Math.max(0, (usableHeight - blockHeight) / 2);
            const x = PADDING_X + colIdx * colStep;

            colNodes.forEach((n, i) => {
                const nodeH = adjustedHeights[i];
                positionedNodes.set(n.id, {
                    ...n,
                    x,
                    y: cursorY,
                    width: NODE_WIDTH,
                    height: nodeH,
                    weight: Math.max(n.inSum, n.outSum, 0),
                    outCursor: cursorY,
                    inCursor: cursorY,
                });
                cursorY += nodeH + NODE_GAP;
            });
        });

        // Sort links consistently by source y then target y to avoid ribbon crossings
        const sortedLinks = [...safeLinks].sort((a, b) => {
            const sa = positionedNodes.get(a.source);
            const sb = positionedNodes.get(b.source);
            const ta = positionedNodes.get(a.target);
            const tb = positionedNodes.get(b.target);
            if (!sa || !sb || !ta || !tb) return 0;
            if (sa.y !== sb.y) return sa.y - sb.y;
            return ta.y - tb.y;
        });

        const laidOutLinks = sortedLinks
            .map((l, idx) => {
                const src = positionedNodes.get(l.source);
                const tgt = positionedNodes.get(l.target);
                if (!src || !tgt) return null;

                const val = Number(l.value);
                const srcThickness =
                    src.outSum > 0 ? (val / src.outSum) * src.height : src.height;
                const tgtThickness =
                    tgt.inSum > 0 ? (val / tgt.inSum) * tgt.height : tgt.height;

                const y0Top = src.outCursor;
                const y0Bottom = y0Top + srcThickness;
                src.outCursor = y0Bottom;

                const y1Top = tgt.inCursor;
                const y1Bottom = y1Top + tgtThickness;
                tgt.inCursor = y1Bottom;

                const x0 = src.x + src.width;
                const x1 = tgt.x;
                const cx = (x0 + x1) / 2;

                const path = [
                    `M ${x0} ${y0Top}`,
                    `C ${cx} ${y0Top}, ${cx} ${y1Top}, ${x1} ${y1Top}`,
                    `L ${x1} ${y1Bottom}`,
                    `C ${cx} ${y1Bottom}, ${cx} ${y0Bottom}, ${x0} ${y0Bottom}`,
                    'Z',
                ].join(' ');

                return {
                    id: `${l.source}__${l.target}__${idx}`,
                    idx,
                    source: src,
                    target: tgt,
                    value: val,
                    color: l.color || src.color || '#818CF8',
                    path,
                    midXPercent: (((x0 + x1) / 2) / viewBoxWidth) * 100,
                    midYPercent: (((y0Top + y0Bottom + y1Top + y1Bottom) / 4) / height) * 100,
                };
            })
            .filter(Boolean);

        return {
            laidOutNodes: Array.from(positionedNodes.values()),
            laidOutLinks,
            maxCol,
        };
    }, [nodes, links, height, viewBoxWidth]);

    const activeLink =
        hoveredLinkIdx !== null
            ? layout.laidOutLinks.find((l) => l.idx === hoveredLinkIdx)
            : null;

    return (
        <ChartWrapper data-testid="sankey-chart">
            <StyledSvg
                viewBox={`0 0 ${viewBoxWidth} ${height}`}
                role="img"
                aria-label={ariaLabel}
            >
                <defs>
                    {layout.laidOutLinks.map((link) => (
                        <linearGradient
                            key={`grad-${link.id}`}
                            id={`sankey-grad-${link.id.replace(/[^a-zA-Z0-9_-]/g, '_')}`}
                            gradientUnits="userSpaceOnUse"
                            x1={link.source.x + link.source.width}
                            y1="0"
                            x2={link.target.x}
                            y2="0"
                        >
                            <stop offset="0%" stopColor={link.source.color || '#818CF8'} stopOpacity="0.65" />
                            <stop offset="100%" stopColor={link.target.color || '#10B981'} stopOpacity="0.65" />
                        </linearGradient>
                    ))}
                </defs>

                {/* Ribbon links */}
                <g>
                    {layout.laidOutLinks.map((link) => {
                        const gradId = `sankey-grad-${link.id.replace(/[^a-zA-Z0-9_-]/g, '_')}`;
                        const isHighlighted =
                            hoveredLinkIdx === link.idx ||
                            hoveredNodeId === link.source.id ||
                            hoveredNodeId === link.target.id;
                        const isDimmed =
                            (hoveredLinkIdx !== null || hoveredNodeId !== null) && !isHighlighted;

                        return (
                            <path
                                key={link.id}
                                d={link.path}
                                fill={`url(#${gradId})`}
                                opacity={isDimmed ? 0.16 : isHighlighted ? 0.92 : 0.55}
                                style={{ transition: 'opacity 150ms ease', cursor: 'pointer' }}
                                onMouseEnter={() => setHoveredLinkIdx(link.idx)}
                                onMouseLeave={() => setHoveredLinkIdx(null)}
                            >
                                <title>
                                    {`${link.source.label} → ${link.target.label}: ${formatValue(link.value)}`}
                                </title>
                            </path>
                        );
                    })}
                </g>

                {/* Nodes & crisp high-contrast labels */}
                <g>
                    {layout.laidOutNodes.map((node) => {
                        const isLastCol = node.column === layout.maxCol && layout.maxCol > 0;
                        // With 4+ columns the last column's inside-left label collides with the previous column's labels,
                        // so it sits above its node instead.
                        const labelAbove = isLastCol && layout.maxCol >= 3;
                        const labelX = isLastCol ? (labelAbove ? node.x + node.width : node.x - 10) : node.x + node.width + 10;
                        const textAnchor = isLastCol ? 'end' : 'start';
                        const centerY = labelAbove ? Math.max(node.y - 20, 22) : node.y + node.height / 2;
                        const isNodeActive = hoveredNodeId === node.id;

                        return (
                            <g
                                key={node.id}
                                onMouseEnter={() => setHoveredNodeId(node.id)}
                                onMouseLeave={() => setHoveredNodeId(null)}
                                style={{ cursor: 'pointer' }}
                            >
                                <rect
                                    x={node.x}
                                    y={node.y}
                                    width={node.width}
                                    height={node.height}
                                    rx={3}
                                    fill={node.color || '#818CF8'}
                                    stroke={isNodeActive ? '#FFFFFF' : 'rgba(255,255,255,0.22)'}
                                    strokeWidth={isNodeActive ? 1.5 : 0.75}
                                />
                                <text
                                    x={labelX}
                                    y={node.sublabel ? centerY - 5 : centerY + 4}
                                    textAnchor={textAnchor}
                                    fill="#F3F4F6"
                                    fontSize="12.5"
                                    fontWeight="600"
                                    fontFamily="Inter Variable, Inter, system-ui, sans-serif"
                                    style={{
                                        paintOrder: 'stroke',
                                        stroke: 'rgba(7, 6, 20, 0.9)',
                                        strokeWidth: '4px',
                                        strokeLinejoin: 'round',
                                    }}
                                >
                                    {node.label}
                                </text>
                                {node.sublabel && (
                                    <text
                                        x={labelX}
                                        y={centerY + 11}
                                        textAnchor={textAnchor}
                                        fill="#A7B3C6"
                                        fontSize="11.5"
                                        fontWeight="500"
                                        fontFamily="Inter Variable, Inter, system-ui, sans-serif"
                                        style={{
                                            paintOrder: 'stroke',
                                            stroke: 'rgba(7, 6, 20, 0.9)',
                                            strokeWidth: '4px',
                                            strokeLinejoin: 'round',
                                        }}
                                    >
                                        {node.sublabel}
                                    </text>
                                )}
                            </g>
                        );
                    })}
                </g>
            </StyledSvg>

            {activeLink && (
                <TooltipBox $x={activeLink.midXPercent} $y={activeLink.midYPercent}>
                    <div className="title">
                        {activeLink.source.label} → {activeLink.target.label}
                    </div>
                    <div className="value">{formatValue(activeLink.value)}</div>
                </TooltipBox>
            )}
        </ChartWrapper>
    );
};

export default SankeyChart;
