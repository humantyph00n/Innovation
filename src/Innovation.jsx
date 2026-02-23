// React imports
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

// Context imports
import { AuthProvider } from './Context/AuthContext'
import { ModalProvider } from './Context/ModalContext'

// Page imports
import Login from './Pages/Login'
import Register from './Pages/Register'
import Lobby from './Pages/Lobby'
import GameSession from './Pages/GameSession'
// import Profile from './Pages/Profile'

// Custom components
import ProtectedRoute from './Components/ProtectedRoute'
import Modal from './Components/Modal'

// Styles
import './Innovation.css'

function Innovation() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ModalProvider>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            {/* Protected routes */}
            <Route path="/lobby" element={<ProtectedRoute> <Lobby /> </ProtectedRoute>} />
            <Route path="/game/:gameID" element={<ProtectedRoute> <GameSession /> </ProtectedRoute>} />
            {/*
            <Route path="/profile" element={<ProtectedRoute> <Profile /> </ProtectedRoute>} /> */}
            
            {/* Catch all - redirect to home */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          {/* Global Modal */}
          <Modal />
        </ModalProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default Innovation