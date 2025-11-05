import { Chat, ChatMessage } from '@/types/chat'

// Demo user profiles that match our database demo users
export const DEMO_USERS = [
  {
    id: '00000000-0001-0000-0000-000000000001',
    display_name: 'ProGamerMike',
    avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ProGamerMike',
    email: 'mike.chen@demo.teamhunt.com'
  },
  {
    id: '00000000-0002-0000-0000-000000000002',
    display_name: 'EmmaSupportMain',
    avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=EmmaSupportMain',
    email: 'emma.rodriguez@demo.teamhunt.com'
  },
  {
    id: '00000000-0003-0000-0000-000000000003',
    display_name: 'TechNinjaAlex',
    avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=TechNinjaAlex',
    email: 'alex.kim@demo.teamhunt.com'
  },
  {
    id: '00000000-0004-0000-0000-000000000004',
    display_name: 'StreamerSarah',
    avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=StreamerSarah',
    email: 'sarah.johnson@demo.teamhunt.com'
  },
  {
    id: '00000000-0005-0000-0000-000000000005',
    display_name: 'GrindMasterJake',
    avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=GrindMasterJake',
    email: 'jake.wilson@demo.teamhunt.com'
  }
]

// Demo chat conversations
export const getDemoChats = (currentUserId: string): Chat[] => {
  const now = new Date()
  const hoursAgo = (hours: number) => new Date(now.getTime() - hours * 60 * 60 * 1000)
  const daysAgo = (days: number) => new Date(now.getTime() - days * 24 * 60 * 60 * 1000)

  return [
    {
      id: 'demo-chat-1',
      type: 'direct',
      name: undefined,
      team_id: undefined,
      created_at: daysAgo(3).toISOString(),
      updated_at: hoursAgo(2).toISOString(),
      participants: [
        {
          id: 'demo-participant-1-1',
          chat_id: 'demo-chat-1',
          user_id: currentUserId,
          joined_at: daysAgo(3).toISOString(),
          last_read_at: hoursAgo(2).toISOString(),
          profile: {
            id: currentUserId,
            display_name: 'You',
            avatar_url: undefined
          }
        },
        {
          id: 'demo-participant-1-2',
          chat_id: 'demo-chat-1',
          user_id: DEMO_USERS[0].id,
          joined_at: daysAgo(3).toISOString(),
          last_read_at: hoursAgo(1).toISOString(),
          profile: DEMO_USERS[0]
        }
      ],
      last_message: {
        id: 'demo-msg-1-4',
        chat_id: 'demo-chat-1',
        sender_id: DEMO_USERS[0].id,
        content: 'Sounds good! I\'ll be online around 8 PM. Ready to climb to Radiant! 🚀',
        message_type: 'text',
        metadata: {},
        created_at: hoursAgo(2).toISOString(),
        updated_at: hoursAgo(2).toISOString(),
        sender: {
          id: DEMO_USERS[0].id,
          display_name: DEMO_USERS[0].display_name,
          avatar_url: DEMO_USERS[0].avatar_url
        }
      },
      unread_count: 1
    },
    {
      id: 'demo-chat-2',
      type: 'direct',
      name: undefined,
      team_id: undefined,
      created_at: daysAgo(2).toISOString(),
      updated_at: hoursAgo(4).toISOString(),
      participants: [
        {
          id: 'demo-participant-2-1',
          chat_id: 'demo-chat-2',
          user_id: currentUserId,
          joined_at: daysAgo(2).toISOString(),
          last_read_at: hoursAgo(5).toISOString(),
          profile: {
            id: currentUserId,
            display_name: 'You',
            avatar_url: undefined
          }
        },
        {
          id: 'demo-participant-2-2',
          chat_id: 'demo-chat-2',
          user_id: DEMO_USERS[1].id,
          joined_at: daysAgo(2).toISOString(),
          last_read_at: hoursAgo(4).toISOString(),
          profile: DEMO_USERS[1]
        }
      ],
      last_message: {
        id: 'demo-msg-2-3',
        chat_id: 'demo-chat-2',
        sender_id: DEMO_USERS[1].id,
        content: 'Perfect! Support mains unite! 💪 Let\'s duo queue and show them how it\'s done!',
        message_type: 'text',
        metadata: {},
        created_at: hoursAgo(4).toISOString(),
        updated_at: hoursAgo(4).toISOString(),
        sender: {
          id: DEMO_USERS[1].id,
          display_name: DEMO_USERS[1].display_name,
          avatar_url: DEMO_USERS[1].avatar_url
        }
      },
      unread_count: 2
    },
    {
      id: 'demo-chat-3',
      type: 'direct',
      name: undefined,
      team_id: undefined,
      created_at: daysAgo(1).toISOString(),
      updated_at: hoursAgo(6).toISOString(),
      participants: [
        {
          id: 'demo-participant-3-1',
          chat_id: 'demo-chat-3',
          user_id: currentUserId,
          joined_at: daysAgo(1).toISOString(),
          last_read_at: hoursAgo(8).toISOString(),
          profile: {
            id: currentUserId,
            display_name: 'You',
            avatar_url: undefined
          }
        },
        {
          id: 'demo-participant-3-2',
          chat_id: 'demo-chat-3',
          user_id: DEMO_USERS[2].id,
          joined_at: daysAgo(1).toISOString(),
          last_read_at: hoursAgo(6).toISOString(),
          profile: DEMO_USERS[2]
        }
      ],
      last_message: {
        id: 'demo-msg-3-2',
        chat_id: 'demo-chat-3',
        sender_id: DEMO_USERS[2].id,
        content: 'Your CS2 strats are insane! 🔥 Want to practice some executes together?',
        message_type: 'text',
        metadata: {},
        created_at: hoursAgo(6).toISOString(),
        updated_at: hoursAgo(6).toISOString(),
        sender: {
          id: DEMO_USERS[2].id,
          display_name: DEMO_USERS[2].display_name,
          avatar_url: DEMO_USERS[2].avatar_url
        }
      },
      unread_count: 1
    }
  ]
}

// Demo chat messages for a specific chat
export const getDemoChatMessages = (chatId: string, currentUserId: string): ChatMessage[] => {
  const now = new Date()
  const hoursAgo = (hours: number) => new Date(now.getTime() - hours * 60 * 60 * 1000)
  const daysAgo = (days: number) => new Date(now.getTime() - days * 24 * 60 * 60 * 1000)

  const messagesByChat: Record<string, ChatMessage[]> = {
    'demo-chat-1': [
      {
        id: 'demo-msg-1-1',
        chat_id: chatId,
        sender_id: DEMO_USERS[0].id,
        content: 'Hey! Saw your Valorant gameplay, your aim is incredible! 🎯',
        message_type: 'text',
        metadata: {},
        created_at: daysAgo(3).toISOString(),
        updated_at: daysAgo(3).toISOString(),
        sender: DEMO_USERS[0]
      },
      {
        id: 'demo-msg-1-2',
        chat_id: chatId,
        sender_id: currentUserId,
        content: 'Thanks! Your game sense is amazing too. Want to duo queue sometime?',
        message_type: 'text',
        metadata: {},
        created_at: daysAgo(3).toISOString(),
        updated_at: daysAgo(3).toISOString(),
        sender: {
          id: currentUserId,
          display_name: 'You',
          avatar_url: undefined
        }
      },
      {
        id: 'demo-msg-1-3',
        chat_id: chatId,
        sender_id: DEMO_USERS[0].id,
        content: 'Absolutely! I could learn a lot from your entry fragging. When are you free?',
        message_type: 'text',
        metadata: {},
        created_at: daysAgo(2).toISOString(),
        updated_at: daysAgo(2).toISOString(),
        sender: DEMO_USERS[0]
      },
      {
        id: 'demo-msg-1-4',
        chat_id: chatId,
        sender_id: DEMO_USERS[0].id,
        content: 'Sounds good! I\'ll be online around 8 PM. Ready to climb to Radiant! 🚀',
        message_type: 'text',
        metadata: {},
        created_at: hoursAgo(2).toISOString(),
        updated_at: hoursAgo(2).toISOString(),
        sender: DEMO_USERS[0]
      }
    ],
    'demo-chat-2': [
      {
        id: 'demo-msg-2-1',
        chat_id: chatId,
        sender_id: DEMO_USERS[1].id,
        content: 'Your support plays are so clean! 🌟 I love how you position yourself.',
        message_type: 'text',
        metadata: {},
        created_at: daysAgo(1).toISOString(),
        updated_at: daysAgo(1).toISOString(),
        sender: DEMO_USERS[1]
      },
      {
        id: 'demo-msg-2-2',
        chat_id: chatId,
        sender_id: currentUserId,
        content: 'Thank you! I main support too, we should definitely team up! 💪',
        message_type: 'text',
        metadata: {},
        created_at: hoursAgo(8).toISOString(),
        updated_at: hoursAgo(8).toISOString(),
        sender: {
          id: currentUserId,
          display_name: 'You',
          avatar_url: undefined
        }
      },
      {
        id: 'demo-msg-2-3',
        chat_id: chatId,
        sender_id: DEMO_USERS[1].id,
        content: 'Perfect! Support mains unite! 💪 Let\'s duo queue and show them how it\'s done!',
        message_type: 'text',
        metadata: {},
        created_at: hoursAgo(4).toISOString(),
        updated_at: hoursAgo(4).toISOString(),
        sender: DEMO_USERS[1]
      }
    ],
    'demo-chat-3': [
      {
        id: 'demo-msg-3-1',
        chat_id: chatId,
        sender_id: DEMO_USERS[2].id,
        content: 'Your tactical approach in CS2 is next level! 🧠',
        message_type: 'text',
        metadata: {},
        created_at: daysAgo(1).toISOString(),
        updated_at: daysAgo(1).toISOString(),
        sender: DEMO_USERS[2]
      },
      {
        id: 'demo-msg-3-2',
        chat_id: chatId,
        sender_id: DEMO_USERS[2].id,
        content: 'Your CS2 strats are insane! 🔥 Want to practice some executes together?',
        message_type: 'text',
        metadata: {},
        created_at: hoursAgo(6).toISOString(),
        updated_at: hoursAgo(6).toISOString(),
        sender: DEMO_USERS[2]
      }
    ]
  }

  return messagesByChat[chatId] || []
}

// Demo connection requests
export interface DemoConnectionRequest {
  id: string
  sender_id: string
  receiver_id: string
  team_id?: string
  request_type: 'friend' | 'team_invite' | 'team_join'
  status: 'pending' | 'accepted' | 'rejected'
  message?: string
  created_at: string
  sender?: {
    display_name: string
    avatar_url?: string
  }
  receiver?: {
    display_name: string
    avatar_url?: string
  }
  team?: {
    name: string
    game_id: string
  }
}

export const getDemoConnectionRequests = (currentUserId: string): {
  incoming: DemoConnectionRequest[]
  outgoing: DemoConnectionRequest[]
} => {
  const now = new Date()
  const hoursAgo = (hours: number) => new Date(now.getTime() - hours * 60 * 60 * 1000)
  const daysAgo = (days: number) => new Date(now.getTime() - days * 24 * 60 * 60 * 1000)

  const incoming: DemoConnectionRequest[] = [
    {
      id: 'demo-req-in-1',
      sender_id: DEMO_USERS[0].id,
      receiver_id: currentUserId,
      request_type: 'friend',
      status: 'pending',
      message: 'Hey! Great game yesterday, want to be friends? Your Valorant skills are incredible! 🎯',
      created_at: daysAgo(2).toISOString(),
      sender: DEMO_USERS[0]
    },
    {
      id: 'demo-req-in-2',
      sender_id: DEMO_USERS[1].id,
      receiver_id: currentUserId,
      team_id: 'demo-team-1',
      request_type: 'team_invite',
      status: 'pending',
      message: 'We need a skilled player for our competitive team. Your gameplay is exactly what we\'re looking for!',
      created_at: daysAgo(1).toISOString(),
      sender: DEMO_USERS[1],
      team: {
        name: 'Radiant Reapers',
        game_id: 'valorant'
      }
    },
    {
      id: 'demo-req-in-3',
      sender_id: DEMO_USERS[2].id,
      receiver_id: currentUserId,
      request_type: 'friend',
      status: 'pending',
      message: 'Your CS2 strats are next level! Want to connect and maybe practice together?',
      created_at: hoursAgo(12).toISOString(),
      sender: DEMO_USERS[2]
    },
    {
      id: 'demo-req-in-4',
      sender_id: DEMO_USERS[3].id,
      receiver_id: currentUserId,
      team_id: 'demo-team-2',
      request_type: 'team_invite',
      status: 'pending',
      message: 'Perfect support player for our Overwatch team. Join us for some competitive matches!',
      created_at: hoursAgo(8).toISOString(),
      sender: DEMO_USERS[3],
      team: {
        name: 'Tactical Titans',
        game_id: 'overwatch2'
      }
    }
  ]

  const outgoing: DemoConnectionRequest[] = [
    {
      id: 'demo-req-out-1',
      sender_id: currentUserId,
      receiver_id: DEMO_USERS[4].id,
      request_type: 'friend',
      status: 'pending',
      message: 'Your grind mentality is inspiring! Want to be friends and climb together?',
      created_at: daysAgo(3).toISOString(),
      receiver: DEMO_USERS[4]
    },
    {
      id: 'demo-req-out-2',
      sender_id: currentUserId,
      receiver_id: DEMO_USERS[0].id,
      team_id: 'demo-team-3',
      request_type: 'team_join',
      status: 'pending',
      message: 'I\'m a dedicated player looking for a serious competitive team. I can practice 4+ hours daily!',
      created_at: daysAgo(1).toISOString(),
      receiver: DEMO_USERS[0],
      team: {
        name: 'Elite Esports',
        game_id: 'cs2'
      }
    }
  ]

  return { incoming, outgoing }
}

// Demo dashboard activity
export const getDemoDashboardActivity = (currentUserId: string) => {
  const now = new Date()
  const hoursAgo = (hours: number) => new Date(now.getTime() - hours * 60 * 60 * 1000)
  const daysAgo = (days: number) => new Date(now.getTime() - days * 24 * 60 * 60 * 1000)

  return [
    {
      id: 'demo-activity-1',
      type: 'friend_request',
      message: 'ProGamerMike sent you a friend request',
      created_at: daysAgo(2).toISOString(),
      sender: DEMO_USERS[0]
    },
    {
      id: 'demo-activity-2',
      type: 'team_invite',
      message: 'EmmaSupportMain invited you to join Radiant Reapers',
      created_at: daysAgo(1).toISOString(),
      sender: DEMO_USERS[1]
    },
    {
      id: 'demo-activity-3',
      type: 'message',
      message: 'TechNinjaAlex sent you a message',
      created_at: hoursAgo(6).toISOString(),
      sender: DEMO_USERS[2]
    },
    {
      id: 'demo-activity-4',
      type: 'team_invite',
      message: 'StreamerSarah invited you to join Tactical Titans',
      created_at: hoursAgo(8).toISOString(),
      sender: DEMO_USERS[3]
    }
  ]
}

// Helper function to check if user should see demo data
export const shouldShowDemoData = (realDataCount: number, threshold: number = 0): boolean => {
  return realDataCount <= threshold
}