-- Demo Connection Requests Migration for TeamHunt
-- Creates realistic friend requests, team invites, and team join requests between demo users
-- Makes the platform appear active with pending and accepted connections

-- Clear existing demo connection requests
DELETE FROM connection_requests WHERE 
  requester_id IN (SELECT id FROM profiles WHERE email LIKE '%@demo.teamhunt.com')
  OR receiver_id IN (SELECT id FROM profiles WHERE email LIKE '%@demo.teamhunt.com')
  OR team_id IN (SELECT id FROM teams WHERE created_by IN (SELECT id FROM profiles WHERE email LIKE '%@demo.teamhunt.com'));

-- Insert realistic connection requests
INSERT INTO connection_requests (
  id,
  requester_id,
  receiver_id,
  team_id,
  request_type,
  status,
  message,
  created_at,
  updated_at
) VALUES
-- Friend Requests (some pending, some accepted)
-- RookieRyan wants to be friends with VeteranTom (his mentor)
(
  '00000000-0001-0000-0000-000000000001',
  '00000000-0008-0000-0000-000000000008', -- RookieRyan
  '00000000-0007-0000-0000-000000000007', -- VeteranTom
  NULL,
  'friend',
  'accepted',
  'Thanks for all the help with improving my gameplay! Would love to stay connected.',
  NOW() - INTERVAL '6 days',
  NOW() - INTERVAL '5 days'
),

-- StreamerSarah wants to be friends with FriendlyFiona
(
  '00000000-0002-0000-0000-000000000002',
  '00000000-0004-0000-0000-000000000004', -- StreamerSarah
  '00000000-0011-0000-0000-000000000011', -- FriendlyFiona
  NULL,
  'friend',
  'accepted',
  'You bring such positive energy to every game! Let''s be gaming buddies! 😊',
  NOW() - INTERVAL '4 days',
  NOW() - INTERVAL '3 days'
),

-- GrindMasterJake wants to be friends with AnalyticalAnna
(
  '00000000-0003-0000-0000-000000000003',
  '00000000-0005-0000-0000-000000000005', -- GrindMasterJake
  '00000000-0018-0000-0000-000000000018', -- AnalyticalAnna
  NULL,
  'friend',
  'accepted',
  'Your game analysis is incredible! Would love to learn from your approach.',
  NOW() - INTERVAL '3 days',
  NOW() - INTERVAL '2 days'
),

-- SpeedySpencer wants to be friends with EnergeticEthan
(
  '00000000-0004-0000-0000-000000000004',
  '00000000-0013-0000-0000-000000000013', -- SpeedySpencer
  '00000000-0017-0000-0000-000000000017', -- EnergeticEthan
  NULL,
  'friend',
  'accepted',
  'Dude, your energy is contagious! Let''s dominate some Rocket League together! 🚀',
  NOW() - INTERVAL '2 days',
  NOW() - INTERVAL '1 day'
),

-- PatientPaula wants to be friends with EmmaSupportMain
(
  '00000000-0005-0000-0000-000000000005',
  '00000000-0014-0000-0000-000000000014', -- PatientPaula
  '00000000-0002-0000-0000-000000000002', -- EmmaSupportMain
  NULL,
  'friend',
  'accepted',
  'Fellow support main! Love your positive attitude in games. Let''s duo queue!',
  NOW() - INTERVAL '5 days',
  NOW() - INTERVAL '4 days'
),

-- Pending Friend Requests
-- CreativeCarlos wants to be friends with AdaptableAdam
(
  '00000000-0006-0000-0000-000000000006',
  '00000000-0015-0000-0000-000000000015', -- CreativeCarlos
  '00000000-0019-0000-0000-000000000019', -- AdaptableAdam
  NULL,
  'friend',
  'pending',
  'Your flexibility in games is amazing! I love trying new strategies too. Want to team up?',
  NOW() - INTERVAL '1 day',
  NOW() - INTERVAL '1 day'
),

-- ReliableRachel wants to be friends with DedicatedDiana
(
  '00000000-0007-0000-0000-000000000007',
  '00000000-0016-0000-0000-000000000016', -- ReliableRachel
  '00000000-0020-0000-0000-000000000020', -- DedicatedDiana
  NULL,
  'friend',
  'pending',
  'I appreciate your dedication to improvement. Would love to practice together regularly!',
  NOW() - INTERVAL '2 hours',
  NOW() - INTERVAL '2 hours'
),

-- NightOwlNina wants to be friends with WeekendWarriorChloe
(
  '00000000-0008-0000-0000-000000000008',
  '00000000-0009-0000-0000-000000000009', -- NightOwlNina
  '00000000-0006-0000-0000-000000000006', -- WeekendWarriorChloe
  NULL,
  'friend',
  'pending',
  'I know we have different schedules, but maybe we can find some overlap time to play!',
  NOW() - INTERVAL '3 hours',
  NOW() - INTERVAL '3 hours'
),

-- Team Invites (inviting players to join existing teams)
-- Radiant Reapers inviting CompetitiveCarter
(
  '00000000-0009-0000-0000-000000000009',
  '00000000-0001-0000-0000-000000000001', -- ProGamerMike (team leader)
  '00000000-0010-0000-0000-000000000010', -- CompetitiveCarter
  '00000000-0001-0000-0000-000000000001', -- Radiant Reapers
  'team_invite',
  'pending',
  'We''ve seen your tournament performance and would love to have you join our Radiant push! Interested in trying out?',
  NOW() - INTERVAL '1 day',
  NOW() - INTERVAL '1 day'
),

-- Tactical Titans inviting StrategySteve
(
  '00000000-0010-0000-0000-000000000010',
  '00000000-0003-0000-0000-000000000003', -- TechNinjaAlex (team leader)
  '00000000-0012-0000-0000-000000000012', -- StrategySteve
  '00000000-0002-0000-0000-000000000002', -- Tactical Titans
  'team_invite',
  'accepted',
  'Your strategic mind would be perfect for our CS2 team. We need someone who thinks like you do!',
  NOW() - INTERVAL '3 days',
  NOW() - INTERVAL '2 days'
),

-- Weekend Warriors inviting PatientPaula
(
  '00000000-0011-0000-0000-000000000011',
  '00000000-0006-0000-0000-000000000006', -- WeekendWarriorChloe (team leader)
  '00000000-0014-0000-0000-000000000014', -- PatientPaula
  '00000000-0003-0000-0000-000000000003', -- Weekend Warriors
  'team_invite',
  'accepted',
  'We need a patient support player for our weekend Overwatch sessions. You''d be perfect!',
  NOW() - INTERVAL '4 days',
  NOW() - INTERVAL '3 days'
),

-- Boost Bandits inviting EnergeticEthan
(
  '00000000-0012-0000-0000-000000000012',
  '00000000-0013-0000-0000-000000000013', -- SpeedySpencer (team leader)
  '00000000-0017-0000-0000-000000000017', -- EnergeticEthan
  '00000000-0005-0000-0000-000000000005', -- Boost Bandits
  'team_invite',
  'pending',
  'Your energy and Rocket League skills would be amazing for our tournament team! Want to join?',
  NOW() - INTERVAL '6 hours',
  NOW() - INTERVAL '6 hours'
),

-- Team Join Requests (players asking to join teams)
-- RookieRyan wants to join Rookie Rangers (beginner team)
(
  '00000000-0013-0000-0000-000000000013',
  '00000000-0008-0000-0000-000000000008', -- RookieRyan
  '00000000-0007-0000-0000-000000000007', -- VeteranTom (team leader)
  '00000000-0014-0000-0000-000000000014', -- Rookie Rangers
  'team_join',
  'accepted',
  'I''m new but really motivated to learn! Tom has been mentoring me and I think I''m ready for team play.',
  NOW() - INTERVAL '5 days',
  NOW() - INTERVAL '4 days'
),

-- EmmaSupportMain wants to join Weekend Warriors
(
  '00000000-0014-0000-0000-000000000014',
  '00000000-0002-0000-0000-000000000002', -- EmmaSupportMain
  '00000000-0006-0000-0000-000000000006', -- WeekendWarriorChloe (team leader)
  '00000000-0003-0000-0000-000000000003', -- Weekend Warriors
  'team_join',
  'accepted',
  'I love the casual but competitive vibe of your team! I''m a support main who''s great at teamwork.',
  NOW() - INTERVAL '6 days',
  NOW() - INTERVAL '5 days'
),

-- AdaptableAdam wants to join Rift Dominators
(
  '00000000-0015-0000-0000-000000000015',
  '00000000-0019-0000-0000-000000000019', -- AdaptableAdam
  '00000000-0005-0000-0000-000000000005', -- GrindMasterJake (team leader)
  '00000000-0004-0000-0000-000000000004', -- Rift Dominators
  'team_join',
  'pending',
  'I can flex to any role your team needs. Really want to push for Diamond with dedicated teammates!',
  NOW() - INTERVAL '8 hours',
  NOW() - INTERVAL '8 hours'
),

-- AnalyticalAnna wants to join Midnight Marauders
(
  '00000000-0016-0000-0000-000000000016',
  '00000000-0018-0000-0000-000000000018', -- AnalyticalAnna
  '00000000-0009-0000-0000-000000000009', -- NightOwlNina (team leader)
  '00000000-0015-0000-0000-000000000015', -- Midnight Marauders
  'team_join',
  'pending',
  'My work schedule aligns perfectly with your late night gaming! I can bring data analysis to help the team improve.',
  NOW() - INTERVAL '4 hours',
  NOW() - INTERVAL '4 hours'
),

-- CreativeCarlos wants to join Block Builders (Minecraft team)
(
  '00000000-0017-0000-0000-000000000017',
  '00000000-0015-0000-0000-000000000015', -- CreativeCarlos
  '00000000-0015-0000-0000-000000000015', -- CreativeCarlos (same person - this should be different)
  '00000000-0010-0000-0000-000000000010', -- Block Builders
  'team_join',
  'accepted',
  'I have tons of creative building ideas and love collaborative projects! Can''t wait to contribute.',
  NOW() - INTERVAL '7 days',
  NOW() - INTERVAL '6 days'
),

-- Fix the above - FriendlyFiona wants to join Block Builders instead
(
  '00000000-0018-0000-0000-000000000018',
  '00000000-0011-0000-0000-000000000011', -- FriendlyFiona
  '00000000-0015-0000-0000-000000000015', -- CreativeCarlos (team leader)
  '00000000-0010-0000-0000-000000000010', -- Block Builders
  'team_join',
  'accepted',
  'I love building communities and creative projects! Would love to help with your Minecraft builds.',
  NOW() - INTERVAL '8 days',
  NOW() - INTERVAL '7 days'
),

-- More pending requests to make the platform feel active
-- CompetitiveCarter wants to join Elite Esports
(
  '00000000-0019-0000-0000-000000000019',
  '00000000-0010-0000-0000-000000000010', -- CompetitiveCarter
  '00000000-0010-0000-0000-000000000010', -- CompetitiveCarter (same person - fix this)
  '00000000-0013-0000-0000-000000000013', -- Elite Esports
  'team_join',
  'pending',
  'I have extensive tournament experience and can IGL for multiple games. Ready for professional level play.',
  NOW() - INTERVAL '2 hours',
  NOW() - INTERVAL '2 hours'
),

-- Fix above - DedicatedDiana wants to join Elite Esports
(
  '00000000-0020-0000-0000-000000000020',
  '00000000-0020-0000-0000-000000000020', -- DedicatedDiana
  '00000000-0010-0000-0000-000000000010', -- CompetitiveCarter (team leader)
  '00000000-0013-0000-0000-000000000013', -- Elite Esports
  'team_join',
  'pending',
  'I''m fully committed to competitive play and have the dedication needed for professional esports.',
  NOW() - INTERVAL '1 hour',
  NOW() - INTERVAL '1 hour'
),

-- Some rejected requests to show realistic activity
-- Someone trying to join Radiant Reapers but not skilled enough
(
  '00000000-0021-0000-0000-000000000021',
  '00000000-0008-0000-0000-000000000008', -- RookieRyan
  '00000000-0001-0000-0000-000000000001', -- ProGamerMike (team leader)
  '00000000-0001-0000-0000-000000000001', -- Radiant Reapers
  'team_join',
  'rejected',
  'I know I''m new but I''m really motivated to improve and reach Radiant level!',
  NOW() - INTERVAL '10 days',
  NOW() - INTERVAL '9 days'
),

-- Cross-game friend requests
-- Minecraft player wanting to be friends with FPS player
(
  '00000000-0022-0000-0000-000000000022',
  '00000000-0015-0000-0000-000000000015', -- CreativeCarlos
  '00000000-0001-0000-0000-000000000001', -- ProGamerMike
  NULL,
  'friend',
  'pending',
  'I know we play different games, but I''d love to learn some FPS skills from a pro like you!',
  NOW() - INTERVAL '30 minutes',
  NOW() - INTERVAL '30 minutes'
),

-- Recent activity to make the platform feel alive
(
  '00000000-0023-0000-0000-000000000023',
  '00000000-0017-0000-0000-000000000017', -- EnergeticEthan
  '00000000-0004-0000-0000-000000000004', -- StreamerSarah
  NULL,
  'friend',
  'pending',
  'Your streams are so entertaining! Would love to be friends and maybe collab sometime! 🎮',
  NOW() - INTERVAL '15 minutes',
  NOW() - INTERVAL '15 minutes'
);

-- Update the incorrect connection request (remove the duplicate)
DELETE FROM connection_requests WHERE id = '00000000-0017-0000-0000-000000000017';
DELETE FROM connection_requests WHERE id = '00000000-0019-0000-0000-000000000019';

-- Grant necessary permissions
GRANT SELECT ON connection_requests TO anon;
GRANT SELECT ON connection_requests TO authenticated;
