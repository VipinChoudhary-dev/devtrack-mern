import { FolderKanban, CircleDot, Timer, Flame, Plus, Sparkles } from 'lucide-react';
import { useWorkspace } from '../workspace';
import { PageHeading, StateMessage, SectionTitle, ProjectCard, IssueTable } from '../components/Common';
import { PulseArt } from '../components/Visuals';

export default function Overview() {
  const { data, error, refresh, setModal } = useWorkspace();
  if (error && !data) return <StateMessage error={error} onRetry={refresh}/>;
  if (!data) return <StateMessage loading/>;
  const { stats, projects, recent } = data;
  const percent = stats.issues ? Math.round(stats.resolved / stats.issues * 100) : 0;
  const metrics = [
    { label: 'Projects', value: stats.projects, Icon: FolderKanban, color: 'violet', note: 'In workspace' },
    { label: 'Open issues', value: stats.open, Icon: CircleDot, color: 'blue', note: 'Awaiting work' },
    { label: 'In progress', value: stats.inProgress, Icon: Timer, color: 'orange', note: 'Being worked on' },
    { label: 'Critical', value: stats.critical, Icon: Flame, color: 'rose', note: 'Unresolved' }
  ];
  return <>
    <PageHeading title="Workspace overview" description="A clear view of your projects and engineering activity." action={<button className="button primary" onClick={() => setModal({ kind: 'issue' })}><Plus size={18}/> New issue</button>}/>
    <section className="pulse-card">
      <div className="pulse-content"><div className="pulse-label"><Sparkles size={14}/> DELIVERY PULSE</div>
        <div className="pulse-number">{percent}<span>%</span></div>
        <p>{stats.resolved} of {stats.issues} issues resolved across your workspace</p>
        <div className="pulse-track"><div style={{ width: percent + '%' }}/></div>
      </div><PulseArt/>
    </section>
    <section className="metric-grid" aria-label="Workspace metrics">{metrics.map(({ label, value, Icon, color, note }) => <div className="metric-card" key={label}>
      <div className="metric-top"><span className={'metric-icon color-' + color}><Icon size={19}/></span><span className="metric-note">{note}</span></div>
      <div className="metric-value">{value}</div><div className="metric-label">{label}</div>
    </div>)}</section>
    <section className="content-section"><SectionTitle title="Projects" subtitle="Your most recently updated projects" link="/projects" linkText="All projects"/>
      {projects.length ? <div className="project-grid">{projects.slice(0, 3).map(p => <ProjectCard key={p._id} project={p}/>)}</div> :
        <StateMessage title="Create your first project"><button className="button primary" onClick={() => setModal({ kind: 'project' })}><Plus size={16}/> New project</button></StateMessage>}
    </section>
    <section className="content-section"><SectionTitle title="Recent issues" subtitle="Latest activity across your projects" link="/issues" linkText="All issues"/>
      {recent.length ? <IssueTable issues={recent}/> : <StateMessage title="No issues yet"><p>Create an issue to start tracking work.</p></StateMessage>}
    </section>
  </>;
}
