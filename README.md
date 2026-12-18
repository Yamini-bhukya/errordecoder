# ErrorDecoder

A MERN app that explains programming errors in plain language and saves them in a personal, searchable notebook.

## The problem

Beginners get confusing error messages, search the web for each one, and forget the fix a week later. ErrorDecoder explains the error in simple words and saves it, so the same error is never solved twice.

## Features

- Sign up and log in (passwords are hashed, login uses a JWT token valid for 7 days)
- Paste an error and choose a technology, then get an AI explanation in three parts: what it means, the likely cause, and how to fix it
- If the AI is unavailable, write your own notes manually and still save them
- Edit the explanation before saving, and add tags
- Notebook with search, status filter (Solved / Not solved), edit and delete
- Every user sees only their own entries
- Validation and clear error messages on both the server and the client

## Technologies

- **MongoDB Atlas** with Mongoose
- **Express.js** and **Node.js**
- **React** (Vite), React Router, Axios
- **bcryptjs** for password hashing, **jsonwebtoken** for login tokens
- **Google Gemini API** (model `gemini-3.1-flash-lite`, free tier) for the explanations

## Architecture

```
errordecoder/
  client/                React app
    src/
      api/api.js           Axios helper, token storage, 401 handling
      components/          ProtectedRoute, Layout (navigation bar)
      pages/               Signup, Login, Decode, Notebook
  server/                Express API
    src/
      models/              User, ErrorEntry
      routes/              auth, entries, explain
      controllers/         request handling and validation
      middleware/          JWT login check
      services/            aiService (calls Gemini)
      db.js                MongoDB connection
      server.js
```

Request flow: React page, then the Axios helper (adds the token), then an Express route, then the auth middleware, then a controller, then MongoDB or the AI service.

### API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/auth/signup | Create an account |
| POST | /api/auth/login | Log in and receive a token |
| POST | /api/errors/explain | Send an error to the AI, get the three-part explanation |
| GET | /api/entries | List my entries (query: search, technology, status) |
| POST | /api/entries | Save an entry |
| GET | /api/entries/:id | Get one entry |
| PUT | /api/entries/:id | Edit an entry |
| DELETE | /api/entries/:id | Delete an entry |

Every entry endpoint needs `Authorization: Bearer <token>`, and every lookup uses both the entry id and the signed-in user's id.

## Setup

Requirements: Node.js 18 or newer, a free MongoDB Atlas cluster, and a free Gemini API key from Google AI Studio.

1. Clone the repository:
   ```
   git clone https://github.com/Yamini-bhukya/errordecoder.git
   cd errordecoder
   ```
2. Set up the server:
   ```
   cd server
   npm install
   ```
   Copy `.env.example` to `.env` and fill in your values:
   ```
   PORT=5000
   MONGO_URI=your_mongodb_atlas_connection_string
   JWT_SECRET=a_long_random_secret_text
   AI_API_KEY=your_gemini_api_key
   AI_MODEL=gemini-3.1-flash-lite
   ```
3. Set up the client:
   ```
   cd ../client
   npm install
   ```

## Run the app

Use two terminals.

```
cd server
npm run dev
```
Wait for `MongoDB connected` and `Server running on port 5000`.

```
cd client
npm run dev
```
Open the link it prints (http://localhost:5173).

## Screenshots

### Sign up
![Sign up](screenshots/signup.png)

### Log in
![Log in](screenshots/login.png)

### Decode an error with AI
![Decode](screenshots/decode-ai.png)

### Notebook
![Notebook](screenshots/notebook.png)

## Testing

I tested each workflow by hand, using PowerShell requests for the API and the browser for the screens.

| Feature | Result |
|---|---|
| Signup with valid data | passed |
| Signup with a duplicate email (409) | passed |
| Signup with a short password (400) | passed |
| Login with correct password (token returned) | passed |
| Login with wrong password (401) | passed |
| Protected route without a token (401) | passed |
| Protected route with a valid token | passed |
| Create, list and search entries | passed |
| Invalid entry id (400) and missing fields (400) | passed |
| Decode with AI | passed |
| Decode with manual notes | passed |
| Notebook search (match and no match) | passed |
| Status filter | passed |
| Edit an entry | passed |
| Delete an entry | passed |
| Opening /notebook while logged out redirects to Log in | passed |

## Known limitations

- The AI can be wrong, so the explanation is editable before saving.
- The free Gemini tier has request limits. When it runs out, the app shows "AI is unavailable" and manual notes still work.
- Users should not paste passwords or secret keys into error messages.
- The token is stored in `localStorage`, which is simple but less protected than other options.
- There is no automated test suite. All testing was manual.
- Search covers the error text and technology only, not tags or explanations.
- No password reset, and no rate limiting on login.
- The server allows requests from any origin (CORS is open) and the client uses a fixed `localhost:5000` address. Both suit local development only.
- `db.js` sets public DNS servers so Atlas connects on networks that block SRV lookups.

## AI development experience: how I used Code0

I used the Code0 VS Code extension to plan the app and to generate drafts of the code. For every task I asked it to show the code first without changing files, then I read it, saved it myself and tested it.

### 1. Planning the application
- **Asked Code0:** to suggest a folder structure, MongoDB models and API endpoints for ErrorDecoder, and where the AI call and validation should live.
- **How it helped:** it gave a clear plan, with the AI call in a separate service and validation in middleware.
- **What I verified:** it placed `.env` in the project root, but the server is the code that reads it, so I kept `.env` inside the `server` folder and confirmed with `git check-ignore` that Git ignores it.
- **Outcome:** the folder structure, the User and ErrorEntry models, and the endpoint list.

### 2. User model
- **Asked Code0:** for a Mongoose User model with name, unique lowercase email and passwordHash, with each line explained.
- **How it helped:** it explained each line, and pointed out that `unique: true` creates a database index and is not a validation, so a duplicate email must be caught as error code 11000.
- **What I verified:** I added `timestamps: true` so each user gets createdAt and updatedAt. We store `passwordHash` and not the password so that if the database is stolen, attackers do not get real passwords. A hash cannot be turned back into the password, and each login compares the hash of the typed password with the stored one. I tested that a duplicate email returns a clear 409 message.
- **Outcome:** `server/src/models/User.js`.

### 3. Signup and login
- **Asked Code0:** for signup and login controllers and routes with validation, password hashing with bcryptjs and a 7-day JWT.
- **How it helped:** it produced the controller and routes, including the duplicate-email handling.
- **What I verified:** I wrapped each function in try/catch so unexpected database errors return a clean 500 message instead of hanging. Login gives the same message for a wrong email and a wrong password, so nobody can use it to find out which emails are registered. I tested valid signup, duplicate email, short password, correct login and wrong password, and checked in Atlas that the stored password starts with `$2`, which shows it is hashed.
- **Outcome:** `authController.js` and `authRoutes.js`.

### 4. Authentication middleware
- **Asked Code0:** for a middleware that reads the Bearer token, verifies it and sets `req.userId`.
- **How it helped:** it handled missing, invalid and expired tokens with separate messages, and treated a missing JWT_SECRET as a server error.
- **What I verified:** I tested it with a temporary `/api/me` route: a request without a token was refused, and a request with a valid token returned my user id. Then I deleted the temporary route and confirmed with `Select-String` that it was gone. I also added a small error handler in `server.js` so server errors return a tidy message.
- **Outcome:** `authMiddleware.js`.

### 5. AI explain endpoint
- **Asked Code0:** for a service that calls the Gemini API with the key in a request header, validates a three-field JSON reply, and returns 503 with a friendly message on any failure.
- **How it helped:** it produced the service, controller and route, with separate handling for network errors, rate limits and invalid replies.
- **What I verified:** the API key stays in `server/.env` and is never sent to the browser or committed. I checked my free-tier limits in Google AI Studio and chose the model with the larger free quota. I tested with one request to protect the quota. During testing the server crashed because `explainController.js` was empty and had never been saved, and I fixed it by pasting the code and saving the file. I also added a log of the error message only, which never contains the key.
- **Outcome:** `aiService.js`, `explainController.js` and `explainRoutes.js`.

I also used Code0 for the ErrorEntry model, the entries API and the frontend plan.

## What I learned

I learned how a MERN app is connected: the React pages call the Express API, the API checks the login token and uses Mongoose to read and write MongoDB, and one separate service talks to the AI. I learned to test every route with good and bad input, to keep secrets in `.env` and out of Git, and to rotate a key or password if it is ever exposed. I also learned to read AI-generated code before saving it, because it needed fixes such as try/catch, input checks and a correct status example.

## Author

Bhukya Yamini