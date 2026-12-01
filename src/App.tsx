import { CustomersPage } from './pages/CustomersPage';

export function App() {
  return (
    <>
      <header className="app-header">
        <strong>Northgate Provisions</strong>
        <span className="muted">Trade customer admin</span>
      </header>
      <main>
        <CustomersPage />
      </main>
    </>
  );
}
