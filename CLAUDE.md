# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

### Frontend (`mern-frontend/`)
```bash
npm run dev          # Start Vite dev server
npm run build        # Production build
npm run preview      # Preview production build
npm run test         # Run tests with Vitest
npm run test -- --run src/path/to/file.test.jsx  # Run a single test file
```

### Backend (`mern-backend/`)
```bash
npm start            # Start Express server on port 5001
npm run dev          # Start with nodemon (auto-reload)
```

### Database
MongoDB must be running locally at `mongodb://localhost:27017/mern-project`.

## Architecture Overview

This is **Wayfarer**, a travel tracking & social MERN app. The two apps are fully decoupled — the frontend calls the backend REST API.

### Backend (`mern-backend/`)
- **Entry**: `app.js` — Express setup, CORS, routes, MongoDB connection
- **Pattern**: MVC — `routes/` → `controllers/` → `models/`
- **Auth**: JWT tokens (1hr expiry, secret hardcoded in `middleware/check-auth.js`)
- **File storage**: `multer` saves uploads to `uploads/images/`; served as static files
- **External APIs**: Nominatim (geocoding), travel-advisory.info, GitHub CSV for visa data, weather API — all with 24h server-side cache
- **Main route groups**: `/api/users`, `/api/places`, `/api/uploads`, `/api/visa`, `/api/travel-advisory`

### Frontend (`mern-frontend/`)
- **Entry**: `src/App.jsx` — wraps everything in `AuthContext`, `ThemeContext`, `QueryClientProvider`
- **API layer**: `src/api/` modules use `src/api/client.js` (fetch wrapper that injects JWT from localStorage)
- **Data fetching**: TanStack React Query for all server state; mutations invalidate relevant query keys
- **Forms**: custom `formHook.jsx` with validators in `src/utils/validators.jsx`
- **Drag-and-drop**: `@dnd-kit/sortable` — reorder logic is in `useSortableList` hook, used by countries and wishlist pages
- **Maps**: `react-leaflet` with custom tile layer and `useMapColors` hook for dark/light map themes

### Key Data Models
- **User** embeds `countries[]` (visited, with ratings/images/comments) and `wishlist[]` as subdocuments
- **Place** is a standalone document for user-created POIs with geocoded lat/lon
- Country ratings: food, nature, cost, transport, shopping (0–5 scale)
- Wishlist has priority (low/medium/high) and optional target year

### Theme System
- Variables in `src/index.css` under `:root[data-theme="light/dark"]`
- Always use `--card-background` for backgrounds (not `--bg-color` which doesn't exist)
- Theme persisted in `localStorage`, applied via `document.documentElement.setAttribute`

### Navigation Layout
- **≥ 1024px**: top header with nav links
- **< 1024px**: bottom tab bar (Home, Map, Countries, Profile)
- Profile tab opens a bottom sheet with followers, theme toggle, and logout

### Shared Hooks
| Hook | Purpose |
|------|---------|
| `useNavData` | Centralizes auth, theme, allUsers query, follow mutation, modal state |
| `useFollowMutation` | Follow/unfollow a user |
| `useSortableList` | DnD reorder + PATCH reorder API call |
| `useImageUpload` | File selection, validation, preview |
| `useErrorHandler` | `[error, setError]` + clear helper |
| `useAuthMutation` | Login/signup mutations |
