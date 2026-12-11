# BorrowBox API testing guide

Base URL: `http://localhost:5000/api`. Start the backend first with `npm run dev`.

## Option 1: Postman (automated assertions)

1. Import `backend/postman/BorrowBox.postman_collection.json`.
2. Click **Run collection** and keep the default order. The first request creates three fresh users (owner, borrower, Carol) and the dates used by later requests.
3. Every request has test scripts. All of them should pass on a healthy setup.

Variables are stored as collection variables (`ownerToken`, `itemId`, `requestA`, ...), so the requests must run in order.

## Option 2: Manual test cases

| # | Area | Request | Expected |
|---|---|---|---|
| 1 | Register | POST `/auth/register` valid body | 201, `data.token`, no `password` in `data.user` |
| 2 | Register | Same email again | 409 |
| 3 | Register | Bad email, 3-character password | 400 with `errors` list |
| 4 | Login | Valid credentials | 200 with token |
| 5 | Login | Wrong password | 401 `Invalid email or password` |
| 6 | Login | Unknown email | 401, same message as test 5 |
| 7 | Auth | GET `/auth/me` with no token | 401 |
| 8 | Auth | GET `/auth/me` with a made-up token | 401 |
| 9 | Items | POST `/items` valid, as owner | 201, `owner` is the logged-in user |
| 10 | Items | POST `/items` without `name` | 400 |
| 11 | Items | POST `/items` without token | 401 |
| 12 | Items | GET `/items`, search and category filters | 200, item appears |
| 13 | Items | GET `/items/not-an-id` | 400 |
| 14 | Items | PUT someone else's item | 403 |
| 15 | Items | PUT own item | 200, field updated |
| 16 | Items | DELETE someone else's item | 403 |
| 17 | Borrow | Owner requests own item | 400 |
| 18 | Borrow | `endDate` before `startDate` | 400 |
| 19 | Borrow | `startDate` in the past | 400 |
| 20 | Borrow | Valid request by another user | 201, status `pending` |
| 21 | Borrow | Same user, second pending request, same item | 409 |
| 22 | Borrow | Borrower calls approve | 403 |
| 23 | Borrow | Owner approves | 200, status `approved` |
| 24 | Dates | Second user's overlapping pending request, owner approves it | 409 |
| 25 | Dates | New request overlapping an approved period | 409 |
| 26 | Borrow | Owner rejects a pending request | 200, status `rejected` |
| 27 | Borrow | Reject the same request again | 400 |
| 28 | Borrow | Borrower cancels own pending request | 200, status `cancelled` |
| 29 | Items | DELETE an item with an approved borrowing | 409 |
| 30 | Return | Borrower calls return | 403 |
| 31 | Return | Owner confirms return | 200, status `returned`, `returnedAt` set |
| 32 | Return | Confirm return twice | 400 |
| 33 | Dashboard | GET `/borrow-requests/dashboard` | 200, five numeric counters |
| 34 | Reviews | Review before the item is returned | 400 |
| 35 | Reviews | Rating of 6 | 400 |
| 36 | Reviews | Review by someone not in the borrowing | 403 |
| 37 | Reviews | Borrower reviews owner, then again | 201, then 409 |

## curl examples

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Olivia Owner","email":"olivia@example.com","password":"Password123"}'

# Create an item (replace TOKEN)
curl -X POST http://localhost:5000/api/items \
  -H "Content-Type: application/json" -H "Authorization: Bearer TOKEN" \
  -d '{"name":"Extension Ladder","description":"3 metre aluminium ladder","category":"Tools"}'

# Request to borrow (replace TOKEN and ITEM_ID)
curl -X POST http://localhost:5000/api/borrow-requests \
  -H "Content-Type: application/json" -H "Authorization: Bearer TOKEN" \
  -d '{"itemId":"ITEM_ID","startDate":"2026-12-20","endDate":"2026-12-22"}'
```

## Status

This guide and the Postman collection were written alongside the code but **have not been executed** against a running server. Run them yourself and record the results before submitting.
