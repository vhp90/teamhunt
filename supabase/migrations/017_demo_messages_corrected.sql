-- Demo Messages Migration for TeamHunt (Corrected)
-- Creates realistic chat conversations between demo users

-- Clear existing demo chats and messages
DELETE FROM chat_messages WHERE chat_id IN (
  SELECT c.id FROM chats c 
  LEFT JOIN teams t ON c.team_id = t.id 
  WHERE t.owner_id IN (SELECT id FROM profiles WHERE email LIKE '%@demo.teamhunt.com')
  OR c.id IN (
    SELECT DISTINCT cp.chat_id FROM chat_participants cp 
    WHERE cp.user_id IN (SELECT id FROM profiles WHERE email LIKE '%@demo.teamhunt.com')
  )
);

DELETE FROM chat_participants WHERE chat_id IN (
  SELECT c.id FROM chats c 
  LEFT JOIN teams t ON c.team_id = t.id 
  WHERE t.owner_id IN (SELECT id FROM profiles WHERE email LIKE '%@demo.teamhunt.com')
  OR c.id IN (
    SELECT DISTINCT cp.chat_id FROM chat_participants cp 
    WHERE cp.user_id IN (SELECT id FROM profiles WHERE email LIKE '%@demo.teamhunt.com')
  )
);

DELETE FROM chats WHERE team_id IN (
  SELECT id FROM teams WHERE owner_id IN (SELECT id FROM profiles WHERE email LIKE '%@demo.teamhunt.com')
);

-- Create direct message chats
INSERT INTO chats (id, type, name, team_id, created_at, updated_at) VALUES
-- Direct chat between ProGamerMike and TechNinjaAlex
('00000000-0001-0000-0000-000000000001', 'direct', NULL, NULL, NOW() - INTERVAL '5 days', NOW() - INTERVAL '2 hours'),
-- Direct chat between EmmaSupportMain and StreamerSarah
('00000000-0002-0000-0000-000000000002', 'direct', NULL, NULL, NOW() - INTERVAL '3 days', NOW() - INTERVAL '1 hour'),
-- Direct chat between GrindMasterJake and ProGamerMike
('00000000-0003-0000-0000-000000000003', 'direct', NULL, NULL, NOW() - INTERVAL '2 days', NOW() - INTERVAL '30 minutes');

-- Create team chats (these should be created automatically by triggers, but let's ensure they exist)
INSERT INTO chats (id, type, name, team_id, created_at, updated_at) VALUES
-- Radiant Reapers team chat
('00000000-0004-0000-0000-000000000004', 'team', 'Radiant Reapers', '00000000-0001-0000-0000-000000000001', NOW() - INTERVAL '45 days', NOW() - INTERVAL '1 hour'),
-- Tactical Titans team chat
('00000000-0005-0000-0000-000000000005', 'team', 'Tactical Titans', '00000000-0002-0000-0000-000000000002', NOW() - INTERVAL '30 days', NOW() - INTERVAL '2 hours');

-- Add chat participants
INSERT INTO chat_participants (id, chat_id, user_id, joined_at, last_read_at) VALUES
-- Direct chat participants
('00000000-0001-0001-0000-000000000001', '00000000-0001-0000-0000-000000000001', '00000000-0001-0000-0000-000000000001', NOW() - INTERVAL '5 days', NOW() - INTERVAL '2 hours'),
('00000000-0001-0002-0000-000000000002', '00000000-0001-0000-0000-000000000001', '00000000-0003-0000-0000-000000000003', NOW() - INTERVAL '5 days', NOW() - INTERVAL '2 hours'),

('00000000-0002-0001-0000-000000000001', '00000000-0002-0000-0000-000000000002', '00000000-0002-0000-0000-000000000002', NOW() - INTERVAL '3 days', NOW() - INTERVAL '1 hour'),
('00000000-0002-0002-0000-000000000002', '00000000-0002-0000-0000-000000000002', '00000000-0004-0000-0000-000000000004', NOW() - INTERVAL '3 days', NOW() - INTERVAL '1 hour'),

('00000000-0003-0001-0000-000000000001', '00000000-0003-0000-0000-000000000003', '00000000-0005-0000-0000-000000000005', NOW() - INTERVAL '2 days', NOW() - INTERVAL '30 minutes'),
('00000000-0003-0002-0000-000000000002', '00000000-0003-0000-0000-000000000003', '00000000-0001-0000-0000-000000000001', NOW() - INTERVAL '2 days', NOW() - INTERVAL '30 minutes'),

-- Team chat participants
('00000000-0004-0001-0000-000000000001', '00000000-0004-0000-0000-000000000004', '00000000-0001-0000-0000-000000000001', NOW() - INTERVAL '45 days', NOW() - INTERVAL '1 hour'),
('00000000-0004-0002-0000-000000000002', '00000000-0004-0000-0000-000000000004', '00000000-0003-0000-0000-000000000003', NOW() - INTERVAL '30 days', NOW() - INTERVAL '1 hour'),

('00000000-0005-0001-0000-000000000001', '00000000-0005-0000-0000-000000000005', '00000000-0003-0000-0000-000000000003', NOW() - INTERVAL '30 days', NOW() - INTERVAL '2 hours'),
('00000000-0005-0002-0000-000000000002', '00000000-0005-0000-0000-000000000005', '00000000-0001-0000-0000-000000000001', NOW() - INTERVAL '25 days', NOW() - INTERVAL '2 hours'),
('00000000-0005-0003-0000-000000000003', '00000000-0005-0000-0000-000000000005', '00000000-0005-0000-0000-000000000005', NOW() - INTERVAL '20 days', NOW() - INTERVAL '2 hours');

-- Add chat messages
INSERT INTO chat_messages (id, chat_id, sender_id, content, message_type, created_at) VALUES
-- Direct messages between ProGamerMike and TechNinjaAlex
('00000000-0001-0001-0000-000000000001', '00000000-0001-0000-0000-000000000001', '00000000-0001-0000-0000-000000000001', 'Hey Alex! Saw your CS2 gameplay, your strats are insane! 🔥', 'text', NOW() - INTERVAL '5 days'),
('00000000-0001-0002-0000-000000000002', '00000000-0001-0000-0000-000000000001', '00000000-0003-0000-0000-000000000003', 'Thanks Mike! Your Valorant skills are next level. Want to duo queue sometime?', 'text', NOW() - INTERVAL '5 days' + INTERVAL '10 minutes'),
('00000000-0001-0003-0000-000000000003', '00000000-0001-0000-0000-000000000001', '00000000-0001-0000-0000-000000000001', 'Absolutely! I could learn a lot from your tactical approach. When are you free?', 'text', NOW() - INTERVAL '4 days'),
('00000000-0001-0004-0000-000000000004', '00000000-0001-0000-0000-000000000001', '00000000-0003-0000-0000-000000000003', 'How about tonight around 8 PM? We can try some ranked matches.', 'text', NOW() - INTERVAL '2 hours'),

-- Direct messages between EmmaSupportMain and StreamerSarah
('00000000-0002-0001-0000-000000000001', '00000000-0002-0000-0000-000000000002', '00000000-0002-0000-0000-000000000002', 'Sarah! Loved your stream yesterday, you''re so entertaining! 😊', 'text', NOW() - INTERVAL '3 days'),
('00000000-0002-0002-0000-000000000002', '00000000-0002-0000-0000-000000000002', '00000000-0004-0000-0000-000000000004', 'Aww thank you Emma! You''re so sweet! Want to play some Overwatch together?', 'text', NOW() - INTERVAL '3 days' + INTERVAL '15 minutes'),
('00000000-0002-0003-0000-000000000003', '00000000-0002-0000-0000-000000000002', '00000000-0002-0000-0000-000000000002', 'Yes! I''d love to! I main support so we''d make a great team! 💪', 'text', NOW() - INTERVAL '2 days'),
('00000000-0002-0004-0000-000000000004', '00000000-0002-0000-0000-000000000002', '00000000-0004-0000-0000-000000000004', 'Perfect! Support mains are the best! Let''s climb together! 🚀', 'text', NOW() - INTERVAL '1 hour'),

-- Team chat messages for Radiant Reapers
('00000000-0004-0001-0000-000000000001', '00000000-0004-0000-0000-000000000004', '00000000-0001-0000-0000-000000000001', 'Team meeting tonight at 8 PM. We need to discuss our tournament strategy.', 'text', NOW() - INTERVAL '2 days'),
('00000000-0004-0002-0000-000000000002', '00000000-0004-0000-0000-000000000004', '00000000-0003-0000-0000-000000000003', 'Sounds good! I''ve been analyzing the enemy team''s demos. Got some insights to share.', 'text', NOW() - INTERVAL '2 days' + INTERVAL '5 minutes'),
('00000000-0004-0003-0000-000000000003', '00000000-0004-0000-0000-000000000004', '00000000-0001-0000-0000-000000000001', 'Excellent! Your analysis always gives us the edge. See you tonight!', 'text', NOW() - INTERVAL '1 hour'),

-- Team chat messages for Tactical Titans
('00000000-0005-0001-0000-000000000001', '00000000-0005-0000-0000-000000000005', '00000000-0003-0000-0000-000000000003', 'Great practice session today everyone! Our executes are getting much cleaner.', 'text', NOW() - INTERVAL '1 day'),
('00000000-0005-0002-0000-000000000002', '00000000-0005-0000-0000-000000000005', '00000000-0001-0000-0000-000000000001', 'Agreed! The new smoke setups are working perfectly. Ready for our match tomorrow?', 'text', NOW() - INTERVAL '1 day' + INTERVAL '10 minutes'),
('00000000-0005-0003-0000-000000000003', '00000000-0005-0000-0000-000000000005', '00000000-0005-0000-0000-000000000005', 'Let''s dominate! I''ve been grinding aim training all week. 💪', 'text', NOW() - INTERVAL '2 hours');

-- Grant necessary permissions
GRANT SELECT ON chats TO anon;
GRANT SELECT ON chats TO authenticated;
GRANT SELECT ON chat_participants TO anon;
GRANT SELECT ON chat_participants TO authenticated;
GRANT SELECT ON chat_messages TO anon;
GRANT SELECT ON chat_messages TO authenticated;