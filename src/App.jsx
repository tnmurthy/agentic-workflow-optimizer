import React, { useState, useEffect, lazy, Suspense } from 'react';
import styled from 'styled-components';
import { LayoutDashboard, Cpu, Database, MessageSquare, FileText, Sparkles, Presentation, ChevronDown, ChevronUp, Lightbulb } from 'lucide-react';
import Header from './components/Header';
import ExecDashboard from './components/ExecDashboard';
import WorkflowDiagram from './components/WorkflowDiagram';
import TokenComparison from './components/TokenComparison';
import CostCalculator from './components/CostCalculator';
import ProjectionCharts from './components/ProjectionCharts';
import TokenizerInput from './components/TokenizerInput';
import ProviderComparison from './components/ProviderComparison';
import ExportTools from './components/ExportTools';
import Gamification from './components/Gamification';
const AboutModal = lazy(() => import('./components/AboutModal'));
const ProjectInfo = lazy(() => import('./components/ProjectInfo'));
import TokenFlowSankey from './components/TokenFlowSankey';
import CostBreakdownSankey from './components/CostBreakdownSankey';
import AgenticFlywheel from './components/AgenticFlywheel';
import BowtieDiagram from './components/BowtieDiagram';
import TcoWaterfall from './components/TcoWaterfall';
import SelfHealingFunnel from './components/SelfHealingFunnel';
import RunTrace from './components/RunTrace';
const PresentationDeck = lazy(() => import('./components/PresentationDeck'));
import BenchmarkMode from './components/BenchmarkMode';
import ScenarioBuilder from './components/ScenarioBuilder';
import { Toaster, toast } from 'react-hot-toast';
import { defaultPricing, monolithicTokens } from './data/workflowData';
import { llmProviders as staticFallbackProviders } from './data/llmProviders';
import { fetchLatestPricing } from './utils/pricingApi';

/* ── Case Study Preset Profiles ────────────────────────── */
const caseStudies = [
    {
        id: 'credit_underwriting',
        name: 'Fortune 500 Credit Underwriting (RAG)',
        icon: 'database',
        description: 'Automating high-precision risk analysis across thousands of reports.',
        financials: {
            volume: 150000,
            tokens: 150000000,
            laborRate: 55,
            auditTime: 12,
            devFte: 3,
            buildWeeks: 6,
            builderRate: 83.33 // scales to ~$60K setup CapEx
        },
        monolithic: {
            errorRate: 14
        },
        agentic: {
            errorRate: 1.5
        }
    },
    {
        id: 'telco_routing',
        name: 'Telco Support Ticket Router (Classification)',
        icon: 'message',
        description: 'Intelligent triage and routing of support tickets and chats.',
        financials: {
            volume: 800000,
            tokens: 80000000,
            laborRate: 32,
            auditTime: 8,
            devFte: 2,
            buildWeeks: 6,
            builderRate: 93.75 // scales to $45K setup CapEx
        },
        monolithic: {
            errorRate: 20
        },
        agentic: {
            errorRate: 3.0
        }
    },
    {
        id: 'healthcare_claims',
        name: 'Healthcare Compliance (Summarization)',
        icon: 'file',
        description: 'Analyzing and validating patient documents for insurance claims.',
        financials: {
            volume: 250000,
            tokens: 300000000,
            laborRate: 65,
            auditTime: 20,
            devFte: 4,
            buildWeeks: 6,
            builderRate: 83.33 // scales to ~$80K setup CapEx
        },
        monolithic: {
            errorRate: 16
        },
        agentic: {
            errorRate: 1.0
        }
    }
];

const renderPresetIcon = (iconName) => {
    switch (iconName) {
        case 'database': return <Database size={16} />;
        case 'message': return <MessageSquare size={16} />;
        case 'file': return <FileText size={16} />;
        default: return <Database size={16} />;
    }
};

/* ── Styled Components ─────────────────────────────────── */
const AppContainer = styled.div``;

const Section = styled.div`
    margin-top: var(--spacing-xl);
`;

const GridSection = styled.div`
    margin-top: var(--spacing-xl);
`;

const Footer = styled.footer`
    margin-top: var(--spacing-xl);
    padding: var(--spacing-lg);
    text-align: center;
    border-top: 1px solid var(--glass-border);
`;

const FooterHeading = styled.p`
    margin-bottom: 0.5rem;
    font-size: 1.1rem;
    font-weight: bold;
    color: var(--text-primary);
`;

const FooterText = styled.p`
    margin-bottom: 0;
    opacity: 0.7;
    font-size: 0.9rem;
`;

const TabBar = styled.nav`
    display: flex;
    gap: 0.25rem;
    padding: 0.5rem;
    background: var(--bg-card);
    border: 1px solid var(--glass-border);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-md);
    margin-top: var(--spacing-lg);
    overflow-x: auto;
    flex-wrap: nowrap;
`;

const TabButton = styled.button`
    display: flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.6rem 1.1rem;
    border: none;
    border-radius: var(--radius-md);
    font-size: 0.9rem;
    font-weight: 600;
    cursor: pointer;
    transition: all var(--transition-base);
    white-space: nowrap;
    background: ${({ $active }) => $active ? 'var(--gradient-accent)' : 'transparent'};
    color: ${({ $active }) => $active ? '#fff' : 'var(--text-secondary)'};
    box-shadow: ${({ $active }) => $active ? 'var(--shadow-md)' : 'none'};

    &:hover {
        background: ${({ $active }) => $active ? 'var(--gradient-accent)' : 'var(--bg-tertiary)'};
        color: ${({ $active }) => $active ? '#fff' : 'var(--text-primary)'};
    }
`;

const TabContent = styled.div`
    display: ${({ $active }) => $active ? 'block' : 'none'};
`;

const DashboardLayout = styled.div`
    display: grid;
    grid-template-columns: 315px 1fr;
    gap: 0.75rem;
    margin-top: 0;
    align-items: stretch;

    @media (max-width: 1080px) {
        grid-template-columns: 1fr;
    }
`;

const SidebarColumn = styled.div`
    display: flex;
    flex-direction: column;
`;

const MainColumn = styled.div`
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
    min-width: 0;
`;

const CockpitToolbar = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    flex-wrap: wrap;
    padding: 0.4rem 0.6rem;
    background: var(--bg-card);
    border: 1px solid var(--glass-border);
    border-radius: var(--radius-md);
`;

const LensGroup = styled.div`
    display: flex;
    align-items: center;
    gap: 0.25rem;
    flex-wrap: wrap;
`;

const LensPill = styled.button`
    border: 1px solid ${({ $active }) => ($active ? 'var(--accent-primary)' : 'transparent')};
    background: ${({ $active }) => ($active ? 'rgba(129, 140, 248, 0.22)' : 'transparent')};
    color: ${({ $active }) => ($active ? '#ffffff' : 'var(--text-secondary)')};
    font-size: 0.75rem;
    font-weight: 700;
    padding: 0.32rem 0.65rem;
    border-radius: var(--radius-sm);
    cursor: pointer;
    white-space: nowrap;
    transition: all var(--transition-base);

    &:hover {
        background: ${({ $active }) => ($active ? 'rgba(129, 140, 248, 0.28)' : 'rgba(255, 255, 255, 0.06)')};
        color: #ffffff;
    }
`;

const VerdictStrip = styled.div`
    padding: 0.45rem 0.75rem;
    border-radius: var(--radius-sm);
    background: rgba(16, 185, 129, 0.08);
    border: 1px solid rgba(16, 185, 129, 0.22);
    border-left: 3px solid var(--accent-success);
    font-size: 0.78rem;
    color: var(--text-secondary);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    flex-wrap: wrap;

    strong {
        color: var(--accent-success);
    }
`;

const PresetCard = styled.div`
    background: var(--bg-card);
    border: 1px solid var(--glass-border);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-sm);
    overflow: hidden;
`;

const PresetGrid = styled.div`
    display: flex;
    flex-direction: column;
    gap: var(--spacing-xs);
`;

const PresetButton = styled.button`
    display: flex;
    align-items: flex-start;
    gap: var(--spacing-sm);
    width: 100%;
    padding: var(--spacing-sm);
    border: 1px solid ${({ $active }) => $active ? 'var(--accent-primary)' : 'transparent'};
    border-radius: var(--radius-md);
    background: ${({ $active }) => $active ? 'rgba(129, 140, 248, 0.08)' : 'transparent'};
    color: var(--text-primary);
    cursor: pointer;
    transition: all var(--transition-base);
    text-align: left;

    &:hover {
        background: rgba(255, 255, 255, 0.03);
        border-color: ${({ $active }) => $active ? 'var(--accent-primary)' : 'var(--glass-border)'};
    }

    .icon-container {
        color: ${({ $active }) => $active ? 'var(--accent-primary)' : 'var(--text-secondary)'};
        display: flex;
        align-items: center;
        justify-content: center;
        margin-top: 0.15rem;
        flex-shrink: 0;
    }

    .info-container {
        display: flex;
        flex-direction: column;
    }

    .title {
        font-size: 0.825rem;
        font-weight: 700;
        color: var(--text-primary);
    }

    .desc {
        font-size: 0.75rem;
        color: var(--text-secondary);
        margin-top: 0.15rem;
        line-height: 1.35;
    }
`;

const TechSection = styled.section`
    margin-top: var(--spacing-xl);
    padding: var(--spacing-lg);
    background: var(--bg-card);
    border: 1px solid var(--glass-border);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-md);
`;

const TechSectionHeader = styled.div`
    border-bottom: 1px solid var(--glass-border);
    padding-bottom: var(--spacing-md);
    margin-bottom: var(--spacing-lg);

    h2 {
        font-size: 1.5rem;
        color: var(--accent-primary);
        margin-bottom: 0.25rem;
        margin-top: 0;
    }
    p {
        font-size: 0.95rem;
        color: var(--text-secondary);
        margin: 0;
    }
`;

const TechStepBadge = styled.span`
    display: inline-block;
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    padding: 0.2rem 0.6rem;
    border-radius: var(--radius-sm);
    background: rgba(129, 140, 248, 0.1);
    color: var(--accent-primary);
    margin-bottom: 0.5rem;
    border: 1px solid rgba(129, 140, 248, 0.2);
`;

const NarrativeConnector = styled.div`
    margin-top: var(--spacing-lg);
    padding: var(--spacing-md);
    background: rgba(99, 102, 241, 0.04);
    border: 1px dashed rgba(99, 102, 241, 0.25);
    border-radius: var(--radius-md);
    font-size: 0.9rem;
    color: var(--text-secondary);
    display: flex;
    align-items: center;
    gap: var(--spacing-sm);

    strong {
        color: var(--accent-secondary);
    }
`;

const CommentaryCard = styled.div`
    background: rgba(129, 140, 248, 0.04);
    border: 1px solid rgba(129, 140, 248, 0.15);
    border-left: 4px solid var(--accent-primary);
    border-radius: var(--radius-md);
    padding: var(--spacing-sm) var(--spacing-md);
    margin-bottom: var(--spacing-md);
    font-size: 0.88rem;
    color: var(--text-secondary);
    line-height: 1.45;

    h4 {
        color: var(--accent-primary);
        font-size: 0.95rem;
        margin-top: 0;
        margin-bottom: 0.35rem;
        display: flex;
        align-items: center;
        gap: 0.4rem;
        text-transform: uppercase;
        letter-spacing: 0.05em;
    }
`;

const AccordionStep = styled.div`
    border: 1px solid var(--glass-border);
    border-radius: var(--radius-md);
    background: var(--bg-card);
    margin-bottom: var(--spacing-sm);
    overflow: hidden;
    transition: all var(--transition-base);
    box-shadow: var(--shadow-sm);

    &:hover {
        border-color: rgba(129, 140, 248, 0.25);
        box-shadow: var(--shadow-md);
    }
`;

const AccordionHeader = styled.button`
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: var(--spacing-md);
    background: transparent;
    border: none;
    cursor: pointer;
    text-align: left;
    transition: background var(--transition-base);

    &:hover {
        background: rgba(0, 0, 0, 0.015);
    }
`;

const AccordionTitleBlock = styled.div`
    display: flex;
    flex-direction: column;
    gap: 0.25rem;

    .title-row {
        display: flex;
        align-items: center;
        gap: var(--spacing-sm);
        flex-wrap: wrap;
    }

    h3 {
        font-size: 1.15rem;
        color: var(--text-primary);
        margin: 0;
        line-height: 1.2;
    }
    
    p {
        font-size: 0.85rem;
        color: var(--text-secondary);
        margin: 0;
        line-height: 1.4;
    }
`;

const AccordionContent = styled.div`
    padding: var(--spacing-md);
    border-top: 1px solid var(--glass-border);
    background: rgba(255, 255, 255, 0.01);
    animation: fadeIn 0.3s ease-out;
`;

const AdvanceButton = styled.button`
    margin-left: auto;
    padding: 0.4rem 0.9rem;
    font-size: 0.78rem;
    font-weight: 700;
    border-radius: var(--radius-sm);
    border: 1px solid var(--accent-primary);
    background: transparent;
    color: var(--accent-primary);
    cursor: pointer;
    transition: all var(--transition-base);
    white-space: nowrap;

    &:hover {
        background: var(--accent-primary);
        color: white;
    }
`;

const TABS = [
    { id: 'executive', label: '1. Executive Cockpit', Icon: LayoutDashboard },
    { id: 'technical', label: '2. Architecture Deep Dive', Icon: Cpu },
];

const EXEC_LENSES = [
    { id: 'overview', label: 'Overview (Waterfall + J-Curve)' },
    { id: 'sankey', label: 'Cost Sankey' },
    { id: 'flywheel', label: 'Value Flywheel' },
    { id: 'bowtie', label: 'Bowtie' },
    { id: 'jcurve', label: '5-Yr J-Curve' },
];

const ARCH_LENSES = [
    { id: 'pipeline', label: '1. Pipeline & Funnel' },
    { id: 'tokenizer', label: '2. Live Tokenizer' },
    { id: 'sankeys', label: '3. Payload & Cost Sankeys' },
    { id: 'scenarios', label: '4. Benchmarks & Builder' },
    { id: 'models', label: '5. Live Models & Pareto' },
    { id: 'brief', label: '6. Strategic Brief' },
    { id: 'trace', label: '7. Run Trace & Badges' },
];

function App() {
    // LLM pricing list (dynamically updated via OpenRouter)
    const [providers, setProviders] = useState(staticFallbackProviders);
    const [selectedModelId, setSelectedModelId] = useState(
        staticFallbackProviders[0]?.models[0]?.id || ''
    );
    const [pricingSyncInfo, setPricingSyncInfo] = useState({
        source: 'fallback',
        syncedAt: null,
        isSyncing: false,
    });
    const [pricePerThousand, setPricePerThousand] = useState(defaultPricing.pricePerThousandTokens);
    const [monthlyRequests, setMonthlyRequests] = useState(150000);
    const [monthlyTokens, setMonthlyTokens] = useState(150000000);
    
    // Executive Business Case & Enterprise ROI assumptions
    const [laborRate, setLaborRate] = useState(55); // USD/hour
    const [auditTime, setAuditTime] = useState(12); // minutes
    const [monoError, setMonoError] = useState(14); // % failure rate
    const [agenticError, setAgenticError] = useState(1.5); // % failure rate
    
    // Solutions Architect & PM ROI inputs
    const [cacheHitRate, setCacheHitRate] = useState(30); // % cache hits
    const [frontierMix, setFrontierMix] = useState(40); // % frontier models
    const [contractDiscount, setContractDiscount] = useState(15); // % contract discount
    const [devFte, setDevFte] = useState(3); // FTEs
    const [buildWeeks, setBuildWeeks] = useState(6); // Weeks
    const [builderRate, setBuilderRate] = useState(83.33); // $/hr
    const [maintenancePercent, setMaintenancePercent] = useState(15); // % CapEx

    const [isAboutOpen, setIsAboutOpen] = useState(false);
    const [isPresentationOpen, setIsPresentationOpen] = useState(false);
    const [tokenAnalysis, setTokenAnalysis] = useState(null);
    const [activeTab, setActiveTab] = useState('executive');
    const [activeLens, setActiveLens] = useState('overview');
    const [activeArchLens, setActiveArchLens] = useState('pipeline');
    const [selectedPresetId, setSelectedPresetId] = useState('credit_underwriting');

    const syncPricing = async (forceRefresh = false) => {
        if (forceRefresh) {
            setPricingSyncInfo((prev) => ({ ...prev, isSyncing: true }));
        }
        const result = await fetchLatestPricing({ forceRefresh });
        const nextProviders = result?.providers?.length ? result.providers : staticFallbackProviders;
        setProviders(nextProviders);
        setPricingSyncInfo({
            source: result?.source || 'fallback',
            syncedAt: result?.syncedAt || null,
            isSyncing: false,
        });

        const allModels = nextProviders.flatMap((p) => p.models);
        const existing = allModels.find((m) => m.id === selectedModelId);
        const target = existing || allModels[0];
        if (target) {
            setSelectedModelId(target.id);
            if (forceRefresh) {
                const blendedPer1K = ((target.inputCostPer1M + target.outputCostPer1M) / 2) / 1000;
                if (blendedPer1K > 0) {
                    setPricePerThousand(parseFloat(blendedPer1K.toFixed(6)));
                }
            }
        }
    };

    // Fetch dynamic pricing and latest models from OpenRouter API on mount
    useEffect(() => {
        syncPricing(false);
    }, []);

    // Helper to calculate custom setup CapEx based on PM inputs
    const calculatedImplCost = devFte * buildWeeks * 40 * builderRate;

    const handleApplyPreset = (presetId) => {
        const cs = caseStudies.find(c => c.id === presetId);
        if (!cs) return;
        setSelectedPresetId(cs.id);
        setMonthlyRequests(cs.financials.volume);
        setMonthlyTokens(cs.financials.tokens);
        setLaborRate(cs.financials.laborRate);
        setAuditTime(cs.financials.auditTime);
        setMonoError(cs.monolithic.errorRate);
        setAgenticError(cs.agentic.errorRate);
        
        // Match FTE parameters to preset cost
        setDevFte(cs.financials.devFte);
        setBuildWeeks(cs.financials.buildWeeks);
        setBuilderRate(cs.financials.builderRate);
    };

    return (
        <AppContainer className="container">
            <Toaster position="top-right" />
            <Suspense fallback={null}>
                {isAboutOpen && <AboutModal isOpen={isAboutOpen} onClose={() => setIsAboutOpen(false)} />}
            </Suspense>
            
            {/* Presentation Mode Slideshow overlay */}
            {isPresentationOpen && (
                <Suspense fallback={null}><PresentationDeck
                    isOpen={isPresentationOpen}
                    onClose={() => setIsPresentationOpen(false)}
                    pricePerThousand={pricePerThousand}
                    monthlyRequests={monthlyRequests}
                    monthlyTokens={monthlyTokens}
                    laborRate={laborRate}
                    auditTime={auditTime}
                    monoError={monoError}
                    agenticError={agenticError}
                    implCost={calculatedImplCost}
                    cacheHitRate={cacheHitRate}
                    frontierMix={frontierMix}
                    contractDiscount={contractDiscount}
                    maintenancePercent={maintenancePercent}
                /></Suspense>
            )}

            {/* Compact Single-Row Executive Header */}
            <Header
                onAboutClick={() => setIsAboutOpen(true)}
                onEnterPresentation={() => setIsPresentationOpen(true)}
                tabs={TABS}
                activeTab={activeTab}
                onTabChange={setActiveTab}
            />

            {/* Tab: Single-Screen Executive ROI Cockpit */}
            <TabContent $active={activeTab === 'executive'} role="tabpanel" id="tabpanel-executive" aria-labelledby="tab-executive" className="executive-cockpit">
                {/* Full-width 6-tile Executive KPI Ribbon */}
                <ExecDashboard
                    pricePerThousand={pricePerThousand}
                    monthlyRequests={monthlyRequests}
                    monthlyTokens={monthlyTokens}
                    laborRate={laborRate}
                    auditTime={auditTime}
                    monoError={monoError}
                    agenticError={agenticError}
                    implCost={calculatedImplCost}
                    cacheHitRate={cacheHitRate}
                    frontierMix={frontierMix}
                    contractDiscount={contractDiscount}
                    maintenancePercent={maintenancePercent}
                    compact={true}
                    onEnterPresentation={() => setIsPresentationOpen(true)}
                />

                <DashboardLayout className="executive-layout">
                    <SidebarColumn>
                        <CostCalculator
                            pricePerThousand={pricePerThousand}
                            onPriceChange={setPricePerThousand}
                            laborRate={laborRate}
                            onLaborRateChange={setLaborRate}
                            auditTime={auditTime}
                            onAuditTimeChange={setAuditTime}
                            monoError={monoError}
                            onMonoErrorChange={setMonoError}
                            agenticError={agenticError}
                            onAgenticErrorChange={setAgenticError}
                            devFte={devFte}
                            onDevFteChange={setDevFte}
                            buildWeeks={buildWeeks}
                            onBuildWeeksChange={setBuildWeeks}
                            builderRate={builderRate}
                            onBuilderRateChange={setBuilderRate}
                            maintenancePercent={maintenancePercent}
                            onMaintenancePercentChange={setMaintenancePercent}
                            cacheHitRate={cacheHitRate}
                            onCacheHitRateChange={setCacheHitRate}
                            frontierMix={frontierMix}
                            onFrontierMixChange={setFrontierMix}
                            contractDiscount={contractDiscount}
                            onContractDiscountChange={setContractDiscount}
                            monthlyRequests={monthlyRequests}
                            onMonthlyRequestsChange={setMonthlyRequests}
                            monthlyTokens={monthlyTokens}
                            onMonthlyTokensChange={setMonthlyTokens}
                            selectedPresetId={selectedPresetId}
                            onApplyPreset={handleApplyPreset}
                            providers={providers}
                            selectedModelId={selectedModelId}
                            onSelectModel={(modelId, blendedRate) => {
                                setSelectedModelId(modelId);
                                setPricePerThousand(blendedRate);
                            }}
                            pricingSyncInfo={pricingSyncInfo}
                            onRefreshPricing={() => syncPricing(true)}
                        />
                    </SidebarColumn>

                    <MainColumn>
                        {/* Visual Lens Switcher + Inline Exports */}
                        <CockpitToolbar>
                            <LensGroup role="tablist" aria-label="Executive visual lens">
                                {EXEC_LENSES.map((lens) => (
                                    <LensPill
                                        key={lens.id}
                                        type="button"
                                        role="tab"
                                        aria-selected={activeLens === lens.id}
                                        $active={activeLens === lens.id}
                                        onClick={() => setActiveLens(lens.id)}
                                    >
                                        {lens.label}
                                    </LensPill>
                                ))}
                            </LensGroup>

                            <ExportTools
                                pricePerThousand={pricePerThousand}
                                monthlyRequests={monthlyRequests}
                                monthlyTokens={monthlyTokens}
                                laborRate={laborRate}
                                auditTime={auditTime}
                                monoError={monoError}
                                agenticError={agenticError}
                                implCost={calculatedImplCost}
                                cacheHitRate={cacheHitRate}
                                frontierMix={frontierMix}
                                contractDiscount={contractDiscount}
                                maintenancePercent={maintenancePercent}
                                compact={true}
                            />
                        </CockpitToolbar>

                        {/* Single-Screen Active Visual Stage */}
                        {activeLens === 'overview' && (
                            <div className="grid grid-2" style={{ gap: '0.75rem', alignItems: 'stretch' }}>
                                <TcoWaterfall
                                    pricePerThousand={pricePerThousand}
                                    monthlyRequests={monthlyRequests}
                                    laborRate={laborRate}
                                    auditTime={auditTime}
                                    monoError={monoError}
                                    agenticError={agenticError}
                                    implCost={calculatedImplCost}
                                    cacheHitRate={cacheHitRate}
                                    frontierMix={frontierMix}
                                    contractDiscount={contractDiscount}
                                    maintenancePercent={maintenancePercent}
                                />
                                <ProjectionCharts
                                    pricePerThousand={pricePerThousand}
                                    monthlyRequests={monthlyRequests}
                                    monthlyTokens={monthlyTokens}
                                    laborRate={laborRate}
                                    auditTime={auditTime}
                                    monoError={monoError}
                                    agenticError={agenticError}
                                    implCost={calculatedImplCost}
                                    cacheHitRate={cacheHitRate}
                                    frontierMix={frontierMix}
                                    contractDiscount={contractDiscount}
                                    maintenancePercent={maintenancePercent}
                                    compact={true}
                                />
                            </div>
                        )}

                        {activeLens === 'sankey' && (
                            <CostBreakdownSankey
                                pricePerThousand={pricePerThousand}
                                monthlyRequests={monthlyRequests}
                                laborRate={laborRate}
                                auditTime={auditTime}
                                monoError={monoError}
                                agenticError={agenticError}
                                cacheHitRate={cacheHitRate}
                                frontierMix={frontierMix}
                                contractDiscount={contractDiscount}
                            />
                        )}

                        {activeLens === 'flywheel' && (
                            <AgenticFlywheel
                                pricePerThousand={pricePerThousand}
                                monthlyRequests={monthlyRequests}
                                laborRate={laborRate}
                                auditTime={auditTime}
                                monoError={monoError}
                                agenticError={agenticError}
                                implCost={calculatedImplCost}
                                cacheHitRate={cacheHitRate}
                                frontierMix={frontierMix}
                                contractDiscount={contractDiscount}
                                maintenancePercent={maintenancePercent}
                            />
                        )}

                        {activeLens === 'bowtie' && (
                            <BowtieDiagram
                                pricePerThousand={pricePerThousand}
                                monthlyRequests={monthlyRequests}
                                laborRate={laborRate}
                                auditTime={auditTime}
                                monoError={monoError}
                                agenticError={agenticError}
                                cacheHitRate={cacheHitRate}
                                frontierMix={frontierMix}
                                contractDiscount={contractDiscount}
                            />
                        )}

                        {activeLens === 'jcurve' && (
                            <ProjectionCharts
                                pricePerThousand={pricePerThousand}
                                monthlyRequests={monthlyRequests}
                                monthlyTokens={monthlyTokens}
                                laborRate={laborRate}
                                auditTime={auditTime}
                                monoError={monoError}
                                agenticError={agenticError}
                                implCost={calculatedImplCost}
                                cacheHitRate={cacheHitRate}
                                frontierMix={frontierMix}
                                contractDiscount={contractDiscount}
                                maintenancePercent={maintenancePercent}
                                compact={true}
                            />
                        )}

                        <VerdictStrip>
                            <span>
                                <strong>CXO Verdict:</strong> Automated schema repair ({monoError}% → {agenticError}%) + {cacheHitRate}% semantic caching decouple human audit headcount from volume growth.
                            </span>
                            <button
                                type="button"
                                onClick={() => setActiveTab('technical')}
                                style={{
                                    background: 'transparent',
                                    border: 'none',
                                    color: 'var(--accent-primary)',
                                    fontWeight: 700,
                                    fontSize: '0.75rem',
                                    cursor: 'pointer',
                                    whiteSpace: 'nowrap',
                                }}
                            >
                                Open Architecture Deep Dive →
                            </button>
                        </VerdictStrip>
                    </MainColumn>
                </DashboardLayout>
            </TabContent>

            {/* Tab: Single-Page Architecture Deep Dive Cockpit */}
            <TabContent $active={activeTab === 'technical'} role="tabpanel" id="tabpanel-technical" aria-labelledby="tab-technical" className="architecture-cockpit">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                    <CockpitToolbar>
                        <LensGroup role="tablist" aria-label="Architecture deep dive modules">
                            {ARCH_LENSES.map((lens) => (
                                <LensPill
                                    key={lens.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={activeArchLens === lens.id}
                                    $active={activeArchLens === lens.id}
                                    onClick={() => setActiveArchLens(lens.id)}
                                >
                                    {lens.label}
                                </LensPill>
                            ))}
                        </LensGroup>

                        <button
                            type="button"
                            onClick={() => setActiveTab('executive')}
                            style={{
                                background: 'transparent',
                                border: '1px solid var(--glass-border)',
                                borderRadius: 'var(--radius-sm)',
                                padding: '0.32rem 0.65rem',
                                color: 'var(--accent-primary)',
                                fontWeight: 700,
                                fontSize: '0.75rem',
                                cursor: 'pointer',
                                whiteSpace: 'nowrap',
                            }}
                        >
                            ← Executive Cockpit
                        </button>
                    </CockpitToolbar>

                    {activeArchLens === 'pipeline' && (
                        <div className="grid grid-2" style={{ gap: '0.75rem', alignItems: 'stretch' }}>
                            <WorkflowDiagram />
                            <SelfHealingFunnel
                                monthlyRequests={monthlyRequests}
                                cacheHitRate={cacheHitRate}
                                monoError={monoError}
                                agenticError={agenticError}
                            />
                        </div>
                    )}

                    {activeArchLens === 'tokenizer' && (
                        <div className="grid grid-2" style={{ gap: '0.75rem', alignItems: 'start' }}>
                            <TokenizerInput
                                analysis={tokenAnalysis}
                                onAnalysisChange={setTokenAnalysis}
                            />
                            <TokenComparison />
                        </div>
                    )}

                    {activeArchLens === 'sankeys' && (
                        <div className="grid grid-2" style={{ gap: '0.75rem', alignItems: 'stretch' }}>
                            <TokenFlowSankey tokenAnalysis={tokenAnalysis} />
                            <CostBreakdownSankey
                                pricePerThousand={pricePerThousand}
                                monthlyRequests={monthlyRequests}
                                laborRate={laborRate}
                                auditTime={auditTime}
                                monoError={monoError}
                                agenticError={agenticError}
                                cacheHitRate={cacheHitRate}
                                frontierMix={frontierMix}
                                contractDiscount={contractDiscount}
                            />
                        </div>
                    )}

                    {activeArchLens === 'scenarios' && (
                        <div className="grid grid-2" style={{ gap: '0.75rem', alignItems: 'start' }}>
                            <BenchmarkMode
                                setMonthlyRequests={setMonthlyRequests}
                                setMonthlyTokens={setMonthlyTokens}
                                setLaborRate={setLaborRate}
                                setAuditTime={setAuditTime}
                                setMonoError={setMonoError}
                                setAgenticError={setAgenticError}
                            />
                            <ScenarioBuilder
                                onApplyScenario={(customAgents, name) => {
                                    const agenticTokens = customAgents.reduce((s, a) => s + Number(a.tokens || 0), 0);
                                    setTokenAnalysis({
                                        monolithicTokens,
                                        agenticTokens,
                                        agenticBreakdown: customAgents.map((a) => ({
                                            id: a.id,
                                            name: a.name,
                                            actualTokens: Number(a.tokens || 0),
                                            color: a.color,
                                        })),
                                    });
                                    toast.success(`Synced "${name}" (${agenticTokens} tok) to Token Sankey`);
                                }}
                            />
                        </div>
                    )}

                    {activeArchLens === 'models' && (
                        <ProviderComparison
                            providers={providers}
                            pricingSyncInfo={pricingSyncInfo}
                            onRefreshPricing={() => syncPricing(true)}
                            onApplyModelRate={(blendedRate, model) => {
                                setSelectedModelId(model.id);
                                setPricePerThousand(blendedRate);
                            }}
                        />
                    )}

                    {activeArchLens === 'brief' && <Suspense fallback={<div className="card" style={{ padding: 'var(--spacing-lg)' }}>Loading brief…</div>}><ProjectInfo /></Suspense>}

                    {activeArchLens === 'trace' && (
                        <div className="grid grid-2" style={{ gap: '0.75rem', alignItems: 'start' }}>
                            <RunTrace />
                            <Gamification
                                monthlyTokens={monthlyTokens}
                                monthlyRequests={monthlyRequests}
                                pricePerThousand={pricePerThousand}
                            />
                        </div>
                    )}
                </div>
            </TabContent>
        </AppContainer>
    );
}

export default App;
