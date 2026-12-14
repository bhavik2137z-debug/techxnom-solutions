import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '@fontsource-variable/archivo/wdth.css';
import '@fontsource-variable/source-sans-3';
import './styles.css';
import App from './App.jsx';

const state = document.getElementById('page-data');
const initial = state ? JSON.parse(state.textContent) : null;
const root = document.getElementById('root');
const tree = <BrowserRouter><App initial={initial} /></BrowserRouter>;
if (initial && root.firstElementChild) hydrateRoot(root, tree);
else createRoot(root).render(tree);
