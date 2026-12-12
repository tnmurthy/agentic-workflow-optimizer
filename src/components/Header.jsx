import React from 'react';
import styled from 'styled-components';
import { Workflow, BookOpen, Presentation } from 'lucide-react';

const TopBar = styled.header`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.55rem 0.9rem;
    margin-bottom: 0.65rem;
    background: linear-gradient(135deg, rgba(67, 56, 202, 0.92) 0%, rgba(109, 40, 217, 0.92) 100%);
    border: 1px solid rgba(129, 140, 248, 0.35);
    border-radius: var(--radius-md);
    box-shadow: var(--shadow-md);
    flex-wrap: wrap;
`;

const Brand = styled.div`
    display: flex;
    align-items: center;
    gap: 0.6rem;
    min-width: 0;
`;

const Title = styled.h1`
    margin: 0;
    font-size: 1.15rem;
    font-weight: 800;
    line-height: 1.1;
    background: none;
    -webkit-background-clip: unset;
    -webkit-text-fill-color: #ffffff;
    background-clip: unset;
    color: #ffffff;
    letter-spacing: -0.01em;
`;

const Subtitle = styled.p`
    margin: 0.1rem 0 0 0;
    font-size: 0.75rem;
    color: rgba(255, 255, 255, 0.8);
    line-height: 1.1;
`;

const CenterNav = styled.nav`
    display: flex;
    align-items: center;
    gap: 0.25rem;
    background: rgba(7, 6, 20, 0.35);
    padding: 0.2rem;
    border-radius: var(--radius-sm);
    border: 1px solid rgba(255, 255, 255, 0.14);
`;

const NavTab = styled.button`
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.36rem 0.75rem;
    border: none;
    border-radius: calc(var(--radius-sm) - 2px);
    font-size: 0.78rem;
    font-weight: 700;
    cursor: pointer;
    white-space: nowrap;
    transition: all var(--transition-base);
    background: ${({ $active }) => ($active ? '#ffffff' : 'transparent')};
    color: ${({ $active }) => ($active ? '#312E81' : 'rgba(255, 255, 255, 0.85)')};

    &:hover {
        background: ${({ $active }) => ($active ? '#ffffff' : 'rgba(255, 255, 255, 0.12)')};
        color: ${({ $active }) => ($active ? '#312E81' : '#ffffff')};
    }
`;

const Actions = styled.div`
    display: flex;
    align-items: center;
    gap: 0.4rem;
`;

const HeaderBtn = styled.button`
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.38rem 0.72rem;
    font-size: 0.78rem;
    font-weight: 700;
    border-radius: var(--radius-sm);
    cursor: pointer;
    transition: all var(--transition-base);
    white-space: nowrap;
    background: ${({ $primary }) => ($primary ? '#ffffff' : 'rgba(255, 255, 255, 0.14)')};
    color: ${({ $primary }) => ($primary ? '#4338CA' : '#ffffff')};
    border: 1px solid ${({ $primary }) => ($primary ? '#ffffff' : 'rgba(255, 255, 255, 0.28)')};

    &:hover {
        transform: translateY(-1px);
        background: ${({ $primary }) => ($primary ? '#f8fafc' : 'rgba(255, 255, 255, 0.24)')};
    }
`;

const Header = ({
    onAboutClick,
    onEnterPresentation,
    tabs = [],
    activeTab = '',
    onTabChange,
}) => {
    return (
        <TopBar>
            <Brand>
                <Workflow size={24} style={{ color: 'rgba(255,255,255,0.95)', flexShrink: 0 }} />
                <div>
                    <Title>Agentic ROI Engine</Title>
                    <Subtitle>Executive AI Financial &amp; Labor Reclamation Cockpit</Subtitle>
                </div>
            </Brand>

            {tabs.length > 0 && (
                <CenterNav role="tablist" aria-label="Page sections">
                    {tabs.map(({ id, label, Icon }) => (
                        <NavTab
                            key={id}
                            role="tab"
                            id={`tab-${id}`}
                            aria-selected={activeTab === id}
                            aria-controls={`tabpanel-${id}`}
                            $active={activeTab === id}
                            onClick={() => onTabChange && onTabChange(id)}
                        >
                            {Icon && <Icon size={13} />}
                            {label}
                        </NavTab>
                    ))}
                </CenterNav>
            )}

            <Actions>
                {onEnterPresentation && (
                    <HeaderBtn type="button" $primary onClick={onEnterPresentation}>
                        <Presentation size={13} />
                        Board Slides
                    </HeaderBtn>
                )}
                <HeaderBtn type="button" onClick={onAboutClick}>
                    <BookOpen size={13} />
                    About
                </HeaderBtn>
            </Actions>
        </TopBar>
    );
};

export default Header;
