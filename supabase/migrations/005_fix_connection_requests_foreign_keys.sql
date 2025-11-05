-- Fix foreign key relationships for connection_requests table
-- The current foreign keys point to auth.users, but they should point to public.profiles

-- Drop existing foreign key constraints
ALTER TABLE connection_requests DROP CONSTRAINT IF EXISTS connection_requests_sender_id_fkey;
ALTER TABLE connection_requests DROP CONSTRAINT IF EXISTS connection_requests_receiver_id_fkey;

-- Add new foreign key constraints pointing to profiles table
ALTER TABLE connection_requests 
ADD CONSTRAINT connection_requests_sender_id_fkey 
FOREIGN KEY (sender_id) REFERENCES profiles(id) ON DELETE CASCADE;

ALTER TABLE connection_requests 
ADD CONSTRAINT connection_requests_receiver_id_fkey 
FOREIGN KEY (receiver_id) REFERENCES profiles(id) ON DELETE CASCADE;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_connection_requests_sender_id ON connection_requests(sender_id);
CREATE INDEX IF NOT EXISTS idx_connection_requests_receiver_id ON connection_requests(receiver_id);
CREATE INDEX IF NOT EXISTS idx_connection_requests_status ON connection_requests(status);
CREATE INDEX IF NOT EXISTS idx_connection_requests_type ON connection_requests(request_type);