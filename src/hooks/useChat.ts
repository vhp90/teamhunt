import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/hooks/use-auth'
import { Chat, CreateChatRequest, UseChatReturn } from '@/types/chat'
import { getDemoChats, shouldShowDemoData } from '@/lib/demo-data'

export function useChat(): UseChatReturn {
  const { user } = useAuth()
  const [chats, setChats] = useState<Chat[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchChats = useCallback(async () => {
    if (!user) {
      setChats([])
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      // Fetch chats where user is a participant
      const { data: chatData, error: chatError } = await supabase
        .from('chats')
        .select(`
          *,
          chat_participants!inner (
            user_id,
            last_read_at,
            profiles!chat_participants_user_id_fkey (
              id,
              display_name,
              avatar_url
            )
          ),
          chat_messages (
            id,
            content,
            created_at,
            sender_id,
            profiles!chat_messages_sender_id_fkey (
              display_name,
              avatar_url
            )
          )
        `)
        .eq('chat_participants.user_id', user.id)
        .order('updated_at', { ascending: false })

      if (chatError) throw chatError

      // Process chats with participants and last message
      const processedChats: Chat[] = chatData?.map(chat => {
        const participants = chat.chat_participants || []
        const messages = chat.chat_messages || []
        const lastMessage = messages.length > 0 
          ? messages.sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0]
          : undefined

        // Calculate unread count
        const userParticipant = participants.find((p: any) => p.user_id === user.id)
        const lastReadAt = userParticipant?.last_read_at
        const unreadCount = lastReadAt 
          ? messages.filter((m: any) => new Date(m.created_at) > new Date(lastReadAt)).length
          : messages.length

        return {
          ...chat,
          participants,
          last_message: lastMessage,
          unread_count: unreadCount
        }
      }) || []

      // If user has no chats, show demo chats to make the platform appear active
      if (shouldShowDemoData(processedChats.length)) {
        const demoChats = getDemoChats(user.id)
        setChats(demoChats)
      } else {
        setChats(processedChats)
      }
    } catch (err) {
      console.error('Error fetching chats:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch chats')
    } finally {
      setLoading(false)
    }
  }, [user])

  const createDirectChat = useCallback(async (participantId: string): Promise<Chat | null> => {
    if (!user) return null

    try {
      setError(null)

      // Check if direct chat already exists
      const { data: existingChat } = await supabase
        .from('chats')
        .select(`
          *,
          chat_participants!inner (user_id)
        `)
        .eq('type', 'direct')
        .eq('chat_participants.user_id', user.id)

      // Find chat that has both users as participants
      const directChat = existingChat?.find(chat => {
        const participantIds = chat.chat_participants.map((p: any) => p.user_id)
        return participantIds.includes(participantId) && participantIds.length === 2
      })

      if (directChat) {
        return directChat as Chat
      }

      // Create new direct chat
      const { data: newChat, error: chatError } = await supabase
        .from('chats')
        .insert({
          type: 'direct',
          name: null
        })
        .select()
        .single()

      if (chatError) throw chatError

      // Add participants
      const { error: participantError } = await supabase
        .from('chat_participants')
        .insert([
          { chat_id: newChat.id, user_id: user.id },
          { chat_id: newChat.id, user_id: participantId }
        ])

      if (participantError) throw participantError

      await refreshChats()
      return newChat as Chat
    } catch (err) {
      console.error('Error creating direct chat:', err)
      setError(err instanceof Error ? err.message : 'Failed to create chat')
      return null
    }
  }, [user])

  const createTeamChat = useCallback(async (teamId: string, name: string): Promise<Chat | null> => {
    if (!user) return null

    try {
      setError(null)

      // Check if team chat already exists
      const { data: existingChat } = await supabase
        .from('chats')
        .select('*')
        .eq('type', 'team')
        .eq('team_id', teamId)
        .single()

      if (existingChat) {
        return existingChat as Chat
      }

      // Create new team chat
      const { data: newChat, error: chatError } = await supabase
        .from('chats')
        .insert({
          type: 'team',
          name,
          team_id: teamId
        })
        .select()
        .single()

      if (chatError) throw chatError

      // Get team members and add as participants
      const { data: teamMembers } = await supabase
        .from('team_members')
        .select('profile_id')
        .eq('team_id', teamId)

      if (teamMembers && teamMembers.length > 0) {
        const participants = teamMembers.map(member => ({
          chat_id: newChat.id,
          user_id: member.profile_id
        }))

        const { error: participantError } = await supabase
          .from('chat_participants')
          .insert(participants)

        if (participantError) throw participantError
      }

      await refreshChats()
      return newChat as Chat
    } catch (err) {
      console.error('Error creating team chat:', err)
      setError(err instanceof Error ? err.message : 'Failed to create team chat')
      return null
    }
  }, [user])

  const refreshChats = useCallback(async () => {
    await fetchChats()
  }, [fetchChats])

  useEffect(() => {
    fetchChats()
  }, [fetchChats])

  return {
    chats,
    loading,
    error,
    createDirectChat,
    createTeamChat,
    refreshChats
  }
}