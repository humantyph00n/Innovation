// React imports
import { useRef } from 'react';
import { Link } from 'react-router-dom';

// Custom components
import Background from "../Components/Background";
import UI from "../Components/UI";

// Custom hooks
import { useLogin } from '../Hooks/useLogin';

// Styles
import "./Login.css";

function Login() {
  const formRef = useRef();
  const { handleSubmit } = useLogin();

  return (
    <>
      <Background />
      <UI>
        <div className="auth-card">
          <h1>Innovation</h1>
          <form ref={formRef} id="loginForm" className="auth-form" onSubmit={ e => handleSubmit(e, formRef)}>
            <div className="form-group">
              <input
                type="text"
                id="username"
                name="username"
                placeholder=" "
                required
                autoComplete="true"
              />
              <label htmlFor="username">User name or email</label>
            </div>
            <div className="form-group">
              <input
                type="password"
                id="password"
                name="password"
                placeholder=" "
                required
              />
              <label htmlFor="password">Password</label>
            </div>
            <button type="submit" className="btn btn-primary">Login</button>
          </form>
          <div className="auth-footer">
            <p>Don't have an account? <Link to="/register">Register here</Link></p>
          </div>
        </div>
      </UI>
    </>
  );
}

export default Login;