# Chirpy

Chirpy is a RESTful backend API for a lightweight social platform.

It allows users to:

* register accounts
* authenticate with JWTs
* refresh and revoke tokens
* create, read, and delete chirps

## Tech Stack

* TypeScript
* Node.js
* Express
* PostgreSQL
* Drizzle ORM

## Setup

Install dependencies:

```bash
npm install
```

Configure environment variables:

```env
DB_URL=postgres://localhost:5432/chirpy
JWT_SECRET=your_secret
PLATFORM=dev
```

Run the development server:

```bash
npm run dev
```

## Main Endpoints

* POST /api/users
* POST /api/login
* POST /api/refresh
* POST /api/revoke
* POST /api/chirps
* GET /api/chirps
* GET /api/chirps/:id
* DELETE /api/chirps/:id

## Purpose

This project demonstrates practical backend engineering concepts including REST API design, authentication, token management, and database integration.
