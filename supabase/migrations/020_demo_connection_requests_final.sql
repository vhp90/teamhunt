-- Demo Connection Requests Migration for TeamHunt (Final)
-- Creates realistic connection requests between the first 5 demo users only

-- Clear existing demo connection requests
DELETE FROM connection_requests WHERE 
  sender_id IN (SELECT id FROM profiles WHERE email LIKE '%@demo.teamhunt.com')
  OR receiver_id IN (SELECT id FROM profiles WHERE email LIKE '%@demo.teamhunt.com');

-- Insert demo connection requests using only the first 5 demo users
INSERT INTO connection_requests (id, sender_id, receiver_id, team_id, request_type, status, message, created_at, updated_at) VALUES

-- Friend requests between existing demo users (using only first 5 users)
('00000000-0001-0000-0000-000000000001', '00000000-0001-0000-0000-000000000001', '00000000-0002-0000-0000-000000000002', NULL, 'friend', 'accepted', 'Hey Emma! Great support plays yesterday, want to be friends?', NOW() - INTERVAL '10 days', NOW() - INTERVAL '9 days'),
('00000000-0002-0000-0000-000000000002', '00000000-0002-0000-0000-000000000002', '00000000-0003-0000-0000-000000000003', NULL, 'friend', 'accepted', 'Alex! Your CS2 strats are incredible! Let''s be friends!', NOW() - INTERVAL '8 days', NOW() - INTERVAL '7 days'),
('00000000-0003-0000-0000-000000000003', '00000000-0003-0000-0000-000000000003', '00000000-0004-0000-0000-000000000004', NULL, 'friend', 'pending', 'Sarah! Love your streams, want to connect?', NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days'),
('00000000-0004-0000-0000-000000000004', '00000000-0004-0000-0000-000000000004', '00000000-0005-0000-0000-000000000005', NULL, 'friend', 'pending', 'Jake! Your grind mentality is inspiring! Friend request?', NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days'),
('00000000-0005-0000-0000-000000000005', '00000000-0005-0000-0000-000000000005', '00000000-0001-0000-0000-000000000001', NULL, 'friend', 'declined', 'Mike! Want to duo queue sometime?', NOW() - INTERVAL '5 days', NOW() - INTERVAL '4 days'),

-- Team join requests (players requesting to join existing teams)
('00000000-0006-0000-0000-000000000006', '00000000-0002-0000-0000-000000000002', '00000000-0001-0000-0000-000000000001', '00000000-0001-0000-0000-000000000001', 'team_join', 'pending', 'I''m a dedicated support main looking for a serious Valorant team. I can practice 4+ hours daily!', NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days'),
('00000000-0007-0000-0000-000000000007', '00000000-0004-0000-0000-000000000004', '00000000-0003-0000-0000-000000000003', '00000000-0002-0000-0000-000000000002', 'team_join', 'pending', 'Experienced streamer looking for a competitive CS2 team!', NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days'),
('00000000-0008-0000-0000-000000000008', '00000000-0005-0000-0000-000000000005', '00000000-0001-0000-0000-000000000001', '00000000-0003-0000-0000-000000000003', 'team_join', 'accepted', 'Grinder mentality player. Looking for a competitive team!', NOW() - INTERVAL '8 days', NOW() - INTERVAL '7 days'),

-- Team invites (team owners inviting players)
('00000000-0009-0000-0000-000000000009', '00000000-0001-0000-0000-000000000001', '00000000-0003-0000-0000-000000000003', '00000000-0001-0000-0000-000000000001', 'team_invite', 'pending', 'We need a skilled IGL for our Radiant team. Your tactical knowledge is incredible!', NOW() - INTERVAL '4 days', NOW() - INTERVAL '4 days'),
('00000000-0010-0000-0000-000000000010', '00000000-0003-0000-0000-000000000003', '00000000-0005-0000-0000-000000000005', '00000000-0002-0000-0000-000000000002', 'team_invite', 'accepted', 'Perfect entry fragger for our CS2 team. Join us!', NOW() - INTERVAL '6 days', NOW() - INTERVAL '5 days'),

-- More recent requests
('00000000-0011-0000-0000-000000000011', '00000000-0003-0000-0000-000000000003', '00000000-0002-0000-0000-000000000002', NULL, 'friend', 'pending', 'Your support gameplay is amazing! Would love to be friends!', NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day'),
('00000000-0012-0000-0000-000000000012', '00000000-0002-0000-0000-000000000002', '00000000-0003-0000-0000-000000000003', '00000000-0002-0000-0000-000000000002', 'team_join', 'pending', 'Support main with great game sense. Ready to grind with your CS2 team!', NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day');

-- Grant necessary permissions
GRANT SELECT ON connection_requests TO anon;
GRANT SELECT ON connection_requests TO authenticated;