// Chat system types based on TeamHunt messaging requirements

export interface Chat {
  id: string
  type: 'direct' | 'team'
  name?: string // For team chats, null for direct messages
  team_id?: string // Only for team chats
  created_at: string
  updated_at: string
  // Computed fields
  participants?: ChatParticipant[]
  last_message?: ChatMessage
  unread_count?: number
}

export interface ChatParticipant {
  id: string
  chat_id: string
  user_id: string
  joined_at: string
  last_read_at: string
  // Joined profile data
  profile?: {
    id: string
    display_name: string
    avatar_url?: string
  }
}

export interface ChatMessage {
  id: string
  chat_id: string
  sender_id: string
  content: string
  message_type: 'text' | 'image' | 'system'
  metadata: Record<string, any>
  created_at: string
  updated_at: string
  // Joined profile data
  sender?: {
    id: string
    display_name: string
    avatar_url?: string
  }
}

export interface CreateChatRequest {
  type: 'direct' | 'team'
  name?: string
  team_id?: string
  participant_ids: string[]
}

export interface SendMessageRequest {
  chat_id: string
  content: string
  message_type?: 'text' | 'image' | 'system'
  metadata?: Record<string, any>
}

export interface ChatRoom {
  id: string
  name: string
  type: 'direct' | 'team'
  team_id?: string
  participants: string[]
  last_message?: {
    content: string
    created_at: string
    sender_name: string
  }
  unread_count?: number
  avatar_url?: string
}

// Real-time subscription types
export interface RealtimeMessage {
  eventType: 'INSERT' | 'UPDATE' | 'DELETE'
  new: ChatMessage
  old?: ChatMessage
}

export interface RealtimeChat {
  eventType: 'INSERT' | 'UPDATE' | 'DELETE'
  new: Chat
  old?: Chat
}

export interface RealtimeParticipant {
  eventType: 'INSERT' | 'UPDATE' | 'DELETE'
  new: ChatParticipant
  old?: ChatParticipant
}

// Hook return types
export interface UseChatReturn {
  chats: Chat[]
  loading: boolean
  error: string | null
  createDirectChat: (participantId: string) => Promise<Chat | null>
  createTeamChat: (teamId: string, name: string) => Promise<Chat | null>
  refreshChats: () => Promise<void>
}

export interface UseMessagesReturn {
  messages: ChatMessage[]
  loading: boolean
  error: string | null
  sendMessage: (content: string, type?: 'text' | 'image' | 'system') => Promise<void>
  markAsRead: () => Promise<void>
  refreshMessages: () => Promise<void>
}

export interface UseRealtimeReturn {
  isConnected: boolean
  subscribe: (chatId: string) => void
  unsubscribe: () => void
}