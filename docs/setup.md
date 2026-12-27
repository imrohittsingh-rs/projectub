# Setup & Configuration

Complete setup instructions, environment variables, scripts, rate limits, file uploads, and troubleshooting for Projectub.

---

## Prerequisites

- **Node.js** `>= 18` (ES Modules)
- **npm** (bundled with Node.js)
- **MongoDB** (local instance or MongoDB Atlas cluster URI)
- **Mailtrap** (or compatible SMTP server) for verification, password reset, and contact emails
- **Cloudinary** account for persistent avatar storage

---

## Installation & Scripts

### Backend (`backend/`)

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

| Script | Command | Purpose |
| :--- | :--- | :--- |
| `npm run dev` | `nodemon src/index.js` | Development server with auto-restart (default port `8000`) |
| `npm start` | `node src/index.js` | Production server |

### Frontend (`client/`)

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

| Script | Command | Purpose |
| :--- | :--- | :--- |
| `npm run dev` | `vite` | Development server (default port `5173`) |
| `npm run build` | `vite build` | Production build to `client/dist/` |
| `npm run lint` | `eslint .` | Lint client source files |
| `npm run preview` | `vite preview` | Preview the production build locally |

---

## Environment Variables

### Backend (`backend/.env`)

Copied from `backend/.env.example`:

| Variable | Description | Example / Default |
| :--- | :--- | :--- |
| `PORT` | Express HTTP port | `8000` |
| `NODE_ENV` | Runtime mode (`development` or `production`) | `development` |
| `SERVER_URL` | Public base URL of the backend (used in attachment URLs) | `http://localhost:8000` |
| `CORS_ORIGIN` | Allowed frontend origin for CORS (`credentials: true`) | `http://localhost:5173` |
| `MONGO_URI` | MongoDB connection string | `mongodb+srv://<db_user>:<db_password>@cluster/projmanage` |
| `ACCESS_TOKEN_SECRET` | Secret for signing JWT access tokens | `replace-with-a-long-random-access-secret` |
| `ACCESS_TOKEN_EXPIRY` | Access token lifetime | `1d` |
| `REFRESH_TOKEN_SECRET` | Secret for signing JWT refresh tokens | `replace-with-a-long-random-refresh-secret` |
| `REFRESH_TOKEN_EXPIRY` | Refresh token lifetime | `10d` |
| `FORGOT_PASSWORD_REDIRECT_URL` | Frontend route embedded in password reset emails | `http://localhost:5173/reset-password` |
| `MAILTRAP_SMTP_HOST` | SMTP host | `sandbox.smtp.mailtrap.io` |
| `MAILTRAP_SMTP_PORT` | SMTP port | `2525` |
| `MAILTRAP_SMTP_USER` | SMTP username | `replace-with-mailtrap-username` |
| `MAILTRAP_SMTP_PASS` | SMTP password | `replace-with-mailtrap-password` |
| `MAIL_FROM` | Sender address for outgoing emails | `Projectub <noreply@example.com>` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | `replace-with-cloudinary-cloud-name` |
| `CLOUDINARY_API_KEY` | Cloudinary API key | `replace-with-cloudinary-api-key` |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | `replace-with-cloudinary-api-secret` |
| `CONTACT_EMAIL` | Destination inbox for contact form submissions | *(empty)* |

### Frontend (`client/.env`)

Copied from `client/.env.example`:

| Variable | Description | Example / Default |
| :--- | :--- | :--- |
| `VITE_API_URL` | Base URL for Axios API requests (`withCredentials: true`) | `http://localhost:8000/api/v1` |

---

## Rate Limiting

Defined in `backend/src/middlewares/rate-limit.middleware.js` (15-minute sliding window, returning `429` via `ApiError`):

| Limiter | Max Requests / 15 min | Applied Routes |
| :--- | :---: | :--- |
| `authRateLimiter` | `10` | `POST /auth/register`, `POST /auth/login`, `POST /auth/reset-password/:resetToken`, `POST /auth/change-password` |
| `emailActionRateLimiter` | `5` | `POST /auth/forgot-password`, `POST /auth/resend-verification-email` |
| `refreshRateLimiter` | `30` | `POST /auth/refresh-token` |
| `contactRateLimiter` | `5` | `POST /contact` |

---

## File Uploads

Configured in `backend/src/middlewares/multer.middleware.js`:

- Files are saved temporarily/locally under `backend/public/images/` with `<timestamp>-<uuid><ext>` filenames.
- Express serves `backend/public/` statically, exposing task attachments at `/images/<filename>` (built using `SERVER_URL`).
- Maximum file size: **1 MB** (`1,000,000` bytes). Exceeding this limit returns `413` (`Uploaded file must be 1 MB or smaller`).
- `uploadAvatar` additionally restricts uploads to `image/*` MIME types.
- Avatar uploads integrate with Cloudinary (`backend/src/utils/cloudinary.js`).

---

## Troubleshooting

### MongoDB Atlas SRV DNS Resolution

Some local resolvers refuse SRV lookups for `mongodb+srv://...` URIs (`querySrv ECONNREFUSED`). `backend/src/index.js` configures public DNS servers before connecting:

```js
import dns from "node:dns";
dns.setServers(["1.1.1.1", "8.8.8.8"]);
```

If you run standalone scripts against Atlas on the same network, apply the same line before calling `mongoose.connect()`.
