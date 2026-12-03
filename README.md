# Illustrius Kitchen

A recipe-sharing web app: browse recipes by classification, create and edit your own, save (bookmark) others, and sign up for an account.

Built as a Node.js / Express app with server-rendered EJS views and a MySQL database. The app lives in the `IllustriusKitchen/` folder.

## Features
- Landing page, recipe list, and recipe detail pages
- Filter recipes by classification
- Create a recipe (name, description, cook time, category, classification, image)
- Edit a recipe, including its ingredients and directions
- Bookmark / saved recipes (signed-in users)
- "My recipes" for the logged-in creator
- Account sign-up and login, with bcrypt-hashed passwords and express-session auth
- Optional image lookup via the Unsplash API when creating a recipe

## Stack
- Node.js, Express 4, EJS
- MySQL (`mysql` pool in `dbPool.js`)
- express-session, bcrypt
- node-fetch (Unsplash)
- Static CSS / JS / images under `public/`

## How to run

1. Navigate to the app directory:
   ```bash
   cd IllustriusKitchen
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables:
   ```bash
   cp .env.example .env
   ```
   
   Then edit `.env` and set the following required variables:
   - `DB_HOST` - MySQL database host
   - `DB_USER` - MySQL database user
   - `DB_PASSWORD` - MySQL database password
   - `DB_NAME` - MySQL database name
   - `SESSION_SECRET` - Secret key for express-session (use a strong random string)
   - `UNSPLASH_ACCESS_KEY` - Unsplash API access key (optional, for recipe image lookup)

4. Start the server:
   ```bash
   node index.js
   ```

5. Open your browser to `http://localhost:3000`

**Note:** A MySQL schema (Recipes and related tables for ingredients, directions, users, bookmarks, classifications) is needed; no schema file is in the repo.

## Project layout
- `IllustriusKitchen/index.js` - Main application routes (port 3000)
- `IllustriusKitchen/dbPool.js` - MySQL connection pool configuration
- `IllustriusKitchen/views/` - EJS templates
- `IllustriusKitchen/public/` - Static assets (CSS, JS, images)

## Security

All sensitive credentials have been moved to environment variables. Any credentials previously committed to this repository have been rotated and should be treated as compromised.
