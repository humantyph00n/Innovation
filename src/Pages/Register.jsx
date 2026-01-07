import { useEffect, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../Services/AuthManager';

import Background from "../Components/Background";

import "./Register.css";

function Register() {
  const formRef = useRef();
  const [message, setMessage] = useState({ text: '', type: '' });
  const navigate = useNavigate();
  const { register, isAuthenticated, isLoading } = useAuth();
  
  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      navigate('/lobby', { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const formData = {
      username: formRef.current.username.value,
      email: formRef.current.email.value,
      password: formRef.current.password.value,
      confirmPassword: formRef.current.confirmPassword.value
    };
    
    // Validate password confirmation
    if (formData.password !== formData.confirmPassword) {
      setMessage({ text: 'Passwords do not match', type: 'error' });
      return;
    }
    
    setMessage({ text: 'Creating account...', type: 'info' });
    
    const result = await register(formData);
    
    if (result.success) {
      setMessage({ text: 'Registration successful! Redirecting...', type: 'success' });
      setTimeout(() => {
        navigate('/lobby', { replace: true });
      }, 500);
    } else {
      setMessage({ text: result.error || 'Registration failed', type: 'error' });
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
            <h1>Create Account</h1>            
            <form ref={formRef} id="registerForm" className="auth-form" onSubmit={handleSubmit}>
                <div className="form-group">
                    <label htmlFor="username">Username</label>
                    <input 
                        type="text" 
                        id="username" 
                        name="username" 
                        required
                        minLength="6"
                        placeholder="Choose a username (min 6 characters)"
                    />
                </div>
                <div className="form-group">
                    <label htmlFor="email">Email</label>
                    <input 
                        type="email" 
                        id="email" 
                        name="email" 
                        required 
                        placeholder="Enter your email"
                    />
                </div>
                <div className="form-group">
                    <label htmlFor="password">Password</label>
                    <input 
                        type="password" 
                        id="password" 
                        name="password" 
                        required
                        minLength="6"
                        placeholder="Create a password (min 6 characters)"
                    />
                </div>
                <div className="form-group">
                    <label htmlFor="confirmPassword">Confirm Password</label>
                    <input 
                        type="password" 
                        id="confirmPassword" 
                        name="confirmPassword" 
                        required
                        minLength="6"
                        placeholder="Confirm your password"
                    />
                </div>
                <button type="submit" className="btn btn-primary">Register</button>
            </form>
            <div className="auth-footer">
                <p>Already have an account? <Link to="/">Login here</Link></p>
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

export default Register;