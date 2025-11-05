-- Demo Player Games Migration for TeamHunt
-- Creates realistic gaming profiles and skill levels for demo users
-- Links demo users to games with appropriate skill levels, ranks, and preferred roles

-- Clear existing demo player games if any
DELETE FROM player_games WHERE profile_id IN (
  SELECT id FROM profiles WHERE email LIKE '%@demo.teamhunt.com'
);

-- Insert comprehensive player game data for demo users
INSERT INTO player_games (
  id,
  profile_id,
  game_id,
  skill_level,
  rank,
  hours_played,
  preferred_roles,
  achievements,
  is_main_game,
  created_at,
  updated_at
) VALUES
-- ProGamerMike's games
('00000000-0001-0000-0000-000000000001', '00000000-0001-0000-0000-000000000001', (SELECT id FROM games WHERE slug = 'valorant'), 9, 'Radiant', 2500, ARRAY['Duelist', 'Entry Fragger'], ARRAY['Tournament Winner', 'Radiant Rank', '100+ Wins'], true, NOW() - INTERVAL '30 days', NOW() - INTERVAL '1 day'),
('00000000-0001-0000-0000-000000000002', '00000000-0001-0000-0000-000000000001', (SELECT id FROM games WHERE slug = 'counter-strike-2'), 8, 'Global Elite', 3000, ARRAY['AWPer', 'IGL'], ARRAY['Global Elite', 'Tournament Top 4'], false, NOW() - INTERVAL '30 days', NOW() - INTERVAL '2 days'),
('00000000-0001-0000-0000-000000000003', '00000000-0001-0000-0000-000000000001', (SELECT id FROM games WHERE slug = 'apex-legends'), 8, 'Master', 1800, ARRAY['IGL', 'Assault'], ARRAY['Master Rank', 'Squad Wins'], false, NOW() - INTERVAL '30 days', NOW() - INTERVAL '3 days'),

-- EmmaSupportMain's games
('00000000-0002-0000-0000-000000000001', '00000000-0002-0000-0000-000000000002', (SELECT id FROM games WHERE slug = 'overwatch-2'), 5, 'Gold', 800, ARRAY['Support', 'Healer'], ARRAY['Team Player Award'], true, NOW() - INTERVAL '15 days', NOW() - INTERVAL '2 hours'),
('00000000-0002-0000-0000-000000000002', '00000000-0002-0000-0000-000000000002', (SELECT id FROM games WHERE slug = 'league-of-legends'), 3, 'Silver', 400, ARRAY['Support', 'ADC'], ARRAY['First Win'], false, NOW() - INTERVAL '15 days', NOW() - INTERVAL '1 day'),
('00000000-0002-0000-0000-000000000003', '00000000-0002-0000-0000-000000000002', (SELECT id FROM games WHERE slug = 'valorant'), 3, 'Bronze', 200, ARRAY['Support', 'Sentinel'], ARRAY['Team Spirit'], false, NOW() - INTERVAL '15 days', NOW() - INTERVAL '3 days'),

-- TechNinjaAlex's games
('00000000-0003-0000-0000-000000000001', '00000000-0003-0000-0000-000000000003', (SELECT id FROM games WHERE slug = 'counter-strike-2'), 9, 'Global Elite', 4000, ARRAY['IGL', 'Support'], ARRAY['IGL Master', 'Strategic Mind'], true, NOW() - INTERVAL '45 days', NOW() - INTERVAL '30 minutes'),
('00000000-0003-0000-0000-000000000002', '00000000-0003-0000-0000-000000000003', (SELECT id FROM games WHERE slug = 'valorant'), 8, 'Immortal', 2200, ARRAY['IGL', 'Controller'], ARRAY['Immortal Rank', 'Team Leader'], false, NOW() - INTERVAL '45 days', NOW() - INTERVAL '1 hour'),
('00000000-0003-0000-0000-000000000003', '00000000-0003-0000-0000-000000000003', (SELECT id FROM games WHERE slug = 'rainbow-six-siege'), 8, 'Diamond', 1500, ARRAY['IGL', 'Support'], ARRAY['Diamond Rank', 'Tactical Genius'], false, NOW() - INTERVAL '45 days', NOW() - INTERVAL '2 hours'),

-- StreamerSarah's games
('00000000-0004-0000-0000-000000000001', '00000000-0004-0000-0000-000000000004', (SELECT id FROM games WHERE slug = 'valorant'), 6, 'Platinum', 1200, ARRAY['Duelist', 'Content'], ARRAY['Stream Highlights', 'Community Favorite'], true, NOW() - INTERVAL '60 days', NOW() - INTERVAL '15 minutes'),
('00000000-0004-0000-0000-000000000002', '00000000-0004-0000-0000-000000000004', (SELECT id FROM games WHERE slug = 'apex-legends'), 6, 'Platinum', 1000, ARRAY['Support', 'Content'], ARRAY['Viral Clip', 'Viewer Favorite'], false, NOW() - INTERVAL '60 days', NOW() - INTERVAL '1 hour'),
('00000000-0004-0000-0000-000000000003', '00000000-0004-0000-0000-000000000004', (SELECT id FROM games WHERE slug = 'fall-guys'), 8, 'Crown Rank', 800, ARRAY['Entertainment'], ARRAY['Crown Wins', 'Stream Star'], false, NOW() - INTERVAL '60 days', NOW() - INTERVAL '2 hours'),
('00000000-0004-0000-0000-000000000004', '00000000-0004-0000-0000-000000000004', (SELECT id FROM games WHERE slug = 'among-us'), 9, 'Expert', 600, ARRAY['Detective', 'Impostor'], ARRAY['Master Detective', 'Perfect Impostor'], false, NOW() - INTERVAL '60 days', NOW() - INTERVAL '3 hours'),

-- GrindMasterJake's games
('00000000-0005-0000-0000-000000000001', '00000000-0005-0000-0000-000000000005', (SELECT id FROM games WHERE slug = 'league-of-legends'), 8, 'Diamond', 3500, ARRAY['ADC', 'Mid'], ARRAY['Diamond Climb', 'Ranked Warrior'], true, NOW() - INTERVAL '20 days', NOW() - INTERVAL '1 hour'),
('00000000-0005-0000-0000-000000000002', '00000000-0005-0000-0000-000000000005', (SELECT id FROM games WHERE slug = 'valorant'), 8, 'Immortal', 2800, ARRAY['Duelist', 'Controller'], ARRAY['Immortal Rank', 'Consistent Performer'], false, NOW() - INTERVAL '20 days', NOW() - INTERVAL '2 hours'),
('00000000-0005-0000-0000-000000000003', '00000000-0005-0000-0000-000000000005', (SELECT id FROM games WHERE slug = 'rocket-league'), 9, 'Grand Champion', 2000, ARRAY['Striker', 'All-Around'], ARRAY['Grand Champion', 'Mechanical Master'], false, NOW() - INTERVAL '20 days', NOW() - INTERVAL '3 hours'),

-- WeekendWarriorChloe's games
('00000000-0006-0000-0000-000000000001', '00000000-0006-0000-0000-000000000006', (SELECT id FROM games WHERE slug = 'overwatch-2'), 6, 'Platinum', 600, ARRAY['Tank', 'Support'], ARRAY['Weekend Warrior', 'Team Player'], true, NOW() - INTERVAL '10 days', NOW() - INTERVAL '3 days'),
('00000000-0006-0000-0000-000000000002', '00000000-0006-0000-0000-000000000006', (SELECT id FROM games WHERE slug = 'apex-legends'), 4, 'Gold', 300, ARRAY['Support', 'Recon'], ARRAY['First Squad Win'], false, NOW() - INTERVAL '10 days', NOW() - INTERVAL '1 week'),
('00000000-0006-0000-0000-000000000003', '00000000-0006-0000-0000-000000000006', (SELECT id FROM games WHERE slug = 'minecraft'), 8, 'Master Builder', 1200, ARRAY['Builder', 'Designer'], ARRAY['Master Builder', 'Creative Genius'], false, NOW() - INTERVAL '10 days', NOW() - INTERVAL '2 days'),

-- VeteranTom's games
('00000000-0007-0000-0000-000000000001', '00000000-0007-0000-0000-000000000007', (SELECT id FROM games WHERE slug = 'counter-strike-2'), 9, 'Global Elite', 5000, ARRAY['IGL', 'AWPer', 'Mentor'], ARRAY['Veteran Player', 'Mentor Award', 'Tournament Winner'], true, NOW() - INTERVAL '90 days', NOW() - INTERVAL '45 minutes'),
('00000000-0007-0000-0000-000000000002', '00000000-0007-0000-0000-000000000007', (SELECT id FROM games WHERE slug = 'world-of-warcraft'), 9, 'Mythic Raider', 8000, ARRAY['Guild Master', 'Tank', 'Leader'], ARRAY['Mythic Clear', 'Guild Leader', 'Veteran Achievement'], false, NOW() - INTERVAL '90 days', NOW() - INTERVAL '1 day'),
('00000000-0007-0000-0000-000000000003', '00000000-0007-0000-0000-000000000007', (SELECT id FROM games WHERE slug = 'destiny-2'), 8, 'Flawless', 2500, ARRAY['Sherpa', 'PvP', 'Raid Leader'], ARRAY['Flawless Trials', 'Sherpa Badge'], false, NOW() - INTERVAL '90 days', NOW() - INTERVAL '2 days'),

-- RookieRyan's games
('00000000-0008-0000-0000-000000000001', '00000000-0008-0000-0000-000000000008', (SELECT id FROM games WHERE slug = 'valorant'), 3, 'Iron', 150, ARRAY['Learning', 'Duelist'], ARRAY['First Win', 'Improvement'], true, NOW() - INTERVAL '5 days', NOW() - INTERVAL '20 minutes'),
('00000000-0008-0000-0000-000000000002', '00000000-0008-0000-0000-000000000008', (SELECT id FROM games WHERE slug = 'apex-legends'), 3, 'Bronze', 100, ARRAY['Learning', 'Support'], ARRAY['First Kill'], false, NOW() - INTERVAL '5 days', NOW() - INTERVAL '1 day'),
('00000000-0008-0000-0000-000000000003', '00000000-0008-0000-0000-000000000008', (SELECT id FROM games WHERE slug = 'rocket-league'), 3, 'Bronze', 80, ARRAY['Learning', 'Goalkeeper'], ARRAY['First Goal'], false, NOW() - INTERVAL '5 days', NOW() - INTERVAL '2 days'),

-- NightOwlNina's games
('00000000-0009-0000-0000-000000000001', '00000000-0009-0000-0000-000000000009', (SELECT id FROM games WHERE slug = 'league-of-legends'), 8, 'Diamond', 2800, ARRAY['Support', 'Mid'], ARRAY['Night Shift Champion', 'Diamond Rank'], true, NOW() - INTERVAL '25 days', NOW() - INTERVAL '6 hours'),
('00000000-0009-0000-0000-000000000002', '00000000-0009-0000-0000-000000000009', (SELECT id FROM games WHERE slug = 'world-of-warcraft'), 6, 'Heroic Raider', 1500, ARRAY['Healer', 'DPS'], ARRAY['Night Raid Leader'], false, NOW() - INTERVAL '25 days', NOW() - INTERVAL '8 hours'),
('00000000-0009-0000-0000-000000000003', '00000000-0009-0000-0000-000000000009', (SELECT id FROM games WHERE slug = 'destiny-2'), 6, 'Legend', 1200, ARRAY['PvE', 'Nightfall'], ARRAY['Night Guardian'], false, NOW() - INTERVAL '25 days', NOW() - INTERVAL '10 hours'),

-- CompetitiveCarter's games
('00000000-0010-0000-0000-000000000001', '00000000-0010-0000-0000-000000000010', (SELECT id FROM games WHERE slug = 'counter-strike-2'), 9, 'Global Elite', 4500, ARRAY['IGL', 'AWPer'], ARRAY['Tournament Champion', 'Pro League'], true, NOW() - INTERVAL '75 days', NOW() - INTERVAL '2 hours'),
('00000000-0010-0000-0000-000000000002', '00000000-0010-0000-0000-000000000010', (SELECT id FROM games WHERE slug = 'valorant'), 9, 'Radiant', 3000, ARRAY['IGL', 'Duelist'], ARRAY['Radiant Rank', 'Tournament Winner'], false, NOW() - INTERVAL '75 days', NOW() - INTERVAL '3 hours'),
('00000000-0010-0000-0000-000000000003', '00000000-0010-0000-0000-000000000010', (SELECT id FROM games WHERE slug = 'rainbow-six-siege'), 8, 'Champion', 2000, ARRAY['IGL', 'Entry'], ARRAY['Champion Rank', 'Pro Circuit'], false, NOW() - INTERVAL '75 days', NOW() - INTERVAL '4 hours'),

-- Continue with remaining demo users...
-- FriendlyFiona's games
('00000000-0011-0000-0000-000000000001', '00000000-0011-0000-0000-000000000011', (SELECT id FROM games WHERE slug = 'among-us'), 8, 'Expert Detective', 1000, ARRAY['Social', 'Detective'], ARRAY['Community Favorite', 'Friend Maker'], true, NOW() - INTERVAL '40 days', NOW() - INTERVAL '4 hours'),
('00000000-0011-0000-0000-000000000002', '00000000-0011-0000-0000-000000000011', (SELECT id FROM games WHERE slug = 'fall-guys'), 6, 'Gold Crown', 600, ARRAY['Team Player', 'Fun'], ARRAY['Team Spirit Award'], false, NOW() - INTERVAL '40 days', NOW() - INTERVAL '6 hours'),
('00000000-0011-0000-0000-000000000003', '00000000-0011-0000-0000-000000000011', (SELECT id FROM games WHERE slug = 'overwatch-2'), 6, 'Platinum', 800, ARRAY['Support', 'Tank'], ARRAY['Teamwork Champion'], false, NOW() - INTERVAL '40 days', NOW() - INTERVAL '8 hours'),
('00000000-0011-0000-0000-000000000004', '00000000-0011-0000-0000-000000000011', (SELECT id FROM games WHERE slug = 'minecraft'), 9, 'Master Builder', 2000, ARRAY['Builder', 'Community'], ARRAY['Community Builder', 'Master Architect'], false, NOW() - INTERVAL '40 days', NOW() - INTERVAL '1 day'),

-- StrategySteve's games
('00000000-0012-0000-0000-000000000001', '00000000-0012-0000-0000-000000000012', (SELECT id FROM games WHERE slug = 'rainbow-six-siege'), 9, 'Champion', 3500, ARRAY['IGL', 'Support', 'Analyst'], ARRAY['Strategic Mastermind', 'Champion Rank'], true, NOW() - INTERVAL '35 days', NOW() - INTERVAL '1 hour'),
('00000000-0012-0000-0000-000000000002', '00000000-0012-0000-0000-000000000012', (SELECT id FROM games WHERE slug = 'counter-strike-2'), 8, 'Global Elite', 2800, ARRAY['IGL', 'Support'], ARRAY['Tactical Genius', 'Global Elite'], false, NOW() - INTERVAL '35 days', NOW() - INTERVAL '2 hours'),
('00000000-0012-0000-0000-000000000003', '00000000-0012-0000-0000-000000000012', (SELECT id FROM games WHERE slug = 'valorant'), 8, 'Immortal', 2200, ARRAY['IGL', 'Controller'], ARRAY['Strategy Master', 'Immortal Rank'], false, NOW() - INTERVAL '35 days', NOW() - INTERVAL '3 hours'),

-- SpeedySpencer's games
('00000000-0013-0000-0000-000000000001', '00000000-0013-0000-0000-000000000013', (SELECT id FROM games WHERE slug = 'apex-legends'), 8, 'Master', 2000, ARRAY['Assault', 'Fragger'], ARRAY['Speed Demon', 'Master Rank'], true, NOW() - INTERVAL '18 days', NOW() - INTERVAL '30 minutes'),
('00000000-0013-0000-0000-000000000002', '00000000-0013-0000-0000-000000000013', (SELECT id FROM games WHERE slug = 'rocket-league'), 9, 'Grand Champion', 2500, ARRAY['Striker', 'Aerial'], ARRAY['Grand Champion', 'Aerial Master'], false, NOW() - INTERVAL '18 days', NOW() - INTERVAL '1 hour'),
('00000000-0013-0000-0000-000000000003', '00000000-0013-0000-0000-000000000013', (SELECT id FROM games WHERE slug = 'valorant'), 6, 'Platinum', 1000, ARRAY['Duelist', 'Entry'], ARRAY['Speed Runner'], false, NOW() - INTERVAL '18 days', NOW() - INTERVAL '2 hours'),

-- PatientPaula's games
('00000000-0014-0000-0000-000000000001', '00000000-0014-0000-0000-000000000014', (SELECT id FROM games WHERE slug = 'league-of-legends'), 6, 'Gold', 1200, ARRAY['Support', 'Jungle'], ARRAY['Positive Player', 'Team Builder'], true, NOW() - INTERVAL '28 days', NOW() - INTERVAL '2 hours'),
('00000000-0014-0000-0000-000000000002', '00000000-0014-0000-0000-000000000014', (SELECT id FROM games WHERE slug = 'overwatch-2'), 8, 'Diamond', 1800, ARRAY['Support', 'Tank'], ARRAY['Diamond Support', 'Patience Award'], false, NOW() - INTERVAL '28 days', NOW() - INTERVAL '4 hours'),
('00000000-0014-0000-0000-000000000003', '00000000-0014-0000-0000-000000000014', (SELECT id FROM games WHERE slug = 'world-of-warcraft'), 8, 'Mythic Raider', 2500, ARRAY['Healer', 'Support'], ARRAY['Mythic Healer', 'Guild Pillar'], false, NOW() - INTERVAL '28 days', NOW() - INTERVAL '6 hours'),

-- CreativeCarlos's games
('00000000-0015-0000-0000-000000000001', '00000000-0015-0000-0000-000000000015', (SELECT id FROM games WHERE slug = 'minecraft'), 9, 'Master Architect', 3000, ARRAY['Builder', 'Redstone', 'Designer'], ARRAY['Master Architect', 'Innovation Award'], true, NOW() - INTERVAL '22 days', NOW() - INTERVAL '3 hours'),
('00000000-0015-0000-0000-000000000002', '00000000-0015-0000-0000-000000000015', (SELECT id FROM games WHERE slug = 'valorant'), 6, 'Platinum', 800, ARRAY['Controller', 'Creative'], ARRAY['Creative Plays'], false, NOW() - INTERVAL '22 days', NOW() - INTERVAL '5 hours'),
('00000000-0015-0000-0000-000000000003', '00000000-0015-0000-0000-000000000015', (SELECT id FROM games WHERE slug = 'among-us'), 8, 'Master Detective', 600, ARRAY['Detective', 'Creative'], ARRAY['Creative Solutions'], false, NOW() - INTERVAL '22 days', NOW() - INTERVAL '7 hours'),

-- ReliableRachel's games
('00000000-0016-0000-0000-000000000001', '00000000-0016-0000-0000-000000000016', (SELECT id FROM games WHERE slug = 'counter-strike-2'), 8, 'Global Elite', 2800, ARRAY['Support', 'Rifler'], ARRAY['Reliability Award', 'Global Elite'], true, NOW() - INTERVAL '50 days', NOW() - INTERVAL '1 day'),
('00000000-0016-0000-0000-000000000002', '00000000-0016-0000-0000-000000000016', (SELECT id FROM games WHERE slug = 'valorant'), 8, 'Immortal', 2200, ARRAY['Sentinel', 'Support'], ARRAY['Consistent Performer', 'Immortal Rank'], false, NOW() - INTERVAL '50 days', NOW() - INTERVAL '2 days'),
('00000000-0016-0000-0000-000000000003', '00000000-0016-0000-0000-000000000016', (SELECT id FROM games WHERE slug = 'destiny-2'), 6, 'Legend', 1500, ARRAY['PvE', 'Support'], ARRAY['Reliable Guardian'], false, NOW() - INTERVAL '50 days', NOW() - INTERVAL '3 days'),

-- EnergeticEthan's games
('00000000-0017-0000-0000-000000000001', '00000000-0017-0000-0000-000000000017', (SELECT id FROM games WHERE slug = 'rocket-league'), 8, 'Champion', 1800, ARRAY['Striker', 'Hype'], ARRAY['Champion Rank', 'Team Motivator'], true, NOW() - INTERVAL '12 days', NOW() - INTERVAL '45 minutes'),
('00000000-0017-0000-0000-000000000002', '00000000-0017-0000-0000-000000000017', (SELECT id FROM games WHERE slug = 'fall-guys'), 9, 'Crown Master', 1200, ARRAY['Entertainment', 'Hype'], ARRAY['Crown Master', 'Hype King'], false, NOW() - INTERVAL '12 days', NOW() - INTERVAL '2 hours'),
('00000000-0017-0000-0000-000000000003', '00000000-0017-0000-0000-000000000017', (SELECT id FROM games WHERE slug = 'apex-legends'), 6, 'Platinum', 800, ARRAY['Support', 'Motivator'], ARRAY['Team Spirit'], false, NOW() - INTERVAL '12 days', NOW() - INTERVAL '4 hours'),

-- AnalyticalAnna's games
('00000000-0018-0000-0000-000000000001', '00000000-0018-0000-0000-000000000018', (SELECT id FROM games WHERE slug = 'league-of-legends'), 8, 'Diamond', 2500, ARRAY['Mid', 'Analyst'], ARRAY['Diamond Analyst', 'Data Master'], true, NOW() - INTERVAL '33 days', NOW() - INTERVAL '2 hours'),
('00000000-0018-0000-0000-000000000002', '00000000-0018-0000-0000-000000000018', (SELECT id FROM games WHERE slug = 'counter-strike-2'), 6, 'Supreme', 1500, ARRAY['Support', 'Analyst'], ARRAY['Statistical Excellence'], false, NOW() - INTERVAL '33 days', NOW() - INTERVAL '4 hours'),
('00000000-0018-0000-0000-000000000003', '00000000-0018-0000-0000-000000000018', (SELECT id FROM games WHERE slug = 'overwatch-2'), 8, 'Master', 2000, ARRAY['Support', 'Analyst'], ARRAY['Master Rank', 'Performance Analyst'], false, NOW() - INTERVAL '33 days', NOW() - INTERVAL '6 hours'),

-- AdaptableAdam's games
('00000000-0019-0000-0000-000000000001', '00000000-0019-0000-0000-000000000019', (SELECT id FROM games WHERE slug = 'valorant'), 8, 'Immortal', 2200, ARRAY['Flex', 'All Roles'], ARRAY['Flex Player', 'Immortal Rank'], true, NOW() - INTERVAL '27 days', NOW() - INTERVAL '1 hour'),
('00000000-0019-0000-0000-000000000002', '00000000-0019-0000-0000-000000000019', (SELECT id FROM games WHERE slug = 'overwatch-2'), 8, 'Master', 1800, ARRAY['Flex', 'All Roles'], ARRAY['Master Flex', 'Role Adaptation'], false, NOW() - INTERVAL '27 days', NOW() - INTERVAL '3 hours'),
('00000000-0019-0000-0000-000000000003', '00000000-0019-0000-0000-000000000019', (SELECT id FROM games WHERE slug = 'league-of-legends'), 6, 'Platinum', 1200, ARRAY['Flex', 'Fill'], ARRAY['Team First Player'], false, NOW() - INTERVAL '27 days', NOW() - INTERVAL '5 hours'),

-- DedicatedDiana's games
('00000000-0020-0000-0000-000000000001', '00000000-0020-0000-0000-000000000020', (SELECT id FROM games WHERE slug = 'counter-strike-2'), 9, 'Global Elite', 4000, ARRAY['Entry', 'Support'], ARRAY['Dedication Award', 'Global Elite'], true, NOW() - INTERVAL '65 days', NOW() - INTERVAL '30 minutes'),
('00000000-0020-0000-0000-000000000002', '00000000-0020-0000-0000-000000000020', (SELECT id FROM games WHERE slug = 'valorant'), 8, 'Immortal', 2800, ARRAY['Duelist', 'Sentinel'], ARRAY['Immortal Rank', 'Commitment Champion'], false, NOW() - INTERVAL '65 days', NOW() - INTERVAL '2 hours'),
('00000000-0020-0000-0000-000000000003', '00000000-0020-0000-0000-000000000020', (SELECT id FROM games WHERE slug = 'rainbow-six-siege'), 8, 'Diamond', 2000, ARRAY['Entry', 'Support'], ARRAY['Diamond Rank', 'Long-term Player'], false, NOW() - INTERVAL '65 days', NOW() - INTERVAL '4 hours');

-- Grant necessary permissions
GRANT SELECT ON player_games TO anon;
GRANT SELECT ON player_games TO authenticated;
