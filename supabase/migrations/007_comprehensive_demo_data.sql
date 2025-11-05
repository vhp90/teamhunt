-- Comprehensive demo data migration for TeamHunt
-- This migration adds realistic sample data for testing and demonstration

-- First, let's add some sample profiles (these would be real users in production)
INSERT INTO profiles (
  id,
  email,
  username,
  full_name,
  display_name,
  bio,
  discord_username,
  steam_id,
  avatar_url,
  favorite_games,
  skill_levels,
  playstyle_preferences,
  communication_preferences,
  availability_timezone,
  availability_hours,
  availability_weekdays,
  availability_weekends,
  looking_for,
  onboarding_completed
) VALUES
-- Sample User 1: Alex Chen - Competitive FPS Player
(
  '11111111-1111-1111-1111-111111111111',
  'alex.chen@example.com',
  'alexchen_fps',
  'Alex Chen',
  'Alex Chen',
  'Competitive FPS player with 5+ years experience. Looking for serious teammates for tournaments.',
  'alexchen#1234',
  'alexchen_steam',
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop&crop=face',
  ARRAY['Valorant', 'Counter-Strike 2', 'Apex Legends'],
  '{"Valorant": "Expert", "Counter-Strike 2": "Advanced", "Apex Legends": "Intermediate"}',
  ARRAY['Competitive', 'Strategic', 'Team-focused'],
  ARRAY['Voice Chat', 'Discord'],
  'America/New_York',
  ARRAY['18:00', '19:00', '20:00', '21:00', '22:00'],
  true,
  true,
  ARRAY['Competitive Team', 'Tournament Play'],
  true
),
-- Sample User 2: Sarah Johnson - Casual Gamer
(
  '22222222-2222-2222-2222-222222222222',
  'sarah.johnson@example.com',
  'sarahj_gaming',
  'Sarah Johnson',
  'Sarah J',
  'Casual gamer who loves team-based games. Available evenings and weekends for fun matches.',
  'sarahj#5678',
  'sarahj_steam',
  'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
  ARRAY['League of Legends', 'Overwatch 2', 'Rocket League'],
  '{"League of Legends": "Casual", "Overwatch 2": "Intermediate", "Rocket League": "Beginner"}',
  ARRAY['Casual', 'Fun-focused', 'Learning'],
  ARRAY['Voice Chat', 'Text Chat'],
  'America/Los_Angeles',
  ARRAY['19:00', '20:00', '21:00'],
  false,
  true,
  ARRAY['Casual Team', 'Learning Group'],
  true
),
-- Sample User 3: Mike Rodriguez - MOBA Specialist
(
  '33333333-3333-3333-3333-333333333333',
  'mike.rodriguez@example.com',
  'mike_moba_pro',
  'Mike Rodriguez',
  'Mike R',
  'MOBA specialist with focus on strategic gameplay. Looking for dedicated team for ranked climbing.',
  'mikemoba#9999',
  'mike_steam_id',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
  ARRAY['League of Legends', 'Dota 2'],
  '{"League of Legends": "Expert", "Dota 2": "Advanced"}',
  ARRAY['Strategic', 'Analytical', 'Leadership'],
  ARRAY['Voice Chat', 'Discord'],
  'America/Chicago',
  ARRAY['17:00', '18:00', '19:00', '20:00', '21:00', '22:00'],
  true,
  true,
  ARRAY['Competitive Team', 'Ranked Play'],
  true
),
-- Sample User 4: Emma Wilson - Support Player
(
  '44444444-4444-4444-4444-444444444444',
  'emma.wilson@example.com',
  'emma_support',
  'Emma Wilson',
  'Emma W',
  'Dedicated support player who loves helping teammates succeed. Great communication skills.',
  'emmasupport#2468',
  'emma_steam',
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
  ARRAY['Overwatch 2', 'Valorant', 'Apex Legends'],
  '{"Overwatch 2": "Advanced", "Valorant": "Intermediate", "Apex Legends": "Casual"}',
  ARRAY['Supportive', 'Team-focused', 'Communicative'],
  ARRAY['Voice Chat', 'Discord', 'Text Chat'],
  'Europe/London',
  ARRAY['20:00', '21:00', '22:00'],
  true,
  false,
  ARRAY['Competitive Team', 'Casual Team'],
  true
),
-- Sample User 5: David Kim - Versatile Player
(
  '55555555-5555-5555-5555-555555555555',
  'david.kim@example.com',
  'david_versatile',
  'David Kim',
  'David K',
  'Versatile player who adapts to team needs. Enjoys both competitive and casual gaming.',
  'davidk#1357',
  'david_steam_id',
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
  ARRAY['Counter-Strike 2', 'Rocket League', 'Valorant'],
  '{"Counter-Strike 2": "Advanced", "Rocket League": "Intermediate", "Valorant": "Intermediate"}',
  ARRAY['Adaptable', 'Versatile', 'Team-focused'],
  ARRAY['Voice Chat', 'Discord'],
  'Asia/Seoul',
  ARRAY['10:00', '11:00', '12:00', '21:00', '22:00'],
  true,
  true,
  ARRAY['Competitive Team', 'Casual Team', 'Learning Group'],
  true
)
ON CONFLICT (id) DO NOTHING;

-- Add some sample teams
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
-- Team 1: Valorant Competitive Team
(
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  'Valorant Vanguards',
  'Competitive Valorant team looking for skilled players to compete in tournaments and climb to Radiant rank.',
  (SELECT id FROM games WHERE name = 'Valorant' LIMIT 1),
  '11111111-1111-1111-1111-111111111111',
  5,
  2,
  4, -- Advanced
  5, -- Expert
  ARRAY['Duelist', 'Controller', 'Sentinel'],
  ARRAY['Competitive', 'Tournament', 'Ranked'],
  true,
  NOW() - INTERVAL '2 days',
  NOW() - INTERVAL '1 day'
),
-- Team 2: League of Legends Casual Team
(
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
  'LoL Legends',
  'Friendly League of Legends team for casual ranked games and learning together. All skill levels welcome!',
  (SELECT id FROM games WHERE name = 'League of Legends' LIMIT 1),
  '22222222-2222-2222-2222-222222222222',
  5,
  3,
  1, -- Beginner
  3, -- Intermediate
  ARRAY['ADC', 'Support', 'Jungle'],
  ARRAY['Casual', 'Learning', 'Fun'],
  true,
  NOW() - INTERVAL '5 days',
  NOW() - INTERVAL '2 days'
),
-- Team 3: CS2 Pro Team
(
  'cccccccc-cccc-cccc-cccc-cccccccccccc',
  'Counter Strike Elite',
  'Professional CS2 team aiming for ESEA Premier division. Serious players only.',
  (SELECT id FROM games WHERE name = 'Counter-Strike 2' LIMIT 1),
  '33333333-3333-3333-3333-333333333333',
  5,
  4,
  5, -- Expert
  6, -- Professional
  ARRAY['AWPer'],
  ARRAY['Professional', 'ESEA', 'Tournament'],
  true,
  NOW() - INTERVAL '1 week',
  NOW() - INTERVAL '3 days'
),
-- Team 4: Overwatch 2 Mixed Team
(
  'dddddddd-dddd-dddd-dddd-dddddddddddd',
  'Overwatch Heroes',
  'Balanced Overwatch 2 team looking for tank and support players. We focus on teamwork and improvement.',
  (SELECT id FROM games WHERE name = 'Overwatch 2' LIMIT 1),
  '44444444-4444-4444-4444-444444444444',
  6,
  4,
  3, -- Intermediate
  5, -- Expert
  ARRAY['Tank', 'Support'],
  ARRAY['Teamwork', 'Improvement', 'Competitive'],
  true,
  NOW() - INTERVAL '3 days',
  NOW() - INTERVAL '1 day'
)
ON CONFLICT (id) DO NOTHING;

-- Add team members
INSERT INTO team_members (
  team_id,
  profile_id,
  role,
  joined_at,
  is_active
) VALUES
-- Valorant Vanguards members
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 'Captain', NOW() - INTERVAL '2 days', true),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '55555555-5555-5555-5555-555555555555', 'Member', NOW() - INTERVAL '1 day', true),

-- LoL Legends members
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '22222222-2222-2222-2222-222222222222', 'Captain', NOW() - INTERVAL '5 days', true),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '44444444-4444-4444-4444-444444444444', 'Member', NOW() - INTERVAL '4 days', true),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '55555555-5555-5555-5555-555555555555', 'Member', NOW() - INTERVAL '3 days', true),

-- Counter Strike Elite members
('cccccccc-cccc-cccc-cccc-cccccccccccc', '33333333-3333-3333-3333-333333333333', 'Captain', NOW() - INTERVAL '1 week', true),
('cccccccc-cccc-cccc-cccc-cccccccccccc', '11111111-1111-1111-1111-111111111111', 'Co-Captain', NOW() - INTERVAL '6 days', true),
('cccccccc-cccc-cccc-cccc-cccccccccccc', '55555555-5555-5555-5555-555555555555', 'Member', NOW() - INTERVAL '5 days', true),
('cccccccc-cccc-cccc-cccc-cccccccccccc', '44444444-4444-4444-4444-444444444444', 'Member', NOW() - INTERVAL '4 days', true),

-- Overwatch Heroes members
('dddddddd-dddd-dddd-dddd-dddddddddddd', '44444444-4444-4444-4444-444444444444', 'Captain', NOW() - INTERVAL '3 days', true),
('dddddddd-dddd-dddd-dddd-dddddddddddd', '22222222-2222-2222-2222-222222222222', 'Member', NOW() - INTERVAL '2 days', true),
('dddddddd-dddd-dddd-dddd-dddddddddddd', '33333333-3333-3333-3333-333333333333', 'Member', NOW() - INTERVAL '2 days', true),
('dddddddd-dddd-dddd-dddd-dddddddddddd', '55555555-5555-5555-5555-555555555555', 'Member', NOW() - INTERVAL '1 day', true)
ON CONFLICT (team_id, profile_id) DO NOTHING;

-- Add some sample connection requests
INSERT INTO connection_requests (
  id,
  sender_id,
  receiver_id,
  team_id,
  request_type,
  status,
  message,
  created_at,
  updated_at
) VALUES
-- Friend requests
(
  'req11111-1111-1111-1111-111111111111',
  '22222222-2222-2222-2222-222222222222',
  '11111111-1111-1111-1111-111111111111',
  NULL,
  'friend',
  'pending',
  'Hey! I saw your profile and would love to team up sometime. You seem like a great player!',
  NOW() - INTERVAL '2 hours',
  NOW() - INTERVAL '2 hours'
),
(
  'req22222-2222-2222-2222-222222222222',
  '33333333-3333-3333-3333-333333333333',
  '22222222-2222-2222-2222-222222222222',
  NULL,
  'friend',
  'pending',
  'Would love to play some casual games together!',
  NOW() - INTERVAL '1 day',
  NOW() - INTERVAL '1 day'
),

-- Team invitations
(
  'req33333-3333-3333-3333-333333333333',
  '11111111-1111-1111-1111-111111111111',
  '44444444-4444-4444-4444-444444444444',
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  'team_invite',
  'pending',
  'We need a skilled support player for our Valorant team. Your profile looks perfect!',
  NOW() - INTERVAL '3 hours',
  NOW() - INTERVAL '3 hours'
),
(
  'req44444-4444-4444-4444-444444444444',
  '22222222-2222-2222-2222-222222222222',
  '33333333-3333-3333-3333-333333333333',
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
  'team_invite',
  'pending',
  'Join our friendly LoL team! We focus on learning and having fun.',
  NOW() - INTERVAL '6 hours',
  NOW() - INTERVAL '6 hours'
),

-- Team join requests
(
  'req55555-5555-5555-5555-555555555555',
  '55555555-5555-5555-5555-555555555555',
  '44444444-4444-4444-4444-444444444444',
  'dddddddd-dddd-dddd-dddd-dddddddddddd',
  'team_join',
  'pending',
  'I would like to join your Overwatch team. I can play tank or DPS roles.',
  NOW() - INTERVAL '4 hours',
  NOW() - INTERVAL '4 hours'
)
ON CONFLICT (id) DO NOTHING;

-- Add some player_games entries to show game experience
INSERT INTO player_games (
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
-- Alex Chen's games
('11111111-1111-1111-1111-111111111111', (SELECT id FROM games WHERE name = 'Valorant' LIMIT 1), 5, 1200, 'Immortal 2', ARRAY['Duelist', 'Initiator'], true, NOW() - INTERVAL '1 month', NOW()),
('11111111-1111-1111-1111-111111111111', (SELECT id FROM games WHERE name = 'Counter-Strike 2' LIMIT 1), 4, 800, 'Global Elite', ARRAY['Entry Fragger', 'AWPer'], false, NOW() - INTERVAL '2 months', NOW()),

-- Sarah Johnson's games
('22222222-2222-2222-2222-222222222222', (SELECT id FROM games WHERE name = 'League of Legends' LIMIT 1), 2, 300, 'Silver 3', ARRAY['ADC', 'Support'], true, NOW() - INTERVAL '3 weeks', NOW()),
('22222222-2222-2222-2222-222222222222', (SELECT id FROM games WHERE name = 'Overwatch 2' LIMIT 1), 3, 450, 'Gold 2', ARRAY['Support', 'Tank'], false, NOW() - INTERVAL '1 month', NOW()),

-- Mike Rodriguez's games
('33333333-3333-3333-3333-333333333333', (SELECT id FROM games WHERE name = 'League of Legends' LIMIT 1), 5, 2000, 'Master', ARRAY['Mid Lane', 'Jungle'], true, NOW() - INTERVAL '2 months', NOW()),
('33333333-3333-3333-3333-333333333333', (SELECT id FROM games WHERE name = 'Dota 2' LIMIT 1), 4, 1500, 'Ancient 5', ARRAY['Carry', 'Mid'], false, NOW() - INTERVAL '3 months', NOW()),

-- Emma Wilson's games
('44444444-4444-4444-4444-444444444444', (SELECT id FROM games WHERE name = 'Overwatch 2' LIMIT 1), 4, 900, 'Diamond 3', ARRAY['Support'], true, NOW() - INTERVAL '6 weeks', NOW()),
('44444444-4444-4444-4444-444444444444', (SELECT id FROM games WHERE name = 'Valorant' LIMIT 1), 3, 400, 'Gold 1', ARRAY['Sentinel', 'Controller'], false, NOW() - INTERVAL '1 month', NOW()),

-- David Kim's games
('55555555-5555-5555-5555-555555555555', (SELECT id FROM games WHERE name = 'Counter-Strike 2' LIMIT 1), 4, 1100, 'Supreme Master First Class', ARRAY['Rifler', 'Support'], true, NOW() - INTERVAL '2 months', NOW()),
('55555555-5555-5555-5555-555555555555', (SELECT id FROM games WHERE name = 'Rocket League' LIMIT 1), 3, 600, 'Diamond 1', ARRAY['All-rounder'], false, NOW() - INTERVAL '5 weeks', NOW())
ON CONFLICT (profile_id, game_id) DO NOTHING;