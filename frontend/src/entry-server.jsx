import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App.jsx';

export const render = (path, data) => renderToString(<StaticRouter location={path}><App initial={data} /></StaticRouter>);
