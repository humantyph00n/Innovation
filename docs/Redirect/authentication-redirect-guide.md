
# Authentication Redirect System - Implementation Guide

## Overview

This guide explains how the automatic redirect after authentication system works in your React/Node.js application. The system provides seamless user experience by:

1. **Preserving intended destinations** - Users are redirected to their originally requested page after login
2. **Persistent authentication** - Session state survives page refreshes
3. **Protected route handling** - Automatic redirect to login for unauthorized access
4. **Smart navigation** - Context-aware redirects based on authentication state

## Architecture Components

### 1. Authentication Context (`src/contexts/AuthContext.jsx`)

The central hub for authentication state management:

```javascript
// Key features:
- Global authentication state (user, isAuthenticated, isLoading)
- Return URL tracking for post-login redirects
- Session validation on app initialization
- Centralized login/logout/register methods
```

**How it works:**
- On app load, checks `/api/auth/check` endpoint to validate existing session
- Stores return URL in both state and localStorage for persistence
- Provides authentication methods to all components via React Context

### 2. Protected Route Component (`src/components/ProtectedRoute.jsx`)

Wraps protected content and handles access control:

```javascript
// Key features:
- Shows loading state during authentication check
- Saves current location before redirecting to login
- Supports role-based access control
- Seamless redirect after authentication
```

**How it works:**
- Checks authentication status from context
- If not authenticated, saves current URL and redirects to login
- Shows loading spinner during authentication verification
- Optionally checks user roles for fine-grained access control

### 3. Enhanced Login/Register Pages

Updated to work with the authentication context:

```javascript
// Key features:
- Auto-redirect if already authenticated
- Dynamic destination after successful login
- Loading states during authentication
- Improved error handling
```

## User Flow Examples

### Scenario 1: Direct Access to Protected Route

1. User navigates to `/lobby` (protected route)
2. ProtectedRoute component checks authentication
3. Not authenticated → Save `/lobby` as return URL
4. Redirect to login page
5. User logs in successfully
6. AuthContext retrieves saved return URL
7. Automatic redirect to `/lobby`

### Scenario 2: Page Refresh on Protected Route

1. User is on `/lobby` (authenticated)
2. User refreshes the page
3. App reloads, AuthContext checks session with backend
4. Backend validates session cookie
5. Authentication restored, user stays on `/lobby`

### Scenario 3: Session Expiry

1. User's session expires on backend
2. User tries to access protected content
3. Backend returns 401 Unauthorized
4. AuthContext updates state to unauthenticated
5. ProtectedRoute redirects to login
6. Current URL saved for post-login redirect

## Implementation Checklist

### Frontend Changes

✅ **Created AuthContext Provider**
- Manages global authentication state
- Handles session validation
- Tracks return URLs

✅ **Updated Main App Component**
- Wrapped app with AuthProvider
- Removed local authentication state
- Simplified routing structure

✅ **Created Enhanced ProtectedRoute**
- Replaces old ProtectedRoutes component
- Adds loading states
- Implements return URL saving

✅ **Updated Login Page**
- Uses AuthContext for login
- Handles dynamic redirects
- Shows loading states

✅ **Updated Register Page**
- Uses AuthContext for registration
- Auto-redirects if authenticated
- Improved error handling

✅ **Updated Lobby Page**
- Uses AuthContext for logout
- Simplified props structure

### Backend Changes

✅ **Enhanced /api/auth/check Endpoint**
- Returns userId along with authentication status
- Supports session validation

## Configuration Options

### 1. Default Redirect Destinations

You can configure default destinations in AuthContext:

```javascript
const DEFAULT_LOGIN_REDIRECT = '/lobby';
const DEFAULT_LOGOUT_REDIRECT = '/';
```

### 2. Role-Based Redirects

Implement role-specific redirects:

```javascript
const getRoleBasedRedirect = (user) => {
  switch(user