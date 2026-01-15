// React imports
import { useRef } from 'react';
import { Link } from 'react-router-dom';

// Custom components
import Background from "../Components/Background";
import UI from "../Components/UI";
import AuthCard from '../Components/AuthCard';
import AuthFooter from '../Components/AuthFooter';

// Custom hooks
import { useRegister } from '../Hooks/useRegister';

// Styles
//import "./Register.css";

function Register() {
  const formRef = useRef();
  const { handleSubmit } = useRegister();

  return (
    <>
      <Background />
      <UI>
        <AuthCard>
          <h1>Create Account</h1>
          <form ref={formRef} id="registerForm" className="auth-form" onSubmit={e => handleSubmit(e, formRef)}>
            <div className="form-group">
              <input type="text" id="username" name="username" placeholder=" " required minLength="6"/>
              <label htmlFor="username">Username</label>
            </div>
            <div className="form-group">
              <input type="email" id="email" name="email" placeholder=" " required/>
              <label htmlFor="email">Email</label>
            </div>
            <div className="form-group">
              <input type="password" id="password" name="password" placeholder=" " required minLength="6"/>
              <label htmlFor="password">Password</label>
            </div>
            <div className="form-group">
              <input type="password" id="confirmPassword" name="confirmPassword" placeholder=" " required minLength="6"/>
              <label htmlFor="confirmPassword">Confirm Password</label>
            </div>
            <button type="submit" className="btn btn-primary">Register</button>
          </form>
          <AuthFooter>
            <p>Already have an account? <Link to="/">Login here</Link></p>
          </AuthFooter>
        </AuthCard>
      </UI>
    </>
  );
}

export default Register;