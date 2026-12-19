import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { LayoutDashboard, FolderKanban, ListFilter, PanelLeftClose, Menu, CircleCheck, Plus } from 'lucide-react';
import { useState } from 'react';
import { BrandMark } from './Brand';
import { useWorkspace } from '../workspace';

const links = [
  { to: '/', label: 'Overview', Icon: LayoutDashboard },
  { to: '/projects', label: 'Projects', Icon: FolderKanban },
  { to: '/issues', label: 'Issues', Icon: ListFilter }
];
export default function Layout() {
  const [menu, setMenu] = useState(false);
  const { data, error, setModal } = useWorkspace();
  const { pathname } = useLocation();
  const label = pathname.startsWith('/projects') ? 'Projects' : pathname.startsWith('/issues') ? 'Issues' : 'Overview';
  return <div className="app-shell">
    {menu && <button className="scrim" aria-label="Close navigation" onClick={() => setMenu(false)}/>}
    <aside className={'sidebar ' + (menu ? 'sidebar-open' : '')}>
      <div className="brand"><BrandMark/><div><strong>DevTrack</strong><span>Engineering workspace</span></div>
        <button className="mobile-close icon-button" aria-label="Close navigation" onClick={() => setMenu(false)}><PanelLeftClose size={19}/></button>
      </div>
      <div className="nav-label">WORKSPACE</div>
      <nav>{links.map(({ to, label: name, Icon }) => <NavLink key={to} to={to} end={to === '/'} onClick={() => setMenu(false)} className={({ isActive }) => 'nav-link ' + (isActive ? 'active' : '')}><Icon size={19} strokeWidth={1.8}/>{name}</NavLink>)}</nav>
      <div className="sidebar-projects">
        <div className="sidebar-section-heading"><span>YOUR PROJECTS</span><button aria-label="New project" onClick={() => { setMenu(false); setModal({ kind: 'project' }); }}><Plus size={16}/></button></div>
        {data?.projects.slice(0, 6).map(project => <Link key={project._id} to={'/projects/' + project._id} onClick={() => setMenu(false)}
          className={'sidebar-project ' + (pathname === '/projects/' + project._id ? 'selected' : '')}><i className={'dot color-' + project.color}/><span>{project.name}</span></Link>)}
        {data && !data.projects.length && <p className="sidebar-empty">No projects yet</p>}
      </div>
      <div className="sidebar-bottom">
        <div className="workspace-card"><div className="workspace-avatar">D</div><div><strong>Dev workspace</strong><span><CircleCheck size={12}/> Shared workspace</span></div></div>
      </div>
    </aside>
    <div className="main-area">
      <header className="topbar">
        <button className="menu-button icon-button" aria-label="Open navigation" onClick={() => setMenu(true)}><Menu size={21}/></button>
        <div className="breadcrumb"><span>Workspace</span><b>/</b><strong>{label}</strong></div>
        <div className={'top-indicator ' + (error ? 'offline' : '')}><i/> {error ? 'Connection unavailable' : data ? 'Workspace online' : 'Connecting'}</div>
      </header>
      <main className="main-content"><Outlet/></main>
    </div>
  </div>;
}
