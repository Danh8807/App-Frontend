# StudyAbroad — Angular frontend

An Angular 22 frontend for the `StudyAbroadApi` backend. Covers everything the
API exposes: JWT auth, student CRUD, university CRUD, and a university-match page.

## Requirements

- Node.js **22.22.3+** (or 24.15+ / 26+) — Angular 22's CLI enforces this.
- The `StudyAbroadApi` backend running (default `http://localhost:5077`).

## Run

```bash
npm install
npm start          # ng serve, opens http://localhost:4200
```

Build for production:

```bash
npm run build      # output in dist/studyabroad-web
```

## Pointing at the API

The base URL lives in one place: `src/app/core/config.ts`.

```ts
export const API_BASE = 'http://localhost:5077';
```

Change it if your backend runs elsewhere (e.g. the https profile on `:7039`).

## What's wired up

| Page             | Route            | Backend                                   |
| ---------------- | ---------------- | ----------------------------------------- |
| Login            | `/login`         | `POST /api/auth/login`                    |
| Register         | `/register`      | `POST /api/auth/register`                 |
| Students         | `/students`      | full CRUD on `/api/students`              |
| Universities     | `/universities`  | full CRUD on `/api/universities`          |
| Match            | `/recommend`     | `POST /api/recommendations` (see note)    |

- The JWT from login is stored in `localStorage` and attached to every request
  by an HTTP interceptor (`Authorization: Bearer …`). A 401 logs you out.
- All app pages sit behind an auth guard; you're redirected to `/login` if not
  signed in. `/students` and `/universities` are `RequireAuthorization()` on the
  backend, so a valid token is needed anyway.

## Two things to know about the backend

1. **CORS.** A browser app on `:4200` calling an API on `:5077` is a
   cross-origin request. The API doesn't currently send CORS headers, so the
   browser will block responses. Add this to `Program.cs`:

   ```csharp
   builder.Services.AddCors(o => o.AddDefaultPolicy(p =>
       p.WithOrigins("http://localhost:4200")
        .AllowAnyHeader()
        .AllowAnyMethod()));
   // ...after var app = builder.Build();
   app.UseCors();
   ```

2. **The match endpoint isn't mapped yet.** `RecommendationService` is
   registered in DI but no route points to it, so the Match page will get a 404
   until you add one. Minimal version in `StudyAbroadEndpoints.cs`:

   ```csharp
   app.MapPost("/api/recommendations",
       async (RecommendationRequestDto dto, IRecommendationService svc) =>
           Results.Ok(await svc.GetRecommendationsAsync(dto)))
      .RequireAuthorization();
   ```

   (Drop `.RequireAuthorization()` if you want it open; the frontend sends the
   token either way.)
```
