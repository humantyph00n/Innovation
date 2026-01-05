import { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';

import Background from "../Components/Background";
import { useRegister } from "../Hooks/useRegister";

import "./Register.css";

function Register({ onRegister, isAuthenticated }) {
  const navigate = useNavigate();
  const { formRef, message, handleSubmit } = useRegister(onRegister);
  
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/lobby');
    }
  }, [isAuthenticated, navigate]);

  if (isAuthenticated) {
    return null; // or a loading spinner while redirecting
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