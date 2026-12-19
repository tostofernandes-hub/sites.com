import { createRoot } from 'react-dom/client';
import App from '../client/App.tsx';
import { ErrorBoundary } from '../client/components/ErrorBoundary.tsx';
import { FirebaseProvider } from '../client/lib/FirebaseProvider.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <FirebaseProvider>
      <App />
    </FirebaseProvider>
  </ErrorBoundary>
);
