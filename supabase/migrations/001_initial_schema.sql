-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create profiles table
CREATE TABLE profiles (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    email TEXT NOT NULL,
    username TEXT UNIQUE,
    full_name TEXT,
    avatar_url TEXT,
    bio TEXT,
    discord_username TEXT,
    steam_id TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create games table
CREATE TABLE games (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    icon_url TEXT,
    category TEXT NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create player_games table (junction table for user-game relationships)
CREATE TABLE player_games (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    game_id UUID REFERENCES games(id) ON DELETE CASCADE,
    skill_level INTEGER NOT NULL CHECK (skill_level >= 1 AND skill_level <= 10),
    hours_played INTEGER DEFAULT 0,
    rank TEXT,
    preferred_roles TEXT[] DEFAULT '{}',
    is_main_game BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(profile_id, game_id)
);

-- Create teams table
CREATE TABLE teams (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    game_id UUID REFERENCES games(id) ON DELETE CASCADE,
    owner_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    max_members INTEGER DEFAULT 5,
    current_members INTEGER DEFAULT 1,
    skill_level_min INTEGER DEFAULT 1 CHECK (skill_level_min >= 1 AND skill_level_min <= 10),
    skill_level_max INTEGER DEFAULT 10 CHECK (skill_level_max >= 1 AND skill_level_max <= 10),
    required_roles TEXT[] DEFAULT '{}',
    tags TEXT[] DEFAULT '{}',
    is_recruiting BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CHECK (skill_level_min <= skill_level_max)
);

-- Create team_members table
CREATE TABLE team_members (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    role TEXT NOT NULL,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_active BOOLEAN DEFAULT true,
    UNIQUE(team_id, profile_id)
);

-- Create indexes for better performance
CREATE INDEX idx_profiles_username ON profiles(username);
CREATE INDEX idx_profiles_email ON profiles(email);
CREATE INDEX idx_games_slug ON games(slug);
CREATE INDEX idx_games_category ON games(category);
CREATE INDEX idx_player_games_profile_id ON player_games(profile_id);
CREATE INDEX idx_player_games_game_id ON player_games(game_id);
CREATE INDEX idx_player_games_skill_level ON player_games(skill_level);
CREATE INDEX idx_teams_game_id ON teams(game_id);
CREATE INDEX idx_teams_owner_id ON teams(owner_id);
CREATE INDEX idx_teams_is_recruiting ON teams(is_recruiting);
CREATE INDEX idx_team_members_team_id ON team_members(team_id);
CREATE INDEX idx_team_members_profile_id ON team_members(profile_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_player_games_updated_at BEFORE UPDATE ON player_games
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_teams_updated_at BEFORE UPDATE ON teams
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE games ENABLE ROW LEVEL SECURITY;
ALTER TABLE player_games ENABLE ROW LEVEL SECURITY;
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for profiles
CREATE POLICY "Users can view all profiles" ON profiles
    FOR SELECT USING (true);

CREATE POLICY "Users can update own profile" ON profiles
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON profiles
    FOR INSERT WITH CHECK (auth.uid() = id);

-- Create RLS policies for games
CREATE POLICY "Anyone can view games" ON games
    FOR SELECT USING (is_active = true);

-- Create RLS policies for player_games
CREATE POLICY "Users can view all player games" ON player_games
    FOR SELECT USING (true);

CREATE POLICY "Users can manage own player games" ON player_games
    FOR ALL USING (auth.uid() = profile_id);

-- Create RLS policies for teams
CREATE POLICY "Users can view all teams" ON teams
    FOR SELECT USING (true);

CREATE POLICY "Users can create teams" ON teams
    FOR INSERT WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Team owners can update their teams" ON teams
    FOR UPDATE USING (auth.uid() = owner_id);

CREATE POLICY "Team owners can delete their teams" ON teams
    FOR DELETE USING (auth.uid() = owner_id);

-- Create RLS policies for team_members
CREATE POLICY "Users can view all team members" ON team_members
    FOR SELECT USING (true);

CREATE POLICY "Team owners can manage team members" ON team_members
    FOR ALL USING (
        auth.uid() IN (
            SELECT owner_id FROM teams WHERE id = team_id
        )
    );

CREATE POLICY "Users can join teams" ON team_members
    FOR INSERT WITH CHECK (auth.uid() = profile_id);

CREATE POLICY "Users can leave teams" ON team_members
    FOR DELETE USING (auth.uid() = profile_id);

-- Grant permissions to authenticated users
GRANT ALL ON profiles TO authenticated;
GRANT SELECT ON games TO authenticated;
GRANT ALL ON player_games TO authenticated;
GRANT ALL ON teams TO authenticated;
GRANT ALL ON team_members TO authenticated;

-- Grant permissions to anon users (for public viewing)
GRANT SELECT ON profiles TO anon;
GRANT SELECT ON games TO anon;
GRANT SELECT ON player_games TO anon;
GRANT SELECT ON teams TO anon;
GRANT SELECT ON team_members TO anon;