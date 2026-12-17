\# ErrorDecoder



A MERN app that explains programming errors in plain language and saves them in a personal, searchable notebook.



\## The problem



Beginners get confusing error messages, search the web for each one, and forget the fix a week later. ErrorDecoder explains the error in simple words and saves it, so the same error is never solved twice.



\## Features



\- Sign up and log in (passwords are hashed, login uses a JWT token valid for 7 days)

\- Paste an error and choose a technology, then get an AI explanation in three parts: what it means, the likely cause, and how to fix it

\- If the AI is unavailable, write your own notes manually and still save them

\- Edit the explanation before saving, and add tags

\- Notebook with search, status filter (Solved / Not solved), edit and delete

\- Every user sees only their own entries

\- Validation and clear error messages on both the server and the client



\## Technologies



\- \*\*MongoDB Atlas\*\* with Mongoose

\- \*\*Express.js\*\* and \*\*Node.js\*\*

\- \*\*React\*\* (Vite), React Router, Axios

\- \*\*bcryptjs\*\* for password hashing, \*\*jsonwebtoken\*\* for login tokens

\- \*\*Google Gemini API\*\* (model `gemini-3.1-flash-lite`, free tier) for the explanations



\## Architecture



```

interview-rewind/

&#x20; client/                React app

&#x20;   src/

&#x20;     api/api.js           Axios helper, token storage, 401 handling

&#x20;     components/          ProtectedRoute, Layout (navigation bar)

&#x20;     pages/               Signup, Login, Decode, Notebook

&#x20; server/                Express API

&#x20;   src/

&#x20;     models/              User, ErrorEntry

&#x20;     routes/              auth, entries, explain

&#x20;     controllers/         request handling and validation

&#x20;     middleware/          JWT login check

&#x20;     services/            aiService (calls Gemini)

&#x20;     db.js                MongoDB connection

&#x20;     server.js

```



Request flow: React page, then the Axios helper (adds the token), then an Express route, then the auth middleware, then a controller, then MongoDB or the AI service.



\### API endpoints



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



\## Setup



Requirements: Node.js 18 or newer, a free MongoDB Atlas cluster, and a free Gemini API key from Google AI Studio.



1\. Clone the repository:

&#x20;  ```

&#x20;  git clone https://github.com/YOUR-USERNAME/errordecoder.git

&#x20;  cd errordecoder

&#x20;  ```

2\. Set up the server:

&#x20;  ```

&#x20;  cd server

&#x20;  npm install

&#x20;  ```

&#x20;  Copy `.env.example` to `.env` and fill in your values:

&#x20;  ```

&#x20;  PORT=5000

&#x20;  MONGO\_URI=your\_mongodb\_atlas\_connection\_string

&#x20;  JWT\_SECRET=a\_long\_random\_secret\_text

&#x20;  AI\_API\_KEY=your\_gemini\_api\_key

&#x20;  AI\_MODEL=gemini-3.1-flash-lite

&#x20;  ```

3\. Set up the client:

&#x20;  ```

&#x20;  cd ../client

&#x20;  npm install

&#x20;  ```



\## Run the app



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



\## Screenshots



\### Sign up

!\[Sign up](screenshots/signup.png)



\### Log in

!\[Log in](screenshots/login.png)



\### Decode an error with AI

!\[Decode](screenshots/decode-ai.png)



\### Notebook

!\[Notebook](screenshots/notebook.png)



\## Testing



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

| Create, list, search entries | passed |

| Invalid entry id (400) and missing fields (400) | passed |

| Decode with AI | passed |

| Decode with manual notes | passed |

| Notebook search (match and no match) | passed |

| Status filter | passed |

| Edit an entry | passed |

| Delete an entry | passed |

| Opening /notebook while logged out redirects to Log in | passed |



\## Known limitations



\- The AI can be wrong, so the explanation is editable before saving.

\- The free Gemini tier has request limits. When it runs out, the app shows "AI is unavailable" and manual notes still work.

\- Users should not paste passwords or secret keys into error messages.

\- The token is stored in `localStorage`, which is simple but less protected than other options.

\- There is no automated test suite. All testing was manual.

\- Search covers the error text and technology only, not tags or explanations.

\- No password reset, and no rate limiting on login.

\- The server allows requests from any origin (CORS is open) and the client uses a fixed `localhost:5000` address. Both suit local development only.

\- `db.js` sets public DNS servers so Atlas connects on networks that block SRV lookups.



\## AI development experience: how I used Code0



I used the Code0 VS Code extension for planning and for generating drafts of the code. I read every suggestion before saving it, and tested it afterwards.



\### 1. Planning the application

\- \*\*Asked Code0:\*\* to suggest a folder structure, MongoDB models and API endpoints for ErrorDecoder, without changing any files.

\- \*\*How it helped:\*\* it gave a clear plan, including keeping the AI call in a separate service and validation in middleware.

\- \*\*What I verified:\*\* WRITE IN YOUR OWN WORDS. For example: I moved `.env` into the `server` folder, because the server reads it, and checked that it is ignored by Git.

\- \*\*Outcome:\*\* the folder structure and the two models.



\### 2. User model

\- \*\*Asked Code0:\*\* for a Mongoose User model with name, unique lowercase email and passwordHash.

\- \*\*How it helped:\*\* it explained each line, and pointed out that `unique: true` is a database index, not a validation.

\- \*\*What I verified:\*\* WRITE IN YOUR OWN WORDS. For example: I added `timestamps`, and tested that a duplicate email gives a clear 409 message.

\- \*\*Outcome:\*\* `server/src/models/User.js`.



\### 3. Signup and login

\- \*\*Asked Code0:\*\* for signup and login controllers and routes with validation, password hashing and a 7-day JWT.

\- \*\*How it helped:\*\* it produced the controller and routes with the 11000 duplicate handling.

\- \*\*What I verified:\*\* WRITE IN YOUR OWN WORDS. For example: I wrapped the code in try/catch so database errors return a clean message, and tested valid, duplicate, short-password, correct-login and wrong-password cases.

\- \*\*Outcome:\*\* `authController.js` and `authRoutes.js`.



\### 4. Authentication middleware

\- \*\*Asked Code0:\*\* for a middleware that reads the Bearer token, verifies it and sets `req.userId`.

\- \*\*How it helped:\*\* it handled missing, invalid and expired tokens separately.

\- \*\*What I verified:\*\* WRITE IN YOUR OWN WORDS. For example: I tested a request with no token and with a valid token using a temporary test route, then deleted that route.

\- \*\*Outcome:\*\* `authMiddleware.js`.



\### 5. AI explain endpoint

\- \*\*Asked Code0:\*\* for a service that calls the Gemini API with the key in a header, validates the three-field JSON reply, and returns 503 with a friendly message on any failure.

\- \*\*How it helped:\*\* it produced the service, controller and route.

\- \*\*What I verified:\*\* WRITE IN YOUR OWN WORDS. For example: I kept the key in `.env`, tested a single request to protect the free limit, and found one controller file had been left empty, which crashed the server until I fixed it.

\- \*\*Outcome:\*\* `aiService.js`, `explainController.js`, `explainRoutes.js`.



I also used Code0 for the ErrorEntry model, the entries API and the frontend plan.



\## What I learned



WRITE IN YOUR OWN WORDS, in two or three sentences.



\## Author



Bhukya Yamini

