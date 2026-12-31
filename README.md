# day-after

Shows how much alcohol is left in your blood after last night, and when you will be sober.
Next.js 16, React 19, TypeScript, Prisma 7 and PostgreSQL.

## Run it locally

You need Node 22.18 or newer and Docker.

```bash
cp .env.example .env      # then choose a SEED_PASSWORD in .env
docker compose up -d      # PostgreSQL on port 5434
npm install
npm run dev               # http://localhost:3200
```

`npm run check` runs ESLint, the type checker and the tests.
