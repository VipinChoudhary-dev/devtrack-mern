import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Pencil } from 'lucide-react';
import { useWorkspace } from '../workspace';
import { PageHeading, StateMessage, ProjectCard, SectionTitle, IssueTable } from '../components/Common';
import { api, errorMessage } from '../api';
import { useEffect, useState } from 'react';

export function Projects() {
  const { data, error, refresh, setModal } = useWorkspace();
  if (!data) return <StateMessage loading={!error} error={error} onRetry={refresh}/>;
  return <><PageHeading title="Projects" description="Explore and manage your engineering projects." action={<button className="button primary" onClick={() => setModal({ kind: 'project' })}><Plus size={18}/> New project</button>}/>
    {data.projects.length ? <div className="project-grid">{data.projects.map(p => <ProjectCard key={p._id} project={p}/>)}</div> : <StateMessage title="No projects yet"><p>Create a project to start tracking issues.</p></StateMessage>}</>;
}
export function ProjectDetails() {
  const { id } = useParams();
  const { data, error, refresh, setModal, version } = useWorkspace();
  const project = data?.projects.find(p => p._id === id);
  const [issues, setIssues] = useState(null);
  const [issueError, setIssueError] = useState('');
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    setIssues(null); setIssueError('');
    api.get('/issues', { params: { project: id } }).then(r => { if (active) setIssues(r.data); }).catch(e => { if (active) setIssueError(errorMessage(e)); });
    return () => { active = false; };
  }, [id, version, retry]);
  if (!data) return <StateMessage loading={!error} error={error} onRetry={refresh}/>;
  if (!project) return <StateMessage title="Project not found"><Link className="text-link" to="/projects">Back to projects</Link></StateMessage>;
  return <>
    <Link className="back-link" to="/projects"><ArrowLeft size={15}/> All projects</Link>
    <PageHeading eyebrow={project.key} title={project.name} description={project.description || 'No description yet.'} action={<button className="button secondary" onClick={() => setModal({ kind: 'project', item: project })}><Pencil size={16}/> Edit project</button>}/>
    <section className="content-section"><SectionTitle title="Project issues" subtitle={project.issueCount + ' issues in this project'}/>
      <div className="section-actions"><button className="button primary" onClick={() => setModal({ kind: 'issue', projectId: id })}><Plus size={16}/> New issue</button></div>
      {issueError ? <StateMessage error={issueError} onRetry={() => setRetry(r => r + 1)}/> : !issues ? <StateMessage loading/> : issues.length ? <IssueTable issues={issues}/> : <StateMessage title="No issues yet"/>}
    </section>
  </>;
}
