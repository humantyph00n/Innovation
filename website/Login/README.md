# Simple Login Web App

A simple web application with user authentication using Node.js, Express, MongoDB, and session management.

## Features

- User registration with username, email, and password
- Secure password hashing using bcrypt
- User login with session management
- Protected dashboard for authenticated users
- Logout functionality
- Responsive design
- Session persistence using MongoDB

## Prerequisites

Before running this application, make sure you have the following installed:

- Node.js (v14 or higher)
- MongoDB (running locally or a MongoDB Atlas account)
- npm (comes with Node.js)

## Installation

1. Navigate to the project directory:
```bash
cd website/Login
```

2. Install dependencies:
```bash
npm install
```

3. Make sure MongoDB is running:
   - For local MongoDB: `mongod` (in a separate terminal)
   - For MongoDB Atlas: Update the connection string in `.env`

## Configuration

The application uses environment variables stored in `.env` file:

- `MONGODB_URI`: MongoDB connection string (default: `mongodb://localhost:27017/loginapp`)
- `SESSION_SECRET`: Secret key for session encryption (change in production!)
- `PORT`: Server port (default: 3000, but set to 30128 in server.js)

## Running the Application

1. Start the server:
```bash
npm start
```

Or for development with auto-restart:
```bash
npm run dev
```

2. Open your browser and navigate to:
```
http://localhost:30128
```

## Usage

1. **Register**: Click "Register here" on the login page to create a new account
2. **Login**: Use your username/email and password to log in
3. **Dashboard**: After successful login, you'll be redirected to the dashboard
4. **Logout**: Click the "Logout" button to end your session

## Project Structure

```
website/Login/
├── package.json          # Node.js dependencies and scripts
├── .env                  # Environment variables
├── server.js             # Express server and API routes
├── public/               # Static files (frontend)
│   ├── login.html        # Login page
│   ├── register.html     # Registration page
│   ├── dashboard.html    # Protected dashboard
│   ├── styles.css        # CSS styles
│   ├── auth.js          # Login/register JavaScript
│   └── dashboard.js     # Dashboard JavaScript
└── README.md            # This file
```

## API Endpoints

- `POST /api/register` - Register a new user
- `POST /api/login` - Login user
- `POST /api/logout` - Logout user
- `GET /api/user` - Get current user info (protected)
- `GET /api/check-auth` - Check authentication status

## Security Features

- Passwords are hashed using bcrypt
- Sessions are stored in MongoDB for persistence
- Session cookies expire after 24 hours
- Protected routes require authentication

## Troubleshooting

1. **MongoDB Connection Error**: 
   - Make sure MongoDB is running
   - Check the connection string in `.env`

2. **Port Already in Use**:
   - Change the PORT in `.env` or server.js
   - Kill the process using the port

3. **Cannot Find Module**:
   - Run `npm install` to install all dependencies

## Development Notes

- The application uses Express sessions with MongoDB store
- Frontend uses vanilla JavaScript (no framework)
- Responsive CSS design works on mobile and desktop
- All forms have client-side validation

## License

This is a simple demo application for educational purposes.