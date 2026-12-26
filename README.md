# Macpepple Book Store – Cross-Application REST API Integration

Practical Assignment – Cross-Application REST API Integration, Team Project – IT, Vistula University.

| | Student | Student ID |
|---|---|---|
| **This application** | Victoria Macpepple | **73927** |
| **Partner application** | Olukorede Odeinde | **74363** |

## Links

| | Link |
|---|---|
| My deployed application | **https://book-store-73927.onrender.com** |
| My REST API | **https://book-store-73927.onrender.com**/api/books |
| Partner's deployed application | https://electronics-store-74363.onrender.com |
| Partner's REST API (used by my backend) | https://electronics-store-74363.onrender.com/api/products |
| Partner's GitHub repository | https://github.com/vistula-team-project-74363/electronics-store-74363 |

## Description

Macpepple Book Store is a small online book shop. It has:

- a **web interface** with two clearly separated sections:
  - **Our books** (green, "Local database"): books stored in this application's own PostgreSQL database, with full CRUD (add, edit and delete from the page).
  - **External supplier products** (purple, "Partner REST API"): electronics from Olukorede Odeinde's Electronics Store, fetched **by this application's backend** through his REST API.
- a **public REST API** (`/api/books`) that exposes the store's own books as JSON. The partner application calls this API to show our books as its external supplier products, so the integration works in both directions.
- **outage handling**: if the partner API is slow or down, the backend stops waiting after a timeout and the page shows a warning (or the last products received, marked as such). Our own books keep working normally.

The applications never access each other's database. All communication goes through the REST APIs.

**Technology:** Node.js 18+, Express 5, PostgreSQL (Supabase, accessed through its REST API), plain HTML/CSS/JavaScript frontend. Hosted on Render (free web service).

## Architecture

```mermaid
flowchart LR
    U1([User's browser]) -->|HTTPS| A
    U2([User's browser]) -->|HTTPS| B

    subgraph SA["Application B – Macpepple Book Store (73927)"]
        A["Web UI + Node.js/Express backend<br/>REST API: /api/books"]
        DBA[("PostgreSQL<br/>(Supabase)<br/>table: books")]
        A <-->|SQL via Supabase REST| DBA
    end

    subgraph SB["Application A – Odeinde Electronics Store (74363)"]
        B["Web UI + Node.js/Express backend<br/>REST API: /api/products"]
        DBB[("PostgreSQL<br/>(Supabase, separate project)<br/>table: products")]
        B <-->|SQL via Supabase REST| DBB
    end

    A -->|"GET /api/products (JSON)<br/>external supplier products"| B
    B -->|"GET /api/books (JSON)<br/>external supplier products"| A
```

Each backend calls the other one's REST API server-side. Neither application connects to the other's database.

## Shared API contract

Both applications agreed on this JSON format. Required fields are `id`, `price` and `name` (electronics) or `title` (books). Other fields (`author`, `category`, `quantity`, `description`) are optional and ignored if missing.

```json
{
  "id": 1,
  "title": "Clean Code",
  "author": "Robert C. Martin",
  "price": 129.99,
  "description": "A handbook of agile software craftsmanship",
  "category": "Programming",
  "quantity": 7
}
```

The list endpoint returns a JSON array of these objects with `Content-Type: application/json`.

## REST API documentation

Base URL: **https://book-store-73927.onrender.com**

| Method | Path | Description | Success |
|---|---|---|---|
| GET | `/api/books` | List all our books | 200 |
| GET | `/api/books/{id}` | Get one book | 200 / 404 |
| POST | `/api/books` | Create a book | 201 / 400 |
| PUT | `/api/books/{id}` | Update a book (send only the fields to change) | 200 / 400 / 404 |
| DELETE | `/api/books/{id}` | Delete a book | 204 / 404 |
| GET | `/api/external-products` | Partner's products, fetched by this backend | 200 |
| GET | `/api/health` | Health check | 200 |

### GET /api/books

```bash
curl https://book-store-73927.onrender.com/api/books
```

```json
[
  { "id": 1, "title": "Clean Code", "author": "Robert C. Martin", "description": "A handbook of agile software craftsmanship", "price": 129.99, "category": "Programming", "quantity": 7, "created_at": "2026-12-26T10:00:00.000Z" },
  { "id": 2, "title": "The Pragmatic Programmer", "author": "David Thomas, Andrew Hunt", "description": "Your journey to mastery, 20th anniversary edition", "price": 149, "category": "Programming", "quantity": 5, "created_at": "2026-12-26T10:00:00.000Z" }
]
```

### GET /api/books/{id}

```bash
curl https://book-store-73927.onrender.com/api/books/1
```

```json
{ "id": 1, "title": "Clean Code", "author": "Robert C. Martin", "description": "A handbook of agile software craftsmanship", "price": 129.99, "category": "Programming", "quantity": 7, "created_at": "2026-12-26T10:00:00.000Z" }
```

Not found (404):

```json
{ "error": "Book 99 not found" }
```

### POST /api/books

```bash
curl -X POST https://book-store-73927.onrender.com/api/books \
  -H "Content-Type: application/json" \
  -d '{"title":"Refactoring","author":"Martin Fowler","price":139.00,"category":"Programming","quantity":3}'
```

Response 201:

```json
{ "id": 6, "title": "Refactoring", "author": "Martin Fowler", "description": null, "price": 139, "category": "Programming", "quantity": 3, "created_at": "2026-12-26T10:05:00.000Z" }
```

Validation error (400):

```json
{ "error": "\"title\" is required" }
```

### PUT /api/books/{id}

```bash
curl -X PUT https://book-store-73927.onrender.com/api/books/6 \
  -H "Content-Type: application/json" \
  -d '{"price":129.00,"quantity":10}'
```

Response 200:

```json
{ "id": 6, "title": "Refactoring", "author": "Martin Fowler", "description": null, "price": 129, "category": "Programming", "quantity": 10, "created_at": "2026-12-26T10:05:00.000Z" }
```

### DELETE /api/books/{id}

```bash
curl -X DELETE https://book-store-73927.onrender.com/api/books/6
```

Response: `204 No Content`

### GET /api/external-products

The backend calls the partner API (`PARTNER_API_URL`) and returns its products in the shared format.

Partner available:

```json
{
  "partner": "Odeinde Electronics Store (74363)",
  "available": true,
  "source": "https://electronics-store-74363.onrender.com/api/products",
  "fetchedAt": "2026-12-26T10:06:00.000Z",
  "products": [
    { "id": 1, "name": "Wireless Mouse", "author": null, "description": "Silent 2.4 GHz mouse with USB receiver", "price": 79.99, "category": "Accessories", "quantity": 25 }
  ]
}
```

Partner unavailable (the page shows a warning and our own books keep working):

```json
{
  "partner": "Odeinde Electronics Store (74363)",
  "available": false,
  "source": "https://electronics-store-74363.onrender.com/api/products",
  "error": "Partner API did not answer within 45 s",
  "products": []
}
```

## Running locally

Requirements: Node.js 18 or newer.

```bash
git clone https://book-store-73927.onrender.com Git hub repo: https://github.com/Victoria73927/Book-store-73927.git
cd book-store-73927
npm install
npm start
```

Open http://localhost:3000.

With no settings, the app uses **in-memory demo data**, so it runs without a database. To use a real database and the partner API, copy `.env.example`, set the variables in your shell or hosting dashboard, and start again:

| Variable | Meaning |
|---|---|
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_KEY` | Supabase publishable (anon) key |
| `PARTNER_API_URL` | Full URL of the partner's product list (default: `https://electronics-store-74363.onrender.com/api/products`) |
| `PARTNER_NAME` | Name shown for the external supplier |
| `PARTNER_TIMEOUT_MS` | How long to wait for the partner (default 45000) |

To create the database table, run `database.sql` in Supabase (**SQL Editor → New query → Run**).

Automated check (starts two copies of the app that call each other, tests CRUD, both integration directions and a partner outage):

```bash
npm test
```

## Screenshots
<img width="1280" height="1300" alt="image" src="https://github.com/user-attachments/assets/c9a3732c-7cc6-402a-a3c9-1313cbfd2708" />
<img width="1864" height="841" alt="image" src="https://github.com/user-attachments/assets/872bb39f-288b-4ea7-a265-41c4c4179108" />


## Project structure

```
server.js          Express server: REST API + static web interface
src/store.js       Book storage: Supabase REST or in-memory demo data
src/partner.js     Calls the partner REST API (timeout, error handling, last-known data)
public/            Web interface (index.html, app.js, style.css)
database.sql       books table, access policies and starting data for Supabase
test/smoke.js      End-to-end check of CRUD and the two-way integration
```
