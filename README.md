# CompileFox — Form Keeps Old Data

Northgate Provisions supplies cafés and delis. Its office staff use a small React admin page, backed by a tiny Node API, to keep trade customers' contact details up to date: pick a customer from the list on the left, change their details in the form on the right, press **Save changes**. Since the page went live, customers' records have been getting overwritten with someone else's details. Find out why, and fix it.

This project is intentionally broken. Everything you need is on your machine: no database, no external services.

## Requirements

- Node.js 20+ (22 recommended)
- npm

## Start locally

From this project root:

```bash
npm ci
cp .env.example .env
npm run api        # terminal 1: customers API on 127.0.0.1:3019
npm run dev        # terminal 2: admin page on http://localhost:5173
```

The page opens on the first customer, Marlow Fresh Foods. Click another customer in the list and look closely at the form. Keep your browser's developer tools open on the **Network** tab and watch the API terminal when you save. Restarting the API brings back the original data.

## Incident

Message from the office manager, with a screen recording attached:

> Hollin & Daughters rang to say our delivery confirmation went to Marlow's email address. When I looked them up, their record *was* Marlow's: name, email, delivery notes, everything except the phone number Sam had just updated. Sam swears they only changed the phone. I've watched the recording and I can't see what Sam did wrong.

What the recording shows, second by second:

```text
00:00  The page opens on Marlow Fresh Foods. The form shows Marlow's details.
00:04  Sam clicks "Hollin & Daughters" in the list. The row highlights, the
       form's heading changes to "Hollin & Daughters" and "Account NP-1002".
       Business name, Email and Delivery notes still show Marlow's details.
00:09  Sam changes Phone to 0113 496 0999 and clicks Save changes. "Saved."
00:11  The list now shows "Marlow Fresh Foods" twice.
```

The request the page sent at 00:09, from the Network tab:

```text
PATCH /api/customers/c_1002
{"name":"Marlow Fresh Foods","email":"accounts@marlowfresh.example","phone":"0113 496 0999","deliveryNotes":"Loading bay at the rear. Deliver before 7am."}
```

And the API's log:

```text
18:30:00.000 [audit] c_1002 updated: name "Hollin & Daughters" -> "Marlow Fresh Foods", email "orders@hollin.example" -> "accounts@marlowfresh.example", phone "0113 496 0185" -> "0113 496 0999", deliveryNotes "Ring the bell twice; the shop is upstairs." -> "Loading bay at the rear. Deliver before 7am."
18:30:00.000 [http] PATCH /api/customers/c_1002 200
```

## API

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/customers` | `{ customers: Customer[] }`, in account order |
| GET | `/api/customers/:id` | `{ customer }` |
| PATCH | `/api/customers/:id` | any of `{ "name", "email", "phone", "deliveryNotes" }`. Answers `200 { customer }`, `400` for invalid values or fields that cannot be edited, `404` for an unknown id |

Every error response is JSON: `{ "code": "...", "message": "..." }`, where `message` is written so it can be shown to staff. The API saves exactly what it is sent; keep this contract.

## Tests

```bash
npm test
```

The tests start the real API on a free port and drive the real page in a simulated browser, recording every request the page sends. Most pass on the starter. Two page tests are expected to fail until the bug is fixed: one picks a second customer and checks the form, the other saves it and checks what was sent.

`npm run typecheck` checks the TypeScript.

## Project map

- `src/pages/CustomersPage.tsx` — loads the customers, remembers which one is selected, renders the list and the form
- `src/components/CustomerList.tsx` — the list on the left
- `src/components/CustomerForm.tsx` — the edit form, its draft and the Save button
- `src/api/customers.ts` — the page's API calls
- `server/` — the customers API (plain Node `http`, data in memory, seeded from `server/seed.ts`)
- `shared/` — types and the validation the API applies
- `tests/` — API and page contracts

## Hints

1. Pick a second customer. Which parts of the form change, and which do not? Where does each part get its value from?
2. The request went to the right customer id with the wrong customer's details. Where does the form get the values it sends, and when are they set?
3. React keeps a component's state while the same component stays at the same place in the tree. How can you tell React that a different customer needs a different form?
