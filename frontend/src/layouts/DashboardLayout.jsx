import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, Link } from 'react-router-dom';
import { motion as Motion, useReducedMotion } from 'motion/react';
import {
  ChevronRight,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  Layers3,
} from 'lucide-react';
import { Button, Drawer, Badge } from '../components/common';
import { useTheme } from '../hooks/useTheme';
import { navigation } from '../routes/navigation';
import { PageTransition } from '../components/animations/PageTransition';

function Brand({ compact = false }) {
  return (
    <Link to="/" className="brand" aria-label="HRMS dashboard">
      <span className="brand-mark" aria-hidden="true">
        <span />H
      </span>
      {!compact && (
        <span>
          <strong>
            HRMS<span className="brand-period">.</span>
          </strong>
          <small>People & Operations</small>
        </span>
      )}
    </Link>
  );
}
function Navigation({ collapsed, onNavigate }) {
  return (
    <nav className="navigation" aria-label="Main navigation">
      {navigation.map((group) => (
        <div className="nav-group" key={group.group}>
          <p className={collapsed ? 'sr-only' : 'nav-label'}>{group.group}</p>
          {group.items.map(({ path, label, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === '/'}
              title={collapsed ? label : undefined}
              aria-label={collapsed ? label : undefined}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={onNavigate}
            >
              <Icon size={19} strokeWidth={1.7} aria-hidden="true" />
              {!collapsed && <span>{label}</span>}
            </NavLink>
          ))}
        </div>
      ))}
    </nav>
  );
}
export function DashboardLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const reduced = useReducedMotion();
  const { pathname } = useLocation();
  const item = navigation
    .flatMap((group) => group.items.map((item) => ({ ...item, group: group.group })))
    .find((item) => item.path === pathname);
  const title =
    item?.label || (pathname === '/payroll/generate' ? 'Generate payroll' : 'Page not found');
  useEffect(() => {
    document.title = `${title} · HRMS`;
    document.querySelector('#main-content')?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [pathname, title]);
  useEffect(() => {
    const media = matchMedia('(min-width: 1024px)');
    const close = () => {
      if (media.matches) setMobileOpen(false);
    };
    media.addEventListener('change', close);
    return () => media.removeEventListener('change', close);
  }, []);
  return (
    <div className={`app-shell ${collapsed ? 'sidebar-collapsed' : ''}`}>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Motion.aside
        className="desktop-sidebar"
        animate={{ width: collapsed ? 80 : 248 }}
        transition={{ duration: reduced ? 0 : 0.2 }}
      >
        <Brand compact={collapsed} />
        <div className="workspace-label">
          {collapsed ? (
            <Layers3 size={19} aria-label="Workspace" />
          ) : (
            <>
              <span className="workspace-icon">
                <Layers3 size={17} />
              </span>
              <div>
                People workspace<small>Local development</small>
              </div>
            </>
          )}
        </div>
        <Navigation collapsed={collapsed} />
        <div className="sidebar-footer">
          {!collapsed && (
            <div className="phase-note">
              <span className="phase-orbit" />
              <div>
                <strong>A foundation for your people</strong>
                <p>People · Attendance · Payroll</p>
              </div>
            </div>
          )}
          <Button
            variant="sidebar"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? (
              <PanelLeftOpen size={18} />
            ) : (
              <>
                <PanelLeftClose size={18} />
                <span>Collapse sidebar</span>
              </>
            )}
          </Button>
        </div>
      </Motion.aside>
      <Drawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        title="Your workspace"
        className="mobile-drawer"
      >
        <Brand />
        <Navigation onNavigate={() => setMobileOpen(false)} />
      </Drawer>
      <div className="workspace-main">
        <header className="topbar">
          <div className="topbar-left">
            <Button
              variant="ghost"
              className="mobile-menu"
              aria-label="Open navigation"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={20} />
            </Button>
            <nav aria-label="Breadcrumb" className="breadcrumb">
              <span>{item?.group || 'Workspace'}</span>
              <ChevronRight size={14} aria-hidden="true" />
              <span aria-current="page">{title}</span>
            </nav>
          </div>
          <div className="topbar-right">
            <Badge>Development workspace</Badge>
            <span className="topbar-divider" />
            <Button
              variant="ghost"
              className="theme-toggle"
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              onClick={toggleTheme}
            >
              {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
            </Button>
          </div>
        </header>
        <main id="main-content" tabIndex={-1}>
          <PageTransition key={pathname}>
            <Outlet />
          </PageTransition>
        </main>
        <footer className="workspace-footer">
          <span>
            HRMS <span className="footer-dot">/</span> People & Operations
          </span>
          <span>Built around your people.</span>
        </footer>
      </div>
    </div>
  );
}
