import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import eodReportService from './services/eodReportService'
import './utils/whatsappTest' // Import test utilities

// Initialize EOD report scheduling
console.log('🚀 Initializing EOD report scheduling...');
eodReportService.scheduleEODReport();

// Log WhatsApp configuration on startup
console.log('📱 WhatsApp Service Status:');
console.log('- Enabled:', import.meta.env.VITE_ENABLE_WHATSAPP === 'true');
console.log('- Webhook:', import.meta.env.VITE_WHATSAPP_WEBHOOK ? 'Configured' : 'Not configured');
console.log('- Twilio:', import.meta.env.VITE_TWILIO_ACCOUNT_SID ? 'Configured' : 'Not configured');
console.log('- MessageBird:', import.meta.env.VITE_MESSAGEBIRD_API_KEY ? 'Configured' : 'Not configured');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
