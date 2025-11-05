import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/hooks/use-auth'
import { ChatMessage, SendMessageRequest, UseMessagesReturn } from '@/types/chat'
import { getDemoChatMessages } from '@/lib/demo-data'

export function useMessages(chatId: string | null): UseMessagesReturn {
  const { user } = useAuth()
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchMessages = useCallback(async () => {
    if (!chatId || !user) {
      setMessages([])
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      // Check if this is a demo chat (starts with 'demo-chat-')
      if (chatId.startsWith('demo-chat-')) {
        const demoMessages = getDemoChatMessages(chatId, user.id)
        setMessages(demoMessages)
        setLoading(false)
        return
      }

      const { data, error: messagesError } = await supabase
        .from('chat_messages')
        .select(`
          *,
          profiles!chat_messages_sender_id_fkey (
            id,
            display_name,
            avatar_url
          )
        `)
        .eq('chat_id', chatId)
        .order('created_at', { ascending: true })

      if (messagesError) throw messagesError

      const processedMessages: ChatMessage[] = data?.map(message => ({
        ...message,
        sender: message.profiles ? {
          id: message.profiles.id,
          display_name: message.profiles.display_name,
          avatar_url: message.profiles.avatar_url
        } : undefined
      })) || []

      setMessages(processedMessages)
    } catch (err) {
      console.error('Error fetching messages:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch messages')
    } finally {
      setLoading(false)
    }
  }, [chatId, user])

  const sendMessage = useCallback(async (
    content: string, 
    type: 'text' | 'image' | 'system' = 'text'
  ) => {
    if (!chatId || !user || !content.trim()) return

    // Don't allow sending messages to demo chats
    if (chatId.startsWith('demo-chat-')) {
      // For demo chats, we can add a simulated response or just ignore
      // For now, let's add the user's message to the demo chat
      const newMessage: ChatMessage = {
        id: `demo-msg-user-${Date.now()}`,
        chat_id: chatId,
        sender_id: user.id,
        content: content.trim(),
        message_type: type,
        metadata: {},
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        sender: {
          id: user.id,
          display_name: 'You',
          avatar_url: undefined
        }
      }
      setMessages(prev => [...prev, newMessage])
      return
    }

    try {
      setError(null)

      const { data, error: messageError } = await supabase
        .from('chat_messages')
        .insert({
          chat_id: chatId,
          sender_id: user.id,
          content: content.trim(),
          message_type: type,
          metadata: {}
        })
        .select(`
          *,
          profiles!chat_messages_sender_id_fkey (
            id,
            display_name,
            avatar_url
          )
        `)
        .single()

      if (messageError) throw messageError

      // Update chat's updated_at timestamp
      await supabase
        .from('chats')
        .update({ updated_at: new Date().toISOString() })
        .eq('id', chatId)

      // Add message to local state immediately for optimistic updates
      const newMessage: ChatMessage = {
        ...data,
        sender: data.profiles ? {
          id: data.profiles.id,
          display_name: data.profiles.display_name,
          avatar_url: data.profiles.avatar_url
        } : undefined
      }

      setMessages(prev => [...prev, newMessage])
    } catch (err) {
      console.error('Error sending message:', err)
      setError(err instanceof Error ? err.message : 'Failed to send message')
    }
  }, [chatId, user])

  const markAsRead = useCallback(async () => {
    if (!chatId || !user) return

    // Don't mark demo chats as read in the database
    if (chatId.startsWith('demo-chat-')) {
      return
    }

    try {
      const { error } = await supabase
        .from('chat_participants')
        .update({ last_read_at: new Date().toISOString() })
        .eq('chat_id', chatId)
        .eq('user_id', user.id)

      if (error) throw error
    } catch (err) {
      console.error('Error marking messages as read:', err)
    }
  }, [chatId, user])

  const refreshMessages = useCallback(async () => {
    await fetchMessages()
  }, [fetchMessages])

  useEffect(() => {
    fetchMessages()
  }, [fetchMessages])

  // Mark messages as read when chat is opened
  useEffect(() => {
    if (chatId && user) {
      markAsRead()
    }
  }, [chatId, user, markAsRead])

  return {
    messages,
    loading,
    error,
    sendMessage,
    markAsRead,
    refreshMessages
  }
}