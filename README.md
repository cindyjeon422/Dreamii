# 🌙 Dreamii

> A couples savings tracker — save together, dream together

Dreamii is a real-time shared savings app for two people. Each partner sets their own contribution target toward a shared goal, logs savings and expenses, and watches their progress grow together — live, in sync.

---

## Features

- **Room-based pairing** — generate a 6-character code and share it with your partner to connect instantly
- **Multiple savings goals** — create and switch between dreams, each with its own per-person target
- **Real-time sync** — powered by Supabase Realtime; both sides update the moment data changes
- **Savings & expense logging** — add entries with amount, date, and memo; swipe to delete
- **Combined progress view** — circular progress indicator + linear bar showing your joint progress
- **Celebratory animation** — a confetti burst fires when you hit your goal
- **Mobile-first design** — gradient UI optimized for phone screens

---

## Tech Stack

| Layer    | Choice |
|----------|--------|
| Frontend | Vanilla HTML / CSS / JavaScript (ES Modules, no framework) |
| Backend  | [Supabase](https://supabase.com) — PostgreSQL database + Realtime subscriptions |

---

## Getting Started

### 1. Clone the repo

```bash
git clone https://github.com/cindyjeon422/Dreamii.git
cd Dreamii
```

### 2. Create a Supabase project and run the schema

In your [Supabase SQL editor](https://app.supabase.com), run the following:

```sql
-- Rooms
create table rooms (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  nickname_a text default '',
  nickname_b text default '',
  created_at timestamptz default now()
);

-- Goals
create table goals (
  id uuid primary key default gen_random_uuid(),
  room_id uuid references rooms(id) on delete cascade not null,
  name text not null,
  total_amount numeric not null default 0,
  goal_amount_a numeric not null default 0,
  is_current boolean default false,
  created_at timestamptz default now()
);

-- Logs (savings + expenses)
create table logs (
  id uuid primary key default gen_random_uuid(),
  goal_id uuid references goals(id) on delete cascade not null,
  room_id uuid references rooms(id) on delete cascade not null,
  side text not null check (side in ('a', 'b')),
  type text not null check (type in ('saving', 'expense')),
  amount numeric not null,
  date date,
  memo text default '',
  created_at timestamptz default now()
);

-- Row-Level Security
alter table rooms enable row level security;
alter table goals enable row level security;
alter table logs enable row level security;

create policy "Public rooms access" on rooms for all using (true) with check (true);
create policy "Public goals access" on goals for all using (true) with check (true);
create policy "Public logs access"  on logs  for all using (true) with check (true);
```

### 3. Update Supabase credentials

Edit `js/supabase.js` with your own project URL and anon key:

```js
export const supabase = createClient(
  'https://<your-project>.supabase.co',
  '<your-anon-key>'
);
```

### 4. Serve locally

```bash
python3 -m http.server 8080
```

Or use any static file server (Live Server, Vite, etc.).

### 5. Open in your browser

```
http://localhost:8080
```

---

## How to Use

1. **Person 1** — tap **Create New Room**, copy the 6-character code, then enter nicknames and your first savings goal.
2. **Person 2** — enter the code on the join screen and tap **Join Room** to see the shared dashboard in real-time.
3. Both partners tap their **+** button to log savings, or use **Add Expense** to record shared spending.
4. Watch the combined progress ring fill up — and celebrate when you reach your dream! 🎉

---

## Project Structure

```
Dreamii/
├── index.html
├── css/
│   ├── base.css
│   ├── onboarding.css
│   ├── dashboard.css
│   └── goals.css
└── js/
    ├── main.js          # App entry point
    ├── state.js         # Shared state + calculations
    ├── db.js            # Supabase data layer
    ├── supabase.js      # Supabase client config
    ├── router.js        # Screen navigation
    ├── utils.js         # Helpers
    ├── screens/         # Room, onboarding, dream setup, dashboard, goals menu
    ├── sheets/          # Bottom sheets: savings, expense, goal editor, settings
    └── components/      # Confirm dialog, celebrate animation
```

---

## License

MIT
