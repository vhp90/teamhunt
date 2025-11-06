import { useState, useEffect, useCallback, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/hooks/use-auth'
import { RealtimeChannel } from '@supabase/supabase-js'
import { ChatMessage, RealtimeMessage, UseRealtimeReturn } from '@/types/chat'

export function useRealtime(
  onNewMessage?: (message: ChatMessage) => void,
  onMessageUpdate?: (message: ChatMessage) => void,
  onMessageDelete?: (messageId: string) => void
): UseRealtimeReturn {
  const { user } = useAuth()
  const [isConnected, setIsConnected] = useState(false)
  const channelRef = useRef<RealtimeChannel | null>(null)
  const currentChatIdRef = useRef<string | null>(null)

  const subscribe = useCallback((chatId: string) => {
    if (!user || !chatId) return

    // Unsubscribe from previous channel if exists
    if (channelRef.current) {
      channelRef.current.unsubscribe()
    }

    currentChatIdRef.current = chatId

    // Create new channel for the specific chat
    const channel = supabase
      .channel(`chat_messages:${chatId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          filter: `chat_id=eq.${chatId}`
        },
        async (payload) => {
          console.log('New message received:', payload)
          
          // Fetch the complete message with sender profile
          const { data: messageData } = await supabase
            .from('chat_messages')
            .select(`
              *,
              profiles!chat_messages_sender_id_fkey (
                id,
                display_name,
                avatar_url
              )
            `)
            .eq('id', payload.new.id)
            .single()

          if (messageData && onNewMessage) {
            const message: ChatMessage = {
              ...messageData,
              sender: messageData.profiles ? {
                id: messageData.profiles.id,
                display_name: messageData.profiles.display_name,
                avatar_url: messageData.profiles.avatar_url
              } : undefined
            }
            onNewMessage(message)
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'chat_messages',
          filter: `chat_id=eq.${chatId}`
        },
        async (payload) => {
          console.log('Message updated:', payload)
          
          // Fetch the complete updated message with sender profile
          const { data: messageData } = await supabase
            .from('chat_messages')
            .select(`
              *,
              profiles!chat_messages_sender_id_fkey (
                id,
                display_name,
                avatar_url
              )
            `)
            .eq('id', payload.new.id)
            .single()

          if (messageData && onMessageUpdate) {
            const message: ChatMessage = {
              ...messageData,
              sender: messageData.profiles ? {
                id: messageData.profiles.id,
                display_name: messageData.profiles.display_name,
                avatar_url: messageData.profiles.avatar_url
              } : undefined
            }
            onMessageUpdate(message)
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'chat_messages',
          filter: `chat_id=eq.${chatId}`
        },
        (payload) => {
          console.log('Message deleted:', payload)
          if (onMessageDelete) {
            onMessageDelete(payload.old.id)
          }
        }
      )
      .subscribe((status) => {
        console.log('Realtime subscription status:', status)
        setIsConnected(status === 'SUBSCRIBED')
      })

    channelRef.current = channel
  }, [user, onNewMessage, onMessageUpdate, onMessageDelete])

  const unsubscribe = useCallback(() => {
    if (channelRef.current) {
      channelRef.current.unsubscribe()
      channelRef.current = null
      currentChatIdRef.current = null
      setIsConnected(false)
    }
  }, [])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      unsubscribe()
    }
  }, [unsubscribe])

  return {
    isConnected,
    subscribe,
    unsubscribe
  }
}

// Hook for subscribing to chat list updates
export function useChatListRealtime(onChatUpdate?: () => void) {
  const { user } = useAuth()
  const [isConnected, setIsConnected] = useState(false)
  const channelRef = useRef<RealtimeChannel | null>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const scheduleUpdate = useCallback(() => {
    if (!onChatUpdate) return
    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }
    debounceRef.current = setTimeout(() => {
      onChatUpdate()
    }, 250)
  }, [onChatUpdate])

  useEffect(() => {
    if (!user) return

    // Subscribe to chat updates for chats where user is a participant
    const channel = supabase
      .channel('chat_updates')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'chats'
        },
        (payload) => {
          console.log('Chat updated:', payload)
          scheduleUpdate()
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'chat_participants'
        },
        (payload) => {
          console.log('Chat participant updated:', payload)
          scheduleUpdate()
        }
      )
      .subscribe((status) => {
        console.log('Chat list realtime status:', status)
        setIsConnected(status === 'SUBSCRIBED')
      })

    channelRef.current = channel

    return () => {
      if (channelRef.current) {
        channelRef.current.unsubscribe()
      }
      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
      }
    }
  }, [user, scheduleUpdate])

  return { isConnected }
}