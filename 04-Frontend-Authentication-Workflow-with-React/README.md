# MERN Frontend Authentication Workflow

A React + Vite frontend for user registration, login, logout, and protected dashboard access.

## Features

- Register and login forms with client-side validation
- Authentication state shared through `AuthContext`
- Protected dashboard route
- Session restoration and profile refresh
- Cookie-based API requests through the Vite development proxy

## Prerequisites

- Node.js
- npm
- A compatible backend API running on `http://localhost:5000`

The frontend sends API requests to `/api`. Vite forwards these requests to the backend through `vite.config.js`.

## Installation

```powershell
npm install
```

## Run the Development Server

```powershell
npm run dev
```

Open the local URL shown by Vite, normally `http://localhost:5173`.

The backend must expose these routes:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/auth/logout`

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run Oxlint |
