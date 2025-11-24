# Database Migration Instructions

## ⚠️ IMPORTANT: Run Migration Before Using New Registration Form

The registration form requires new database fields that need to be added via migration.

## Steps to Fix 400 Bad Request Error:

### 1. Stop Backend Server
If your backend is running, stop it first (Ctrl+C in the terminal).

### 2. Create and Apply Migration

```bash
cd backend
npm run prisma:migrate
```

When prompted, enter migration name:
```
add_player_details_and_whatsapp_link
```

### 3. Generate Prisma Client

```bash
npm run prisma:generate
```

### 4. Restart Backend

```bash
npm run dev
```

---

## What the Migration Adds:

### Tournament Table:
- `whatsapp_link` (Text, nullable) - WhatsApp group link

### Registration Table:
- `captain_email` (Varchar) - Team leader email
- `captain_phone` (Varchar) - Team leader phone
- `player1_name`, `player1_ingame`, `player1_uid`
- `player2_name`, `player2_ingame`, `player2_uid`
- `player3_name`, `player3_ingame`, `player3_uid`
- `player4_name`, `player4_ingame`, `player4_uid`
- `substitute_name`, `substitute_ingame`, `substitute_uid` (all nullable)

---

## If Migration Fails:

### Option 1: Manual SQL (if migration doesn't work)

Run this SQL in your NeonDB dashboard:

```sql
-- Add WhatsApp link to tournaments
ALTER TABLE tournaments ADD COLUMN IF NOT EXISTS whatsapp_link TEXT;

-- Add new fields to registrations
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS captain_email VARCHAR(255);
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS captain_phone VARCHAR(20);
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS player1_name VARCHAR(255);
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS player1_ingame VARCHAR(255);
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS player1_uid VARCHAR(50);
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS player2_name VARCHAR(255);
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS player2_ingame VARCHAR(255);
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS player2_uid VARCHAR(50);
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS player3_name VARCHAR(255);
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS player3_ingame VARCHAR(255);
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS player3_uid VARCHAR(50);
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS player4_name VARCHAR(255);
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS player4_ingame VARCHAR(255);
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS player4_uid VARCHAR(50);
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS substitute_name VARCHAR(255);
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS substitute_ingame VARCHAR(255);
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS substitute_uid VARCHAR(50);
```

Then regenerate Prisma client:
```bash
npm run prisma:generate
```

---

## Verify Migration:

After migration, check your database:
- Go to NeonDB dashboard
- Check `tournaments` table - should have `whatsapp_link` column
- Check `registrations` table - should have all new player detail columns

---

## After Migration:

1. Restart backend server
2. Try registration form again
3. Error should be resolved!

