import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthManager } from './Components/AuthManager'
import ProtectedRoute from './Components/ProtectedRoute'

import Login from './Pages/Login'
import Register from './Pages/Register'
import Lobby from './Pages/Lobby'

function Innovation() {
  return (
    <BrowserRouter>
      <AuthManager>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Protected routes */}
          <Route path="/lobby" element={<ProtectedRoute> <Lobby /> </ProtectedRoute>} />
          {/* <Route path="/table" element={<ProtectedRoute> <Lobby /> </ProtectedRoute>} />
          <Route path="/game" element={<ProtectedRoute> <Lobby /> </ProtectedRoute>} /> */}
          
          {/* Catch all - redirect to home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthManager>
    </BrowserRouter>
  )
}

export default Innovation