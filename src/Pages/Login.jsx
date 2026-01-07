import { useEffect, useRef, useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../Services/AuthManager';

import Background from "../Components/Background";

import "./Login.css";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated, isLoading } = useAuth();
  const formRef = useRef();
  const [message, setMessage] = useState({ text: '', type: '' });
  
  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      const from = location.state?.from?.pathname || '/lobby';
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate, location]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const formData = {
      username: formRef.current.username.value,
      password: formRef.current.password.value
    };
    
    setMessage({ text: 'Logging in...', type: 'info' });
    
    const result = await login(formData);
    
    if (result.success) {
      setMessage({ text: 'Login successful! Redirecting...', type: 'success' });
      setTimeout(() => {
        navigate(result.destination, { replace: true });
      }, 500);
    } else {
      setMessage({ text: result.error || 'Login failed', type: 'error' });
    }
  };

  // Auto-clear message after 5 seconds
  useEffect(() => {
    if (message.text && message.type !== 'info') {
      const timer = setTimeout(() => {
        setMessage({ text: '', type: '' });
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  if (isLoading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontSize: '1.2rem'
      }}>
        Checking authentication...
      </div>
    );
  }

  if (isAuthenticated) {
    return null; // Will redirect via useEffect
  }

  return (
    <>
      <Background />
      <div className="UI">
        <div className="auth-card">
          <h1>Innovation</h1>
          <form ref={formRef} id="loginForm" className="auth-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="username">User name or email</label>
              <input
                type="text"
                id="username"
                name="username"
                required
                placeholder="Enter user name or email"
                autoComplete="true"
              />
            </div>
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                name="password"
                required
                placeholder="Enter password"
              />
            </div>
            <button type="submit" className="btn btn-primary">Login</button>
          </form>
          <div className="auth-footer">
            <p>Don't have an account? <Link to="/register">Register here</Link></p>
          </div>
          {message.text && (
            <div id="message" className={`message ${message.type}`}>
              {message.text}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default Login;