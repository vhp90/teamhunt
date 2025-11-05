import { ChatMessage } from '@/types/chat'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'
import { formatDistanceToNow } from 'date-fns'

interface MessageBubbleProps {
  message: ChatMessage
  isOwn: boolean
  showAvatar?: boolean
  showTimestamp?: boolean
}

export function MessageBubble({ 
  message, 
  isOwn, 
  showAvatar = true, 
  showTimestamp = true 
}: MessageBubbleProps) {
  const senderName = message.sender?.display_name || 'Unknown User'
  const senderAvatar = message.sender?.avatar_url
  const timestamp = formatDistanceToNow(new Date(message.created_at), { addSuffix: true })

  return (
    <div className={cn(
      "flex gap-3 max-w-[80%]",
      isOwn ? "ml-auto flex-row-reverse" : "mr-auto"
    )}>
      {showAvatar && !isOwn && (
        <Avatar className="w-8 h-8 flex-shrink-0">
          <AvatarImage src={senderAvatar} alt={senderName} />
          <AvatarFallback className="text-xs">
            {senderName.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
      )}
      
      <div className={cn(
        "flex flex-col gap-1",
        isOwn ? "items-end" : "items-start"
      )}>
        {!isOwn && showAvatar && (
          <span className="text-xs text-muted-foreground font-medium">
            {senderName}
          </span>
        )}
        
        <div className={cn(
          "rounded-2xl px-4 py-2 max-w-full break-words",
          isOwn 
            ? "bg-primary text-primary-foreground rounded-br-md" 
            : "bg-muted rounded-bl-md",
          message.message_type === 'system' && "bg-muted/50 text-muted-foreground italic text-center"
        )}>
          {message.message_type === 'image' ? (
            <img 
              src={message.content} 
              alt="Shared image" 
              className="max-w-full h-auto rounded-lg"
            />
          ) : (
            <p className="text-sm leading-relaxed whitespace-pre-wrap">
              {message.content}
            </p>
          )}
        </div>
        
        {showTimestamp && (
          <span className={cn(
            "text-xs text-muted-foreground",
            isOwn ? "text-right" : "text-left"
          )}>
            {timestamp}
          </span>
        )}
      </div>
    </div>
  )
}