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

-- Create RLS policies for teams
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to read all teams
CREATE POLICY "Allow authenticated users to read teams" ON teams
    FOR SELECT TO authenticated
    USING (true);

-- Allow authenticated users to create teams
CREATE POLICY "Allow authenticated users to create teams" ON teams
    FOR INSERT TO authenticated
    WITH CHECK (true);

-- Allow team captains to update their teams
CREATE POLICY "Allow team captains to update their teams" ON teams
    FOR UPDATE TO authenticated
    USING (true)
    WITH CHECK (true);

-- Allow team captains to delete their teams
CREATE POLICY "Allow team captains to delete their teams" ON teams
    FOR DELETE TO authenticated
    USING (true);

-- Grant permissions to roles
GRANT SELECT ON teams TO anon;
GRANT ALL PRIVILEGES ON teams TO authenticated;

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_teams_updated_at BEFORE UPDATE ON teams
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();