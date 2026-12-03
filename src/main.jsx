import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import AuthProvider from './context/AuthProvider.jsx'
import ToastProvider from './context/ToastProvider.jsx'
import InvitacionProvider from './context/InvitacionProvider.jsx'
import CatalogoProvider from './context/CatalogoProvider.jsx'
import TicketProvider from './context/TicketProvider.jsx'
import EncuestaProvider from './context/EncuestaProvider.jsx'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <CatalogoProvider>
            <TicketProvider>
              <EncuestaProvider>
                <InvitacionProvider>
                  <App />
                </InvitacionProvider>
              </EncuestaProvider>
            </TicketProvider>
          </CatalogoProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  </StrictMode>,
)
