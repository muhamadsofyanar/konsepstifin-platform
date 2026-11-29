ALTER TABLE affiliate_payouts
  ADD COLUMN IF NOT EXISTS requested_entry_ids JSONB;
