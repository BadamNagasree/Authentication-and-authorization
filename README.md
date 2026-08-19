# Full-Stack Authentication & Authorization (RBAC) Demo

A complete, production-ready demonstration of **Role-Based Access Control (RBAC)**, **Custom JWT Authentication**, **Google OAuth 2.0**, and **Supabase PostgreSQL Free Tier** integration.

Built using **100% free-tier and open-source technologies**.

---

## 🌟 Tech Stack

* **Frontend**: React.js (Vite), React Router DOM (v6), Axios, Lucide Icons, Glassmorphism Styling System
* **Backend**: Node.js + Express.js
* **Database**: Supabase PostgreSQL (Free Tier)
* **Authentication**: Custom JWT (`jsonwebtoken`) + Password Hashing (`bcryptjs`)
* **Google Login**: Google OAuth 2.0 (OpenID Connect redirect flow)
* **Security & Hardening**: `dotenv`, `cors`, `helmet`, `express-rate-limit`

---

## 📁 Project Architecture & Directory Structure

```text
TASK 2/
├── schema.sql                   # Supabase database creation & seed script
├── .env.example                 # Environment variables template
├── package.json                 # Workspace root package configuration
│
├── server/                      # Express Backend API Server
│   ├── config/
│   │   └── supabase.js          # Supabase client with Service Role key & fallback
│   ├── controllers/
│   │   ├── auth.controller.js   # Register, Login, Google OAuth redirect/callback, Logout
│   │   ├── profile.controller.js# Profile GET and PUT handlers
│   │   └── user.controller.js   # User list, Role update, and User delete handlers
│   ├── middleware/
│   │   └── auth.middleware.js   # authenticateToken() [401] & authorizeRoles() [403]
│   ├── routes/
│   │   ├── auth.routes.js       # /api/auth routes
│   │   ├── profile.routes.js    # /api/profile routes
│   │   └── user.routes.js       # /api/users routes
│   ├── services/
│   │   └── auth.service.js      # Database layer for Supabase & mock fallback
│   ├── utils/
│   │   └── jwt.js               # Token signing & verification utilities
│   ├── app.js                   # Express application setup & middleware stack
│   ├── server.js                # Server entry point
│   ├── package.json
│   └── .env
│
└── client/                      # React Frontend Application
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.jsx       # Dynamic role-based navigation bar
    │   │   ├── ProtectedRoute.jsx # Route guard enforcing authentication & role RBAC
    │   │   ├── RoleBadge.jsx    # Visual indicator for User, Manager, Admin
    │   │   └── RoleTestPanel.jsx# Live interactive 200 / 401 / 403 API tester
    │   ├── context/
    │   │   └── AuthContext.jsx  # Global React Context state for auth session
    │   ├── pages/
    │   │   ├── LoginPage.jsx    # Login form + Continue with Google + Quick Demo Fill
    │   │   ├── RegisterPage.jsx # Registration form + Continue with Google
    │   │   ├── DashboardPage.jsx# JWT claims inspector, permissions matrix, test panel
    │   │   ├── ProfilePage.jsx  # View and update user profile details
    │   │   ├── UsersPage.jsx    # User management table (Manager & Admin)
    │   │   ├── AdminPage.jsx    # Full system admin controls & security audit
    │   │   ├── UnauthorizedPage.jsx # 403 Forbidden error screen
    │   │   └── AuthCallbackPage.jsx # Google OAuth callback handler
    │   ├── routes/
    │   │   └── AppRoutes.jsx    # Router declarations with RBAC protection
    │   ├── services/
    │   │   └── api.js           # Axios instance with Bearer token interceptor
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css            # Dark mode glassmorphism design system
    ├── package.json
    └── .env
```

---

## 🛠️ Step-by-Step Setup Guide

### 1. Supabase Free Database Setup

1. Sign up or log into [Supabase](https://supabase.com) (Free Tier).
2. Click **New Project**, enter a name (e.g. `rbac-auth-demo`), and select a password & region.
3. Once the database is ready, go to **Database -> SQL Editor**.
4. Copy the contents of [`schema.sql`](file:///C:/Users/BADAM%20NAGASREE/OneDrive/Desktop/TASK/Task%202/schema.sql) from this repository and run it in the SQL Editor.
5. This creates the `users` table and populates 3 default demo accounts (`admin@demo.com`, `manager@demo.com`, `user@demo.com` with password `password123`).
6. Navigate to **Project Settings -> API**:
   * Copy the **Project URL** -> `SUPABASE_URL`
   * Copy the **service_role secret key** (NOT the `anon` public key) -> `SUPABASE_SERVICE_ROLE_KEY`

> 🔒 **Security Notice**: Keep the `SUPABASE_SERVICE_ROLE_KEY` **only** in the Express server `.env`. Never share or expose it to the React client.

---

### 2. Google OAuth 2.0 Setup (Free)

1. Open the [Google Cloud Console](https://console.cloud.google.com/).
2. Create a new project or select an existing one.
3. Go to **APIs & Services -> OAuth consent screen**:
   * User Type: **External** -> Click Create.
   * Enter App Name (e.g., `RBAC Auth Demo`), User support email, and Developer contact email.
   * Save and continue through Scopes (default `openid`, `email`, `profile` are automatically selected).
4. Go to **APIs & Services -> Credentials**:
   * Click **Create Credentials** -> **OAuth client ID**.
   * Application type: **Web application**.
   * Name: `RBAC Express Client`.
   * Authorized redirect URIs: Add `http://localhost:5000/api/auth/google/callback`.
5. Click **Create** and copy:
   * **Client ID** -> `GOOGLE_CLIENT_ID`
   * **Client Secret** -> `GOOGLE_CLIENT_SECRET`

---

### 3. Environment Variables Configuration

Copy `.env.example` to `server/.env` and `client/.env`.

#### `server/.env`
```env
PORT=5000
FRONTEND_URL=http://localhost:5173
VITE_API_URL=http://localhost:5000/api

# Supabase Free Tier PostgreSQL
SUPABASE_URL=https://your-supabase-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key

# Custom JWT Configuration
JWT_SECRET=super_secret_jwt_key_change_in_production_32char
JWT_EXPIRES_IN=15m

# Google OAuth 2.0 Credentials
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
```

#### `client/.env`
```env
VITE_API_URL=http://localhost:5000/api
```

---

### 4. Installation & Running the Application

Open two terminal windows or tabs:

#### Terminal 1: Backend Express Server
```bash
cd server
npm install
npm run dev
```
*Server will start on `http://localhost:5000`*

#### Terminal 2: Frontend React App
```bash
cd client
npm install
npm run dev
```
*Vite client will start on `http://localhost:5173`*

---

## 🧪 Testing Roles, Authorization & Expired JWTs

### Pre-Configured Demo Accounts (Password: `password123`)

| Role | Email | Privileges & Page Access |
| :--- | :--- | :--- |
| **`user`** | `user@demo.com` | Dashboard (`/dashboard`), Profile (`/profile`) |
| **`manager`** | `manager@demo.com` | User + Users Directory (`/users`) [Read-Only View] |
| **`admin`** | `admin@demo.com` | Full Access + Role Updates (`PUT /api/users/:id/role`) + User Deletion (`DELETE /api/users/:id`) + Admin Panel (`/admin`) |

### Verification Scenarios Matrix

Use the interactive **Live RBAC Authorization & Security Tester** on the `/dashboard` page to test and demonstrate response codes in real time:

1. **User Role (`user@demo.com`)**:
   * Click **Test Protected API** (`GET /api/profile`) -> **`200 OK`**
   * Click **Test Users API** (`GET /api/users`) -> **`403 Forbidden`**
   * Click **Test Admin API** (`PUT /api/users/:id/role`) -> **`403 Forbidden`**

2. **Manager Role (`manager@demo.com`)**:
   * Navigate to `/users` -> **`200 OK`** (Lists all users; role change controls are disabled)
   * Click **Test Admin API** (`PUT /api/users/:id/role`) -> **`403 Forbidden`**
   * Manually navigate to `/admin` -> Redirected to **`/unauthorized`** (`403 Forbidden`)

3. **Admin Role (`admin@demo.com`)**:
   * Navigate to `/admin` -> **`200 OK`**
   * Click **Test Admin API** (`PUT /api/users/:id/role`) -> **`200 OK`**
   * Change any user's role or delete accounts directly from `/users` table.

4. **Expired or Tampered JWT Test**:
   * Click **Test Expired / Invalid JWT** on the Dashboard -> **`401 Unauthorized`** (Header rejected by `authenticateToken()` middleware).

---

## 📚 Technical Concepts Explained

### 1. JSON Web Tokens (JWT)
A JWT is a compact, URL-safe standard (RFC 7519) for transmitting claims securely between parties. It consists of three base64url-encoded parts separated by dots (`.`): `Header.Payload.Signature`.
* **Header**: Contains algorithm (`HS256`) and token type (`JWT`).
* **Payload**: Contains claims such as `{ "userId": "...", "role": "admin", "exp": 1700000000 }`.
* **Signature**: Generated by signing `HMACSHA256(base64Url(Header) + "." + base64Url(Payload), secret)`. Verifies that the sender is authentic and the token was not tampered with.

### 2. Authentication vs Authorization
* **Authentication (AuthN)**: Verification of **who you are** (e.g., validating email + bcrypt hashed password, or verifying a Google OAuth 2.0 token).
* **Authorization (AuthZ)**: Verification of **what you are allowed to do** (e.g., checking if the authenticated user has the `admin` role before allowing a DELETE call).

### 3. Role-Based Access Control (RBAC)
RBAC restricts access to system resources based on assigned user roles. In this project:
```javascript
// Middleware enforcing RBAC on Express routes
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden: Insufficient permissions' });
    }
    next();
  };
};
```

### 4. Google OAuth 2.0 Flow
1. User clicks **Continue with Google** on React frontend.
2. User is redirected to `GET /api/auth/google`, which redirects to Google's Authorization Endpoint.
3. User grants consent on Google.
4. Google redirects to `GET /api/auth/google/callback` with an authorization `code`.
5. Express server exchanges the `code` for Google access tokens and fetches the user's profile (`id`, `email`, `name`).
6. Express finds or creates the user in Supabase database and issues the **application's custom JWT**.
7. User is redirected back to React frontend at `/auth/callback?token=...`.

### 5. `401 Unauthorized` vs `403 Forbidden`
* **`401 Unauthorized`**: The client has not presented a valid JWT (missing header, invalid signature, or token expired). Means **"Identity unknown or unverified"**.
* **`403 Forbidden`**: The client is successfully authenticated, but the user's role does not possess permissions to execute the requested action. Means **"Identity verified, but access denied"**.

---

## 🔒 Security Best Practices Implemented

* **Password Security**: Passwords are **never stored in plain text**. Hashes are generated using `bcryptjs` with 10 salt rounds.
* **Token Expiration**: JWT tokens expire after 15 minutes to limit exposure window.
* **Helmet.js**: Configures HTTP headers (`X-Content-Type-Options`, `X-Frame-Options`, etc.) to mitigate common web vulnerabilities.
* **CORS Protection**: Restricted to trusted `FRONTEND_URL` origins.
* **Rate Limiting**: `express-rate-limit` prevents brute-force login attempts (max 50 auth requests per 15 minutes).
* **Environment Secret Separation**: Supabase Service Role Keys and OAuth secrets are restricted to the Express server environment.
