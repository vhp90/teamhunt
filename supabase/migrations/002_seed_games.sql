-- Insert popular games
INSERT INTO games (name, slug, category, icon_url) VALUES
('League of Legends', 'league-of-legends', 'MOBA', 'https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=League%20of%20Legends%20game%20icon%20logo%20blue%20and%20gold%20colors%20minimalist%20design&image_size=square'),
('Counter-Strike 2', 'counter-strike-2', 'FPS', 'https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=Counter%20Strike%20game%20icon%20tactical%20shooter%20orange%20and%20black%20colors&image_size=square'),
('Valorant', 'valorant', 'FPS', 'https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=Valorant%20game%20icon%20tactical%20FPS%20red%20and%20white%20colors%20futuristic&image_size=square'),
('Dota 2', 'dota-2', 'MOBA', 'https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=Dota%202%20game%20icon%20MOBA%20red%20and%20gold%20colors%20fantasy%20theme&image_size=square'),
('Overwatch 2', 'overwatch-2', 'FPS', 'https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=Overwatch%20game%20icon%20hero%20shooter%20orange%20and%20blue%20colors%20futuristic&image_size=square'),
('Rocket League', 'rocket-league', 'Sports', 'https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=Rocket%20League%20game%20icon%20car%20soccer%20blue%20and%20orange%20colors&image_size=square'),
('Apex Legends', 'apex-legends', 'Battle Royale', 'https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=Apex%20Legends%20game%20icon%20battle%20royale%20orange%20and%20black%20colors&image_size=square'),
('Fortnite', 'fortnite', 'Battle Royale', 'https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=Fortnite%20game%20icon%20battle%20royale%20purple%20and%20blue%20colors%20cartoon%20style&image_size=square'),
('World of Warcraft', 'world-of-warcraft', 'MMORPG', 'https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=World%20of%20Warcraft%20game%20icon%20MMORPG%20blue%20and%20gold%20colors%20fantasy&image_size=square'),
('Minecraft', 'minecraft', 'Sandbox', 'https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=Minecraft%20game%20icon%20sandbox%20green%20and%20brown%20colors%20pixelated%20blocks&image_size=square'),
('Call of Duty: Warzone', 'call-of-duty-warzone', 'Battle Royale', 'https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=Call%20of%20Duty%20game%20icon%20military%20FPS%20green%20and%20black%20colors&image_size=square'),
('Rainbow Six Siege', 'rainbow-six-siege', 'FPS', 'https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=Rainbow%20Six%20Siege%20game%20icon%20tactical%20shooter%20blue%20and%20orange%20colors&image_size=square'),
('Destiny 2', 'destiny-2', 'FPS', 'https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=Destiny%202%20game%20icon%20sci-fi%20FPS%20white%20and%20gold%20colors%20space%20theme&image_size=square'),
('Among Us', 'among-us', 'Social Deduction', 'https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=Among%20Us%20game%20icon%20social%20deduction%20red%20and%20blue%20colors%20cartoon%20astronaut&image_size=square'),
('Fall Guys', 'fall-guys', 'Party', 'https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=Fall%20Guys%20game%20icon%20party%20game%20pink%20and%20yellow%20colors%20cute%20characters&image_size=square');

-- Create function to calculate compatibility score
CREATE OR REPLACE FUNCTION calculate_compatibility_score(
    user1_id UUID,
    user2_id UUID,
    game_id UUID DEFAULT NULL
)
RETURNS INTEGER AS $$
DECLARE
    compatibility_score INTEGER := 0;
    skill_diff INTEGER;
    common_games INTEGER;
    common_roles INTEGER;
BEGIN
    -- If specific game is provided, calculate game-specific compatibility
    IF game_id IS NOT NULL THEN
        -- Check skill level difference (max 40 points)
        SELECT ABS(pg1.skill_level - pg2.skill_level) INTO skill_diff
        FROM player_games pg1, player_games pg2
        WHERE pg1.profile_id = user1_id 
          AND pg2.profile_id = user2_id
          AND pg1.game_id = game_id
          AND pg2.game_id = game_id;
        
        IF skill_diff IS NOT NULL THEN
            compatibility_score := compatibility_score + (40 - (skill_diff * 4));
            
            -- Check common preferred roles (max 30 points)
            SELECT COUNT(*) INTO common_roles
            FROM (
                SELECT UNNEST(pg1.preferred_roles) AS role
                FROM player_games pg1
                WHERE pg1.profile_id = user1_id AND pg1.game_id = game_id
                INTERSECT
                SELECT UNNEST(pg2.preferred_roles) AS role
                FROM player_games pg2
                WHERE pg2.profile_id = user2_id AND pg2.game_id = game_id
            ) common;
            
            compatibility_score := compatibility_score + (common_roles * 10);
        END IF;
    END IF;
    
    -- Check common games (max 30 points)
    SELECT COUNT(*) INTO common_games
    FROM (
        SELECT game_id FROM player_games WHERE profile_id = user1_id
        INTERSECT
        SELECT game_id FROM player_games WHERE profile_id = user2_id
    ) common;
    
    compatibility_score := compatibility_score + LEAST(common_games * 5, 30);
    
    -- Ensure score is between 0 and 100
    RETURN GREATEST(0, LEAST(100, compatibility_score));
END;
$$ LANGUAGE plpgsql;

-- Create function to get recommended teammates
CREATE OR REPLACE FUNCTION get_recommended_teammates(
    user_id UUID,
    target_game_id UUID,
    skill_range INTEGER DEFAULT 2,
    limit_count INTEGER DEFAULT 10
)
RETURNS TABLE (
    profile_id UUID,
    username TEXT,
    full_name TEXT,
    avatar_url TEXT,
    skill_level INTEGER,
    preferred_roles TEXT[],
    compatibility_score INTEGER
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        p.id,
        p.username,
        p.full_name,
        p.avatar_url,
        pg.skill_level,
        pg.preferred_roles,
        calculate_compatibility_score(user_id, p.id, target_game_id) as comp_score
    FROM profiles p
    JOIN player_games pg ON p.id = pg.profile_id
    WHERE pg.game_id = target_game_id
      AND p.id != user_id
      AND pg.skill_level BETWEEN 
          (SELECT skill_level - skill_range FROM player_games WHERE profile_id = user_id AND game_id = target_game_id)
          AND
          (SELECT skill_level + skill_range FROM player_games WHERE profile_id = user_id AND game_id = target_game_id)
    ORDER BY comp_score DESC
    LIMIT limit_count;
END;
$$ LANGUAGE plpgsql;

-- Grant execute permissions on functions
GRANT EXECUTE ON FUNCTION calculate_compatibility_score TO authenticated;
GRANT EXECUTE ON FUNCTION get_recommended_teammates TO authenticated;