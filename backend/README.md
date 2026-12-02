# Trawenza Express authentication API

No existing Express source or deployed API URL was present in this checkout. This separate Node.js service is ready to deploy or to merge into your existing backend; it is NOT hosted by publishing the frontend. It uses MongoDB/Mongoose, bcrypt (12 rounds) and signed, 24-hour JWTs. Registration stores name, normalized email, phone and a password hash. A unique MongoDB index prevents duplicate emails, including concurrent registrations. Passwords are limited to 72 UTF-8 bytes to avoid bcrypt truncation.

## Configure and deploy

1. Deploy `backend/` on a Node.js 22+ host (for example Render or Railway). Install with `bun install` or `npm install`. Start with `node src/index.js` when the host injects environment variables. For local development, copy `.env.example` to `.env`, fill it privately, and run `node --env-file=.env src/index.js`.
2. Set `MONGODB_URI` on that host to your actual MongoDB database URI. Configure MongoDB network access for that host and a dedicated least-privilege database user. Require TLS for remotely hosted MongoDB.
3. Set `JWT_SECRET` on that host to a cryptographically random value of at least 64 characters, using the host's secure secret generator. Never commit `.env` files or paste credentials into frontend code.
4. Set `PORT=5000` for local use; a deployment provider may supply a different port. Set `NODE_ENV=production` and `CORS_ORIGINS` to the exact comma-separated website origins allowed to call the API. No wildcards. Add the exact preview origin if testing preview. Terminate HTTPS at your host. If using a reverse proxy, configure Express `trust proxy` to that host's documented hop count; do not use unrestricted `true`. The included rate limit is per process; use a shared rate-limit store when scaling to multiple instances.
5. Verify `GET https://YOUR-ACTUAL-API-HOST/api/health` returns `{"ok":true}`.
6. Set frontend `VITE_API_URL` to that actual public HTTPS address including `/api`, then rebuild and publish. A port number or your computer's localhost cannot connect the online website. `VITE_API_URL` is public; MongoDB and JWT settings are server-only.

## API contract

| Method | Path | Request / response |
| --- | --- | --- |
| POST | `/api/auth/register` | `{name,email,phone,password}` → 201 `{token,user}` |
| POST | `/api/auth/login` | `{email,password}` → 200 `{token,user}` |
| GET | `/api/auth/me` | Bearer JWT → `{user:{id,name,email,phone}}` |
| POST | `/api/auth/logout` | Bearer JWT → success; revokes **all** existing JWTs for that user |

Errors use appropriate 400/401/403/409/429/500 status codes and `{message}`. Existing APIs must implement this contract or have a deliberate frontend adapter. Do not deploy a second user collection over an existing database without checking existing schema/password-hash formats and email duplicates first. Never infer admin rights from client data; this service only implements customer authentication. Protect every additional private API endpoint with equivalent JWT verification.

The frontend retains the legacy token storage key for compatibility, but verifies tokens with `/auth/me` before exposing a profile, on protected navigation, after refresh, on tab focus and periodically. A network failure denies access without claiming the credentials are invalid. Tokens expire after 24 hours; users then sign in again. Persistent browser bearer tokens are readable by JavaScript, so XSS prevention is important. For higher assurance, migrate deliberately to HTTP-only cookie sessions with corresponding CSRF protection rather than mixing schemes silently.

Run `bun run test` inside `backend/` for real Express + temporary MongoDB integration tests (downloads a MongoDB binary on the first run). The temporary test database never uses production credentials.
