# TeamHunt - Technical Architecture Document

## 1. Architecture Design

```mermaid
graph TD
  A[User Browser] --> B[Next.js Frontend Application]
  B --> C[Supabase SDK]
  C --> D[Supabase Service]
  
  subgraph "Frontend Layer"
    B
    E[React Components]
    F[Tailwind CSS Styling]
    G[TypeScript Types]
  end
  
  subgraph "Service Layer (Provided by Supabase)"
    D
    H[PostgreSQL Database]
    I[Authentication Service]
    J[Realtime Service]
    K[Storage Service]
  end
  
  subgraph "Deployment"
    L[Cloudflare Pages]
  end
  
  B --> E
  B --> F
  B --> G
  D --> H
  D --> I
  D --> J
  D --> K
  B --> L
```

## 2. Technology Description

**Frontend Excellence Stack:**
- **Core**: Next.js@14 + React@18 + TypeScript@5 for robust development experience
- **Styling**: Tailwind CSS@3 with custom gaming theme configuration
- **Animations**: Framer Motion@10 + React Spring@9 for sophisticated animations
- **UI Components**: Headless UI@1.7 + Radix UI for accessible, customizable components
- **Visual Effects**: Lottie React@2.4 for complex animations + React Loading Skeleton@3.3
- **Notifications**: React Hot Toast@2.4 with custom gaming-themed styling
- **Icons**: Lucide React@0.263 + custom gaming iconography
- **Performance**: React Query@4 for optimized data fetching and caching

**Backend Simplicity Stack:**
- **Database & Auth**: Supabase (PostgreSQL, Authentication, Realtime, Storage)
- **API Strategy**: Minimal custom API routes, leverage Supabase client SDK directly
- **Real-time**: Supabase Realtime for chat and live updates
- **File Storage**: Supabase Storage for user avatars and team images

**Deployment & Performance:**
- **Hosting**: Cloudflare Pages with edge optimization
- **CDN**: Cloudflare CDN for global asset delivery
- **Analytics**: Simple Supabase analytics (no complex tracking)

## 3. Route Definitions
| Route | Purpose |
|-------|---------|
| / | Landing page with platform overview and call-to-action |
| /auth | Authentication page for login and registration |
| /onboard | Onboarding form for new user profile setup |
| /discover | Search and discovery page for finding players and teams |
| /profile/[id] | User profile page for viewing and editing user information |
| /team/[id] | Team page with member management and group chat |
| /chat | Unified messaging interface for all conversations |
| /dashboard | Personal dashboard for managing profile, teams, and requests |

## 4. API Definitions

### 4.1 Core API

**User Authentication**
```
POST /api/auth/signup
```
Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| email | string | true | User email address |
| password | string | true | User password (min 8 characters) |
| confirmPassword | string | true | Password confirmation |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| user | User | Created user object |
| session | Session | Authentication session |

**User Profile Management**
```
PUT /api/users/profile
```
Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| displayName | string | true | User display name |
| games | string[] | true | Array of preferred games |
| skillLevel | string | true | User skill level (beginner/intermediate/advanced/expert) |
| preferredRoles | string[] | true | Array of preferred gaming roles |
| timezone | string | true | User timezone |
| availability | object | true | Gaming schedule preferences |

**Team Management**
```
POST /api/teams/create
```
Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| name | string | true | Team name |
| description | string | false | Team description |
| game | string | true | Primary game for the team |
| maxMembers | number | true | Maximum team size |
| requirements | object | false | Skill and role requirements |

**Connection Requests**
```
POST /api/requests/send
```
Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| targetUserId | string | true | ID of user to connect with |
| type | string | true | Request type (friend/team_invite) |
| message | string | false | Optional message with request |

**Real-time Chat**
```
POST /api/chat/send
```
Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| chatId | string | true | Chat room identifier |
| message | string | true | Message content |
| type | string | true | Message type (text/image/system) |

Example Request:
```json
{
  "email": "player@example.com",
  "password": "securepass123",
  "confirmPassword": "securepass123"
}
```

## 5. Server Architecture Diagram

```mermaid
graph TD
  A[Next.js Frontend] --> B[Supabase Client SDK]
  B --> C[Supabase API Gateway]
  C --> D[Authentication Service]
  C --> E[Database Service]
  C --> F[Realtime Service]
  C --> G[Storage Service]
  
  subgraph "Supabase Backend Services"
    D
    E
    F
    G
    H[Row Level Security]
    I[Database Functions]
    J[Triggers & Webhooks]
  end
  
  E --> H
  E --> I
  E --> J
```

## 6. Data Model

### 6.1 Data Model Definition

```mermaid
erDiagram
  USERS ||--o{ USER_GAMES : has
  USERS ||--o{ TEAM_MEMBERS : belongs_to
  USERS ||--o{ CONNECTION_REQUESTS : sends
  USERS ||--o{ CONNECTION_REQUESTS : receives
  USERS ||--o{ CHAT_MESSAGES : sends
  
  TEAMS ||--o{ TEAM_MEMBERS : contains
  TEAMS ||--o{ TEAM_CHATS : has
  
  CHATS ||--o{ CHAT_MESSAGES : contains
  CHATS ||--o{ CHAT_PARTICIPANTS : includes
  
  USERS {
    uuid id PK
    string email UK
    string display_name
    string avatar_url
    string timezone
    jsonb availability
    timestamp created_at
    timestamp updated_at
  }
  
  USER_GAMES {
    uuid id PK
    uuid user_id FK
    string game_name
    string skill_level
    string rank
    string[] preferred_roles
    timestamp created_at
  }
  
  TEAMS {
    uuid id PK
    string name
    string description
    string game
    uuid captain_id FK
    integer max_members
    jsonb requirements
    timestamp created_at
    timestamp updated_at
  }
  
  TEAM_MEMBERS {
    uuid id PK
    uuid team_id FK
    uuid user_id FK
    string role
    string status
    timestamp joined_at
  }
  
  CONNECTION_REQUESTS {
    uuid id PK
    uuid sender_id FK
    uuid receiver_id FK
    string type
    string status
    string message
    timestamp created_at
    timestamp updated_at
  }
  
  CHATS {
    uuid id PK
    string type
    string name
    uuid team_id FK
    timestamp created_at
    timestamp updated_at
  }
  
  CHAT_PARTICIPANTS {
    uuid id PK
    uuid chat_id FK
    uuid user_id FK
    timestamp joined_at
    timestamp last_read_at
  }
  
  CHAT_MESSAGES {
    uuid id PK
    uuid chat_id FK
    uuid sender_id FK
    text content
    string message_type
    jsonb metadata
    timestamp created_at
  }
```

### 6.2 Data Definition Language

**Users Table**
```sql
-- Create users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    display_name VARCHAR(100) NOT NULL,
    avatar_url TEXT,
    timezone VARCHAR(50) DEFAULT 'UTC',
    availability JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_display_name ON users(display_name);

-- Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON users TO anon;
GRANT ALL PRIVILEGES ON users TO authenticated;

-- RLS Policies
CREATE POLICY "Users can view all profiles" ON users FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON users FOR UPDATE USING (auth.uid() = id);
```

**User Games Table**
```sql
-- Create user_games table
CREATE TABLE user_games (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    game_name VARCHAR(100) NOT NULL,
    skill_level VARCHAR(20) CHECK (skill_level IN ('beginner', 'intermediate', 'advanced', 'expert')),
    rank VARCHAR(50),
    preferred_roles TEXT[] DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_user_games_user_id ON user_games(user_id);
CREATE INDEX idx_user_games_game_name ON user_games(game_name);
CREATE INDEX idx_user_games_skill_level ON user_games(skill_level);

-- Row Level Security
ALTER TABLE user_games ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON user_games TO anon;
GRANT ALL PRIVILEGES ON user_games TO authenticated;

CREATE POLICY "Anyone can view user games" ON user_games FOR SELECT USING (true);
CREATE POLICY "Users can manage own games" ON user_games FOR ALL USING (auth.uid() = user_id);
```

**Teams Table**
```sql
-- Create teams table
CREATE TABLE teams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    description TEXT,
    game VARCHAR(100) NOT NULL,
    captain_id UUID REFERENCES users(id) ON DELETE CASCADE,
    max_members INTEGER DEFAULT 5,
    requirements JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_teams_game ON teams(game);
CREATE INDEX idx_teams_captain_id ON teams(captain_id);

-- Row Level Security
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON teams TO anon;
GRANT ALL PRIVILEGES ON teams TO authenticated;

CREATE POLICY "Anyone can view teams" ON teams FOR SELECT USING (true);
CREATE POLICY "Captains can manage their teams" ON teams FOR ALL USING (auth.uid() = captain_id);
```

**Team Members Table**
```sql
-- Create team_members table
CREATE TABLE team_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(50) DEFAULT 'member',
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'pending')),
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(team_id, user_id)
);

-- Create indexes
CREATE INDEX idx_team_members_team_id ON team_members(team_id);
CREATE INDEX idx_team_members_user_id ON team_members(user_id);

-- Row Level Security
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON team_members TO anon;
GRANT ALL PRIVILEGES ON team_members TO authenticated;

CREATE POLICY "Anyone can view team members" ON team_members FOR SELECT USING (true);
CREATE POLICY "Team members can manage their membership" ON team_members FOR ALL USING (auth.uid() = user_id);
```

**Connection Requests Table**
```sql
-- Create connection_requests table
CREATE TABLE connection_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sender_id UUID REFERENCES users(id) ON DELETE CASCADE,
    receiver_id UUID REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(20) CHECK (type IN ('friend', 'team_invite')),
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
    message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(sender_id, receiver_id, type)
);

-- Create indexes
CREATE INDEX idx_connection_requests_sender_id ON connection_requests(sender_id);
CREATE INDEX idx_connection_requests_receiver_id ON connection_requests(receiver_id);
CREATE INDEX idx_connection_requests_status ON connection_requests(status);

-- Row Level Security
ALTER TABLE connection_requests ENABLE ROW LEVEL SECURITY;
GRANT ALL PRIVILEGES ON connection_requests TO authenticated;

CREATE POLICY "Users can manage their requests" ON connection_requests FOR ALL 
USING (auth.uid() = sender_id OR auth.uid() = receiver_id);
```

**Chats Table**
```sql
-- Create chats table
CREATE TABLE chats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type VARCHAR(20) CHECK (type IN ('direct', 'team', 'group')),
    name VARCHAR(100),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_chats_type ON chats(type);
CREATE INDEX idx_chats_team_id ON chats(team_id);

-- Row Level Security
ALTER TABLE chats ENABLE ROW LEVEL SECURITY;
GRANT ALL PRIVILEGES ON chats TO authenticated;
```

**Chat Participants Table**
```sql
-- Create chat_participants table
CREATE TABLE chat_participants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    chat_id UUID REFERENCES chats(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_read_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(chat_id, user_id)
);

-- Create indexes
CREATE INDEX idx_chat_participants_chat_id ON chat_participants(chat_id);
CREATE INDEX idx_chat_participants_user_id ON chat_participants(user_id);

-- Row Level Security
ALTER TABLE chat_participants ENABLE ROW LEVEL SECURITY;
GRANT ALL PRIVILEGES ON chat_participants TO authenticated;

CREATE POLICY "Participants can manage their chat participation" ON chat_participants FOR ALL 
USING (auth.uid() = user_id);
```

**Chat Messages Table**
```sql
-- Create chat_messages table
CREATE TABLE chat_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    chat_id UUID REFERENCES chats(id) ON DELETE CASCADE,
    sender_id UUID REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    message_type VARCHAR(20) DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'system')),
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_chat_messages_chat_id ON chat_messages(chat_id);
CREATE INDEX idx_chat_messages_sender_id ON chat_messages(sender_id);
CREATE INDEX idx_chat_messages_created_at ON chat_messages(created_at DESC);

-- Row Level Security
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
GRANT ALL PRIVILEGES ON chat_messages TO authenticated;

CREATE POLICY "Chat participants can view messages" ON chat_messages FOR SELECT 
USING (EXISTS (
    SELECT 1 FROM chat_participants 
    WHERE chat_id = chat_messages.chat_id AND user_id = auth.uid()
));

CREATE POLICY "Users can send messages to their chats" ON chat_messages FOR INSERT 
USING (auth.uid() = sender_id AND EXISTS (
    SELECT 1 FROM chat_participants 
    WHERE chat_id = chat_messages.chat_id AND user_id = auth.uid()
));
```

**Database Functions for Matchmaking**
```sql
-- Function to calculate user compatibility score
CREATE OR REPLACE FUNCTION calculate_compatibility_score(
    user1_id UUID,
    user2_id UUID
) RETURNS INTEGER AS $$
DECLARE
    score INTEGER := 0;
    common_games INTEGER;
    skill_diff INTEGER;
BEGIN
    -- Calculate common games (40% weight)
    SELECT COUNT(*) INTO common_games
    FROM user_games ug1
    JOIN user_games ug2 ON ug1.game_name = ug2.game_name
    WHERE ug1.user_id = user1_id AND ug2.user_id = user2_id;
    
    score := score + (common_games * 40);
    
    -- Calculate skill level compatibility (30% weight)
    SELECT AVG(
        CASE 
            WHEN ug1.skill_level = ug2.skill_level THEN 30
            WHEN ABS(
                CASE ug1.skill_level 
                    WHEN 'beginner' THEN 1
                    WHEN 'intermediate' THEN 2
                    WHEN 'advanced' THEN 3
                    WHEN 'expert' THEN 4
                END -
                CASE ug2.skill_level 
                    WHEN 'beginner' THEN 1
                    WHEN 'intermediate' THEN 2
                    WHEN 'advanced' THEN 3
                    WHEN 'expert' THEN 4
                END
            ) = 1 THEN 20
            ELSE 10
        END
    )::INTEGER INTO skill_diff
    FROM user_games ug1
    JOIN user_games ug2 ON ug1.game_name = ug2.game_name
    WHERE ug1.user_id = user1_id AND ug2.user_id = user2_id;
    
    score := score + COALESCE(skill_diff, 0);
    
    -- Add timezone compatibility (30% weight)
    -- This would require timezone comparison logic
    score := score + 20; -- Simplified for now
    
    RETURN LEAST(score, 100); -- Cap at 100
END;
$$ LANGUAGE plpgsql;

-- Function to get recommended users
CREATE OR REPLACE FUNCTION get_recommended_users(
    for_user_id UUID,
    limit_count INTEGER DEFAULT 10
) RETURNS TABLE (
    user_id UUID,
    display_name VARCHAR,
    compatibility_score INTEGER
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        u.id,
        u.display_name,
        calculate_compatibility_score(for_user_id, u.id) as score
    FROM users u
    WHERE u.id != for_user_id
    AND NOT EXISTS (
        SELECT 1 FROM connection_requests cr
        WHERE (cr.sender_id = for_user_id AND cr.receiver_id = u.id)
        OR (cr.sender_id = u.id AND cr.receiver_id = for_user_id)
    )
    ORDER BY score DESC
    LIMIT limit_count;
END;
$$ LANGUAGE plpgsql;
```

**Initial Data Setup**
```sql
-- Insert sample games
INSERT INTO user_games (user_id, game_name, skill_level, rank, preferred_roles) VALUES
('sample-user-id', 'League of Legends', 'intermediate', 'Gold II', ARRAY['ADC', 'Support']),
('sample-user-id', 'Valorant', 'advanced', 'Diamond I', ARRAY['Duelist', 'Controller']);

-- Create sample team
INSERT INTO teams (name, description, game, captain_id, max_members) VALUES
('Pro Gamers', 'Competitive team looking for skilled players', 'League of Legends', 'sample-user-id', 5);
```

## 7. Development Philosophy: Frontend Excellence & Backend Simplicity

### 7.1 Core Principles

**Backend Simplicity Strategy:**
- **Minimal Custom Logic**: Leverage Supabase's built-in features instead of complex custom algorithms
- **Direct Database Queries**: Use simple SELECT/INSERT/UPDATE operations without complex joins
- **Basic Matchmaking**: Simple compatibility scoring based on direct field comparisons
- **Straightforward Authentication**: Rely entirely on Supabase Auth without custom session management
- **Simple Real-time**: Use Supabase Realtime subscriptions without complex message routing

**Frontend Excellence Strategy:**
- **Sophisticated Visual Design**: Create the impression of complex backend processing through exceptional UI/UX
- **Performance Illusions**: Use loading animations and staged data loading to suggest complex operations
- **Rich Interactions**: Implement micro-animations and hover effects that suggest advanced system capabilities
- **Professional Polish**: Ensure pixel-perfect design consistency across all components and breakpoints
- **Gaming Aesthetics**: Leverage dark themes, neon accents, and gaming-inspired visual elements

### 7.2 Implementation Guidelines

**Creating Sophistication Illusions:**

**Loading State Management:**
```typescript
// Example: Artificial loading delays to suggest complex processing
const useMatchmakingSearch = () => {
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  
  const searchPlayers = async (filters) => {
    setLoading(true);
    setProgress(0);
    
    // Stage 1: "Analyzing preferences" (500ms)
    await new Promise(resolve => setTimeout(resolve, 500));
    setProgress(33);
    
    // Stage 2: "Calculating compatibility" (700ms)
    await new Promise(resolve => setTimeout(resolve, 700));
    setProgress(66);
    
    // Stage 3: Actual database query (300ms)
    const results = await supabase.from('users').select('*');
    setProgress(100);
    
    setTimeout(() => setLoading(false), 200);
    return results;
  };
};
```

**Animation-Driven User Experience:**
```typescript
// Example: Sophisticated matchmaking visualization
const MatchmakingProgress = () => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-gray-900 p-6 rounded-lg border border-purple-500/30"
    >
      <div className="flex items-center space-x-4">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full"
        />
        <div>
          <h3 className="text-white font-semibold">Analyzing Player Compatibility</h3>
          <p className="text-gray-400 text-sm">Processing 1,247 potential matches...</p>
        </div>
      </div>
    </motion.div>
  );
};
```

**Visual Feedback Systems:**
```typescript
// Example: Real-time compatibility scoring visualization
const CompatibilityScore = ({ score }: { score: number }) => {
  return (
    <div className="relative">
      <motion.div
        className="w-16 h-16 rounded-full border-4 border-gray-700 relative"
        whileHover={{ scale: 1.1 }}
      >
        <motion.div
          className="absolute inset-0 rounded-full border-4 border-green-500"
          style={{
            background: `conic-gradient(#10b981 ${score * 3.6}deg, transparent 0deg)`
          }}
          initial={{ rotate: -90 }}
          animate={{ rotate: -90 }}
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-white font-bold text-sm">{score}%</span>
        </div>
      </motion.div>
    </div>
  );
};
```

### 7.3 Component Architecture for Consistency

**Design System Structure:**
```
src/
├── components/
│   ├── ui/                    # Base UI components (buttons, inputs, cards)
│   ├── animations/            # Reusable animation components
│   ├── gaming/               # Gaming-specific UI elements
│   └── layout/               # Layout components with consistent styling
├── styles/
│   ├── globals.css           # Global styles and CSS variables
│   ├── animations.css        # Animation keyframes and transitions
│   └── gaming-theme.css      # Gaming-specific styling
├── hooks/
│   ├── useLoadingStates.ts   # Consistent loading state management
│   ├── useAnimations.ts      # Reusable animation hooks
│   └── useGameTheme.ts       # Theme consistency hooks
└── utils/
    ├── animations.ts         # Animation utility functions
    └── theme.ts             # Theme configuration and utilities
```

**Consistency Enforcement:**
- **Unified Color Palette**: All components use centralized color tokens
- **Standardized Animations**: Consistent timing, easing, and motion patterns
- **Component Library**: Reusable components with built-in gaming aesthetics
- **Error-Free Responsive Design**: Thorough testing across all breakpoints
- **Performance Optimization**: Smooth 60fps animations on all target devices

### 7.4 Backend Implementation Strategy

**Supabase-First Approach:**
- **Authentication**: Use Supabase Auth exclusively, no custom user management
- **Database Operations**: Direct client-side queries with Row Level Security
- **Real-time Features**: Leverage Supabase Realtime for all live updates
- **File Storage**: Use Supabase Storage for all media uploads
- **API Minimalism**: Only create custom API routes when absolutely necessary

**Simple Algorithm Implementation:**
```sql
-- Example: Simplified matchmaking query
SELECT 
  u.*,
  (
    -- Simple compatibility scoring
    CASE WHEN EXISTS(
      SELECT 1 FROM user_games ug1 
      JOIN user_games ug2 ON ug1.game_name = ug2.game_name 
      WHERE ug1.user_id = $1 AND ug2.user_id = u.id
    ) THEN 80 ELSE 20 END
  ) as compatibility_score
FROM users u
WHERE u.id != $1
ORDER BY compatibility_score DESC
LIMIT 10;
```

This approach ensures that development effort is concentrated on creating an exceptional user experience through frontend excellence while maintaining backend simplicity for reliable functionality and easy maintenance.
```