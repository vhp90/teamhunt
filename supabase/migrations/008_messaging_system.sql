-- Create messaging system tables
-- Based on TeamHunt Technical Architecture Document

-- Chats table for both direct messages and team chats
CREATE TABLE IF NOT EXISTS chats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type VARCHAR(20) NOT NULL CHECK (type IN ('direct', 'team')),
    name VARCHAR(255), -- For team chats, null for direct messages
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE, -- Only for team chats
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Chat participants table to track who's in each chat
CREATE TABLE IF NOT EXISTS chat_participants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    chat_id UUID NOT NULL REFERENCES chats(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_read_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(chat_id, user_id)
);

-- Chat messages table for all message content
CREATE TABLE IF NOT EXISTS chat_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    chat_id UUID NOT NULL REFERENCES chats(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    message_type VARCHAR(20) DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'system')),
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_chats_type ON chats(type);
CREATE INDEX IF NOT EXISTS idx_chats_team_id ON chats(team_id);
CREATE INDEX IF NOT EXISTS idx_chat_participants_chat_id ON chat_participants(chat_id);
CREATE INDEX IF NOT EXISTS idx_chat_participants_user_id ON chat_participants(user_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_chat_id ON chat_messages(chat_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_sender_id ON chat_messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_created_at ON chat_messages(created_at);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers to automatically update updated_at
CREATE TRIGGER update_chats_updated_at BEFORE UPDATE ON chats
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_chat_messages_updated_at BEFORE UPDATE ON chat_messages
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to automatically create team chat when team is created
CREATE OR REPLACE FUNCTION create_team_chat()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO chats (type, name, team_id)
    VALUES ('team', NEW.name || ' Chat', NEW.id);
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to create team chat automatically
CREATE TRIGGER create_team_chat_trigger
    AFTER INSERT ON teams
    FOR EACH ROW EXECUTE FUNCTION create_team_chat();

-- Function to add team members to team chat automatically
CREATE OR REPLACE FUNCTION add_member_to_team_chat()
RETURNS TRIGGER AS $$
DECLARE
    team_chat_id UUID;
BEGIN
    -- Find the team chat for this team
    SELECT id INTO team_chat_id
    FROM chats
    WHERE team_id = NEW.team_id AND type = 'team';
    
    -- Add the member to the team chat
    IF team_chat_id IS NOT NULL THEN
        INSERT INTO chat_participants (chat_id, user_id)
        VALUES (team_chat_id, NEW.profile_id)
        ON CONFLICT (chat_id, user_id) DO NOTHING;
    END IF;
    
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to add team members to chat automatically
CREATE TRIGGER add_member_to_team_chat_trigger
    AFTER INSERT ON team_members
    FOR EACH ROW EXECUTE FUNCTION add_member_to_team_chat();

-- Function to remove team members from team chat
CREATE OR REPLACE FUNCTION remove_member_from_team_chat()
RETURNS TRIGGER AS $$
DECLARE
    team_chat_id UUID;
BEGIN
    -- Find the team chat for this team
    SELECT id INTO team_chat_id
    FROM chats
    WHERE team_id = OLD.team_id AND type = 'team';
    
    -- Remove the member from the team chat
    IF team_chat_id IS NOT NULL THEN
        DELETE FROM chat_participants
        WHERE chat_id = team_chat_id AND user_id = OLD.profile_id;
    END IF;
    
    RETURN OLD;
END;
$$ language 'plpgsql';

-- Trigger to remove team members from chat
CREATE TRIGGER remove_member_from_team_chat_trigger
    AFTER DELETE ON team_members
    FOR EACH ROW EXECUTE FUNCTION remove_member_from_team_chat();

-- Grant permissions to authenticated users
GRANT ALL PRIVILEGES ON chats TO authenticated;
GRANT ALL PRIVILEGES ON chat_participants TO authenticated;
GRANT ALL PRIVILEGES ON chat_messages TO authenticated;

-- Grant permissions to anon users (for public access if needed)
GRANT SELECT ON chats TO anon;
GRANT SELECT ON chat_participants TO anon;
GRANT SELECT ON chat_messages TO anon;

-- Enable real-time for messaging
ALTER PUBLICATION supabase_realtime ADD TABLE chats;
ALTER PUBLICATION supabase_realtime ADD TABLE chat_participants;
ALTER PUBLICATION supabase_realtime ADD TABLE chat_messages;