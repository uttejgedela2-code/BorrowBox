# BorrowBox – Neighbourhood Resource Sharing Platform

**Share more. Buy less. Build a stronger neighbourhood.**

BorrowBox is a full-stack neighbourhood resource-sharing platform built using the MERN stack. It enables people to list items they rarely use and borrow resources from others in their community.

Instead of purchasing occasionally used products such as ladders, drills, projectors, books, and camping equipment, users can share resources through organized borrowing requests, owner approvals, return tracking, and user reviews.

Developed as a Software Developer Intern assessment project for Frigga Cloud.

---

## 1. Live Application

| Resource | Link |
|---|---|
| Live Application | [Open BorrowBox](https://borrowbox-uttej-xi.vercel.app/) |
| Backend API | [BorrowBox Backend](https://borrowbox-9181.onrender.com) |
| GitHub Repository | [View Source Code](https://github.com/uttejgedela2-code/BorrowBox) |

**Deployment architecture:** React frontend hosted on Vercel, Express backend hosted on Render, and MongoDB Atlas for cloud database storage.

The live application provides an interactive demonstration of the implemented lending and borrowing workflows.

---

## 2. Application Demo

### Watch BorrowBox in Action

**Explore how BorrowBox works through a complete application walkthrough.**

<blockquote>

🎥 **BorrowBox – Working Demo Video**

[▶ Watch the BorrowBox Application Demo](https://drive.google.com/file/d/1V0pyJdYnK7H7VT8N74G5rtKSgjKnnBSz/view?usp=sharing)

</blockquote>

The demonstration showcases the application's user interface and key workflows, including authentication, item listings, borrowing requests, owner approvals, return tracking, and reviews.

---

## 3. Problem Statement

Many households own tools and equipment that are used only occasionally. Purchasing these items can be expensive and unnecessary when someone nearby may already own them.

However, informal borrowing can create problems such as unclear availability, overlapping requests, missed return dates, and lack of accountability.

BorrowBox addresses these problems through a centralized platform that supports:

- Item listings and discovery.
- Date-based borrowing requests.
- Owner-controlled request approvals.
- Borrowing and return tracking.
- Reviews and user reputation.

## 4. Key Features

### Authentication and Authorization

- User registration and login.
- Password hashing using bcryptjs.
- JWT-based authentication.
- Protected frontend routes.
- Backend authorization and ownership checks.
- Logout functionality.

### Item Management

- Create, view, update, and delete item listings.
- Add item descriptions, categories, and image URLs.
- Manage item availability.
- Browse items and search by name.
- Filter items by category.
- Restrict editing and deletion to item owners.

### Borrowing Workflow

- Submit borrowing requests with start and end dates.
- View sent and received requests.
- Approve or reject requests as the item owner.
- Allow borrowers to cancel pending requests.
- Prevent users from borrowing their own items.
- Validate overlapping approved borrowing periods.
- Allow owners to confirm item returns.

### Dashboard

- Total listed items.
- Available items.
- Pending borrowing requests.
- Active borrowings.
- Completed returns.

### Reviews and Reputation

- Submit reviews after a borrowing is completed.
- Support ratings from 1 to 5.
- Display user reputation using average ratings.
- Prevent duplicate reviews for the same borrowing.

### Additional Features

- Availability calendar showing approved bookings.
- Responsive user interface.
- Loading, error, and empty states.
- Frontend form validation.

## 5. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite, JavaScript, CSS |
| Routing | React Router DOM |
| API Integration | Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Authentication | JSON Web Tokens (JWT) |
| Password Security | bcryptjs |
| Configuration | dotenv |
| Cross-Origin Requests | cors |
| Automated Testing | Jest |
| API Testing | Postman |
| Version Control | Git, GitHub |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |

## 6. System Architecture

BorrowBox follows a layered monolithic backend architecture. The application is organized into separate layers to maintain clear responsibilities and improve readability, testing, and maintainability.

### Backend Request Flow

The request flow depends on the route. Incoming requests are matched to their routes, and the applicable validation and authentication middleware execute before the controller and service logic.

```text
             Client Request
                    |
                    v
                Express App
                    |
                    v
                  Routes
                    |
          +---------+---------+
          |                   |
          v                   v
      Validators       Authentication
                          Middleware
          |                   |
          +---------+---------+
                    |
                    v
               Controllers
                    |
                    v
                 Services
                    |
                    v
              Mongoose Models
                    |
                    v
               MongoDB Atlas
```

Errors are handled centrally through error-handling middleware.

### Layer Responsibilities

| Layer | Responsibility |
|---|---|
| Routes | Define API endpoints and attach middleware |
| Validators | Validate incoming request data |
| Middleware | Handle authentication and errors |
| Controllers | Handle HTTP requests and responses |
| Services | Implement application business logic |
| Models | Define database schemas and indexes |
| Utils | Provide reusable helper functions |

### Project Structure

The following structure reflects the inspected source files and folders in the repository.

```text
BorrowBox/
│
├── BorrowBox-Backend/
│   └── backend/
│       ├── src/
│       │   ├── config/
│       │   │   ├── constants.js
│       │   │   └── db.js
│       │   ├── controllers/
│       │   │   ├── authController.js
│       │   │   ├── borrowController.js
│       │   │   ├── itemController.js
│       │   │   └── reviewController.js
│       │   ├── middleware/
│       │   │   ├── authMiddleware.js
│       │   │   └── errorMiddleware.js
│       │   ├── models/
│       │   │   ├── BorrowRequest.js
│       │   │   ├── Item.js
│       │   │   ├── Review.js
│       │   │   └── User.js
│       │   ├── routes/
│       │   │   ├── authRoutes.js
│       │   │   ├── borrowRoutes.js
│       │   │   ├── itemRoutes.js
│       │   │   └── reviewRoutes.js
│       │   ├── services/
│       │   │   ├── authService.js
│       │   │   ├── borrowService.js
│       │   │   ├── itemService.js
│       │   │   └── reviewService.js
│       │   ├── utils/
│       │   │   ├── ApiError.js
│       │   │   ├── apiResponse.js
│       │   │   ├── asyncHandler.js
│       │   │   └── dates.js
│       │   ├── validators/
│       │   │   └── requestValidators.js
│       │   ├── app.js
│       │   └── server.js
│       ├── tests/
│       ├── docs/
│       ├── postman/
│       ├── .env.example
│       └── package.json
│
├── BorrowBox-Frontend/
│   └── frontend/
│       ├── public/
│       ├── src/
│       │   ├── assets/
│       │   ├── components/
│       │   ├── context/
│       │   ├── hooks/
│       │   ├── pages/
│       │   ├── services/
│       │   ├── utils/
│       │   ├── App.jsx
│       │   ├── index.css
│       │   └── main.jsx
│       ├── .env.example
│       └── package.json
│
├── CODE0_EVIDENCE/
├── .gitignore
├── CODE0_USAGE.md
└── README.md
```

## 7. Database Design

BorrowBox uses MongoDB Atlas as its cloud database and Mongoose for schema definition and database operations.

### User Model

Stores registered user information.

| Field | Description |
|---|---|
| name | User's name |
| email | Unique email address |
| password | Bcrypt-hashed password |
| createdAt | Account creation timestamp |

### Item Model

Stores information about listed resources.

| Field | Description |
|---|---|
| name | Item name |
| description | Item description |
| category | Item category |
| imageUrl | Item image URL |
| owner | Reference to the User model |
| availabilityStatus | Available or unavailable |
| createdAt | Listing creation timestamp |

Supported categories include Tools, Electronics, Books, Camping, Kitchen, Garden, Sports, and Other.

### BorrowRequest Model

Tracks borrowing requests and their lifecycle.

| Field | Description |
|---|---|
| item | Reference to the Item model |
| borrower | Reference to the borrowing user |
| owner | Reference to the item owner |
| startDate | Borrowing start date |
| endDate | Borrowing end date |
| status | Current request status |
| returnedAt | Return confirmation timestamp |
| message | Optional note to the owner |
| createdAt | Request creation timestamp |

### Review Model

Stores feedback after completed borrowings.

| Field | Description |
|---|---|
| reviewer | User submitting the review |
| reviewee | User receiving the review |
| item | Related item |
| borrowRequest | Related borrowing request |
| rating | Rating between 1 and 5 |
| comment | Optional review comment |
| createdAt | Review creation timestamp |

The schemas also define indexes to support common lookups and enforce relevant uniqueness constraints.

## 8. Borrowing Request Lifecycle

A borrowing request follows this lifecycle:

```text
             PENDING
            /   |   \
           v    v    v
      APPROVED REJECTED CANCELLED
          |
          v
       RETURNED
```

- **Pending:** Borrower has submitted a request.
- **Approved:** Owner has accepted the request.
- **Rejected:** Owner has declined the request.
- **Cancelled:** Borrower has cancelled a pending request.
- **Returned:** Owner has confirmed that the item has been returned.

An approved request represents an active borrowing until the owner confirms the return.

Only approved requests are considered when checking date conflicts.

## 9. API Documentation

**Local backend base URL:**

`http://localhost:5000/api`

**Deployed backend base URL:**

`https://borrowbox-9181.onrender.com/api`

Protected endpoints require the following authorization header:

```text
Authorization: Bearer <JWT_TOKEN>
```

### Authentication APIs – `/auth`

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/auth/register` | Register a new user | Not required |
| POST | `/auth/login` | Authenticate a user | Not required |
| GET | `/auth/me` | Retrieve the logged-in user's profile | Required |
| PUT | `/auth/me` | Update the logged-in user's profile | Required |

### Item APIs – `/items`

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| GET | `/items` | Browse items | Required |
| GET | `/items/mine` | Retrieve the user's listings | Required |
| POST | `/items` | Create an item listing | Required |
| GET | `/items/:id` | Retrieve item details | Required |
| PUT | `/items/:id` | Update an owned item | Required |
| DELETE | `/items/:id` | Delete an owned item | Required |

### Borrowing APIs – `/borrow-requests`

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/borrow-requests` | Submit a borrowing request | Required |
| GET | `/borrow-requests/sent` | Retrieve sent requests | Required |
| GET | `/borrow-requests/received` | Retrieve received requests | Required |
| GET | `/borrow-requests/dashboard` | Retrieve dashboard statistics | Required |
| PATCH | `/borrow-requests/:id/approve` | Approve a request | Required |
| PATCH | `/borrow-requests/:id/reject` | Reject a request | Required |
| PATCH | `/borrow-requests/:id/cancel` | Cancel a pending request | Required |
| PATCH | `/borrow-requests/:id/return` | Confirm an item return | Required |

### Review APIs – `/reviews`

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/reviews` | Submit a review | Required |
| GET | `/reviews/user/:userId` | Retrieve a user's reviews and reputation | Required |

### Health Check

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| GET | `/health` | Check API availability | Not required |

### API Response Format

Successful response:

```json
{
  "success": true,
  "message": "Item created",
  "data": {}
}
```

Error response:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "name",
      "message": "..."
    }
  ]
}
```

The API uses appropriate HTTP status codes, including 200, 201, 400, 401, 403, 404, 409, and 500.

## 10. Environment Configuration

The application uses environment variables to keep configuration and sensitive credentials outside the source code.

### Backend Environment Variables

Create a `.env` file inside `BorrowBox-Backend/backend/` using `.env.example` as a template.

| Variable | Purpose |
|---|---|
| PORT | Backend server port; defaults to 5000 |
| NODE_ENV | Application environment |
| MONGODB_URI | MongoDB Atlas connection string |
| JWT_SECRET | Secret used to sign JWTs |
| JWT_EXPIRES_IN | JWT expiration duration |
| CLIENT_URL | Allowed frontend origin for CORS |

### Frontend Environment Variable

Create a `.env` file inside `BorrowBox-Frontend/frontend/` using `.env.example` as a template.

```env
VITE_API_URL=http://localhost:5000/api
```

**Security:** Real environment files and credentials must never be committed to GitHub. The repository's `.gitignore` excludes `.env` files, dependencies, build output, and test coverage directories.

## 11. Installation and Setup

### Prerequisites

- Node.js 18 or newer.
- npm.
- MongoDB Atlas account.
- Git.

### Step 1: Clone the repository

```bash
git clone https://github.com/uttejgedela2-code/BorrowBox.git
cd BorrowBox
```

### Step 2: Configure and install backend dependencies

```bash
cd BorrowBox-Backend/backend
npm install
```

Create `.env` using `.env.example` and configure the required MongoDB Atlas and JWT settings.

### Step 3: Start the backend

```bash
npm run dev
```

The backend runs at:

`http://localhost:5000`

### Step 4: Install frontend dependencies

Open a second terminal from the repository root.

```bash
cd BorrowBox-Frontend/frontend
npm install
```

Create `.env` using `.env.example` and configure:

```env
VITE_API_URL=http://localhost:5000/api
```

### Step 5: Start the frontend

```bash
npm run dev
```

Open:

`http://localhost:5173`

### Step 6: Test the main workflow

1. Register two separate accounts.
2. Log in using the first account and create an item listing.
3. Log in using the second account and browse the listed item.
4. Submit a borrowing request with valid dates.
5. Log in as the owner and approve or reject the request.
6. Confirm the return after an approved borrowing.
7. Submit a review for the completed borrowing.

## 12. Testing and Quality Assurance

Testing was performed using automated backend tests and manual application/API verification.

### Automated Backend Tests

The backend test suite uses Jest.

**Recorded test results:**

| Metric | Result |
|---|---:|
| Test suites passed | 10 |
| Test cases passed | 144 |
| Statement coverage | 94.77% |
| Branch coverage | 87.06% |
| Function coverage | 93.82% |
| Line coverage | 96.00% |

Run all automated tests from `BorrowBox-Backend/backend/`:

```bash
npm test -- --runInBand
```

Run tests with coverage:

```bash
npx jest --coverage --runInBand
```

### Manual Verification

The following application workflows were manually verified:

- User registration and login.
- Item creation and browsing across separate accounts.
- Borrowing request submission.
- Owner approval and rejection.
- Return confirmation.
- Review submission and rating.
- MongoDB Atlas connectivity.
- Frontend and backend execution.
- Responsive behaviour on desktop and mobile devices.

### Postman API Collection

The Postman collection is available at:

`BorrowBox-Backend/backend/postman/BorrowBox.postman_collection.json`

Additional API testing documentation:

`BorrowBox-Backend/backend/docs/API_TESTING.md`

## 13. Design Decisions and Assumptions

- Item and borrowing request operations require authentication.
- Borrowing dates are whole days, with both start and end dates included.
- An approved request is considered an active borrowing until returned.
- A borrower can have only one pending request per item at a time.
- Owners manage item availability manually.
- Approved bookings are displayed in the availability calendar.
- User email addresses are not exposed to other users.
- Reviews are associated with completed borrowing requests to maintain accountability.

## 14. Known Limitations and Future Improvements

The following improvements could make BorrowBox more suitable for production use:

1. **Concurrent booking protection:** Approval operations are not currently wrapped in database transactions. Stronger concurrency control would help prevent simultaneous conflicting approvals.
2. **Notifications:** Email or in-app notifications could inform users about request status changes and upcoming returns.
3. **Password recovery:** Add a secure password reset workflow.
4. **Image uploads:** Replace external image URLs with managed image storage.
5. **Pagination:** Add pagination for larger item listings and request histories.
6. **Session security:** Consider secure, httpOnly cookies instead of storing JWTs in localStorage, along with appropriate CSRF protections.
7. **Time-zone handling:** Improve date validation and presentation for users in different time zones.

## 15. Code0 Usage and Development Transparency

Code0, a VS Code extension, was used for five repository review activities during the assessment.

The activities included:

1. Application architecture analysis.
2. Authentication and security review.
3. API and MongoDB integration review.
4. Testing and quality assurance review.
5. Code quality and maintainability review.

Code0 provided an additional perspective on the project structure and implementation. Its observations were treated as recommendations and independently checked against the project where applicable.

The project implementation, code modifications, automated test execution, and final functional verification were performed independently. No code changes or test results are claimed as having been generated by Code0.

**Supporting documentation:** [CODE0_USAGE.md](CODE0_USAGE.md)

**Screenshots of the five Code0 activities:** [CODE0_EVIDENCE](CODE0_EVIDENCE/)

## 16. Project Status

- Backend API and MongoDB Atlas connectivity verified.
- React frontend implemented and deployed.
- Main lending and borrowing workflows manually verified.
- 144 automated backend tests passed across 10 test suites.
- Test coverage generated and reviewed.
- Frontend production build verified.
- Application deployed using Vercel and Render.
- Desktop and mobile responsiveness checked.

---

**BorrowBox – Share more. Buy less. Build a stronger neighbourhood.**