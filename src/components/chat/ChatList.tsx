import { Chat } from '@/types/chat'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { formatDistanceToNow } from 'date-fns'
import { Users, User } from 'lucide-react'

interface ChatListProps {
  chats: Chat[]
  selectedChatId?: string
  onChatSelect: (chat: Chat) => void
  className?: string
}

export function ChatList({ chats, selectedChatId, onChatSelect, className }: ChatListProps) {
  const getChatDisplayName = (chat: Chat) => {
    if (chat.type === 'team') {
      return chat.name || 'Team Chat'
    }
    
    // For direct messages, show the other participant's name
    const otherParticipant = chat.participants?.find(p => p.profile?.id !== selectedChatId)
    return otherParticipant?.profile?.display_name || 'Direct Message'
  }

  const getChatAvatar = (chat: Chat) => {
    if (chat.type === 'team') {
      return null // No specific avatar for team chats
    }
    
    // For direct messages, show the other participant's avatar
    const otherParticipant = chat.participants?.find(p => p.profile?.id !== selectedChatId)
    return otherParticipant?.profile?.avatar_url
  }

  const getLastMessagePreview = (chat: Chat) => {
    if (!chat.last_message) return 'No messages yet'
    
    const content = chat.last_message.content
    if (chat.last_message.message_type === 'image') {
      return '📷 Image'
    }
    if (chat.last_message.message_type === 'system') {
      return content
    }
    
    return content.length > 50 ? content.substring(0, 50) + '...' : content
  }

  const getLastMessageTime = (chat: Chat) => {
    if (!chat.last_message) return ''
    return formatDistanceToNow(new Date(chat.last_message.created_at), { addSuffix: true })
  }

  if (chats.length === 0) {
    return (
      <div className={cn("flex flex-col items-center justify-center p-8 text-center", className)}>
        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
          <Users className="w-8 h-8 text-muted-foreground" />
        </div>
        <h3 className="font-semibold text-lg mb-2">No conversations yet</h3>
        <p className="text-muted-foreground text-sm">
          Start a conversation by messaging someone or creating a team chat
        </p>
      </div>
    )
  }

  return (
    <div className={cn("flex flex-col", className)}>
      {chats.map((chat) => {
        const displayName = getChatDisplayName(chat)
        const avatarUrl = getChatAvatar(chat)
        const lastMessagePreview = getLastMessagePreview(chat)
        const lastMessageTime = getLastMessageTime(chat)
        const isSelected = chat.id === selectedChatId
        const hasUnread = (chat.unread_count || 0) > 0

        return (
          <button
            key={chat.id}
            onClick={() => onChatSelect(chat)}
            className={cn(
              "flex items-center gap-3 p-4 text-left hover:bg-muted/50 transition-colors border-b border-border/50",
              isSelected && "bg-muted"
            )}
          >
            <div className="relative">
              <Avatar className="w-12 h-12">
                <AvatarImage src={avatarUrl || undefined} alt={displayName} />
                <AvatarFallback>
                  {chat.type === 'team' ? (
                    <Users className="w-6 h-6" />
                  ) : (
                    <User className="w-6 h-6" />
                  )}
                </AvatarFallback>
              </Avatar>
              
              {chat.type === 'team' && (
                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                  <Users className="w-3 h-3 text-primary-foreground" />
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <h4 className={cn(
                  "font-medium truncate",
                  hasUnread && "font-semibold"
                )}>
                  {displayName}
                </h4>
                
                {lastMessageTime && (
                  <span className="text-xs text-muted-foreground flex-shrink-0">
                    {lastMessageTime}
                  </span>
                )}
              </div>
              
              <div className="flex items-center justify-between">
                <p className={cn(
                  "text-sm text-muted-foreground truncate",
                  hasUnread && "font-medium text-foreground"
                )}>
                  {lastMessagePreview}
                </p>
                
                {hasUnread && (
                  <Badge variant="default" className="ml-2 h-5 min-w-[20px] text-xs">
                    {chat.unread_count}
                  </Badge>
                )}
              </div>
            </div>
          </button>
        )
      })}
    </div>
  )
}