-- Run this once in Supabase: SQL Editor -> New query -> paste -> Run.
-- Creates the "books" table for Macpepple Book Store (student 73927).

create table if not exists public.books (
  id          bigint generated always as identity primary key,
  title       text not null check (length(trim(title)) > 0),
  author      text,
  description text,
  price       numeric(10,2) not null check (price >= 0),
  category    text,
  quantity    integer not null default 0 check (quantity >= 0),
  created_at  timestamptz not null default now()
);

-- The backend uses the project's publishable (anon) key, so allow it to read and change this table.
alter table public.books enable row level security;

drop policy if exists "books read"   on public.books;
drop policy if exists "books insert" on public.books;
drop policy if exists "books update" on public.books;
drop policy if exists "books delete" on public.books;

create policy "books read"   on public.books for select using (true);
create policy "books insert" on public.books for insert with check (true);
create policy "books update" on public.books for update using (true) with check (true);
create policy "books delete" on public.books for delete using (true);

-- Starting data (insert only if the table is empty, so running this twice does not duplicate)
insert into public.books (title, author, description, price, category, quantity)
select * from (values
  ('Clean Code', 'Robert C. Martin', 'A handbook of agile software craftsmanship', 129.99, 'Programming', 7),
  ('The Pragmatic Programmer', 'David Thomas, Andrew Hunt', 'Your journey to mastery, 20th anniversary edition', 149.00, 'Programming', 5),
  ('Designing Data-Intensive Applications', 'Martin Kleppmann', 'Reliable, scalable and maintainable systems', 189.50, 'Databases', 4),
  ('Head First Java', 'Kathy Sierra, Bert Bates', 'A brain-friendly guide, 3rd edition', 119.90, 'Java', 9),
  ('Spring in Action', 'Craig Walls', 'Covers Spring 6 and Spring Boot 3', 159.00, 'Java', 6)
) as v(title, author, description, price, category, quantity)
where not exists (select 1 from public.books);
