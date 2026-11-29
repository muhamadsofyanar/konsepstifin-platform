ALTER TABLE dashboard_chat_threads
  ADD COLUMN IF NOT EXISTS assigned_admin_id UUID REFERENCES platform_users(id) ON DELETE SET NULL;
