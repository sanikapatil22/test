# TodoFlow (Next.js + Auth.js + Prisma)

TodoFlow is an authenticated todo app built with:

- Next.js App Router
- Auth.js with GitHub + Google OAuth
- Prisma ORM + PostgreSQL

Users can sign in, create todos, mark them complete, edit details, and delete tasks. Data is persisted per user in the database.

## Environment variables

Set the following in `.env`:

```env
DATABASE_URL=...
AUTH_SECRET=...

AUTH_GITHUB_ID=...
AUTH_GITHUB_SECRET=...

AUTH_GOOGLE_ID=...
AUTH_GOOGLE_SECRET=...
```

OAuth callbacks:

- GitHub: `http://localhost:3000/api/auth/callback/github`
- Google: `http://localhost:3000/api/auth/callback/google`

## Local setup

1. Install dependencies:

```bash
npm install
```

2. Run database migration:

```bash
npx prisma migrate dev --name todo-app
```

3. (Optional) Seed demo data:

```bash
npx prisma db seed
```

4. Start development server:

```bash
npm run dev
```

App runs at `http://localhost:3000`.

## Main routes

- `/`: Todo dashboard (create + list + complete + delete)
- `/users/[id]`: User profile with todo stats

Legacy `/posts/*` routes redirect to `/`.
