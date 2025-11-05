-- Demo Player Games Migration for TeamHunt (Corrected)
-- Creates realistic gaming profiles for demo users

-- Clear existing demo player games
DELETE FROM player_games WHERE profile_id IN (SELECT id FROM profiles WHERE email LIKE '%@demo.teamhunt.com');

-- Insert demo player games with correct schema
INSERT INTO player_games (
  id,
  profile_id,
  game_id,
  skill_level,
  hours_played,
  rank,
  preferred_roles,
  is_main_game,
  created_at,
  updated_at
) VALUES
-- ProGamerMike's games
('00000000-0001-0001-0000-000000000001', '00000000-0001-0000-0000-000000000001', (SELECT id FROM games WHERE slug = 'valorant'), 9, 2500, 'Radiant', ARRAY['Duelist', 'Entry Fragger'], true, NOW() - INTERVAL '30 days', NOW() - INTERVAL '1 day'),
('00000000-0001-0002-0000-000000000002', '00000000-0001-0000-0000-000000000001', (SELECT id FROM games WHERE slug = 'counter-strike-2'), 8, 3000, 'Global Elite', ARRAY['AWPer', 'IGL'], false, NOW() - INTERVAL '30 days', NOW() - INTERVAL '2 days'),
('00000000-0001-0003-0000-000000000003', '00000000-0001-0000-0000-000000000001', (SELECT id FROM games WHERE slug = 'apex-legends'), 8, 1800, 'Master', ARRAY['IGL', 'Assault'], false, NOW() - INTERVAL '30 days', NOW() - INTERVAL '3 days'),

-- EmmaSupportMain's games
('00000000-0002-0001-0000-000000000001', '00000000-0002-0000-0000-000000000002', (SELECT id FROM games WHERE slug = 'overwatch-2'), 5, 800, 'Gold', ARRAY['Support', 'Healer'], true, NOW() - INTERVAL '15 days', NOW() - INTERVAL '2 hours'),
('00000000-0002-0002-0000-000000000002', '00000000-0002-0000-0000-000000000002', (SELECT id FROM games WHERE slug = 'league-of-legends'), 3, 400, 'Silver', ARRAY['Support', 'ADC'], false, NOW() - INTERVAL '15 days', NOW() - INTERVAL '1 day'),
('00000000-0002-0003-0000-000000000003', '00000000-0002-0000-0000-000000000002', (SELECT id FROM games WHERE slug = 'valorant'), 3, 200, 'Bronze', ARRAY['Support', 'Sentinel'], false, NOW() - INTERVAL '15 days', NOW() - INTERVAL '3 days'),

-- TechNinjaAlex's games
('00000000-0003-0001-0000-000000000001', '00000000-0003-0000-0000-000000000003', (SELECT id FROM games WHERE slug = 'counter-strike-2'), 9, 4000, 'Global Elite', ARRAY['IGL', 'Support'], true, NOW() - INTERVAL '45 days', NOW() - INTERVAL '30 minutes'),
('00000000-0003-0002-0000-000000000002', '00000000-0003-0000-0000-000000000003', (SELECT id FROM games WHERE slug = 'valorant'), 8, 2200, 'Immortal', ARRAY['IGL', 'Controller'], false, NOW() - INTERVAL '45 days', NOW() - INTERVAL '1 hour'),
('00000000-0003-0003-0000-000000000003', '00000000-0003-0000-0000-000000000003', (SELECT id FROM games WHERE slug = 'rainbow-six-siege'), 8, 1500, 'Diamond', ARRAY['IGL', 'Support'], false, NOW() - INTERVAL '45 days', NOW() - INTERVAL '2 hours'),

-- StreamerSarah's games
('00000000-0004-0001-0000-000000000001', '00000000-0004-0000-0000-000000000004', (SELECT id FROM games WHERE slug = 'valorant'), 6, 1200, 'Platinum', ARRAY['Duelist', 'Content'], true, NOW() - INTERVAL '60 days', NOW() - INTERVAL '15 minutes'),
('00000000-0004-0002-0000-000000000002', '00000000-0004-0000-0000-000000000004', (SELECT id FROM games WHERE slug = 'apex-legends'), 6, 1000, 'Platinum', ARRAY['Support', 'Content'], false, NOW() - INTERVAL '60 days', NOW() - INTERVAL '1 hour'),
('00000000-0004-0003-0000-000000000003', '00000000-0004-0000-0000-000000000004', (SELECT id FROM games WHERE slug = 'fall-guys'), 8, 800, 'Crown Rank', ARRAY['Entertainment'], false, NOW() - INTERVAL '60 days', NOW() - INTERVAL '2 hours'),

-- GrindMasterJake's games
('00000000-0005-0001-0000-000000000001', '00000000-0005-0000-0000-000000000005', (SELECT id FROM games WHERE slug = 'league-of-legends'), 8, 3500, 'Diamond', ARRAY['ADC', 'Mid'], true, NOW() - INTERVAL '20 days', NOW() - INTERVAL '1 hour'),
('00000000-0005-0002-0000-000000000002', '00000000-0005-0000-0000-000000000005', (SELECT id FROM games WHERE slug = 'valorant'), 8, 2800, 'Immortal', ARRAY['Duelist', 'Controller'], false, NOW() - INTERVAL '20 days', NOW() - INTERVAL '2 hours'),
('00000000-0005-0003-0000-000000000003', '00000000-0005-0000-0000-000000000005', (SELECT id FROM games WHERE slug = 'rocket-league'), 9, 2000, 'Grand Champion', ARRAY['Striker', 'All-Around'], false, NOW() - INTERVAL '20 days', NOW() - INTERVAL '3 hours');

-- Grant necessary permissions
GRANT SELECT ON player_games TO anon;
GRANT SELECT ON player_games TO authenticated;