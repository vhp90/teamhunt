-- Create connection_requests table for friend requests and team invitations
CREATE TABLE IF NOT EXISTS connection_requests (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    sender_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    receiver_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    request_type VARCHAR(20) NOT NULL CHECK (request_type IN ('friend', 'team')),
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined', 'cancelled')),
    message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Ensure users can't send requests to themselves
    CONSTRAINT no_self_requests CHECK (sender_id != receiver_id),
    
    -- Ensure unique pending requests between users for the same type
    CONSTRAINT unique_pending_requests UNIQUE (sender_id, receiver_id, request_type, status)
);

-- Keep RLS disabled (managed manually later)
ALTER TABLE connection_requests DISABLE ROW LEVEL SECURITY;
-- RLS policies intentionally omitted

-- Grant permissions to roles
GRANT SELECT ON connection_requests TO anon;
GRANT ALL PRIVILEGES ON connection_requests TO authenticated;

-- Create updated_at trigger
CREATE TRIGGER update_connection_requests_updated_at BEFORE UPDATE ON connection_requests
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create indexes for better performance
CREATE INDEX idx_connection_requests_sender ON connection_requests(sender_id);
CREATE INDEX idx_connection_requests_receiver ON connection_requests(receiver_id);
CREATE INDEX idx_connection_requests_status ON connection_requests(status);
CREATE INDEX idx_connection_requests_type ON connection_requests(request_type);