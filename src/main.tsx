import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import '@/styles/global.scss';
import '@/styles/animations.scss';
import '@/styles/design-system.scss';

// Ensure API slices are registered with the store
import '@/features/auth/api/authApi';
import '@/features/product/api/productApi';
import '@/features/catalog/api/catalogApi';
import '@/features/cart/api/cartApi';
import '@/features/checkout/api/addressApi';
import '@/features/assistant/api/assistantApi';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
