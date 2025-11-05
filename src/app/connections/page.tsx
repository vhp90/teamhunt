'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '@/hooks/use-auth'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Users, 
  UserPlus, 
  Check, 
  X, 
  Clock, 
  MessageCircle,
  Crown,
  Shield,
  User
} from 'lucide-react'
import { toast } from 'sonner'
import { getDemoConnectionRequests, shouldShowDemoData, DemoConnectionRequest } from '@/lib/demo-data'

interface ConnectionRequest {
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

export default function ConnectionsPage() {
  const { user } = useAuth()
  const [incomingRequests, setIncomingRequests] = useState<ConnectionRequest[]>([])
  const [outgoingRequests, setOutgoingRequests] = useState<ConnectionRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('incoming')

  useEffect(() => {
    if (user) {
      loadConnectionRequests()
    }
  }, [user])

  const loadConnectionRequests = async () => {
    try {
      setLoading(true)

      // Load incoming requests
      const { data: incoming, error: incomingError } = await supabase
        .from('connection_requests')
        .select(`
          *,
          sender:profiles!sender_id(display_name, avatar_url),
          team:teams(name, game_id)
        `)
        .eq('receiver_id', user?.id)
        .eq('status', 'pending')
        .order('created_at', { ascending: false })

      if (incomingError) throw incomingError

      // Load outgoing requests
      const { data: outgoing, error: outgoingError } = await supabase
        .from('connection_requests')
        .select(`
          *,
          receiver:profiles!receiver_id(display_name, avatar_url),
          team:teams(name, game_id)
        `)
        .eq('sender_id', user?.id)
        .eq('status', 'pending')
        .order('created_at', { ascending: false })

      if (outgoingError) throw outgoingError

      const realIncoming = incoming || []
      const realOutgoing = outgoing || []

      // If user has no connection requests, show demo requests to make the platform appear active
      if (shouldShowDemoData(realIncoming.length + realOutgoing.length)) {
        const demoRequests = getDemoConnectionRequests(user?.id || '')
        setIncomingRequests(demoRequests.incoming as ConnectionRequest[])
        setOutgoingRequests(demoRequests.outgoing as ConnectionRequest[])
      } else {
        setIncomingRequests(realIncoming)
        setOutgoingRequests(realOutgoing)
      }
    } catch (error) {
      console.error('Error loading connection requests:', error)
      toast.error('Failed to load connection requests')
    } finally {
      setLoading(false)
    }
  }

  const handleRequestResponse = async (requestId: string, action: 'accept' | 'reject') => {
    // Don't allow actions on demo requests
    if (requestId.startsWith('demo-req-')) {
      toast.info('This is a demo request. Sign up to interact with real users!')
      return
    }

    try {
      const { error } = await supabase
        .from('connection_requests')
        .update({ 
          status: action === 'accept' ? 'accepted' : 'rejected',
          updated_at: new Date().toISOString()
        })
        .eq('id', requestId)

      if (error) throw error

      toast.success(`Request ${action}ed successfully`)
      loadConnectionRequests()
    } catch (error) {
      console.error(`Error ${action}ing request:`, error)
      toast.error(`Failed to ${action} request`)
    }
  }

  const cancelRequest = async (requestId: string) => {
    // Don't allow actions on demo requests
    if (requestId.startsWith('demo-req-')) {
      toast.info('This is a demo request. Sign up to interact with real users!')
      return
    }

    try {
      const { error } = await supabase
        .from('connection_requests')
        .delete()
        .eq('id', requestId)

      if (error) throw error

      toast.success('Request cancelled successfully')
      loadConnectionRequests()
    } catch (error) {
      console.error('Error cancelling request:', error)
      toast.error('Failed to cancel request')
    }
  }

  const getRequestTypeIcon = (type: string) => {
    switch (type) {
      case 'friend':
        return <UserPlus className="h-4 w-4" />
      case 'team_invite':
        return <Crown className="h-4 w-4" />
      case 'team_join':
        return <Shield className="h-4 w-4" />
      default:
        return <User className="h-4 w-4" />
    }
  }

  const getRequestTypeLabel = (type: string) => {
    switch (type) {
      case 'friend':
        return 'Friend Request'
      case 'team_invite':
        return 'Team Invitation'
      case 'team_join':
        return 'Join Request'
      default:
        return 'Request'
    }
  }

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))
    
    if (diffInHours < 1) return 'Just now'
    if (diffInHours < 24) return `${diffInHours}h ago`
    const diffInDays = Math.floor(diffInHours / 24)
    if (diffInDays < 7) return `${diffInDays}d ago`
    return date.toLocaleDateString()
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="space-y-6">
          <div className="h-8 bg-gaming-surface animate-pulse rounded" />
          <div className="grid gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-gaming-surface animate-pulse rounded-lg" />
            ))}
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
        <div className="flex items-center gap-3">
          <Users className="h-8 w-8 text-neon-blue" />
          <h1 className="text-3xl font-bold text-white">Connections</h1>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="incoming" className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Incoming ({incomingRequests.length})
            </TabsTrigger>
            <TabsTrigger value="outgoing" className="flex items-center gap-2">
              <MessageCircle className="h-4 w-4" />
              Outgoing ({outgoingRequests.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="incoming" className="space-y-4">
            {incomingRequests.length === 0 ? (
              <Card className="bg-gaming-surface border-gaming-border">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Users className="h-12 w-12 text-gaming-text-secondary mb-4" />
                  <h3 className="text-lg font-semibold text-white mb-2">No Incoming Requests</h3>
                  <p className="text-gaming-text-secondary text-center">
                    You don&apos;t have any pending connection requests at the moment.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {incomingRequests.map((request) => (
                  <motion.div
                    key={request.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                  >
                    <Card className="bg-gaming-surface border-gaming-border hover:border-neon-blue/50 transition-colors">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-neon-blue to-neon-purple rounded-full flex items-center justify-center">
                              <User className="h-6 w-6 text-white" />
                            </div>
                            
                            <div className="space-y-2">
                              <div className="flex items-center gap-2">
                                <h3 className="font-semibold text-white">
                                  {request.sender?.display_name || 'Unknown User'}
                                </h3>
                                <Badge variant="gaming" className="flex items-center gap-1">
                                  {getRequestTypeIcon(request.request_type)}
                                  {getRequestTypeLabel(request.request_type)}
                                </Badge>
                              </div>
                              
                              {request.team && (
                                <p className="text-gaming-text-secondary">
                                  Team: <span className="text-neon-blue">{request.team.name}</span>
                                </p>
                              )}
                              
                              {request.message && (
                                <p className="text-gaming-text-secondary italic">
                                  &quot;{request.message}&quot;
                                </p>
                              )}
                              
                              <p className="text-sm text-gaming-text-secondary">
                                {formatTimeAgo(request.created_at)}
                              </p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <Button
                              variant="gaming"
                              size="sm"
                              onClick={() => handleRequestResponse(request.id, 'accept')}
                            >
                              <Check className="h-4 w-4 mr-1" />
                              Accept
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleRequestResponse(request.id, 'reject')}
                              className="border-red-500/50 text-red-400 hover:bg-red-500/10"
                            >
                              <X className="h-4 w-4 mr-1" />
                              Decline
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="outgoing" className="space-y-4">
            {outgoingRequests.length === 0 ? (
              <Card className="bg-gaming-surface border-gaming-border">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <MessageCircle className="h-12 w-12 text-gaming-text-secondary mb-4" />
                  <h3 className="text-lg font-semibold text-white mb-2">No Outgoing Requests</h3>
                  <p className="text-gaming-text-secondary text-center">
                    You haven&apos;t sent any connection requests recently.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {outgoingRequests.map((request) => (
                  <motion.div
                    key={request.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                  >
                    <Card className="bg-gaming-surface border-gaming-border">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-neon-purple to-neon-pink rounded-full flex items-center justify-center">
                              <User className="h-6 w-6 text-white" />
                            </div>
                            
                            <div className="space-y-2">
                              <div className="flex items-center gap-2">
                                <h3 className="font-semibold text-white">
                                  {request.receiver?.display_name || 'Unknown User'}
                                </h3>
                                <Badge variant="outline" className="flex items-center gap-1">
                                  {getRequestTypeIcon(request.request_type)}
                                  {getRequestTypeLabel(request.request_type)}
                                </Badge>
                              </div>
                              
                              {request.team && (
                                <p className="text-gaming-text-secondary">
                                  Team: <span className="text-neon-blue">{request.team.name}</span>
                                </p>
                              )}
                              
                              {request.message && (
                                <p className="text-gaming-text-secondary italic">
                                  &quot;{request.message}&quot;
                                </p>
                              )}
                              
                              <div className="flex items-center gap-2">
                                <Badge variant="secondary" className="flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  Pending
                                </Badge>
                                <span className="text-sm text-gaming-text-secondary">
                                  {formatTimeAgo(request.created_at)}
                                </span>
                              </div>
                            </div>
                          </div>
                          
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => cancelRequest(request.id)}
                            className="border-red-500/50 text-red-400 hover:bg-red-500/10"
                          >
                            <X className="h-4 w-4 mr-1" />
                            Cancel
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </motion.div>
    </div>
  )
}