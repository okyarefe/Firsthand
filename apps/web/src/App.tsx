import { BrowserRouter, Route, Routes } from 'react-router';
import { AppLayout } from './AppLayout';
import { LoginPage } from './features/auth/pages/LoginPage';
import { SettingsPage } from './features/auth/pages/SettingsPage';
import { Recorder } from './features/recorder/pages/Recorder';
import { CustomerPage } from './features/requests/pages/CustomerPage';
import { NewRequestPage } from './features/requests/pages/NewRequestPage';
import { CustomersPage } from './features/requests/pages/CustomersPage';
import { HomePage } from './features/requests/pages/HomePage';
import { RequestPage } from './features/requests/pages/RequestPage';
import { RequestsPage } from './features/requests/pages/RequestsPage';
import { NotFoundPage } from './NotFoundPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/r/:code" element={<Recorder />} />
        <Route element={<AppLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/requests" element={<RequestsPage />} />
          <Route path="/requests/new" element={<NewRequestPage />} />
          <Route path="/requests/:id" element={<RequestPage />} />
          <Route path="/customers" element={<CustomersPage />} />
          <Route path="/customers/:id" element={<CustomerPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
