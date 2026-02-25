# Codecon — Frontend

Next.js 14 web client for the Codecon Twitter clone.

## Tech Stack

| Technology          | Purpose                                         |
|---------------------|-------------------------------------------------|
| Next.js 14          | React framework (App Router, SSR, Server Actions)|
| React 18            | UI library                                      |
| TypeScript 5        | Language                                        |
| Tailwind CSS 3      | Utility-first styling                           |
| Jest                | Unit / component tests                          |
| React Testing Library| Component testing utilities                   |
| Playwright          | End-to-end browser tests                        |

## Architecture

### Routing (App Router)

```
src/app/
├── layout.tsx           # Root layout (ThemeProvider, global CSS)
├── globals.css          # Tailwind base styles
├── (auth)/              # Route group — login and register pages
│   ├── login/
│   └── register/
└── (app)/               # Route group — authenticated pages
    ├── feed/
    ├── post/[id]/
    ├── profile/[username]/
    ├── bookmarks/
    ├── notifications/
    └── messages/
```

Route groups (the `(name)` folders) share layouts without adding segments to the URL.

### Data fetching pattern

| Scenario | Pattern used |
|----------|-------------|
| Initial page data | **Server Components** fetch from the backend directly via `API_URL=http://backend:3000` (internal Docker network, no Nginx hop) |
| User-triggered mutations | **Server Actions** — form submissions and button clicks call async server functions, keeping credentials out of the browser bundle |
| Interactive client state | `"use client"` components with `useState` / `useTransition` |

### Component structure

```
src/
├── actions/        # Next.js Server Actions (auth, posts, likes, etc.)
├── app/            # File-based routes (App Router)
├── components/     # Reusable UI components
│   ├── nav-sidebar.tsx
│   ├── post-card.tsx
│   ├── post-form.tsx
│   ├── comment-form.tsx
│   ├── feed-tabs.tsx
│   ├── follow-button.tsx
│   ├── avatar-upload.tsx
│   ├── search-bar.tsx
│   ├── trending-sidebar.tsx
│   ├── chat-window.tsx
│   ├── conversation-list.tsx
│   ├── message-bubble.tsx
│   ├── message-input.tsx
│   ├── messages-header.tsx
│   ├── new-conversation-modal.tsx
│   ├── share-dm-modal.tsx
│   └── theme-provider.tsx
├── lib/            # API client helpers, auth utilities
├── types/          # Shared TypeScript interfaces
└── middleware.ts   # Auth middleware (redirects unauthenticated users)
```

### Authentication

The `middleware.ts` file intercepts every request and redirects unauthenticated users to `/login`. The JWT token is stored in an HTTP-only cookie and attached automatically to Server Action and Server Component requests.

### Styling

Tailwind CSS with a custom theme. A `ThemeProvider` component wraps the app to support light/dark mode switching.

## Running Locally

### Prerequisites

- Node.js 20+
- The backend API running (see [../backend/README.md](../backend/README.md))

### 1. Install dependencies

```bash
cd frontend
npm install
```

### 2. Configure environment

Create a `.env.local` file inside `frontend/`:

```env
# Points to the backend API
# In Docker: http://backend:3000
# Locally:   http://localhost:3000
API_URL=http://localhost:3000
```

### 3. Start in development mode

```bash
npm run dev
```

The app will be available at [http://localhost:3001](http://localhost:3001).

> In development, point your browser directly to port 3001. Nginx is only used in the Docker Compose production setup.

## Build for Production

```bash
npm run build
npm run start   # runs on port 3001
```

The project is configured for Next.js [standalone output](https://nextjs.org/docs/app/api-reference/config/next-config-js/output), which produces a minimal self-contained Node.js server (used by the Docker image).

## Tests

```bash
# Unit / component tests (Jest + React Testing Library)
npm test

# Watch mode
npm run test:watch

# Coverage report
npm run test:cov

# End-to-end tests (Playwright)
npm run test:e2e
```
