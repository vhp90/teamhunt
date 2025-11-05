-- Fix connection_requests table to support the request types used by the application
-- The application uses 'friend', 'team_invite', and 'team_join' but the database only allows 'friend' and 'team'

-- Drop the existing constraint
ALTER TABLE connection_requests DROP CONSTRAINT IF EXISTS connection_requests_request_type_check;

-- Add new constraint with the correct values
ALTER TABLE connection_requests 
ADD CONSTRAINT connection_requests_request_type_check 
CHECK (request_type IN ('friend', 'team_invite', 'team_join'));

-- Update any existing 'team' records to 'team_invite' for consistency
UPDATE connection_requests 
SET request_type = 'team_invite' 
WHERE request_type = 'team';