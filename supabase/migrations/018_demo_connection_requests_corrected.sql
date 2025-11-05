-- Demo Connection Requests Migration for TeamHunt (Corrected)
-- Creates realistic connection requests between demo users

-- Clear existing demo connection requests
DELETE FROM connection_requests WHERE 
  sender_id IN (SELECT id FROM profiles WHERE email LIKE '%@demo.teamhunt.com')
  OR receiver_id IN (SELECT id FROM profiles WHERE email LIKE '%@demo.teamhunt.com');

-- Insert demo connection requests
INSERT INTO connection_requests (id, sender_id, receiver_id, team_id, request_type, status, message, created_at, updated_at) VALUES

-- Friend requests
('00000000-0001-0000-0000-000000000001', '00000000-0001-0000-0000-000000000001', '00000000-0003-0000-0000-000000000003', NULL, 'friend', 'accepted', 'Hey! Great game yesterday, want to be friends?', NOW() - INTERVAL '10 days', NOW() - INTERVAL '9 days'),
('00000000-0002-0000-0000-000000000002', '00000000-0002-0000-0000-000000000002', '00000000-0004-0000-0000-000000000004', NULL, 'friend', 'accepted', 'Love your streams! Would love to be friends and maybe play together sometime!', NOW() - INTERVAL '8 days', NOW() - INTERVAL '7 days'),
('00000000-0003-0000-0000-000000000003', '00000000-0005-0000-0000-000000000005', '00000000-0001-0000-0000-000000000001', NULL, 'friend', 'pending', 'Saw your Valorant highlights, you''re insane! Friend request?', NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days'),
('00000000-0004-0000-0000-000000000004', '00000000-0006-0000-0000-000000000006', '00000000-0003-0000-0000-000000000003', NULL, 'friend', 'pending', 'Your CS2 strats are next level! Want to connect?', NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days'),
('00000000-0005-0000-0000-000000000005', '00000000-0007-0000-0000-000000000007', '00000000-0002-0000-0000-000000000002', NULL, 'friend', 'declined', 'Hi! I''m also a support main, let''s be friends!', NOW() - INTERVAL '5 days', NOW() - INTERVAL '4 days'),

-- Team invites (team owners inviting players)
('00000000-0006-0000-0000-000000000006', '00000000-0001-0000-0000-000000000001', '00000000-0008-0000-0000-000000000008', '00000000-0001-0000-0000-000000000001', 'team_invite', 'pending', 'We need a skilled duelist for our Radiant team. Your aim is incredible!', NOW() - INTERVAL '4 days', NOW() - INTERVAL '4 days'),
('00000000-0007-0000-0000-000000000007', '00000000-0003-0000-0000-000000000003', '00000000-0009-0000-0000-000000000009', '00000000-0002-0000-0000-000000000002', 'team_invite', 'accepted', 'Perfect support player for our CS2 team. Join us!', NOW() - INTERVAL '6 days', NOW() - INTERVAL '5 days'),
('00000000-0008-0000-0000-000000000008', '00000000-0001-0000-0000-000000000001', '00000000-0010-0000-0000-000000000010', '00000000-0001-0000-0000-000000000001', 'team_invite', 'declined', 'We could use your IGL skills. Interested in joining Radiant Reapers?', NOW() - INTERVAL '7 days', NOW() - INTERVAL '6 days'),

-- Team join requests (players requesting to join teams)
('00000000-0009-0000-0000-000000000009', '00000000-0011-0000-0000-000000000011', '00000000-0003-0000-0000-000000000003', '00000000-0002-0000-0000-000000000002', 'team_join', 'pending', 'I''m a dedicated AWPer looking for a serious CS2 team. I can practice 4+ hours daily!', NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days'),
('00000000-0010-0000-0000-000000000010', '00000000-0012-0000-0000-000000000012', '00000000-0001-0000-0000-000000000001', '00000000-0001-0000-0000-000000000001', 'team_join', 'pending', 'Immortal 3 Sage main. I have great game sense and communication skills!', NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days'),
('00000000-0011-0000-0000-000000000011', '00000000-0013-0000-0000-000000000013', '00000000-0003-0000-0000-000000000003', '00000000-0003-0000-0000-000000000003', 'team_join', 'accepted', 'Experienced Overwatch tank player. Looking for a competitive team!', NOW() - INTERVAL '8 days', NOW() - INTERVAL '7 days'),
('00000000-0012-0000-0000-000000000012', '00000000-0014-0000-0000-000000000014', '00000000-0001-0000-0000-000000000001', '00000000-0004-0000-0000-000000000004', 'team_join', 'declined', 'Diamond RL player, great at rotations and team plays!', NOW() - INTERVAL '5 days', NOW() - INTERVAL '4 days'),

-- More recent requests
('00000000-0013-0000-0000-000000000013', '00000000-0015-0000-0000-000000000015', '00000000-0004-0000-0000-000000000004', NULL, 'friend', 'pending', 'Your stream content is amazing! Would love to be friends!', NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day'),
('00000000-0014-0000-0000-000000000014', '00000000-0016-0000-0000-000000000016', '00000000-0001-0000-0000-000000000001', '00000000-0001-0000-0000-000000000001', 'team_join', 'pending', 'Radiant Jett main with tournament experience. Ready to grind!', NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day'),
('00000000-0015-0000-0000-000000000015', '00000000-0017-0000-0000-000000000017', '00000000-0003-0000-0000-000000000003', '00000000-0002-0000-0000-000000000002', 'team_join', 'pending', 'Global Elite rifler looking for a dedicated CS2 team!', NOW() - INTERVAL '6 hours', NOW() - INTERVAL '6 hours');

-- Grant necessary permissions
GRANT SELECT ON connection_requests TO anon;
GRANT SELECT ON connection_requests TO authenticated;