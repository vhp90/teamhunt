-- Demo Teams Migration for TeamHunt (Corrected)
-- Creates realistic demo teams with proper schema alignment

-- Clear existing demo teams
DELETE FROM teams WHERE owner_id IN (SELECT id FROM profiles WHERE email LIKE '%@demo.teamhunt.com');

-- Insert demo teams with correct schema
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
  'Elite Valorant team looking for dedicated players to compete in tournaments and climb to Radiant rank. We practice daily and participate in weekly scrimmages.',
  (SELECT id FROM games WHERE slug = 'valorant'),
  '00000000-0001-0000-0000-000000000001', -- ProGamerMike
  5,
  2,
  8, -- Diamond minimum
  10, -- Radiant maximum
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
  'Strategic CS2 team focused on teamwork and tactical gameplay. We analyze demos together and practice set strategies.',
  (SELECT id FROM games WHERE slug = 'counter-strike-2'),
  '00000000-0003-0000-0000-000000000003', -- TechNinjaAlex
  5,
  3,
  7, -- LEM minimum
  10, -- Global Elite maximum
  ARRAY['IGL', 'AWPer', 'Entry Fragger', 'Support'],
  ARRAY['Strategic', 'Tactical', 'Demo Review', 'Team Play'],
  true,
  NOW() - INTERVAL '30 days',
  NOW() - INTERVAL '1 day'
),
-- 3. Overwatch 2 Casual Team
(
  '00000000-0003-0000-0000-000000000003',
  'Weekend Warriors',
  'Casual Overwatch 2 team for weekend gaming sessions. We focus on having fun while improving together. All skill levels welcome!',
  (SELECT id FROM games WHERE slug = 'overwatch-2'),
  '00000000-0002-0000-0000-000000000002', -- EmmaSupportMain
  6,
  4,
  3, -- Gold minimum
  8, -- Master maximum
  ARRAY['Tank', 'DPS', 'Support'],
  ARRAY['Casual', 'Weekend', 'Fun', 'Improvement'],
  true,
  NOW() - INTERVAL '20 days',
  NOW() - INTERVAL '3 days'
),
-- 4. League of Legends Ranked Team
(
  '00000000-0004-0000-0000-000000000004',
  'Rift Dominators',
  'Serious League of Legends team aiming for Diamond rank. We practice regularly and focus on macro gameplay and team coordination.',
  (SELECT id FROM games WHERE slug = 'league-of-legends'),
  '00000000-0005-0000-0000-000000000005', -- GrindMasterJake
  5,
  3,
  6, -- Platinum minimum
  9, -- Master maximum
  ARRAY['Top', 'Jungle', 'Mid', 'ADC', 'Support'],
  ARRAY['Ranked', 'Diamond Push', 'Macro', 'Coordination'],
  true,
  NOW() - INTERVAL '25 days',
  NOW() - INTERVAL '1 week'
),
-- 5. Rocket League Team
(
  '00000000-0005-0000-0000-000000000005',
  'Boost Bandits',
  'High-energy Rocket League team looking for mechanically skilled players. We love fast-paced gameplay and aerial plays!',
  (SELECT id FROM games WHERE slug = 'rocket-league'),
  '00000000-0004-0000-0000-000000000004', -- StreamerSarah
  3,
  2,
  6, -- Diamond minimum
  9, -- Grand Champion maximum
  ARRAY['Striker', 'Goalkeeper', 'All-Around'],
  ARRAY['Mechanical', 'Aerial', 'Fast-Paced', 'Tournament'],
  true,
  NOW() - INTERVAL '15 days',
  NOW() - INTERVAL '2 days'
);

-- Insert team members
INSERT INTO team_members (
  id,
  team_id,
  profile_id,
  role,
  joined_at
) VALUES
-- Radiant Reapers members
('00000000-0001-0001-0000-000000000001', '00000000-0001-0000-0000-000000000001', '00000000-0001-0000-0000-000000000001', 'Leader', NOW() - INTERVAL '45 days'),
('00000000-0001-0002-0000-000000000002', '00000000-0001-0000-0000-000000000001', '00000000-0003-0000-0000-000000000003', 'Member', NOW() - INTERVAL '30 days'),

-- Tactical Titans members
('00000000-0002-0001-0000-000000000001', '00000000-0002-0000-0000-000000000002', '00000000-0003-0000-0000-000000000003', 'Leader', NOW() - INTERVAL '30 days'),
('00000000-0002-0002-0000-000000000002', '00000000-0002-0000-0000-000000000002', '00000000-0001-0000-0000-000000000001', 'Member', NOW() - INTERVAL '25 days'),
('00000000-0002-0003-0000-000000000003', '00000000-0002-0000-0000-000000000002', '00000000-0005-0000-0000-000000000005', 'Member', NOW() - INTERVAL '20 days'),

-- Weekend Warriors members
('00000000-0003-0001-0000-000000000001', '00000000-0003-0000-0000-000000000003', '00000000-0002-0000-0000-000000000002', 'Leader', NOW() - INTERVAL '20 days'),
('00000000-0003-0002-0000-000000000002', '00000000-0003-0000-0000-000000000003', '00000000-0004-0000-0000-000000000004', 'Member', NOW() - INTERVAL '18 days'),
('00000000-0003-0003-0000-000000000003', '00000000-0003-0000-0000-000000000003', '00000000-0001-0000-0000-000000000001', 'Member', NOW() - INTERVAL '15 days'),
('00000000-0003-0004-0000-000000000004', '00000000-0003-0000-0000-000000000003', '00000000-0003-0000-0000-000000000003', 'Member', NOW() - INTERVAL '12 days'),

-- Rift Dominators members
('00000000-0004-0001-0000-000000000001', '00000000-0004-0000-0000-000000000004', '00000000-0005-0000-0000-000000000005', 'Leader', NOW() - INTERVAL '25 days'),
('00000000-0004-0002-0000-000000000002', '00000000-0004-0000-0000-000000000004', '00000000-0002-0000-0000-000000000002', 'Member', NOW() - INTERVAL '22 days'),
('00000000-0004-0003-0000-000000000003', '00000000-0004-0000-0000-000000000004', '00000000-0004-0000-0000-000000000004', 'Member', NOW() - INTERVAL '20 days'),

-- Boost Bandits members
('00000000-0005-0001-0000-000000000001', '00000000-0005-0000-0000-000000000005', '00000000-0004-0000-0000-000000000004', 'Leader', NOW() - INTERVAL '15 days'),
('00000000-0005-0002-0000-000000000002', '00000000-0005-0000-0000-000000000005', '00000000-0001-0000-0000-000000000001', 'Member', NOW() - INTERVAL '12 days');

-- Grant necessary permissions
GRANT SELECT ON teams TO anon;
GRANT SELECT ON teams TO authenticated;
GRANT SELECT ON team_members TO anon;
GRANT SELECT ON team_members TO authenticated;