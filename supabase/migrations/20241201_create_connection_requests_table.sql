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

-- Create RLS policies for connection_requests
ALTER TABLE connection_requests ENABLE ROW LEVEL SECURITY;

-- Allow users to read requests they sent or received
CREATE POLICY "Allow users to read their connection requests" ON connection_requests
    FOR SELECT TO authenticated
    USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

-- Allow authenticated users to create connection requests
CREATE POLICY "Allow authenticated users to create connection requests" ON connection_requests
    FOR INSERT TO authenticated
    WITH CHECK (auth.uid() = sender_id);

-- Allow users to update requests they sent or received (for status changes)
CREATE POLICY "Allow users to update their connection requests" ON connection_requests
    FOR UPDATE TO authenticated
    USING (auth.uid() = sender_id OR auth.uid() = receiver_id)
    WITH CHECK (auth.uid() = sender_id OR auth.uid() = receiver_id);

-- Allow users to delete requests they sent
CREATE POLICY "Allow users to delete requests they sent" ON connection_requests
    FOR DELETE TO authenticated
    USING (auth.uid() = sender_id);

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