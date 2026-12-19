import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { WorkspaceProvider, useWorkspace } from './workspace';
import Layout from './components/Layout';
import Editor from './components/Editor';
import Overview from './pages/Overview';
import { Projects, ProjectDetails } from './pages/Projects';
import Issues from './pages/Issues';
import './styles.css';

function App() {
  const { modal } = useWorkspace();
  return <><Routes><Route element={<Layout/>}>
    <Route index element={<Overview/>}/><Route path="projects" element={<Projects/>}/>
    <Route path="projects/:id" element={<ProjectDetails/>}/><Route path="issues" element={<Issues/>}/>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Route></Routes>{modal && <Editor key={modal.kind + (modal.item?._id || 'new')}/>}</>;
}
createRoot(document.getElementById('root')).render(<React.StrictMode><BrowserRouter><WorkspaceProvider><App/></WorkspaceProvider></BrowserRouter></React.StrictMode>);
