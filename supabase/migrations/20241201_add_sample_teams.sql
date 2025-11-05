-- Get the first user ID from profiles to use as team owner
DO $$
DECLARE
    sample_user_id UUID;
    valorant_game_id UUID;
    apex_game_id UUID;
    cs2_game_id UUID;
    lol_game_id UUID;
    ow2_game_id UUID;
BEGIN
    -- Get a sample user ID (first user in profiles table)
    SELECT id INTO sample_user_id FROM profiles LIMIT 1;
    
    -- Get game IDs
    SELECT id INTO valorant_game_id FROM games WHERE slug = 'valorant' LIMIT 1;
    SELECT id INTO apex_game_id FROM games WHERE slug = 'apex-legends' LIMIT 1;
    SELECT id INTO cs2_game_id FROM games WHERE slug = 'counter-strike-2' LIMIT 1;
    SELECT id INTO lol_game_id FROM games WHERE slug = 'league-of-legends' LIMIT 1;
    SELECT id INTO ow2_game_id FROM games WHERE slug = 'overwatch-2' LIMIT 1;
    
    -- Only insert if we have a user and games
    IF sample_user_id IS NOT NULL THEN
        -- Insert sample teams
        INSERT INTO teams (name, description, game_id, owner_id, max_members, current_members, skill_level_min, skill_level_max, required_roles, tags, is_recruiting) VALUES
        ('Valorant Pro Squad', 'Competitive team looking for skilled players to compete in tournaments', valorant_game_id, sample_user_id, 5, 3, 7, 10, ARRAY['Duelist', 'Controller'], ARRAY['Valorant', 'Competitive', 'Tournament'], true),
        ('Apex Legends Casual', 'Friendly team for casual ranked games and fun', apex_game_id, sample_user_id, 3, 2, 4, 8, ARRAY['Support Player'], ARRAY['Apex Legends', 'Casual', 'Ranked'], true),
        ('CS2 Competitive Team', 'Serious team aiming for ESEA leagues', cs2_game_id, sample_user_id, 5, 4, 8, 10, ARRAY['AWPer'], ARRAY['Counter-Strike 2', 'ESEA', 'Competitive'], true),
        ('League Flex Queue', 'Looking for players to climb ranked flex queue', lol_game_id, sample_user_id, 5, 2, 3, 7, ARRAY['ADC', 'Support', 'Jungle'], ARRAY['League of Legends', 'Ranked', 'Flex'], true),
        ('Overwatch Push Team', 'Competitive team focusing on push maps', ow2_game_id, sample_user_id, 6, 4, 6, 9, ARRAY['Tank', 'Support'], ARRAY['Overwatch 2', 'Push', 'Competitive'], true)
        ON CONFLICT DO NOTHING;
    END IF;
END $$;