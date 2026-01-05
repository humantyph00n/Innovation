import { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';

import Background from "../Components/Background";
import { useLogin } from "../Hooks/useLogin";

import "./Login.css";

function Login({ onLogin, isAuthenticated }) {
  const navigate = useNavigate();
  const { formRef, message, handleSubmit } = useLogin(onLogin);
  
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
          <h1>Innovation</h1>
          <form ref={formRef} id="loginForm" className="auth-form" onSubmit={handleSubmit} >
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