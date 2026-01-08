import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useRegister } from '../Hooks/useRegister';

import Background from "../Components/Background";

import "./Register.css";

function Register() {
  const formRef = useRef();
  const { message, handleSubmit, isAuthenticated, isLoading } = useRegister();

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
            <form ref={formRef} id="registerForm" className="auth-form" onSubmit={ e => handleSubmit(e, formRef)}>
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