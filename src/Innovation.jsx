import { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import ProtectedRoutes from './Components/ProtectedRoutes'

import Login from './Pages/Login'
import Register from './Pages/Register'
import Lobby from './Pages/Lobby'

function Innovation() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  function handleLogin() {
    setIsAuthenticated(true);
  }

  function handleLogout() {
    setIsAuthenticated(false);
  }

  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route element={<ProtectedRoutes isAuthenticated={isAuthenticated} />} >
            <Route path="/lobby" element={<Lobby onLogout={handleLogout} />} />
          </Route>
          <Route path="/register" element={<Register isAuthenticated={isAuthenticated} />} />
          <Route path="/" element={<Login onLogin={handleLogin} isAuthenticated={isAuthenticated} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </>
  )
}

export default Innovation