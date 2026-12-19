import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, Inbox, LoaderCircle } from 'lucide-react';
import { useWorkspace } from '../workspace';
import { ProjectIcon, StatusBadge, PriorityBadge, TypeIcon } from './Visuals';
import { issueKey, relativeDate } from '../api';

export function PageHeading({ eyebrow, title, description, action }) {
  return <div className="page-heading"><div>{eyebrow && <div className="eyebrow">{eyebrow}</div>}<h1>{title}</h1><p>{description}</p></div>{action}</div>;
}
export function StateMessage({ loading, error, onRetry, title = 'Nothing here yet', children }) {
  if (loading) return <div className="state-message"><LoaderCircle className="spin" size={24}/><p>Loading workspace…</p></div>;
  if (error) return <div className="state-message" role="alert"><AlertCircle size={24}/><p>{error}</p><button className="button secondary" onClick={onRetry}>Try again</button></div>;
  return <div className="state-message"><Inbox size={26}/><h3>{title}</h3>{children}</div>;
}
export function SectionTitle({ title, subtitle, link, linkText }) {
  return <div className="section-title"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>{link && <Link className="text-link" to={link}>{linkText}<ArrowRight size={15}/></Link>}</div>;
}
export function ProjectCard({ project }) {
  const percent = project.issueCount ? Math.round(project.resolvedCount / project.issueCount * 100) : 0;
  return <Link className="project-card" to={'/projects/' + project._id}>
    <div className="project-card-top"><ProjectIcon color={project.color}/><span className={'project-status project-' + project.status.toLowerCase()}><i/>{project.status}</span></div>
    <h3>{project.name}</h3><p>{project.description || 'No project description yet.'}</p>
    <div className="progress-label"><span>Progress</span><strong>{percent}%</strong></div>
    <div className="progress-track"><div className={'progress-fill color-' + project.color} style={{ width: percent + '%' }}/></div>
    <div className="project-card-foot"><span>{project.issueCount} issues</span><span>{project.key}</span></div>
  </Link>;
}
export function IssueTable({ issues }) {
  const { setModal } = useWorkspace();
  return <div className="table-wrap"><table className="issue-table"><thead><tr><th>Issue</th><th>Project</th><th>Status</th><th>Priority</th><th>Updated</th></tr></thead>
    <tbody>{issues.map(issue => <tr key={issue._id}>
      <td><button className="issue-title" onClick={() => setModal({ kind: 'issue', item: issue })}><TypeIcon type={issue.type}/><span><small>{issueKey(issue)}</small><strong>{issue.title}</strong></span></button></td>
      <td><span className="table-project"><i className={'dot color-' + issue.project?.color}/>{issue.project?.name || 'Unknown project'}</span></td>
      <td><StatusBadge status={issue.status}/></td><td><PriorityBadge priority={issue.priority}/></td><td className="muted">{relativeDate(issue.updatedAt)}</td>
    </tr>)}</tbody></table></div>;
}
