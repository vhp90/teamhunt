-- Demo Teams Migration for TeamHunt
-- Creates 15 realistic teams across different games with diverse requirements and compositions
-- These teams will be visible to all users and can be joined

-- Clear existing demo teams if any
DELETE FROM team_members WHERE team_id IN (
  SELECT id FROM teams WHERE name LIKE '%Demo%' OR description LIKE '%demo team%'
);
DELETE FROM teams WHERE name LIKE '%Demo%' OR description LIKE '%demo team%';

-- Insert 15 comprehensive demo teams
INSERT INTO teams (
  id,
  name,
  description,
  game_id,
  owner_id,
  max_members,
  current_members,
  skill_level_min,
  skill_level_max,
  required_roles,
  tags,
  is_recruiting,
  created_at,
  updated_at
) VALUES
-- 1. Valorant Competitive Team
(
  '00000000-0001-0000-0000-000000000001',
  'Radiant Reapers',
  'Elite Valorant team looking for dedicated players to compete in tournaments and climb to Radiant rank. We practice daily and participate in weekly scrimmages. Serious commitment required.',
  (SELECT id FROM games WHERE slug = 'valorant'),
  '00000000-0001-0000-0000-000000000001', -- ProGamerMike
  5,
  3,
  8, -- Diamond level minimum
  10, -- Radiant level maximum
  ARRAY['Duelist', 'Controller', 'Initiator', 'Sentinel'],
  ARRAY['Competitive', 'Tournament', 'Radiant', 'Daily Practice'],
  true,
  NOW() - INTERVAL '45 days',
  NOW() - INTERVAL '2 days'
),
-- 2. Counter-Strike 2 Team
(
  '00000000-0002-0000-0000-000000000002',
  'Tactical Titans',
  'Strategic CS2 team focused on tactical gameplay and team coordination. We analyze demos, practice set strategies, and compete in leagues. Looking for IGL and support players.',
  'Counter-Strike 2',
  5,
  4,
  '{"min_rank": "Global Elite", "min_hours": 1000, "voice_chat": true, "role": "IGL or Support"}',
  ARRAY['Strategic', 'Tactical', 'League Play', 'Demo Analysis'],
  true,
  '00000000-0003-0000-0000-000000000003', -- TechNinjaAlex
  NOW() - INTERVAL '60 days',
  NOW() - INTERVAL '1 day'
),
-- 3. Casual Overwatch 2 Team
(
  '00000000-0003-0000-0000-000000000003',
  'Weekend Warriors',
  'Chill Overwatch 2 team for weekend gaming sessions. We focus on having fun while still trying to improve. Perfect for players who work during the week but want competitive weekend play.',
  'Overwatch 2',
  6,
  4,
  '{"min_rank": "Gold", "availability": "Weekends", "attitude": "Positive and fun-focused"}',
  ARRAY['Casual', 'Weekend', 'Fun', 'Positive'],
  true,
  '00000000-0006-0000-0000-000000000006', -- WeekendWarriorChloe
  NOW() - INTERVAL '30 days',
  NOW() - INTERVAL '3 days'
),
-- 4. League of Legends Ranked Team
(
  '00000000-0004-0000-0000-000000000004',
  'Rift Dominators',
  'Serious League of Legends team aiming for Diamond+ rank. We focus on macro gameplay, objective control, and team fighting. Looking for dedicated players who want to climb together.',
  'League of Legends',
  5,
  3,
  '{"min_rank": "Platinum", "min_hours": 800, "voice_chat": true, "role_flexibility": true}',
  ARRAY['Ranked', 'Diamond Goal', 'Macro Play', 'Team Fighting'],
  true,
  '00000000-0005-0000-0000-000000000005', -- GrindMasterJake
  NOW() - INTERVAL '25 days',
  NOW() - INTERVAL '1 hour'
),
-- 5. Rocket League Team
(
  '00000000-0005-0000-0000-000000000005',
  'Boost Bandits',
  'High-energy Rocket League team competing in tournaments and ranked 3v3. We practice aerial shots, rotation, and team plays. Looking for players who love fast-paced action.',
  'Rocket League',
  3,
  2,
  '{"min_rank": "Champion", "mechanics": "Advanced aerials", "voice_chat": true}',
  ARRAY['Tournament', 'Fast-paced', 'Aerials', 'Rotation'],
  true,
  '00000000-0013-0000-0000-000000000013', -- SpeedySpencer
  NOW() - INTERVAL '20 days',
  NOW() - INTERVAL '4 hours'
),
-- 6. Apex Legends Squad
(
  '00000000-0006-0000-0000-000000000006',
  'Apex Predators',
  'Elite Apex Legends squad pushing for Predator rank. We focus on positioning, third-partying, and endgame rotations. Need players with excellent game sense and communication.',
  'Apex Legends',
  3,
  2,
  '{"min_rank": "Master", "min_kd": 2.0, "voice_chat": true, "legends": "Meta legends preferred"}',
  ARRAY['Predator Push', 'Positioning', 'Endgame', 'Meta'],
  true,
  '00000000-0001-0000-0000-000000000001', -- ProGamerMike
  NOW() - INTERVAL '35 days',
  NOW() - INTERVAL '6 hours'
),
-- 7. Rainbow Six Siege Team
(
  '00000000-0007-0000-0000-000000000007',
  'Siege Specialists',
  'Tactical Rainbow Six Siege team focused on map knowledge and operator synergy. We study pro league strategies and practice site executions. Looking for strategic minded players.',
  'Rainbow Six Siege',
  5,
  3,
  '{"min_rank": "Platinum", "map_knowledge": "Advanced", "operators": "Flexible", "voice_chat": true}',
  ARRAY['Tactical', 'Pro League', 'Map Knowledge', 'Operator Synergy'],
  true,
  '00000000-0012-0000-0000-000000000012', -- StrategySteve
  NOW() - INTERVAL '40 days',
  NOW() - INTERVAL '2 hours'
),
-- 8. World of Warcraft Guild
(
  '00000000-0008-0000-0000-000000000008',
  'Mythic Raiders',
  'Hardcore WoW guild focused on mythic raiding and high-level mythic+ dungeons. We raid 3 nights per week and expect high attendance and performance. Experienced players only.',
  'World of Warcraft',
  20,
  12,
  '{"min_ilvl": 450, "raid_experience": "AOTC minimum", "attendance": "80%+", "voice_chat": true}',
  ARRAY['Mythic Raiding', 'Mythic+', 'Hardcore', 'High Performance'],
  true,
  '00000000-0007-0000-0000-000000000007', -- VeteranTom
  NOW() - INTERVAL '90 days',
  NOW() - INTERVAL '1 day'
),
-- 9. Destiny 2 Clan
(
  '00000000-0009-0000-0000-000000000009',
  'Guardian Angels',
  'Active Destiny 2 clan for raids, nightfalls, and PvP activities. We help each other with quests and enjoy both PvE and PvP content. Welcoming to players of all skill levels.',
  'Destiny 2',
  100,
  25,
  '{"activity": "All content", "helping_attitude": true, "voice_chat": "Optional"}',
  ARRAY['Raids', 'Nightfalls', 'PvP', 'Helpful Community'],
  true,
  '00000000-0009-0000-0000-000000000009', -- NightOwlNina
  NOW() - INTERVAL '75 days',
  NOW() - INTERVAL '5 hours'
),
-- 10. Minecraft Creative Team
(
  '00000000-0010-0000-0000-000000000010',
  'Block Builders',
  'Creative Minecraft team working on massive building projects and redstone contraptions. We collaborate on city builds, pixel art, and technical projects. All skill levels welcome.',
  'Minecraft',
  10,
  6,
  '{"creativity": "High", "collaboration": true, "projects": "Long-term builds"}',
  ARRAY['Creative', 'Building', 'Redstone', 'Collaboration'],
  true,
  '00000000-0015-0000-0000-000000000015', -- CreativeCarlos
  NOW() - INTERVAL '50 days',
  NOW() - INTERVAL '8 hours'
),
-- 11. Among Us Social Group
(
  '00000000-0011-0000-0000-000000000011',
  'Sus Squad',
  'Fun Among Us group for regular game nights and social gaming. We focus on having laughs and building friendships. Perfect for casual gamers who want a social gaming experience.',
  'Among Us',
  10,
  7,
  '{"attitude": "Fun and social", "toxicity": "Zero tolerance", "voice_chat": "Encouraged"}',
  ARRAY['Social', 'Fun', 'Game Nights', 'Friendship'],
  true,
  '00000000-0011-0000-0000-000000000011', -- FriendlyFiona
  NOW() - INTERVAL '15 days',
  NOW() - INTERVAL '12 hours'
),
-- 12. Fall Guys Party Team
(
  '00000000-0012-0000-0000-000000000012',
  'Jelly Bean Jumpers',
  'Energetic Fall Guys team for squad shows and custom games. We love the chaos and celebrate every victory together. High energy and positive vibes only!',
  'Fall Guys',
  4,
  3,
  '{"energy": "High", "attitude": "Positive", "custom_games": "Yes"}',
  ARRAY['Squad Shows', 'Custom Games', 'High Energy', 'Positive'],
  true,
  '00000000-0017-0000-0000-000000000017', -- EnergeticEthan
  NOW() - INTERVAL '10 days',
  NOW() - INTERVAL '3 hours'
),
-- 13. Multi-Game Competitive Team
(
  '00000000-0013-0000-0000-000000000013',
  'Elite Esports',
  'Multi-game competitive team with divisions in Valorant, CS2, and League of Legends. We compete in multiple tournaments and leagues. Looking for tournament-ready players.',
  'Valorant',
  15,
  8,
  '{"tournament_experience": true, "multiple_games": "Preferred", "commitment": "High"}',
  ARRAY['Multi-Game', 'Tournament', 'Elite', 'Professional'],
  true,
  '00000000-0010-0000-0000-000000000010', -- CompetitiveCarter
  NOW() - INTERVAL '80 days',
  NOW() - INTERVAL '30 minutes'
),
-- 14. Beginner Friendly Team
(
  '00000000-0014-0000-0000-000000000014',
  'Rookie Rangers',
  'Beginner-friendly team for new players learning competitive gaming. We provide coaching, practice sessions, and a supportive environment for skill development.',
  'Valorant',
  8,
  5,
  '{"skill_level": "Beginner to Intermediate", "coaching": "Provided", "patience": "Required"}',
  ARRAY['Beginner Friendly', 'Coaching', 'Learning', 'Supportive'],
  true,
  '00000000-0007-0000-0000-000000000007', -- VeteranTom (mentor)
  NOW() - INTERVAL '20 days',
  NOW() - INTERVAL '1 hour'
),
-- 15. Night Gaming Team
(
  '00000000-0015-0000-0000-000000000015',
  'Midnight Marauders',
  'Late night gaming team for players with unconventional schedules. We play during night hours and early morning. Perfect for night shift workers and insomniacs.',
  'League of Legends',
  6,
  4,
  '{"schedule": "Late night (11 PM - 6 AM EST)", "flexibility": "High", "understanding": "Schedule constraints"}',
  ARRAY['Night Gaming', 'Flexible Schedule', 'Late Hours', 'Understanding'],
  true,
  '00000000-0009-0000-0000-000000000009', -- NightOwlNina
  NOW() - INTERVAL '25 days',
  NOW() - INTERVAL '2 hours'
);

-- Insert team members for the demo teams
INSERT INTO team_members (
  id,
  team_id,
  profile_id,
  role,
  joined_at,
  is_leader
) VALUES
-- Radiant Reapers members
('member-0001-0000-0000-000000000001', '00000000-0001-0000-0000-000000000001', '00000000-0001-0000-0000-000000000001', 'Duelist', NOW() - INTERVAL '45 days', true),
('member-0002-0000-0000-000000000002', '00000000-0001-0000-0000-000000000001', '00000000-0003-0000-0000-000000000003', 'IGL', NOW() - INTERVAL '40 days', false),
('member-0003-0000-0000-000000000003', '00000000-0001-0000-0000-000000000001', '00000000-0020-0000-0000-000000000020', 'Support', NOW() - INTERVAL '35 days', false),

-- Tactical Titans members
('member-0004-0000-0000-000000000004', '00000000-0002-0000-0000-000000000002', '00000000-0003-0000-0000-000000000003', 'IGL', NOW() - INTERVAL '60 days', true),
('member-0005-0000-0000-000000000005', '00000000-0002-0000-0000-000000000002', '00000000-0007-0000-0000-000000000007', 'AWPer', NOW() - INTERVAL '55 days', false),
('member-0006-0000-0000-000000000006', '00000000-0002-0000-0000-000000000002', '00000000-0012-0000-0000-000000000012', 'Support', NOW() - INTERVAL '50 days', false),
('member-0007-0000-0000-000000000007', '00000000-0002-0000-0000-000000000002', '00000000-0016-0000-0000-000000000016', 'Entry Fragger', NOW() - INTERVAL '45 days', false),

-- Weekend Warriors members
('member-0008-0000-0000-000000000008', '00000000-0003-0000-0000-000000000003', '00000000-0006-0000-0000-000000000006', 'Tank', NOW() - INTERVAL '30 days', true),
('member-0009-0000-0000-000000000009', '00000000-0003-0000-0000-000000000003', '00000000-0002-0000-0000-000000000002', 'Support', NOW() - INTERVAL '25 days', false),
('member-0010-0000-0000-000000000010', '00000000-0003-0000-0000-000000000003', '00000000-0014-0000-0000-000000000014', 'Support', NOW() - INTERVAL '20 days', false),
('member-0011-0000-0000-000000000011', '00000000-0003-0000-0000-000000000003', '00000000-0019-0000-0000-000000000019', 'DPS', NOW() - INTERVAL '15 days', false),

-- Rift Dominators members
('member-0012-0000-0000-000000000012', '00000000-0004-0000-0000-000000000004', '00000000-0005-0000-0000-000000000005', 'ADC', NOW() - INTERVAL '25 days', true),
('member-0013-0000-0000-000000000013', '00000000-0004-0000-0000-000000000004', '00000000-0018-0000-0000-000000000018', 'Mid', NOW() - INTERVAL '20 days', false),
('member-0014-0000-0000-000000000014', '00000000-0004-0000-0000-000000000004', '00000000-0009-0000-0000-000000000009', 'Support', NOW() - INTERVAL '18 days', false),

-- Boost Bandits members
('member-0015-0000-0000-000000000015', '00000000-0005-0000-0000-000000000005', '00000000-0013-0000-0000-000000000013', 'Striker', NOW() - INTERVAL '20 days', true),
('member-0016-0000-0000-000000000016', '00000000-0005-0000-0000-000000000005', '00000000-0017-0000-0000-000000000017', 'Goalkeeper', NOW() - INTERVAL '15 days', false),

-- Continue with more team members for other teams...
-- Apex Predators members
('member-0017-0000-0000-000000000017', '00000000-0006-0000-0000-000000000006', '00000000-0001-0000-0000-000000000001', 'IGL', NOW() - INTERVAL '35 days', true),
('member-0018-0000-0000-000000000018', '00000000-0006-0000-0000-000000000006', '00000000-0013-0000-0000-000000000013', 'Fragger', NOW() - INTERVAL '30 days', false),

-- Siege Specialists members
('member-0019-0000-0000-000000000019', '00000000-0007-0000-0000-000000000007', '00000000-0012-0000-0000-000000000012', 'IGL', NOW() - INTERVAL '40 days', true),
('member-0020-0000-0000-000000000020', '00000000-0007-0000-0000-000000000007', '00000000-0003-0000-0000-000000000003', 'Support', NOW() - INTERVAL '35 days', false),
('member-0021-0000-0000-000000000021', '00000000-0007-0000-0000-000000000007', '00000000-0010-0000-0000-000000000010', 'Entry', NOW() - INTERVAL '30 days', false),

-- Mythic Raiders members (WoW Guild)
('member-0022-0000-0000-000000000022', '00000000-0008-0000-0000-000000000008', '00000000-0007-0000-0000-000000000007', 'Guild Master', NOW() - INTERVAL '90 days', true),
('member-0023-0000-0000-000000000023', '00000000-0008-0000-0000-000000000008', '00000000-0014-0000-0000-000000000014', 'Healer', NOW() - INTERVAL '85 days', false),
('member-0024-0000-0000-000000000024', '00000000-0008-0000-0000-000000000008', '00000000-0016-0000-0000-000000000016', 'Tank', NOW() - INTERVAL '80 days', false),
('member-0025-0000-0000-000000000025', '00000000-0008-0000-0000-000000000008', '00000000-0018-0000-0000-000000000018', 'DPS', NOW() - INTERVAL '75 days', false),

-- Guardian Angels members (Destiny 2)
('member-0026-0000-0000-000000000026', '00000000-0009-0000-0000-000000000009', '00000000-0009-0000-0000-000000000009', 'Clan Leader', NOW() - INTERVAL '75 days', true),
('member-0027-0000-0000-000000000027', '00000000-0009-0000-0000-000000000009', '00000000-0007-0000-0000-000000000007', 'Sherpa', NOW() - INTERVAL '70 days', false),
('member-0028-0000-0000-000000000028', '00000000-0009-0000-0000-000000000009', '00000000-0016-0000-0000-000000000016', 'Raider', NOW() - INTERVAL '65 days', false),

-- Block Builders members (Minecraft)
('member-0029-0000-0000-000000000029', '00000000-0010-0000-0000-000000000010', '00000000-0015-0000-0000-000000000015', 'Lead Builder', NOW() - INTERVAL '50 days', true),
('member-0030-0000-0000-000000000030', '00000000-0010-0000-0000-000000000010', '00000000-0011-0000-0000-000000000011', 'Designer', NOW() - INTERVAL '45 days', false),
('member-0031-0000-0000-000000000031', '00000000-0010-0000-0000-000000000010', '00000000-0008-0000-0000-000000000008', 'Redstone Engineer', NOW() - INTERVAL '40 days', false),

-- Sus Squad members (Among Us)
('member-0032-0000-0000-000000000032', '00000000-0011-0000-0000-000000000011', '00000000-0011-0000-0000-000000000011', 'Host', NOW() - INTERVAL '15 days', true),
('member-0033-0000-0000-000000000033', '00000000-0011-0000-0000-000000000011', '00000000-0004-0000-0000-000000000004', 'Entertainer', NOW() - INTERVAL '12 days', false),
('member-0034-0000-0000-000000000034', '00000000-0011-0000-0000-000000000011', '00000000-0017-0000-0000-000000000017', 'Hype Man', NOW() - INTERVAL '10 days', false),

-- Jelly Bean Jumpers members (Fall Guys)
('member-0035-0000-0000-000000000035', '00000000-0012-0000-0000-000000000012', '00000000-0017-0000-0000-000000000017', 'Squad Leader', NOW() - INTERVAL '10 days', true),
('member-0036-0000-0000-000000000036', '00000000-0012-0000-0000-000000000012', '00000000-0011-0000-0000-000000000011', 'Cheerleader', NOW() - INTERVAL '8 days', false),
('member-0037-0000-0000-000000000037', '00000000-0012-0000-0000-000000000012', '00000000-0004-0000-0000-000000000004', 'Content Creator', NOW() - INTERVAL '6 days', false),

-- Elite Esports members
('member-0038-0000-0000-000000000038', '00000000-0013-0000-0000-000000000013', '00000000-0010-0000-0000-000000000010', 'Team Captain', NOW() - INTERVAL '80 days', true),
('member-0039-0000-0000-000000000039', '00000000-0013-0000-0000-000000000013', '00000000-0001-0000-0000-000000000001', 'Valorant IGL', NOW() - INTERVAL '75 days', false),
('member-0040-0000-0000-000000000040', '00000000-0013-0000-0000-000000000013', '00000000-0003-0000-0000-000000000003', 'CS2 IGL', NOW() - INTERVAL '70 days', false),

-- Rookie Rangers members
('member-0041-0000-0000-000000000041', '00000000-0014-0000-0000-000000000014', '00000000-0007-0000-0000-000000000007', 'Coach', NOW() - INTERVAL '20 days', true),
('member-0042-0000-0000-000000000042', '00000000-0014-0000-0000-000000000014', '00000000-0008-0000-0000-000000000008', 'Student', NOW() - INTERVAL '18 days', false),
('member-0043-0000-0000-000000000043', '00000000-0014-0000-0000-000000000014', '00000000-0002-0000-0000-000000000002', 'Mentor', NOW() - INTERVAL '15 days', false),

-- Midnight Marauders members
('member-0044-0000-0000-000000000044', '00000000-0015-0000-0000-000000000015', '00000000-0009-0000-0000-000000000009', 'Night Captain', NOW() - INTERVAL '25 days', true),
('member-0045-0000-0000-000000000045', '00000000-0015-0000-0000-000000000015', '00000000-0018-0000-0000-000000000018', 'Analyst', NOW() - INTERVAL '20 days', false),
('member-0046-0000-0000-000000000046', '00000000-0015-0000-0000-000000000015', '00000000-0014-0000-0000-000000000014', 'Support', NOW() - INTERVAL '18 days', false);

-- Grant necessary permissions
GRANT SELECT ON teams TO anon;
GRANT SELECT ON teams TO authenticated;
GRANT SELECT ON team_members TO anon;
GRANT SELECT ON team_members TO authenticated;