# 🚀 Deployment Guide: Backend on Render & Frontend on Vercel

This guide provides step-by-step instructions to deploy your full-stack application using **Render** for the Express backend and **Vercel** for the React frontend — **100% Free**.

---

## 🛠️ Step 1: Deploy Backend to Render

1. Go to [Render.com](https://render.com) and log in or create a free account.
2. Push your project code to **GitHub**.
3. On your Render Dashboard, click **New +** → Select **Web Service**.
4. Connect your GitHub repository.
5. Configure the service settings:
   * **Name**: `rbac-auth-backend`
   * **Root Directory**: `server`
   * **Environment**: `Node`
   * **Build Command**: `npm install`
   * **Start Command**: `node server.js`
   * **Instance Type**: `Free`
6. Add **Environment Variables** under the **Environment** tab:
   ```env
   PORT=10000
   NODE_ENV=production
   FRONTEND_URL=https://your-app-name.vercel.app
   SUPABASE_URL=https://your-supabase-project.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
   JWT_SECRET=your_production_super_secret_jwt_key_32chars
   JWT_EXPIRES_IN=15m
   GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=your-google-client-secret
   GOOGLE_CALLBACK_URL=https://your-backend-name.onrender.com/api/auth/google/callback
   ```
7. Click **Create Web Service**. Render will build and deploy your Express backend!
8. Copy your live backend URL (e.g., `https://rbac-auth-backend.onrender.com`).

---

## 🎨 Step 2: Deploy Frontend to Vercel

1. Go to [Vercel.com](https://vercel.com) and log in with your GitHub account.
2. Click **Add New...** → **Project**.
3. Import your GitHub repository.
4. Configure the project:
   * **Root Directory**: Click **Edit** → Select the `client` folder.
   * **Framework Preset**: Select **Create React App** (or Other).
   * **Build Command**: `npm run build`
   * **Output Directory**: `build`
5. Expand **Environment Variables**:
   * Add Name: `REACT_APP_API_URL`
   * Add Value: `https://rbac-auth-backend.onrender.com/api` *(Your Render backend API URL)*
6. Click **Deploy**.
7. Vercel will build and deploy your React frontend! Copy your live Vercel URL (e.g., `https://rbac-auth-demo.vercel.app`).

---

## 🔑 Step 3: Update Environment Variables & Google OAuth Redirect URI

After deployment, update the URLs in your backend and Google Cloud Console:

### 1. Update Render Environment Variables
* Go to your Render service -> **Environment**.
* Update `FRONTEND_URL` to your live Vercel domain:
  ```env
  FRONTEND_URL=https://rbac-auth-demo.vercel.app
  ```
* Update `GOOGLE_CALLBACK_URL` to your live Render callback URL:
  ```env
  GOOGLE_CALLBACK_URL=https://rbac-auth-backend.onrender.com/api/auth/google/callback
  ```
* Save changes (Render will automatically redeploy).

### 2. Update Google Cloud Console Authorized URIs
1. Go to [Google Cloud Console Credentials](https://console.cloud.google.com/apis/credentials).
2. Edit your **OAuth 2.0 Client ID**.
3. Under **Authorized JavaScript Origins**, add:
   `https://rbac-auth-demo.vercel.app`
4. Under **Authorized redirect URIs**, add:
   `https://rbac-auth-backend.onrender.com/api/auth/google/callback`
5. Click **Save**.

---

## 🎉 Deployment Complete!

Your application is now live:
* **Live Frontend**: `https://rbac-auth-demo.vercel.app`
* **Live Backend**: `https://rbac-auth-backend.onrender.com/api/health`
