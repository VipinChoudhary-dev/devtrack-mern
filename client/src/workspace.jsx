import { createContext, useContext, useCallback, useEffect, useState } from 'react';
import { api, errorMessage } from './api';

const WorkspaceContext = createContext(null);
export const useWorkspace = () => useContext(WorkspaceContext);

export function WorkspaceProvider({ children }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [modal, setModal] = useState(null);
  const [notice, setNotice] = useState('');
  const [version, setVersion] = useState(0);
  const refresh = useCallback(async () => {
    try {
      const { data: result } = await api.get('/dashboard');
      setData(result);
      setError('');
      setVersion(v => v + 1);
    } catch (err) { setError(errorMessage(err)); }
  }, []);
  useEffect(() => { refresh(); }, [refresh]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 3500);
    return () => clearTimeout(timer);
  }, [notice]);
  const complete = async message => {
    setModal(null);
    setNotice(message);
    await refresh();
  };
  return <WorkspaceContext.Provider value={{ data, error, refresh, modal, setModal, complete, version }}>
    {children}
    {notice && <div className="toast" role="status">{notice}</div>}
  </WorkspaceContext.Provider>;
}
