import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useLogin } from '../Hooks/useLogin';
import Background from "../Components/Background";
import "./Login.css";

function Login() {
  const formRef = useRef();
  const { handleSubmit, isAuthenticated } = useLogin();

  if (isAuthenticated) {
    return null; // Will redirect via useEffect
  }

  return (
    <>
      <Background />
      <div className="UI">
        <div className="auth-card">
          <h1>Innovation</h1>
          <form ref={formRef} id="loginForm" className="auth-form" onSubmit={ e => handleSubmit(e, formRef)}>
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
        </div>
      </div>
    </>
  );
}

export default Login;