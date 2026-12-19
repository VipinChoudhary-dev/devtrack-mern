import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Trash2 } from 'lucide-react';
import { api, colors, errorMessage, priorities, statuses, types, issueKey } from '../api';
import { useWorkspace } from '../workspace';

function SelectField({ label, name, value, options, onChange }) {
  return <label className="field">{label}<select name={name} value={value} onChange={onChange}>{options.map(option => typeof option === 'string' ?
    <option key={option} value={option}>{option}</option> : <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>;
}
export default function Editor() {
  const { modal, setModal, data, complete } = useWorkspace();
  const navigate = useNavigate();
  const isProject = modal.kind === 'project';
  const item = modal.item;
  const [form, setForm] = useState(() => isProject ? {
    name: item?.name || '', description: item?.description || '', color: item?.color || 'violet', status: item?.status || 'Active'
  } : {
    title: item?.title || '', description: item?.description || '', project: item?.project?._id || modal.projectId || data?.projects[0]?._id || '',
    status: item?.status || 'Open', priority: item?.priority || 'Medium', type: item?.type || 'Task'
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const dialog = useRef(null);
  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    return () => { if (el.open) el.close(); };
  }, []);
  const change = e => setForm(old => ({ ...old, [e.target.name]: e.target.value }));
  const endpoint = isProject ? '/projects' : '/issues';
  async function save(e) {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const payload = { ...form };
      if (item) await api.put(endpoint + '/' + item._id, payload);
      else await api.post(endpoint, payload);
      await complete((isProject ? 'Project' : 'Issue') + (item ? ' updated.' : ' created.'));
    } catch (err) { setError(errorMessage(err)); } finally { setBusy(false); }
  }
  async function remove() {
    setBusy(true); setError('');
    try {
      await api.delete(endpoint + '/' + item._id);
      await complete((isProject ? 'Project' : 'Issue') + ' deleted.');
      if (isProject && window.location.pathname === '/projects/' + item._id) navigate('/projects');
    } catch (err) { setError(errorMessage(err)); } finally { setBusy(false); }
  }
  return <dialog ref={dialog} className="editor-dialog" onCancel={() => setModal(null)} onClick={e => { if (e.target === dialog.current) setModal(null); }}>
    <div className="dialog-inner">
      <div className="dialog-heading"><div><div className="eyebrow">{item ? (isProject ? item.key : issueKey(item)) : 'WORKSPACE'}</div>
        <h2>{item ? 'Edit' : 'New'} {isProject ? 'project' : 'issue'}</h2></div>
        <button className="icon-button" aria-label="Close dialog" onClick={() => setModal(null)}><X size={20}/></button></div>
      {confirm ? <div className="confirm-box"><p>Delete this {isProject ? 'project and all its issues' : 'issue'}? This cannot be undone.</p>
        {error && <p role="alert" className="form-error">{error}</p>}
        <div className="dialog-actions"><button className="button secondary" onClick={() => setConfirm(false)}>Cancel</button><button className="button danger" disabled={busy} onClick={remove}>Delete permanently</button></div>
      </div> : <form onSubmit={save}>
        <label className="field">{isProject ? 'Project name' : 'Issue title'}<input autoFocus required maxLength={isProject ? 70 : 140} name={isProject ? 'name' : 'title'} value={isProject ? form.name : form.title} onChange={change} placeholder={isProject ? 'e.g. Atlas API' : 'Describe the work in a few words'}/></label>
        <label className="field">Description<textarea name="description" maxLength={isProject ? 300 : 3000} value={form.description} onChange={change} rows={3} placeholder="Add useful context…"/></label>
        {isProject ? <div className="field-row">
          <SelectField label="Color" name="color" value={form.color} options={colors} onChange={change}/>
          <SelectField label="Status" name="status" value={form.status} options={['Active', 'Completed', 'Archived']} onChange={change}/>
        </div> : <>
          <label className="field">Project<select required name="project" value={form.project} onChange={change}>
            <option value="">Select a project</option>{data?.projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}</select></label>
          {!data?.projects.length && <p className="hint">Create a project before adding an issue. <button type="button" className="inline-action" onClick={() => setModal({ kind: 'project' })}>Create project</button></p>}
          <div className="field-row"><SelectField label="Status" name="status" value={form.status} options={statuses} onChange={change}/>
            <SelectField label="Priority" name="priority" value={form.priority} options={priorities} onChange={change}/></div>
          <SelectField label="Type" name="type" value={form.type} options={types} onChange={change}/>
        </>}
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="dialog-actions">{item && <button type="button" className="delete-button" onClick={() => { setError(''); setConfirm(true); }}><Trash2 size={16}/> Delete</button>}
          <button type="button" className="button secondary" onClick={() => setModal(null)}>Cancel</button>
          <button className="button primary" disabled={busy || (!isProject && !form.project)}>{busy ? 'Saving…' : item ? 'Save changes' : 'Create ' + (isProject ? 'project' : 'issue')}</button></div>
      </form>}
    </div>
  </dialog>;
}
