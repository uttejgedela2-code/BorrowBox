# BorrowBox

A neighbourhood resource sharing platform built with the MERN stack (MongoDB Atlas, Express, React, Node.js).
Neighbours list things they rarely use, such as ladders, drills, projectors, books and camping gear, and borrow things from each other.

Built as a Software Developer Intern assessment project for Frigga Cloud.

## Exact setup sequence

You downloaded two ZIP files. Follow these steps in order.

1. Create a folder called `BorrowBox` and extract **both** ZIPs into it. You should now have:
   ```
   BorrowBox/
     README.md
     CODE0_USAGE.md
     backend/
     frontend/
   ```
2. Create a free MongoDB Atlas cluster (https://www.mongodb.com/atlas), create a database user, and under *Network Access* allow your IP address. Copy the connection string (Connect > Drivers).
3. Set up the backend:
   ```bash
   cd backend
   npm install
   cp .env.example .env        # on Windows: copy .env.example .env
   ```
   Open `backend/.env` and set `MONGODB_URI` and `JWT_SECRET` (see [Environment variables](#environment-variables)).
4. Start the backend (keep this terminal open):
   ```bash
   npm run dev
   ```
   You should see `MongoDB connected` and `BorrowBox API listening on http://localhost:5000`.
   Check http://localhost:5000/api/health in a browser.
5. Open a **second** terminal and set up the frontend:
   ```bash
   cd frontend
   npm install
   cp .env.example .env        # on Windows: copy .env.example .env
   npm run dev
   ```
6. Open http://localhost:5173, register two accounts (use a normal window and a private window), list an item with the first account and request it with the second.

Requires Node.js 18 or newer.

## Project overview

BorrowBox lets people in a neighbourhood share occasionally used resources. Users can list items, request to borrow them for chosen dates, approve or reject incoming requests, track active borrowings, confirm returns and rate each other afterwards.

## Problem statement

Most households own tools and equipment that are used a few times a year. Buying them is wasteful, yet there is no easy way to ask the people nearby. BorrowBox gives a street or building a simple, trustworthy place to lend and borrow, with clear dates, approvals and reputation so nobody is left guessing who has what.

## Features

**Mandatory**
- Registration, login, logout, bcrypt password hashing, JWT authentication
- Protected frontend routes and backend authorization
- Item CRUD with categories, description, image URL and availability status (only owners can edit or delete their items)
- Borrow requests with start and end dates, sent and received request views
- Approve or reject (owner only), cancel (borrower only), confirm return (owner only)
- Cannot borrow your own item; overlapping approved borrowing periods are blocked
- Dashboard: total listed items, available items, pending requests, active borrowings, completed returns

**Extras that are included**
- Search and category filters
- Reviews and user reputation (average rating), available after a borrowing is returned
- Availability calendar on the item page showing approved bookings
- Responsive layout, loading, error and empty states, form validation

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, JavaScript, CSS, Axios, React Router DOM |
| Backend | Node.js, Express, JavaScript, Mongoose |
| Database | MongoDB Atlas |
| Auth and security | JWT, bcryptjs, dotenv, cors |

## Architecture

The backend is a layered monolith. Each layer has one job:

```
Request -> route -> validator -> auth middleware -> controller -> service -> model (MongoDB)
                                                                    |
                                       error middleware <-----------+ (any thrown ApiError)
```

- **routes** map URLs to controllers and attach middleware
- **validators** check the request body and return `400` with a list of problems
- **controllers** are thin: read the request, call a service, send the response
- **services** hold the business rules (ownership checks, date overlap, status changes)
- **models** define Mongoose schemas, validation and indexes
- **errorMiddleware** turns every error into the same JSON shape

```
backend/src/
  config/        db.js, constants.js
  models/        User, Item, BorrowRequest, Review
  controllers/   auth, item, borrow, review
  services/      auth, item, borrow, review
  routes/        authRoutes, itemRoutes, borrowRoutes, reviewRoutes
  middleware/    authMiddleware.js, errorMiddleware.js
  validators/    requestValidators.js
  utils/         ApiError, asyncHandler, apiResponse, dates
  app.js, server.js

frontend/src/
  components/    Navbar, ItemCard, ItemForm, RequestsTable, ReviewModal, AvailabilityCalendar, ...
  pages/         Home, Login, Register, Dashboard, Items, ItemDetail, AddItem, EditItem, MyItems, Requests, Profile
  services/      api.js (Axios instance) + one file per API area
  context/       AuthContext.jsx
  hooks/         useAuth, useFetch
  utils/         constants, format helpers
```

**Response format.** Every response is JSON:
```json
{ "success": true,  "message": "Item created", "data": { } }
{ "success": false, "message": "Validation failed", "errors": [ { "field": "name", "message": "..." } ] }
```

**Status codes used:** 200 OK, 201 Created, 400 validation or bad input, 401 not logged in or bad credentials, 403 not allowed (not the owner), 404 not found, 409 conflict (duplicate or date overlap), 500 unexpected error.

## Database design

**User**: `name`, `email` (unique), `password` (bcrypt hash, never returned), `createdAt`

**Item**: `name`, `description`, `category` (Tools, Electronics, Books, Camping, Kitchen, Garden, Sports, Other), `imageUrl`, `owner` (User), `availabilityStatus` (`available` or `unavailable`), `createdAt`
Indexes: `owner`, `category + availabilityStatus + createdAt`

**BorrowRequest**: `item`, `borrower`, `owner`, `startDate`, `endDate`, `status` (`pending`, `approved`, `rejected`, `returned`, `cancelled`), `returnedAt`, plus `message` and `createdAt`
Indexes: `item + status + startDate + endDate` (overlap check), `borrower + createdAt`, `owner + status + createdAt`

**Review**: `reviewer`, `reviewee`, `item`, `rating` (1-5), `comment`, plus `borrowRequest` and `createdAt`
Indexes: unique `borrowRequest + reviewer` (one review per person per borrowing), `reviewee + createdAt`

Fields added beyond the brief, and why: `BorrowRequest.message` (optional note to the owner), `Review.borrowRequest` (so reviews can only follow a completed borrowing and cannot be duplicated), `createdAt` on requests and reviews.

**Request lifecycle**

```
pending --(owner approves)--> approved --(owner confirms return)--> returned
   |  \--(owner rejects)--> rejected
   \--(borrower cancels)--> cancelled
```
An **approved** request is an *active borrowing* until it is returned. Only approved requests block dates.

## API documentation

Base URL: `http://localhost:5000/api`. Send `Authorization: Bearer <token>` on every route except register, login and health.

### Auth
| Method | Path | Body | Notes |
|---|---|---|---|
| POST | `/auth/register` | `name, email, password` | Returns `{ user, token }`. 409 if email exists |
| POST | `/auth/login` | `email, password` | Returns `{ user, token }`. 401 on bad credentials |
| GET | `/auth/me` | | Own profile with `reputation { average, count }` |
| PUT | `/auth/me` | `name` | Update own name |

### Items
| Method | Path | Notes |
|---|---|---|
| GET | `/items?search=&category=&status=` | Available items by default; `status=all` includes unavailable |
| GET | `/items/mine` | Items I listed |
| POST | `/items` | `name, description, category, imageUrl?, availabilityStatus?` |
| GET | `/items/:id` | Details, owner reputation and upcoming approved `bookings` |
| PUT | `/items/:id` | Owner only (403 otherwise). Any subset of the fields above |
| DELETE | `/items/:id` | Owner only. 409 if the item has an active borrowing |

### Borrow requests
| Method | Path | Notes |
|---|---|---|
| POST | `/borrow-requests` | `itemId, startDate, endDate, message?` (dates as `YYYY-MM-DD`) |
| GET | `/borrow-requests/sent?status=` | Requests I made |
| GET | `/borrow-requests/received?status=` | Requests for my items |
| GET | `/borrow-requests/dashboard` | `totalItems, availableItems, pendingRequests, activeBorrowings, completedReturns` |
| PATCH | `/borrow-requests/:id/approve` | Owner only. 409 if dates overlap another approved request |
| PATCH | `/borrow-requests/:id/reject` | Owner only |
| PATCH | `/borrow-requests/:id/cancel` | Borrower only, pending requests |
| PATCH | `/borrow-requests/:id/return` | Owner only, approved requests. Sets `returnedAt` |

### Reviews
| Method | Path | Notes |
|---|---|---|
| POST | `/reviews` | `borrowRequestId, rating (1-5), comment?`. Only after the item is returned, by the borrower or owner of that borrowing |
| GET | `/reviews/user/:userId` | `{ user, reviews, reputation }` |

## Environment variables

**backend/.env**

| Variable | Purpose |
|---|---|
| `PORT` | API port (default 5000) |
| `NODE_ENV` | `development` or `production` |
| `MONGODB_URI` | Your Atlas connection string |
| `JWT_SECRET` | Long random string used to sign tokens |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `7d` |
| `CLIENT_URL` | Allowed frontend origin for CORS, e.g. `http://localhost:5173` |

Generate a secret with: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

**frontend/.env**

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Backend base URL including `/api`, e.g. `http://localhost:5000/api` |

`.env` files are git-ignored. Only the `.env.example` templates are included in the ZIPs. Never commit real credentials.

## Testing

A Postman collection is in `backend/postman/BorrowBox.postman_collection.json` and written test cases are in `backend/docs/API_TESTING.md`.

1. Start the backend (`npm run dev`).
2. In Postman choose *Import* and select the collection file.
3. Open the collection and click **Run**, keeping the default order. It registers fresh users each run, so it can be repeated.

The collection covers registration and login, invalid credentials, item CRUD, unauthorized access, borrow requests, approval and rejection, date conflicts, return confirmation, reviews and dashboard stats. Each request has Postman test scripts that assert the expected status code and key fields.

## Screenshots

Add your own screenshots after running the app.

| Page | Screenshot |
|---|---|
| Home | `docs/screenshots/home.png` (placeholder) |
| Dashboard | `docs/screenshots/dashboard.png` (placeholder) |
| Browse items | `docs/screenshots/items.png` (placeholder) |
| Item details and calendar | `docs/screenshots/item-detail.png` (placeholder) |
| Requests | `docs/screenshots/requests.png` (placeholder) |

## Assumptions

- All item and request pages require login. Only the home, login and register pages are public.
- Borrowing dates are whole days and both the start and end day are included. Dates are stored as UTC midnight.
- "Active borrowing" means an approved request that has not been marked returned.
- A borrower can have only one pending request per item at a time.
- Owners control an item's availability manually. Approved bookings are shown on the item's calendar rather than flipping the item to unavailable, so the same item can be booked for different dates.
- The owner's name is shown to other users, but email addresses are never exposed.

## Known limitations

- **Not yet run against a live database.** See the verification note below.
- Approvals are not wrapped in a database transaction, so two simultaneous approvals of overlapping requests could in theory both succeed. For a neighbourhood app this is unlikely, and a transaction (or a unique booking-day index) would fix it.
- Approving a request does not automatically reject other pending requests for the same dates. The owner sees a clear 409 message if they try to approve a conflicting one.
- Start dates are checked against the current UTC date, so users far west of UTC may be unable to book "today" late in their evening.
- Images are URLs only; there is no file upload.
- No email notifications, password reset, pagination, or automated unit tests (API tests are in Postman).
- The JWT is kept in `localStorage`, which is simple but exposed to XSS. An httpOnly cookie is the safer production choice.

## What has and has not been verified

Be upfront about this in your submission.

- Done: every backend `.js` file passes `node --check` (syntax only). Frontend files were checked for balanced brackets and for imports that point to files that exist.
- **Not done:** `npm install`, running the backend against MongoDB Atlas, running the frontend in a browser, and running the Postman collection. Those need network access and your Atlas credentials, so they were not run when this project was generated. Expect to fix small issues the first time you run it, and do the full test pass yourself before submitting.

## Code0 usage

See `CODE0_USAGE.md`. It is a blank template: fill it with your real Code0 activities only.
