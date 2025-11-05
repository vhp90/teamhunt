'use client'

import { useState, useRef, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { MessageCircle, Send, Hash, Users } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '@/hooks/use-auth'

interface ChatMessage {
  id: string
  userId: string
  username: string
  message: string
  timestamp: Date
  isCurrentUser: boolean
}

export default function GlobalChat() {
  const { user } = useAuth()
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      userId: 'demo-1',
      username: 'ProGamerMike',
      message: 'Welcome to the global chat! 🎮',
      timestamp: new Date(Date.now() - 300000),
      isCurrentUser: false
    },
    {
      id: '2',
      userId: 'demo-2',
      username: 'EmmaSupportMain',
      message: 'Looking for teammates for ranked matches!',
      timestamp: new Date(Date.now() - 240000),
      isCurrentUser: false
    },
    {
      id: '3',
      userId: 'demo-3',
      username: 'TechNinjaAlex',
      message: 'Anyone playing Valorant tonight?',
      timestamp: new Date(Date.now() - 180000),
      isCurrentUser: false
    }
  ])
  const [newMessage, setNewMessage] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight
    }
  }, [messages])

  // Focus input on component mount
  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const sendMessage = () => {
    if (newMessage.trim() && user) {
      const message: ChatMessage = {
        id: Date.now().toString(),
        userId: user.id,
        username: user.email?.split('@')[0] || 'Anonymous',
        message: newMessage.trim(),
        timestamp: new Date(),
        isCurrentUser: true
      }

      setMessages(prev => [...prev, message])
      setNewMessage('')
      setIsTyping(false)

      // Simulate other users responding (for demo purposes)
      setTimeout(() => {
        const demoResponses = [
          'Nice shot! 🎯',
          'GG everyone!',
          'Looking for a squad!',
          'That was intense! 🔥',
          'Great teamwork!',
          'Anyone up for another round?'
        ]
        
        const demoUsers = ['StreamerSarah', 'GamerPro123', 'TeamLeader', 'CasualPlayer', 'RankedGrinder']
        
        if (Math.random() > 0.7) { // 30% chance of demo response
          const demoMessage: ChatMessage = {
            id: (Date.now() + 1).toString(),
            userId: `demo-${Date.now()}`,
            username: demoUsers[Math.floor(Math.random() * demoUsers.length)],
            message: demoResponses[Math.floor(Math.random() * demoResponses.length)],
            timestamp: new Date(),
            isCurrentUser: false
          }
          setMessages(prev => [...prev, demoMessage])
        }
      }, 1000 + Math.random() * 2000) // Random delay between 1-3 seconds
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewMessage(e.target.value)
    if (e.target.value.length > 0 && !isTyping) {
      setIsTyping(true)
    } else if (e.target.value.length === 0 && isTyping) {
      setIsTyping(false)
    }
  }

  return (
    <Card className="bg-gaming-surface border-gaming-border">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-white">
          <Hash className="h-5 w-5 text-neon-green" />
          Global Chat
          <Badge variant="gaming" className="ml-auto">
            <Users className="h-3 w-3 mr-1" />
            {Math.floor(Math.random() * 50) + 25} Online
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {/* Messages Area */}
        <ScrollArea 
          ref={scrollAreaRef}
          className="h-80 px-4 py-3"
          style={{ maxHeight: '320px' }}
        >
          <div className="space-y-3">
            <AnimatePresence>
              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.2 }}
                  className={`flex ${message.isCurrentUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                      message.isCurrentUser
                        ? 'bg-neon-blue text-white'
                        : 'bg-gaming-border text-white'
                    }`}
                  >
                    {!message.isCurrentUser && (
                      <div className="text-xs text-gaming-text-secondary mb-1 font-semibold">
                        {message.username}
                      </div>
                    )}
                    <div className="text-sm">{message.message}</div>
                    <div className={`text-xs mt-1 ${
                      message.isCurrentUser ? 'text-blue-200' : 'text-gaming-text-secondary'
                    }`}>
                      {formatTime(message.timestamp)}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </ScrollArea>

        {/* Input Area */}
        <div className="border-t border-gaming-border p-4">
          <div className="flex gap-2">
            <Input
              ref={inputRef}
              value={newMessage}
              onChange={handleInputChange}
              onKeyPress={handleKeyPress}
              placeholder="Type your message..."
              className="bg-gaming-border border-gaming-border text-white placeholder-gaming-text-secondary focus:border-neon-blue focus:ring-neon-blue"
              disabled={!user}
            />
            <Button
              onClick={sendMessage}
              disabled={!newMessage.trim() || !user}
              variant="gaming"
              size="icon"
              className="flex-shrink-0"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
          {!user && (
            <p className="text-xs text-gaming-text-secondary mt-2">
              Please log in to participate in global chat
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}