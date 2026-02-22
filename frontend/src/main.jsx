import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import App from './App.jsx';
import { Settings } from 'luxon';

const root = ReactDOM.createRoot(document.getElementById('root'));
// Luxon default french local
Settings.defaultLocale = 'fr';

root.render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
);
