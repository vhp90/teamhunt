'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { motion } from 'framer-motion'
import { useAuth } from '@/hooks/use-auth'
import { useChat } from '@/hooks/useChat'
import { useChatListRealtime } from '@/hooks/useRealtime'
import { Chat } from '@/types/chat'
import { ChatList } from '@/components/chat/ChatList'
import { ChatWindow } from '@/components/chat/ChatWindow'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { MessageCircle, Search, Plus } from 'lucide-react'
import { supabase } from '@/lib/supabase'

function ChatPageContent() {
  const { user } = useAuth()
  const { chats, loading, error, refreshChats, createDirectChat, createTeamChat } = useChat()
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [showMobileChat, setShowMobileChat] = useState(false)
  const [isCreatingChat, setIsCreatingChat] = useState(false)
  const searchParams = useSearchParams()
  const router = useRouter()

  // Set up real-time subscriptions for chat list updates
  useChatListRealtime(() => {
    refreshChats()
  })

  // Handle direct chat creation from URL parameter
  useEffect(() => {
    const targetUserId = searchParams.get('user')
    const teamId = searchParams.get('team')
    
    if (targetUserId && user && !loading && !isCreatingChat) {
      // Check if chat already exists
      const existingChat = chats.find(chat => 
        chat.type === 'direct' && 
        chat.participants?.some(p => p.user_id === targetUserId)
      )

      if (existingChat) {
        setSelectedChat(existingChat)
        setShowMobileChat(true)
        // Clear URL parameter
        router.replace('/chat', { scroll: false })
      } else {
        // Create new direct chat
        handleCreateDirectChat(targetUserId)
      }
    } else if (teamId && user && !loading && !isCreatingChat) {
      // Check if team chat already exists
      const existingTeamChat = chats.find(chat => 
        chat.type === 'team' && 
        chat.team_id === teamId
      )

      if (existingTeamChat) {
        setSelectedChat(existingTeamChat)
        setShowMobileChat(true)
        // Clear URL parameter
        router.replace('/chat', { scroll: false })
      } else {
        // Create or find team chat
        handleCreateTeamChat(teamId)
      }
    }
  }, [searchParams, user, chats, loading, isCreatingChat])

  const handleCreateDirectChat = async (targetUserId: string) => {
    if (!user || isCreatingChat) return

    setIsCreatingChat(true)
    try {
      const newChat = await createDirectChat(targetUserId)
      if (newChat) {
        setSelectedChat(newChat)
        setShowMobileChat(true)
        // Clear URL parameter
        router.replace('/chat', { scroll: false })
      }
    } catch (error) {
      console.error('Failed to create direct chat:', error)
    } finally {
      setIsCreatingChat(false)
    }
  }

  const handleCreateTeamChat = async (teamId: string) => {
    if (!user || isCreatingChat) return

    setIsCreatingChat(true)
    try {
      // First, get team name for the chat
      const { data: team } = await supabase
        .from('teams')
        .select('name')
        .eq('id', teamId)
        .single()

      const teamName = team?.name || 'Team Chat'
      const newChat = await createTeamChat(teamId, teamName)
      
      if (newChat) {
        setSelectedChat(newChat)
        setShowMobileChat(true)
        // Clear URL parameter
        router.replace('/chat', { scroll: false })
      }
    } catch (error) {
      console.error('Failed to create team chat:', error)
    } finally {
      setIsCreatingChat(false)
    }
  }

  // Filter chats based on search query
  const filteredChats = chats.filter(chat => {
    if (!searchQuery) return true
    
    if (chat.type === 'team') {
      return chat.name?.toLowerCase().includes(searchQuery.toLowerCase())
    } else {
      // For direct messages, search by participant names
      const otherParticipant = chat.participants?.find(p => p.user_id !== user?.id)
      return otherParticipant?.profile?.display_name?.toLowerCase().includes(searchQuery.toLowerCase())
    }
  })

  const handleChatSelect = (chat: Chat) => {
    setSelectedChat(chat)
    setShowMobileChat(true)
  }

  const handleBackToList = () => {
    setShowMobileChat(false)
    setSelectedChat(null)
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-12rem)]">
          <div className="lg:col-span-1 space-y-4">
            <div className="h-8 bg-muted animate-pulse rounded" />
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-muted animate-pulse rounded-lg" />
            ))}
          </div>
          <div className="lg:col-span-3">
            <div className="h-full bg-muted animate-pulse rounded-lg" />
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-[calc(100vh-12rem)]">
          <div className="text-center">
            <MessageCircle className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Failed to load chats</h3>
            <p className="text-muted-foreground mb-4">{error}</p>
            <Button onClick={refreshChats}>Try Again</Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <MessageCircle className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">Messages</h1>
          </div>
          <Button className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            New Chat
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-12rem)]">
          {/* Chat List - Desktop */}
          <div className={`lg:col-span-1 space-y-4 ${showMobileChat ? 'hidden lg:block' : 'block'}`}>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            <Card className="h-full">
              <ChatList
                chats={filteredChats}
                selectedChatId={selectedChat?.id}
                onChatSelect={handleChatSelect}
                className="h-full"
              />
            </Card>
          </div>

          {/* Chat Window - Desktop and Mobile */}
          <div className={`lg:col-span-3 ${showMobileChat ? 'block' : 'hidden lg:block'}`}>
            {selectedChat ? (
              <Card className="h-full">
                <ChatWindow
                  chat={selectedChat}
                  onBack={handleBackToList}
                  className="h-full"
                />
              </Card>
            ) : (
              <Card className="h-full">
                <CardContent className="flex flex-col items-center justify-center h-full">
                  <MessageCircle className="h-16 w-16 text-muted-foreground mb-4" />
                  <h3 className="text-xl font-semibold mb-2">
                    Select a conversation
                  </h3>
                  <p className="text-muted-foreground text-center">
                    Choose a chat from the sidebar to start messaging
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default function ChatPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gaming-dark flex items-center justify-center">
        <div className="text-white">Loading chat...</div>
      </div>
    }>
      <ChatPageContent />
    </Suspense>
  )
}