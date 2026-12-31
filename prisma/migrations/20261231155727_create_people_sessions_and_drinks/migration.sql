-- CreateEnum
CREATE TYPE "Sex" AS ENUM ('female', 'male');

-- CreateEnum
CREATE TYPE "Pace" AS ENUM ('slow', 'average', 'fast');

-- CreateEnum
CREATE TYPE "Food" AS ENUM ('empty', 'light', 'full');

-- CreateTable
CREATE TABLE "people" (
    "id" SERIAL NOT NULL,
    "owner_id" INTEGER,
    "email" TEXT,
    "password_hash" TEXT,
    "name" TEXT NOT NULL,
    "birth_year" INTEGER NOT NULL,
    "sex" "Sex" NOT NULL,
    "height_cm" INTEGER NOT NULL,
    "weight_kg" INTEGER NOT NULL,
    "pace" "Pace" NOT NULL DEFAULT 'average',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "people_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "logins" (
    "token_hash" TEXT NOT NULL,
    "person_id" INTEGER NOT NULL,
    "expires_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "logins_pkey" PRIMARY KEY ("token_hash")
);

-- CreateTable
CREATE TABLE "drinking_sessions" (
    "id" SERIAL NOT NULL,
    "owner_id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "starts_at" TIMESTAMPTZ(3) NOT NULL,
    "ends_at" TIMESTAMPTZ(3),
    "food" "Food" NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "drinking_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "attendances" (
    "session_id" INTEGER NOT NULL,
    "person_id" INTEGER NOT NULL,

    CONSTRAINT "attendances_pkey" PRIMARY KEY ("session_id","person_id")
);

-- CreateTable
CREATE TABLE "drinks" (
    "id" SERIAL NOT NULL,
    "session_id" INTEGER NOT NULL,
    "person_id" INTEGER NOT NULL,
    "kind" TEXT NOT NULL,
    "custom_name" TEXT,
    "ml" INTEGER NOT NULL,
    "abv" DOUBLE PRECISION NOT NULL,
    "taken_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "drinks_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "people_email_key" ON "people"("email");

-- CreateIndex
CREATE INDEX "people_owner_id_idx" ON "people"("owner_id");

-- CreateIndex
CREATE INDEX "logins_person_id_idx" ON "logins"("person_id");

-- CreateIndex
CREATE INDEX "drinking_sessions_owner_id_starts_at_idx" ON "drinking_sessions"("owner_id", "starts_at");

-- CreateIndex
CREATE INDEX "attendances_person_id_idx" ON "attendances"("person_id");

-- CreateIndex
CREATE INDEX "drinks_session_id_person_id_idx" ON "drinks"("session_id", "person_id");

-- CreateIndex
CREATE INDEX "drinks_person_id_idx" ON "drinks"("person_id");

-- AddForeignKey
ALTER TABLE "people" ADD CONSTRAINT "people_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "people"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "logins" ADD CONSTRAINT "logins_person_id_fkey" FOREIGN KEY ("person_id") REFERENCES "people"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "drinking_sessions" ADD CONSTRAINT "drinking_sessions_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "people"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attendances" ADD CONSTRAINT "attendances_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "drinking_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attendances" ADD CONSTRAINT "attendances_person_id_fkey" FOREIGN KEY ("person_id") REFERENCES "people"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "drinks" ADD CONSTRAINT "drinks_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "drinking_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "drinks" ADD CONSTRAINT "drinks_person_id_fkey" FOREIGN KEY ("person_id") REFERENCES "people"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "drinks" ADD CONSTRAINT "drinks_session_id_person_id_fkey" FOREIGN KEY ("session_id", "person_id") REFERENCES "attendances"("session_id", "person_id") ON DELETE NO ACTION ON UPDATE CASCADE;

-- Written by hand: Prisma's schema language has no CHECK constraints.

-- Either an account (email and password, no owner) or someone's friend (owner, no email or password).
ALTER TABLE "people" ADD CONSTRAINT "people_account_or_friend" CHECK (
  ("owner_id" IS NULL AND "email" IS NOT NULL AND "password_hash" IS NOT NULL)
  OR ("owner_id" IS NOT NULL AND "email" IS NULL AND "password_hash" IS NULL)
);
ALTER TABLE "drinking_sessions" ADD CONSTRAINT "drinking_sessions_end_after_start" CHECK ("ends_at" > "starts_at");
ALTER TABLE "drinks" ADD CONSTRAINT "drinks_sensible_values" CHECK ("ml" BETWEEN 1 AND 2000 AND "abv" BETWEEN 0 AND 96);
