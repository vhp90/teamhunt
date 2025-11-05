-- Demo Messages Migration for TeamHunt
-- Creates realistic chat conversations between demo users and in team chats
-- Makes the messaging system appear active with recent conversations

-- Clear existing demo messages and chats
DELETE FROM chat_messages WHERE chat_id IN (
  SELECT c.id FROM chats c 
  LEFT JOIN teams t ON c.team_id = t.id 
  WHERE t.created_by IN (SELECT id FROM profiles WHERE email LIKE '%@demo.teamhunt.com')
  OR c.id IN (
    SELECT DISTINCT cp.chat_id FROM chat_participants cp 
    WHERE cp.user_id IN (SELECT id FROM profiles WHERE email LIKE '%@demo.teamhunt.com')
  )
);

DELETE FROM chat_participants WHERE chat_id IN (
  SELECT c.id FROM chats c 
  LEFT JOIN teams t ON c.team_id = t.id 
  WHERE t.created_by IN (SELECT id FROM profiles WHERE email LIKE '%@demo.teamhunt.com')
);

DELETE FROM chats WHERE team_id IN (
  SELECT id FROM teams WHERE created_by IN (SELECT id FROM profiles WHERE email LIKE '%@demo.teamhunt.com')
);

-- Create direct message chats between demo users
INSERT INTO chats (id, type, name, team_id, created_at, updated_at) VALUES
-- Direct message chats
('00000000-0001-0000-000000000001-dm', 'direct', NULL, NULL, NOW() - INTERVAL '5 days', NOW() - INTERVAL '2 hours'),
('00000000-0002-0000-000000000002-dm', 'direct', NULL, NULL, NOW() - INTERVAL '3 days', NOW() - INTERVAL '1 hour'),
('00000000-0003-0000-000000000003-dm', 'direct', NULL, NULL, NOW() - INTERVAL '7 days', NOW() - INTERVAL '30 minutes'),
('00000000-0004-0000-000000000004-dm', 'direct', NULL, NULL, NOW() - INTERVAL '2 days', NOW() - INTERVAL '15 minutes'),
('00000000-0005-0000-000000000005-dm', 'direct', NULL, NULL, NOW() - INTERVAL '1 day', NOW() - INTERVAL '45 minutes');

-- Team chats will be automatically created by triggers when teams are inserted
-- But let's manually create some for existing teams
INSERT INTO chats (id, type, name, team_id, created_at, updated_at) VALUES
('chat-team-0001-000000000001', 'team', 'Radiant Reapers Chat', '00000000-0001-0000-0000-000000000001', NOW() - INTERVAL '45 days', NOW() - INTERVAL '1 hour'),
('chat-team-0002-000000000002', 'team', 'Tactical Titans Chat', '00000000-0002-0000-0000-000000000002', NOW() - INTERVAL '60 days', NOW() - INTERVAL '30 minutes'),
('chat-team-0003-000000000003', 'team', 'Weekend Warriors Chat', '00000000-0003-0000-0000-000000000003', NOW() - INTERVAL '30 days', NOW() - INTERVAL '2 hours'),
('chat-team-0004-000000000004', 'team', 'Rift Dominators Chat', '00000000-0004-0000-0000-000000000004', NOW() - INTERVAL '25 days', NOW() - INTERVAL '45 minutes'),
('chat-team-0005-000000000005', 'team', 'Boost Bandits Chat', '00000000-0005-0000-0000-000000000005', NOW() - INTERVAL '20 days', NOW() - INTERVAL '3 hours');

-- Add participants to direct message chats
INSERT INTO chat_participants (id, chat_id, user_id, joined_at, last_read_at) VALUES
-- DM Chat 1: ProGamerMike and TechNinjaAlex
('00000000-0000-001-001-dm', '00000000-0001-0000-000000000001-dm', '00000000-0001-0000-0000-000000000001', NOW() - INTERVAL '5 days', NOW() - INTERVAL '2 hours'),
('00000000-0000-001-002-dm', '00000000-0001-0000-000000000001-dm', '00000000-0003-0000-0000-000000000003', NOW() - INTERVAL '5 days', NOW() - INTERVAL '2 hours'),

-- DM Chat 2: StreamerSarah and FriendlyFiona
('00000000-0000-002-001-dm', '00000000-0002-0000-000000000002-dm', '00000000-0004-0000-0000-000000000004', NOW() - INTERVAL '3 days', NOW() - INTERVAL '1 hour'),
('00000000-0000-002-002-dm', '00000000-0002-0000-000000000002-dm', '00000000-0011-0000-0000-000000000011', NOW() - INTERVAL '3 days', NOW() - INTERVAL '1 hour'),

-- DM Chat 3: VeteranTom and RookieRyan (Mentoring)
('00000000-0000-003-001-dm', '00000000-0003-0000-000000000003-dm', '00000000-0007-0000-0000-000000000007', NOW() - INTERVAL '7 days', NOW() - INTERVAL '30 minutes'),
('00000000-0000-003-002-dm', '00000000-0003-0000-000000000003-dm', '00000000-0008-0000-0000-000000000008', NOW() - INTERVAL '7 days', NOW() - INTERVAL '30 minutes'),

-- DM Chat 4: GrindMasterJake and AnalyticalAnna
('00000000-0000-004-001-dm', '00000000-0004-0000-000000000004-dm', '00000000-0005-0000-0000-000000000005', NOW() - INTERVAL '2 days', NOW() - INTERVAL '15 minutes'),
('00000000-0000-004-002-dm', '00000000-0004-0000-000000000004-dm', '00000000-0018-0000-0000-000000000018', NOW() - INTERVAL '2 days', NOW() - INTERVAL '15 minutes'),

-- DM Chat 5: SpeedySpencer and EnergeticEthan
('00000000-0000-005-001-dm', '00000000-0005-0000-000000000005-dm', '00000000-0013-0000-0000-000000000013', NOW() - INTERVAL '1 day', NOW() - INTERVAL '45 minutes'),
('00000000-0000-005-002-dm', '00000000-0005-0000-000000000005-dm', '00000000-0017-0000-0000-000000000017', NOW() - INTERVAL '1 day', NOW() - INTERVAL '45 minutes');

-- Add participants to team chats
INSERT INTO chat_participants (id, chat_id, user_id, joined_at, last_read_at) VALUES
-- Radiant Reapers team chat
('00000000-0000-001-001-team', 'chat-team-0001-000000000001', '00000000-0001-0000-0000-000000000001', NOW() - INTERVAL '45 days', NOW() - INTERVAL '1 hour'),
('00000000-0000-001-002-team', 'chat-team-0001-000000000001', '00000000-0003-0000-0000-000000000003', NOW() - INTERVAL '40 days', NOW() - INTERVAL '1 hour'),
('00000000-0000-001-003-team', 'chat-team-0001-000000000001', '00000000-0020-0000-0000-000000000020', NOW() - INTERVAL '35 days', NOW() - INTERVAL '1 hour'),

-- Tactical Titans team chat
('00000000-0000-002-001-team', 'chat-team-0002-000000000002', '00000000-0003-0000-0000-000000000003', NOW() - INTERVAL '60 days', NOW() - INTERVAL '30 minutes'),
('00000000-0000-002-002-team', 'chat-team-0002-000000000002', '00000000-0007-0000-0000-000000000007', NOW() - INTERVAL '55 days', NOW() - INTERVAL '30 minutes'),
('00000000-0000-002-003-team', 'chat-team-0002-000000000002', '00000000-0012-0000-0000-000000000012', NOW() - INTERVAL '50 days', NOW() - INTERVAL '30 minutes'),
('00000000-0000-002-004-team', 'chat-team-0002-000000000002', '00000000-0016-0000-0000-000000000016', NOW() - INTERVAL '45 days', NOW() - INTERVAL '30 minutes'),

-- Weekend Warriors team chat
('00000000-0000-003-001-team', 'chat-team-0003-000000000003', '00000000-0006-0000-0000-000000000006', NOW() - INTERVAL '30 days', NOW() - INTERVAL '2 hours'),
('00000000-0000-003-002-team', 'chat-team-0003-000000000003', '00000000-0002-0000-0000-000000000002', NOW() - INTERVAL '25 days', NOW() - INTERVAL '2 hours'),
('00000000-0000-003-003-team', 'chat-team-0003-000000000003', '00000000-0014-0000-0000-000000000014', NOW() - INTERVAL '20 days', NOW() - INTERVAL '2 hours'),
('00000000-0000-003-004-team', 'chat-team-0003-000000000003', '00000000-0019-0000-0000-000000000019', NOW() - INTERVAL '15 days', NOW() - INTERVAL '2 hours');

-- Insert realistic chat messages
INSERT INTO chat_messages (id, chat_id, sender_id, content, message_type, created_at, updated_at) VALUES
-- Direct Messages between ProGamerMike and TechNinjaAlex
('msg-dm-001-001', '00000000-0001-0000-000000000001-dm', '00000000-0001-0000-0000-000000000001', 'Hey Alex! Ready for tonight''s scrim?', 'text', NOW() - INTERVAL '5 days', NOW() - INTERVAL '5 days'),
('msg-dm-001-002', '00000000-0001-0000-000000000001-dm', '00000000-0003-0000-0000-000000000003', 'Absolutely! I''ve been reviewing their demo from last week. They like to rush B site on Bind.', 'text', NOW() - INTERVAL '5 days' + INTERVAL '2 minutes', NOW() - INTERVAL '5 days' + INTERVAL '2 minutes'),
('msg-dm-001-003', '00000000-0001-0000-000000000001-dm', '00000000-0001-0000-0000-000000000001', 'Perfect! I''ll work on my Jett dashes for those quick rotates', 'text', NOW() - INTERVAL '5 days' + INTERVAL '5 minutes', NOW() - INTERVAL '5 days' + INTERVAL '5 minutes'),
('msg-dm-001-004', '00000000-0001-0000-000000000001-dm', '00000000-0003-0000-0000-000000000003', 'Good call. Also, let''s practice that Sova drone setup we discussed', 'text', NOW() - INTERVAL '2 hours', NOW() - INTERVAL '2 hours'),

-- Direct Messages between StreamerSarah and FriendlyFiona
('msg-dm-002-001', '00000000-0002-0000-000000000002-dm', '00000000-0004-0000-0000-000000000004', 'Fiona! Want to join my stream tonight? We''re doing viewer games!', 'text', NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days'),
('msg-dm-002-002', '00000000-0002-0000-000000000002-dm', '00000000-0011-0000-0000-000000000011', 'That sounds amazing! I''d love to help make it fun for everyone 😊', 'text', NOW() - INTERVAL '3 days' + INTERVAL '3 minutes', NOW() - INTERVAL '3 days' + INTERVAL '3 minutes'),
('msg-dm-002-003', '00000000-0002-0000-000000000002-dm', '00000000-0004-0000-0000-000000000004', 'Perfect! You always bring such positive energy. Stream starts at 8 PM EST', 'text', NOW() - INTERVAL '3 days' + INTERVAL '10 minutes', NOW() - INTERVAL '3 days' + INTERVAL '10 minutes'),
('msg-dm-002-004', '00000000-0002-0000-000000000002-dm', '00000000-0011-0000-0000-000000000011', 'Can''t wait! Should I bring some of my Among Us friends too?', 'text', NOW() - INTERVAL '1 hour', NOW() - INTERVAL '1 hour'),

-- Mentoring conversation between VeteranTom and RookieRyan
('msg-dm-003-001', '00000000-0003-0000-000000000003-dm', '00000000-0008-0000-0000-000000000008', 'Tom, thanks for offering to help me improve! I really want to get better at Valorant', 'text', NOW() - INTERVAL '7 days', NOW() - INTERVAL '7 days'),
('msg-dm-003-002', '00000000-0003-0000-000000000003-dm', '00000000-0007-0000-0000-000000000007', 'No problem Ryan! Everyone starts somewhere. Let''s focus on crosshair placement first - it''s the foundation of good aim', 'text', NOW() - INTERVAL '7 days' + INTERVAL '5 minutes', NOW() - INTERVAL '7 days' + INTERVAL '5 minutes'),
('msg-dm-003-003', '00000000-0003-0000-000000000003-dm', '00000000-0008-0000-0000-000000000008', 'I''ve been practicing in the range like you suggested. My headshot percentage is improving!', 'text', NOW() - INTERVAL '6 days', NOW() - INTERVAL '6 days'),
('msg-dm-003-004', '00000000-0003-0000-000000000003-dm', '00000000-0007-0000-0000-000000000007', 'Excellent progress! Next let''s work on game sense and positioning. Want to review a demo together?', 'text', NOW() - INTERVAL '30 minutes', NOW() - INTERVAL '30 minutes'),

-- Strategy discussion between GrindMasterJake and AnalyticalAnna
('msg-dm-004-001', '00000000-0004-0000-000000000004-dm', '00000000-0005-0000-0000-000000000005', 'Anna, I saw your analysis of our last ranked game. Those stats were incredibly detailed!', 'text', NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days'),
('msg-dm-004-002', '00000000-0004-0000-000000000004-dm', '00000000-0018-0000-0000-000000000018', 'Thanks Jake! I noticed we''re losing too many eco rounds. Our buy timing needs work', 'text', NOW() - INTERVAL '2 days' + INTERVAL '8 minutes', NOW() - INTERVAL '2 days' + INTERVAL '8 minutes'),
('msg-dm-004-003', '00000000-0004-0000-000000000004-dm', '00000000-0005-0000-0000-000000000005', 'You''re right. Should we practice force-buy scenarios in customs?', 'text', NOW() - INTERVAL '2 days' + INTERVAL '15 minutes', NOW() - INTERVAL '2 days' + INTERVAL '15 minutes'),
('msg-dm-004-004', '00000000-0004-0000-000000000004-dm', '00000000-0018-0000-0000-000000000018', 'Definitely! I''ll prepare some scenarios based on our most common situations', 'text', NOW() - INTERVAL '15 minutes', NOW() - INTERVAL '15 minutes'),

-- High energy conversation between SpeedySpencer and EnergeticEthan
('msg-dm-005-001', '00000000-0005-0000-000000000005-dm', '00000000-0013-0000-0000-000000000013', 'ETHAN! Dude, that Rocket League match was INSANE! 🚀', 'text', NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day'),
('msg-dm-005-002', '00000000-0005-0000-000000000005-dm', '00000000-0017-0000-0000-000000000017', 'RIGHT?! That aerial goal in overtime had me SCREAMING! The whole team went wild! 🔥', 'text', NOW() - INTERVAL '1 day' + INTERVAL '2 minutes', NOW() - INTERVAL '1 day' + INTERVAL '2 minutes'),
('msg-dm-005-003', '00000000-0005-0000-000000000005-dm', '00000000-0013-0000-0000-000000000013', 'We HAVE to run it back tonight! I''m feeling another tournament win coming! 💪', 'text', NOW() - INTERVAL '1 day' + INTERVAL '10 minutes', NOW() - INTERVAL '1 day' + INTERVAL '10 minutes'),
('msg-dm-005-004', '00000000-0005-0000-000000000005-dm', '00000000-0017-0000-0000-000000000017', 'I''m SO ready! Let''s bring that championship energy! 🏆', 'text', NOW() - INTERVAL '45 minutes', NOW() - INTERVAL '45 minutes'),

-- Team chat messages for Radiant Reapers
('msg-team-001-001', 'chat-team-0001-000000000001', '00000000-0001-0000-0000-000000000001', 'Team meeting in 30 minutes. We need to discuss our Haven strategy', 'text', NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days'),
('msg-team-001-002', 'chat-team-0001-000000000001', '00000000-0003-0000-0000-000000000003', 'I''ll have the anti-strat ready. Their Omen likes to smoke off long A', 'text', NOW() - INTERVAL '2 days' + INTERVAL '5 minutes', NOW() - INTERVAL '2 days' + INTERVAL '5 minutes'),
('msg-team-001-003', 'chat-team-0001-000000000001', '00000000-0020-0000-0000-000000000020', 'Perfect. I''ve been practicing my Sage walls for C site retakes', 'text', NOW() - INTERVAL '2 days' + INTERVAL '8 minutes', NOW() - INTERVAL '2 days' + INTERVAL '8 minutes'),
('msg-team-001-004', 'chat-team-0001-000000000001', '00000000-0001-0000-0000-000000000001', 'Great work everyone. Tournament is next week - let''s keep grinding!', 'text', NOW() - INTERVAL '1 hour', NOW() - INTERVAL '1 hour'),

-- Team chat messages for Tactical Titans (CS2)
('msg-team-002-001', 'chat-team-0002-000000000002', '00000000-0003-0000-0000-000000000003', 'Alright team, ESEA match tonight at 9 PM. Everyone confirm attendance', 'text', NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day'),
('msg-team-002-002', 'chat-team-0002-000000000002', '00000000-0007-0000-0000-000000000007', 'Confirmed. I''ll have my AWP warmed up 🎯', 'text', NOW() - INTERVAL '1 day' + INTERVAL '3 minutes', NOW() - INTERVAL '1 day' + INTERVAL '3 minutes'),
('msg-team-002-003', 'chat-team-0002-000000000002', '00000000-0012-0000-0000-000000000012', 'Ready to go. I analyzed their Mirage T-side - they always go A ramp first', 'text', NOW() - INTERVAL '1 day' + INTERVAL '7 minutes', NOW() - INTERVAL '1 day' + INTERVAL '7 minutes'),
('msg-team-002-004', 'chat-team-0002-000000000002', '00000000-0016-0000-0000-000000000016', 'Confirmed! Let''s show them our new B site execute', 'text', NOW() - INTERVAL '1 day' + INTERVAL '12 minutes', NOW() - INTERVAL '1 day' + INTERVAL '12 minutes'),
('msg-team-002-005', 'chat-team-0002-000000000002', '00000000-0003-0000-0000-000000000003', 'Excellent. Remember - communication is key. Call everything you see', 'text', NOW() - INTERVAL '30 minutes', NOW() - INTERVAL '30 minutes'),

-- Team chat messages for Weekend Warriors (Casual OW2)
('msg-team-003-001', 'chat-team-0003-000000000003', '00000000-0006-0000-0000-000000000006', 'Hey everyone! Saturday game night is still on. Who''s available?', 'text', NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days'),
('msg-team-003-002', 'chat-team-0003-000000000003', '00000000-0002-0000-0000-000000000002', 'I''ll be there! Been practicing my Ana sleeps 😴', 'text', NOW() - INTERVAL '3 days' + INTERVAL '15 minutes', NOW() - INTERVAL '3 days' + INTERVAL '15 minutes'),
('msg-team-003-003', 'chat-team-0003-000000000003', '00000000-0014-0000-0000-000000000014', 'Count me in! I''ll bring the positive vibes as always 😊', 'text', NOW() - INTERVAL '3 days' + INTERVAL '25 minutes', NOW() - INTERVAL '3 days' + INTERVAL '25 minutes'),
('msg-team-003-004', 'chat-team-0003-000000000003', '00000000-0019-0000-0000-000000000019', 'I can flex to whatever role we need. Just happy to play with you all!', 'text', NOW() - INTERVAL '3 days' + INTERVAL '30 minutes', NOW() - INTERVAL '3 days' + INTERVAL '30 minutes'),
('msg-team-003-005', 'chat-team-0003-000000000003', '00000000-0006-0000-0000-000000000006', 'Perfect! This is why I love this team. See you all Saturday! 🎮', 'text', NOW() - INTERVAL '2 hours', NOW() - INTERVAL '2 hours'),

-- Team chat messages for Rift Dominators (LoL)
('msg-team-004-001', 'chat-team-0004-000000000004', '00000000-0005-0000-0000-000000000005', 'Ranked 5s tonight. We''re 2 wins away from Diamond promos!', 'text', NOW() - INTERVAL '6 hours', NOW() - INTERVAL '6 hours'),
('msg-team-004-002', 'chat-team-0004-000000000004', '00000000-0018-0000-0000-000000000018', 'I''ve been studying the meta. Azir is really strong mid right now', 'text', NOW() - INTERVAL '6 hours' + INTERVAL '10 minutes', NOW() - INTERVAL '6 hours' + INTERVAL '10 minutes'),
('msg-team-004-003', 'chat-team-0004-000000000004', '00000000-0009-0000-0000-000000000009', 'I can play Thresh or Nautilus for engage. Whatever the team needs', 'text', NOW() - INTERVAL '6 hours' + INTERVAL '18 minutes', NOW() - INTERVAL '6 hours' + INTERVAL '18 minutes'),
('msg-team-004-004', 'chat-team-0004-000000000004', '00000000-0005-0000-0000-000000000005', 'Let''s focus on our macro game. We''ve got the mechanics, just need better rotations', 'text', NOW() - INTERVAL '45 minutes', NOW() - INTERVAL '45 minutes'),

-- Team chat messages for Boost Bandits (Rocket League)
('msg-team-005-001', 'chat-team-0005-000000000005', '00000000-0013-0000-0000-000000000013', 'Tournament bracket is out! We''re seeded 3rd 🚀', 'text', NOW() - INTERVAL '4 hours', NOW() - INTERVAL '4 hours'),
('msg-team-005-002', 'chat-team-0005-000000000005', '00000000-0017-0000-0000-000000000017', 'YES! Time to show everyone our ceiling shots! Let''s GO! 🔥', 'text', NOW() - INTERVAL '4 hours' + INTERVAL '5 minutes', NOW() - INTERVAL '4 hours' + INTERVAL '5 minutes'),
('msg-team-005-003', 'chat-team-0005-000000000005', '00000000-0013-0000-0000-000000000013', 'Our rotation has been on point in scrims. Keep that energy up!', 'text', NOW() - INTERVAL '4 hours' + INTERVAL '12 minutes', NOW() - INTERVAL '4 hours' + INTERVAL '12 minutes'),
('msg-team-005-004', 'chat-team-0005-000000000005', '00000000-0017-0000-0000-000000000017', 'We''ve got this! Championship mentality! 🏆', 'text', NOW() - INTERVAL '3 hours', NOW() - INTERVAL '3 hours');

-- Grant necessary permissions
GRANT SELECT ON chats TO anon;
GRANT SELECT ON chats TO authenticated;
GRANT SELECT ON chat_participants TO anon;
GRANT SELECT ON chat_participants TO authenticated;
GRANT SELECT ON chat_messages TO anon;
GRANT SELECT ON chat_messages TO authenticated;
