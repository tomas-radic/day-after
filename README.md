# day-after

Shows how much alcohol is left in your blood after last night, and when you will be sober.
Next.js 16, React 19, TypeScript, Prisma 7 and PostgreSQL. English and Slovak.

The result is an estimate. Don't use it to decide whether to drive.

## Run it locally

You need Node 22.18 or newer and Docker.

```bash
cp .env.example .env            # then choose a SEED_PASSWORD in .env
docker compose up -d            # PostgreSQL on port 5434
npm install
npm run db:migrate              # creates the tables
npm run db:seed -- --demo       # your account, sample friends and last night
npm run dev                     # http://localhost:3200
```

| Command | What it does |
| --- | --- |
| `npm run check` | ESLint, the type checker and all tests |
| `npx vitest run --project unit` | Only the tests that need no database |
| `npm run db:migrate` | Creates and applies migrations, like `rails db:migrate` |
| `npm run db:seed` | Creates the first account. Running it again changes nothing |
| `npx prisma studio` | Shows the data in the browser |

## Where things are

| Folder | What is in it |
| --- | --- |
| `src/app` | The pages, one folder per address |
| `src/components` | What you see, including the forms in `sheets` |
| `src/lib` | Calculation, menu, time, texts, form rules. No database, all tested |
| `src/server` | Database access, signing in, and the actions the browser may call |
| `prisma` | Tables, migrations and seeds |
| `design` | The approved prototype |

## Deploying with Dokku

The app runs at **https://dayafter.webiky.online** on the Hetzner VPS (Dokku 0.37.2).
On every push Dokku builds the `Dockerfile`, runs the migrations (`predeploy` in `app.json`),
waits for `/up`, and only then switches visitors to the new version.

**1. Create the app and its database** (on the server)

```bash
dokku apps:create day-after
dokku postgres:create day-after-db
dokku postgres:link day-after-db day-after
dokku domains:set day-after dayafter.webiky.online
dokku git:set day-after deploy-branch main
```

Linking sets `DATABASE_URL`. The app needs no other settings.

**2. Push** (on your Mac)

```bash
git remote add dokku dokku@188.34.184.8:day-after
git push dokku main
```

The first build takes a few minutes and needs roughly 1 to 2 GB of free memory.

**3. Turn on HTTPS** (on the server)

```bash
dokku letsencrypt:enable day-after
```

Do this before you sign in: the login cookie only works over HTTPS, and webiky.online tells
browsers to use HTTPS for all its subdomains.

**4. Create your account** (on the server)

The first line waits for you to type a password and keeps it out of the shell history.

```bash
read -rs SEED_PASSWORD
dokku run --env "SEED_PASSWORD=$SEED_PASSWORD" day-after npm run db:seed
unset SEED_PASSWORD
```

Then sign in and set your real height, weight and birth year.

**Backups:** `dokku postgres:export day-after-db > day-after.dump` saves the database to a file.
