-- ============================================================
-- NextPlay Kanban — Supabase SQL Schema
-- Run this entire script in the Supabase SQL Editor.
-- ============================================================

-- ────────────────────────────────────────────────────────────
-- 1. PROFILES
-- ────────────────────────────────────────────────────────────
create table if not exists profiles (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  avatar_color text,
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade
);

alter table profiles enable row level security;

create policy "Users can view their own profiles"
  on profiles for select
  using (auth.uid() = user_id);

create policy "Users can insert their own profiles"
  on profiles for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own profiles"
  on profiles for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own profiles"
  on profiles for delete
  using (auth.uid() = user_id);


-- ────────────────────────────────────────────────────────────
-- 2. TASKS
-- ────────────────────────────────────────────────────────────
create table if not exists tasks (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  description text,
  status      text not null default 'todo',
  priority    text not null default 'medium',
  due_date    date,
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at  timestamptz not null default now()
);

alter table tasks enable row level security;

create policy "Users can view their own tasks"
  on tasks for select
  using (auth.uid() = user_id);

create policy "Users can insert their own tasks"
  on tasks for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own tasks"
  on tasks for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own tasks"
  on tasks for delete
  using (auth.uid() = user_id);


-- ────────────────────────────────────────────────────────────
-- 3. LABELS
-- ────────────────────────────────────────────────────────────
create table if not exists labels (
  id       uuid primary key default gen_random_uuid(),
  name     text not null,
  color    text,
  user_id  uuid not null default auth.uid() references auth.users(id) on delete cascade
);

alter table labels enable row level security;

create policy "Users can view their own labels"
  on labels for select
  using (auth.uid() = user_id);

create policy "Users can insert their own labels"
  on labels for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own labels"
  on labels for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own labels"
  on labels for delete
  using (auth.uid() = user_id);


-- ────────────────────────────────────────────────────────────
-- 4. TASK_LABELS (junction table)
-- ────────────────────────────────────────────────────────────
create table if not exists task_labels (
  task_id  uuid not null references tasks(id) on delete cascade,
  label_id uuid not null references labels(id) on delete cascade,
  primary key (task_id, label_id)
);

alter table task_labels enable row level security;

-- Users can manage task_labels for tasks they own
create policy "Users can view their own task_labels"
  on task_labels for select
  using (
    exists (
      select 1 from tasks where tasks.id = task_labels.task_id and tasks.user_id = auth.uid()
    )
  );

create policy "Users can insert their own task_labels"
  on task_labels for insert
  with check (
    exists (
      select 1 from tasks where tasks.id = task_labels.task_id and tasks.user_id = auth.uid()
    )
  );

create policy "Users can delete their own task_labels"
  on task_labels for delete
  using (
    exists (
      select 1 from tasks where tasks.id = task_labels.task_id and tasks.user_id = auth.uid()
    )
  );


-- ────────────────────────────────────────────────────────────
-- 5. TEAM_MEMBERS
-- ────────────────────────────────────────────────────────────
create table if not exists team_members (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  avatar_color text,
  user_id      uuid not null default auth.uid() references auth.users(id) on delete cascade
);

alter table team_members enable row level security;

create policy "Users can view their own team_members"
  on team_members for select
  using (auth.uid() = user_id);

create policy "Users can insert their own team_members"
  on team_members for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own team_members"
  on team_members for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own team_members"
  on team_members for delete
  using (auth.uid() = user_id);


-- ────────────────────────────────────────────────────────────
-- 6. TASK_ASSIGNEES (junction table)
-- ────────────────────────────────────────────────────────────
create table if not exists task_assignees (
  task_id   uuid not null references tasks(id) on delete cascade,
  member_id uuid not null references team_members(id) on delete cascade,
  primary key (task_id, member_id)
);

alter table task_assignees enable row level security;

-- Users can manage task_assignees for tasks they own
create policy "Users can view their own task_assignees"
  on task_assignees for select
  using (
    exists (
      select 1 from tasks where tasks.id = task_assignees.task_id and tasks.user_id = auth.uid()
    )
  );

create policy "Users can insert their own task_assignees"
  on task_assignees for insert
  with check (
    exists (
      select 1 from tasks where tasks.id = task_assignees.task_id and tasks.user_id = auth.uid()
    )
  );

create policy "Users can delete their own task_assignees"
  on task_assignees for delete
  using (
    exists (
      select 1 from tasks where tasks.id = task_assignees.task_id and tasks.user_id = auth.uid()
    )
  );


-- ────────────────────────────────────────────────────────────
-- 7. COMMENTS
-- ────────────────────────────────────────────────────────────
create table if not exists comments (
  id         uuid primary key default gen_random_uuid(),
  task_id    uuid not null references tasks(id) on delete cascade,
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  content    text not null,
  created_at timestamptz not null default now()
);

alter table comments enable row level security;

create policy "Users can view comments on tasks they own"
  on comments for select
  using (
    exists (select 1 from tasks where tasks.id = comments.task_id and tasks.user_id = auth.uid())
  );

create policy "Users can insert comments on tasks they own"
  on comments for insert
  with check (
    exists (select 1 from tasks where tasks.id = comments.task_id and tasks.user_id = auth.uid())
  );

-- ────────────────────────────────────────────────────────────
-- 8. ACTIVITY LOG
-- ────────────────────────────────────────────────────────────
create table if not exists activity_log (
  id         uuid primary key default gen_random_uuid(),
  task_id    uuid not null references tasks(id) on delete cascade,
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  action     text not null, -- e.g., 'status_changed', 'edited', 'label_added'
  old_value  text,          -- e.g., 'todo'
  new_value  text,          -- e.g., 'in_progress', 'new title', label name
  created_at timestamptz not null default now()
);

alter table activity_log enable row level security;

create policy "Users can view activity on tasks they own"
  on activity_log for select
  using (
    exists (select 1 from tasks where tasks.id = activity_log.task_id and tasks.user_id = auth.uid())
  );

create policy "Users can insert activity on tasks they own"
  on activity_log for insert
  with check (
    exists (select 1 from tasks where tasks.id = activity_log.task_id and tasks.user_id = auth.uid())
  );

-- ============================================================
-- Done! All tables created with Row Level Security enabled.
-- ============================================================
