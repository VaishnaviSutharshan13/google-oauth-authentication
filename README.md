# Google OAuth Login System

Complete Google OAuth ID-token login flow using a Next.js App Router frontend and a NestJS backend.

## Install

Run these commands from the project root:

```bash
cd frontend
yarn install
yarn add @react-oauth/google

cd ../backend
yarn install
yarn add google-auth-library @nestjs/jwt @nestjs/passport passport passport-jwt @nestjs/config class-validator class-transformer
yarn add -D @types/passport-jwt
```

The dependencies are already listed in each `package.json`, so `yarn install` is enough for a fresh clone. The `yarn add` commands above are included because they were requested explicitly.

## Environment

Frontend: copy `frontend/.env.example` to `frontend/.env.local` and set:

```env
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-google-web-client-id
NEXT_PUBLIC_API_URL=http://localhost:4000
```

Backend: copy `backend/.env.example` to `backend/.env` and set:

```env
PORT=4000
GOOGLE_CLIENT_ID=your-google-web-client-id
JWT_SECRET=use-a-long-random-secret
FRONTEND_URL=http://localhost:3000
```

Use the same Google Web Client ID in both apps.

## Google Cloud Console

1. Go to Google Cloud Console.
2. Create or select a project.
3. Open APIs & Services, then OAuth consent screen.
4. Configure the consent screen and add your test users if the app is in testing mode.
5. Open Credentials.
6. Create Credentials, then OAuth client ID.
7. Choose Web application.
8. Add `http://localhost:3000` under Authorized JavaScript origins.
9. Do not add a redirect URI. This app uses the GoogleLogin ID-token flow.
10. Copy the generated Client ID into both environment files.

## Run

Start the backend:

```bash
cd backend
yarn start:dev
```

Start the frontend in another terminal:

```bash
cd frontend
yarn dev
```

Open `http://localhost:3000`. The home page redirects to `/login`, and the protected dashboard is available at `/dashboard` after login.
