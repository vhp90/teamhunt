import { useEffect, useRef } from 'react'
import { Chat, ChatMessage } from '@/types/chat'
import { useAuth } from '@/hooks/use-auth'
import { useMessages } from '@/hooks/useMessages'
import { useRealtime } from '@/hooks/useRealtime'
import { MessageBubble } from './MessageBubble'
import { ChatInput } from './ChatInput'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Users, User, MoreVertical } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ChatWindowProps {
  chat: Chat
  onBack?: () => void
  className?: string
}

export function ChatWindow({ chat, onBack, className }: ChatWindowProps) {
  const { user } = useAuth()
  const { messages, loading, error, sendMessage } = useMessages(chat.id)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Set up real-time subscriptions
  const { isConnected, subscribe, unsubscribe } = useRealtime(
    (newMessage: ChatMessage) => {
      // The useMessages hook will handle adding the message to the list
      // This is just for any additional real-time handling if needed
      scrollToBottom()
    }
  )

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    if (chat.id) {
      subscribe(chat.id)
    }
    
    return () => {
      unsubscribe()
    }
  }, [chat.id, subscribe, unsubscribe])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const getChatDisplayName = () => {
    if (chat.type === 'team') {
      return chat.name || 'Team Chat'
    }
    
    // For direct messages, show the other participant's name
    const otherParticipant = chat.participants?.find(p => p.user_id !== user?.id)
    return otherParticipant?.profile?.display_name || 'Direct Message'
  }

  const getChatAvatar = () => {
    if (chat.type === 'team') {
      return null // No specific avatar for team chats
    }
    
    // For direct messages, show the other participant's avatar
    const otherParticipant = chat.participants?.find(p => p.user_id !== user?.id)
    return otherParticipant?.profile?.avatar_url
  }

  const getParticipantCount = () => {
    return chat.participants?.length || 0
  }

  const handleSendMessage = async (content: string, type: 'text' | 'image' = 'text') => {
    await sendMessage(content, type)
  }

  if (loading) {
    return (
      <div className={cn("flex items-center justify-center h-full", className)}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading messages...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className={cn("flex items-center justify-center h-full", className)}>
        <div className="text-center">
          <p className="text-destructive mb-2">Failed to load messages</p>
          <p className="text-muted-foreground text-sm">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className={cn("flex flex-col h-full", className)}>
      {/* Chat Header */}
      <div className="flex items-center gap-3 p-4 border-b bg-background">
        {onBack && (
          <Button variant="ghost" size="sm" onClick={onBack} className="p-2">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        )}
        
        <Avatar className="w-10 h-10">
          <AvatarImage src={getChatAvatar() || undefined} alt={getChatDisplayName()} />
          <AvatarFallback>
            {chat.type === 'team' ? (
              <Users className="w-5 h-5" />
            ) : (
              <User className="w-5 h-5" />
            )}
          </AvatarFallback>
        </Avatar>
        
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold truncate">{getChatDisplayName()}</h3>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            {chat.type === 'team' && (
              <>
                <Users className="w-3 h-3" />
                <span>{getParticipantCount()} members</span>
              </>
            )}
          </div>
        </div>
        
        <Button variant="ghost" size="sm" className="p-2">
          <MoreVertical className="h-4 w-4" />
        </Button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
              {chat.type === 'team' ? (
                <Users className="w-8 h-8 text-muted-foreground" />
              ) : (
                <User className="w-8 h-8 text-muted-foreground" />
              )}
            </div>
            <h4 className="font-semibold mb-2">Start the conversation</h4>
            <p className="text-muted-foreground text-sm">
              {chat.type === 'team' 
                ? 'Send a message to your team members'
                : 'Send a message to start chatting'
              }
            </p>
          </div>
        ) : (
          <>
            {messages.map((message, index) => {
              const isOwn = message.sender_id === user?.id
              const prevMessage = messages[index - 1]
              const showAvatar = !prevMessage || prevMessage.sender_id !== message.sender_id
              
              return (
                <MessageBubble
                  key={message.id}
                  message={message}
                  isOwn={isOwn}
                  showAvatar={showAvatar}
                  showTimestamp={true}
                />
              )
            })}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Chat Input */}
      <ChatInput
        onSendMessage={handleSendMessage}
        placeholder={`Message ${getChatDisplayName()}...`}
      />
    </div>
  )
}