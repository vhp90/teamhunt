'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { useAuth } from '@/hooks/use-auth'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { LoadingSpinner } from '@/components/gaming/loading-spinner'
import { 
  Users, 
  Crown, 
  MessageCircle, 
  UserPlus, 
  Settings, 
  ExternalLink,
  Star,
  Clock,
  MapPin,
  Gamepad2,
  Shield,
  Target,
  Calendar,
  Edit
} from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { toast } from 'sonner'

interface Team {
  id: string
  name: string
  description: string
  game_id: string
  owner_id: string
  max_members: number
  current_members: number
  skill_level_min: string
  skill_level_max: string
  required_roles: string[]
  tags: string[]
  is_recruiting: boolean
  created_at: string
  updated_at: string
  games?: {
    name: string
    icon_url?: string
  }
  profiles?: {
    display_name: string
    avatar_url?: string
  }
}

interface TeamMember {
  profile_id: string
  team_id: string
  role: string
  joined_at: string
  is_active: boolean
  profiles: {
    display_name: string
    avatar_url?: string
    favorite_games: string[]
    skill_levels: Record<string, string>
  }
}

interface ConnectionRequest {
  id: string
  sender_id: string
  receiver_id: string
  team_id: string
  request_type: 'team_invite' | 'team_join'
  status: 'pending' | 'accepted' | 'rejected'
  message: string
  created_at: string
}

export default function TeamDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useAuth()
  const teamId = params.teamId as string
  
  const [team, setTeam] = useState<Team | null>(null)
  const [members, setMembers] = useState<TeamMember[]>([])
  const [loading, setLoading] = useState(true)
  const [requesting, setRequesting] = useState(false)
  const [hasRequested, setHasRequested] = useState(false)
  const [isMember, setIsMember] = useState(false)
  const [isOwner, setIsOwner] = useState(false)

  useEffect(() => {
    if (teamId) {
      loadTeamData()
    }
  }, [teamId, user])

  const loadTeamData = async () => {
    try {
      // Load team details
      const { data: teamData, error: teamError } = await supabase
        .from('teams')
        .select(`
          *,
          games(name, icon_url),
          profiles!owner_id(display_name, avatar_url)
        `)
        .eq('id', teamId)
        .single()

      if (teamError) throw teamError
      setTeam(teamData)

      // Load team members
      const { data: membersData, error: membersError } = await supabase
        .from('team_members')
        .select(`
          *,
          profiles(display_name, avatar_url, favorite_games, skill_levels)
        `)
        .eq('team_id', teamId)
        .eq('is_active', true)

      if (membersError) throw membersError
      setMembers(membersData || [])

      // Check if user is member or owner
      if (user) {
        setIsOwner(teamData.owner_id === user.id)
        setIsMember(membersData?.some(member => member.profile_id === user.id) || false)

        // Check if user has pending request
        const { data: requestData } = await supabase
          .from('connection_requests')
          .select('*')
          .eq('team_id', teamId)
          .eq('sender_id', user.id)
          .eq('request_type', 'team_join')
          .eq('status', 'pending')
          .single()

        setHasRequested(!!requestData)
      }
    } catch (error) {
      console.error('Error loading team data:', error)
      toast.error('Failed to load team information')
    } finally {
      setLoading(false)
    }
  }

  const handleJoinRequest = async () => {
    if (!user || !team) return

    setRequesting(true)
    try {
      const { error } = await supabase
        .from('connection_requests')
        .insert({
          sender_id: user.id,
          receiver_id: team.owner_id,
          team_id: teamId,
          request_type: 'team_join',
          status: 'pending',
          message: `${user.email} wants to join your team "${team.name}"`
        })

      if (error) throw error

      setHasRequested(true)
      toast.success('Join request sent successfully!')
    } catch (error) {
      console.error('Error sending join request:', error)
      toast.error('Failed to send join request')
    } finally {
      setRequesting(false)
    }
  }

  const handleStartChat = () => {
    if (!user || !team) return
    router.push(`/chat?team=${teamId}`)
  }

  const handleEditTeam = () => {
    router.push(`/teams/${teamId}/edit`)
  }

  const handleManageTeam = () => {
    router.push(`/teams/${teamId}/manage`)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gaming-dark flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading team..." />
      </div>
    )
  }

  if (!team) {
    return (
      <div className="min-h-screen bg-gaming-dark flex items-center justify-center">
        <Card variant="gaming" className="p-8 text-center">
          <h2 className="text-xl font-semibold text-white mb-2">Team Not Found</h2>
          <p className="text-gaming-text-secondary mb-4">The team you're looking for doesn't exist.</p>
          <Button variant="gaming" onClick={() => router.push('/discover')}>
            Back to Discover
          </Button>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gaming-dark">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-r from-neon-purple/20 to-neon-blue/20 border-b border-gaming-surface">
        <div className="container mx-auto px-4 py-12">
          <div className="flex flex-col lg:flex-row items-start gap-8">
            {/* Team Info */}
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-4">
                {team.games?.icon_url && (
                  <img 
                    src={team.games.icon_url} 
                    alt={team.games.name}
                    className="w-12 h-12 rounded-lg"
                  />
                )}
                <div>
                  <h1 className="text-3xl font-bold text-white">{team.name}</h1>
                  <p className="text-gaming-text-secondary">{team.games?.name}</p>
                </div>
              </div>
              
              <p className="text-gaming-text-secondary text-lg mb-6 max-w-2xl">
                {team.description}
              </p>
              
              <div className="flex flex-wrap gap-3 mb-6">
                <Badge variant="gaming" className="flex items-center gap-1">
                  <Users className="h-3 w-3" />
                  {team.current_members}/{team.max_members} Members
                </Badge>
                <Badge variant={team.is_recruiting ? 'success' : 'secondary'}>
                  {team.is_recruiting ? 'Recruiting' : 'Full'}
                </Badge>
                <Badge variant="outline">
                  {team.skill_level_min} - {team.skill_level_max}
                </Badge>
              </div>
              
              <div className="flex flex-wrap gap-2 mb-6">
                {team.tags.map((tag) => (
                  <Badge key={tag} variant="outline" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
            
            {/* Action Buttons */}
            <div className="flex flex-col gap-3 min-w-[200px]">
              {isOwner ? (
                <>
                  <Button variant="gaming" onClick={handleEditTeam}>
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Team
                  </Button>
                  <Button variant="outline" onClick={handleManageTeam}>
                    <Settings className="h-4 w-4 mr-2" />
                    Manage Team
                  </Button>
                </>
              ) : isMember ? (
                <Button variant="gaming" onClick={handleStartChat}>
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Team Chat
                </Button>
              ) : (
                <Button
                  variant="gaming"
                  onClick={handleJoinRequest}
                  disabled={requesting || hasRequested || !team.is_recruiting}
                >
                  {requesting ? (
                    <LoadingSpinner size="sm" />
                  ) : hasRequested ? (
                    'Request Sent'
                  ) : !team.is_recruiting ? (
                    'Not Recruiting'
                  ) : (
                    <>
                      <UserPlus className="h-4 w-4 mr-2" />
                      Request to Join
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Team Members */}
            <Card variant="gaming" className="p-6">
              <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                <Users className="h-5 w-5 text-neon-blue" />
                Team Members ({members.length}/{team.max_members})
              </h2>
              
              <div className="space-y-4">
                {/* Owner */}
                <div className="flex items-center gap-4 p-4 bg-gaming-surface/30 rounded-lg border border-neon-purple/20">
                  <div className="w-12 h-12 bg-gradient-to-br from-neon-purple to-neon-pink rounded-full flex items-center justify-center">
                    {team.profiles?.avatar_url ? (
                      <img 
                        src={team.profiles.avatar_url} 
                        alt={team.profiles.display_name}
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <Users className="h-6 w-6 text-white" />
                    )}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-white">{team.profiles?.display_name}</h3>
                      <Crown className="h-4 w-4 text-yellow-400" />
                      <Badge variant="gaming" className="text-xs">Team Captain</Badge>
                    </div>
                    <p className="text-gaming-text-secondary text-sm">Team Owner</p>
                  </div>
                  
                  <Button variant="ghost" size="sm">
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </div>
                
                {/* Members */}
                {members.filter(member => member.profile_id !== team.owner_id).map((member) => (
                  <motion.div
                    key={member.profile_id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-4 p-4 bg-gaming-surface/20 rounded-lg hover:bg-gaming-surface/30 transition-colors"
                  >
                    <div className="w-12 h-12 bg-gradient-to-br from-neon-blue to-neon-purple rounded-full flex items-center justify-center">
                      {member.profiles?.avatar_url ? (
                        <img 
                          src={member.profiles.avatar_url} 
                          alt={member.profiles.display_name}
                          className="w-full h-full rounded-full object-cover"
                        />
                      ) : (
                        <Users className="h-6 w-6 text-white" />
                      )}
                    </div>
                    
                    <div className="flex-1">
                      <h3 className="font-semibold text-white">{member.profiles?.display_name}</h3>
                      <p className="text-gaming-text-secondary text-sm">{member.role}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Clock className="h-3 w-3 text-gaming-text-secondary" />
                        <span className="text-xs text-gaming-text-secondary">
                          Joined {new Date(member.joined_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    
                    <Button variant="ghost" size="sm">
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </motion.div>
                ))}
                
                {/* Empty Slots */}
                {Array.from({ length: team.max_members - members.length - 1 }).map((_, index) => (
                  <div key={index} className="flex items-center gap-4 p-4 bg-gaming-surface/10 rounded-lg border-2 border-dashed border-gaming-border">
                    <div className="w-12 h-12 bg-gaming-surface/30 rounded-full flex items-center justify-center">
                      <UserPlus className="h-6 w-6 text-gaming-text-secondary" />
                    </div>
                    <div className="flex-1">
                      <p className="text-gaming-text-secondary">Open Slot</p>
                      <p className="text-gaming-text-secondary text-sm">Looking for players</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Required Roles */}
            {team.required_roles.length > 0 && (
              <Card variant="gaming" className="p-6">
                <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                  <Target className="h-5 w-5 text-neon-green" />
                  Looking For
                </h2>
                
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {team.required_roles.map((role) => (
                    <div key={role} className="p-3 bg-gaming-surface/20 rounded-lg border border-neon-green/20">
                      <p className="text-white font-medium">{role}</p>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>
          
          {/* Sidebar */}
          <div className="space-y-6">
            {/* Team Stats */}
            <Card variant="gaming" className="p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Team Info</h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gaming-text-secondary">Created</span>
                  <span className="text-white">{new Date(team.created_at).toLocaleDateString()}</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-gaming-text-secondary">Members</span>
                  <span className="text-white">{team.current_members}/{team.max_members}</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-gaming-text-secondary">Skill Level</span>
                  <span className="text-white">{team.skill_level_min} - {team.skill_level_max}</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-gaming-text-secondary">Status</span>
                  <Badge variant={team.is_recruiting ? 'success' : 'secondary'}>
                    {team.is_recruiting ? 'Recruiting' : 'Full'}
                  </Badge>
                </div>
              </div>
            </Card>

            {/* Quick Actions */}
            {(isMember || isOwner) && (
              <Card variant="gaming" className="p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
                
                <div className="space-y-3">
                  <Button variant="outline" className="w-full justify-start" onClick={handleStartChat}>
                    <MessageCircle className="h-4 w-4 mr-2" />
                    Team Chat
                  </Button>
                  
                  <Button variant="outline" className="w-full justify-start">
                    <Calendar className="h-4 w-4 mr-2" />
                    Schedule Match
                  </Button>
                  
                  {isOwner && (
                    <Button variant="outline" className="w-full justify-start" onClick={handleManageTeam}>
                      <Settings className="h-4 w-4 mr-2" />
                      Team Settings
                    </Button>
                  )}
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}