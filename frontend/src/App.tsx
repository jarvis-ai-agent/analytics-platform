import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { SitesPage } from './pages/SitesPage'
import { DashboardPage } from './pages/DashboardPage'
import { SetupPage } from './pages/SetupPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<SitesPage />} />
        <Route path="/sites/:domain" element={<DashboardPage />} />
        <Route path="/sites/:domain/setup" element={<SetupPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
