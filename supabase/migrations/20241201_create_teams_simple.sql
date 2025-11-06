-- Create teams table
CREATE TABLE IF NOT EXISTS teams (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    game_focus VARCHAR(50) NOT NULL,
    skill_requirement VARCHAR(20) NOT NULL,
    team_size INTEGER NOT NULL DEFAULT 5,
    current_members INTEGER NOT NULL DEFAULT 1,
    looking_for_roles TEXT[] DEFAULT '{}',
    captain_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Keep RLS disabled (managed manually later)
ALTER TABLE teams DISABLE ROW LEVEL SECURITY;

-- Grant permissions to roles
GRANT SELECT ON teams TO anon;
GRANT ALL PRIVILEGES ON teams TO authenticated;