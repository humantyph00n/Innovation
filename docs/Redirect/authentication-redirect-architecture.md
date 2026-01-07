
# Authentication Redirect Architecture Plan

## Current State Analysis

Your application currently has:
- Basic session-based authentication using Express sessions with MongoDB store
- Simple redirect after login (hardcoded to `/lobby` after 1.5 seconds)
- Protected routes using a `ProtectedRoutes` component
- Local React state for authentication status (`isAuthenticated`)
- Manual redirect handling in login/register hooks

## Key Issues with Current Implementation

1. **No Persistence**: Authentication state is lost on page refresh
2. **No Return URL**: Users always redirect to `/lobby` regardless of their intended destination
3. **No Session Validation**: Frontend doesn't verify session validity on app load
4. **Hardcoded Redirects**: All redirects go to `/lobby` instead of dynamic destinations
5. **No Loading States**: No indication while checking authentication status

## Proposed Architecture

### 1. Authentication Context Provider

Create a centralized authentication context that:
- Manages global authentication state
- Handles session validation
- Provides authentication methods to all components
- Tracks intended destination URLs

```javascript
// src/contexts/AuthContext.jsx
const AuthContext = createContext({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  returnUrl: null,
  login: async (credentials) => {},
  logout: async () => {},
  checkAuth: async () => {},
  setReturnUrl: (url) => {}
});
```

### 2. Return URL Tracking System

Implement a system to track where users were trying to go before being redirected to login:

```javascript
// When accessing protected route without auth:
1. Save intended destination to context/localStorage
2. Redirect to login
3. After successful login, redirect to saved destination
4. Clear saved destination
```

### 3. Session Validation Flow

```mermaid
graph TD
    A[App Loads] --> B[Check localStorage for session hint]
    B --> C{Session hint exists?}
    C -->|Yes| D[Validate with backend /api/auth/check]
    C -->|No| E[Set unauthenticated state]
    D --> F{Valid session?}
    F -->|Yes| G[Set authenticated state + user data]
    F -->|No| H[Clear session hint + Set unauthenticated]
    G --> I[Check for return URL]
    I --> J{Return URL exists?}
    J -->|Yes| K[Navigate to return URL]
    J -->|No| L[Stay on current route or default]
```

### 4. Enhanced Protected Routes Component

```javascript
// src/components/ProtectedRoute.jsx
function ProtectedRoute({ children, requiredRole, redirectTo = "/login" }) {
  const { isAuthenticated, isLoading, user, setReturnUrl } = useAuth();
  const location = useLocation();
  
  useEffect(() => {
    if (!isAuthenticated && !isLoading) {
      // Save current location for redirect after login
      setReturnUrl(location.pathname + location.search);
    }
  }, [isAuthenticated, isLoading, location]);
  
  if (isLoading) return <LoadingSpinner />;
  
  if (!isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }
  
  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/unauthorized" replace />;
  }
  
  return children;
}
```

### 5. Authentication Hooks Enhancement

```javascript
// src/hooks/useLogin.js
export function useLogin() {
  const { login, returnUrl } = useAuth();
  const navigate = useNavigate();
  
  const handleLogin = async (credentials) => {
    const result = await login(credentials);
    if (result.success) {
      // Navigate to return URL or default destination
      const destination = returnUrl || getDefaultRouteForRole(result.user.role);
      navigate(destination, { replace: true });
    }
    return result;
  };
  
  return { handleLogin };
}