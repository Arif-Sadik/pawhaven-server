# PawHaven Server

This is the backend API for PawHaven, a pet adoption platform. It stores pets and adoption requests in MongoDB and verifies Firebase ID tokens for private actions.

## Technologies

- Node.js and Express
- MongoDB official Node.js driver (no Mongoose)
- Firebase Admin SDK for token verification
- dotenv
- cors

## API Summary

All routes are prefixed with `/api`.

| Method | Route | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/health` | Public | Server health check |
| GET | `/pets` | Public | All pets, newest first |
| GET | `/pets/featured` | Public | Six available featured pets |
| GET | `/pets/:id` | Signed in | One pet's details |
| POST | `/pets` | Signed in | Create a listing; owner comes from the verified token |
| PATCH | `/pets/:id` | Owner | Update an owned listing |
| DELETE | `/pets/:id` | Owner | Delete an owned listing and its non-approved requests |
| GET | `/my-listings` | Signed in | Listings owned by the current user |
| POST | `/adoption-requests` | Signed in | Submit an adoption request |
| GET | `/my-requests` | Signed in | Requests submitted by the current user |
| DELETE | `/adoption-requests/:id` | Request creator | Cancel a pending request |
| GET | `/pets/:id/requests` | Pet owner | Requests for one owned pet |
| PATCH | `/adoption-requests/:id/status` | Pet owner | Approve or reject a pending request |

Successful responses use `{ "success": true, "data": ... }`. Errors use `{ "success": false, "message": "..." }` with an appropriate HTTP status.

## Environment Variables

Create a `.env` file in this folder:

```env
PORT=5000
MONGODB_URI=
DB_NAME=petAdoptionDB
CLIENT_ORIGIN=http://localhost:5173
FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=
SEED_OWNER_UID=
SEED_OWNER_EMAIL=
```

- `MONGODB_URI` is the MongoDB Atlas connection string.
- `CLIENT_ORIGIN` accepts one or more origins separated by commas.
- Firebase Admin values come from a service account JSON file generated in Firebase Console → Project settings → Service accounts. Put the private key in `FIREBASE_PRIVATE_KEY` with `\n` escapes if your host requires a single line.
- `SEED_OWNER_UID` and `SEED_OWNER_EMAIL` must identify a real Firebase test owner before running the seed script. They are intentionally empty in `.env.example`.
- Never commit the service account JSON or the `.env` file.

## Local Installation

```bash
npm install
cp .env.example .env
npm run dev
```

The API starts on `http://localhost:5000` by default. `GET /api/health` works even when MongoDB is not configured, but pet routes need a valid database connection.

The approval workflow uses a MongoDB session transaction, so the production MongoDB deployment must support transactions (MongoDB Atlas clusters do).

## Seed Data

To add eight demonstration pets (dogs, cats, birds and rabbits):

```bash
npm run seed
```

The seed is idempotent: running it again updates the same eight records instead of creating duplicates. Seeded pets are marked with `isSeed: true` and use the configured Firebase test owner from `SEED_OWNER_UID` and `SEED_OWNER_EMAIL`. The seed exits with a setup message when either value is missing and does not run automatically on server start.

## Deployment on Render

1. Create a new Web Service and point it at this repository.
2. Runtime: Node.
3. Build command: `npm install`.
4. Start command: `npm start`.
5. Add the environment variables listed above. Use the production client URL for `CLIENT_ORIGIN`; separate multiple origins with commas.
6. Do not set `PORT` manually on Render. The server reads the port provided by the platform.
7. After deployment, open `https://<your-service>.onrender.com/api/health` to verify the service.

`render.yaml` contains a matching blueprint. Secret values are marked `sync: false` so they are entered in the Render dashboard rather than stored in Git.

## Notes

- The API verifies Firebase ID tokens with the `Authorization: Bearer <token>` header.
- Owner identity is always taken from the verified token, never from the request body.
- MongoDB ObjectIds are validated before queries.
- CORS only allows the origins listed in `CLIENT_ORIGIN` (plus local development origins when that variable is not set).
