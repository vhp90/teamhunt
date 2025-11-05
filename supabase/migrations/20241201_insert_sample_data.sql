-- Insert sample teams (using placeholder UUIDs - these would need to be real user IDs in production)
INSERT INTO teams (name, description, game_focus, skill_requirement, team_size, current_members, looking_for_roles, captain_id) VALUES
('Apex Legends Pro Team', 'Competitive team looking for skilled players to compete in tournaments', 'Apex Legends', 'Advanced', 3, 2, ARRAY['Support Player', 'Entry Fragger'], '00000000-0000-0000-0000-000000000001'),
('Valorant Casual Squad', 'Friendly team for casual ranked games and fun', 'Valorant', 'Intermediate', 5, 3, ARRAY['Duelist', 'Controller'], '00000000-0000-0000-0000-000000000002'),
('CS2 Competitive Team', 'Serious team aiming for ESEA leagues', 'Counter-Strike 2', 'Expert', 5, 4, ARRAY['AWPer'], '00000000-0000-0000-0000-000000000003'),
('League of Legends Flex', 'Looking for players to climb ranked flex queue', 'League of Legends', 'Casual', 5, 2, ARRAY['ADC', 'Support', 'Jungle'], '00000000-0000-0000-0000-000000000004'),
('Overwatch 2 Push Team', 'Competitive team focusing on push maps', 'Overwatch 2', 'Advanced', 6, 4, ARRAY['Tank', 'Support'], '00000000-0000-0000-0000-000000000005')
ON CONFLICT DO NOTHING;