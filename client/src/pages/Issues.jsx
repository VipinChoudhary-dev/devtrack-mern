import { useEffect, useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import { api, errorMessage, priorities, statuses } from '../api';
import { useWorkspace } from '../workspace';
import { PageHeading, StateMessage, IssueTable } from '../components/Common';

const initial = { q: '', status: '', priority: '', project: '', sort: '' };
export default function Issues() {
  const { data, setModal, version } = useWorkspace();
  const [filters, setFilters] = useState(initial);
  const [issues, setIssues] = useState(null);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      setError('');
      api.get('/issues', { params: Object.fromEntries(Object.entries(filters).filter(([,v]) => v)) })
        .then(r => { if (active) setIssues(r.data); }).catch(e => { if (active) setError(errorMessage(e)); });
    }, 200);
    return () => { active = false; clearTimeout(timer); };
  }, [filters, version, retry]);
  const change = e => setFilters(f => ({ ...f, [e.target.name]: e.target.value }));
  return <>
    <PageHeading title="Issues" description="Track bugs, features and tasks across your workspace." action={<button className="button primary" onClick={() => setModal({ kind: 'issue' })}><Plus size={18}/> New issue</button>}/>
    <div className="filter-bar">
      <label className="search-field"><Search size={17}/><input name="q" value={filters.q} onChange={change} placeholder="Search issues…" aria-label="Search issues"/></label>
      {[['status', 'All statuses', statuses], ['priority', 'All priorities', priorities], ['project', 'All projects', (data?.projects || []).map(p => ({ value: p._id, label: p.name }))], ['sort', 'Last updated', [{ value: 'created', label: 'Newest created' }, { value: 'priority', label: 'Highest priority' }]]].map(([name, label, options]) =>
        <select key={name} name={name} aria-label={name} value={filters[name]} onChange={change}><option value="">{label}</option>{options.map(o => typeof o === 'string' ? <option key={o}>{o}</option> : <option key={o.value} value={o.value}>{o.label}</option>)}</select>)}
      {Object.values(filters).some(Boolean) && <button className="clear-button" onClick={() => setFilters(initial)}><X size={14}/> Clear</button>}
    </div>
    {error ? <StateMessage error={error} onRetry={() => setRetry(r => r + 1)}/> : !issues ? <StateMessage loading/> : issues.length ? <IssueTable issues={issues}/> : <StateMessage title="No matching issues"><p>Try changing your filters or create a new issue.</p></StateMessage>}
  </>;
}
