import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './Governance.tsx';
import './index.css';
import "./governance.css";

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
