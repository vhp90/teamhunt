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
  UserMinus, 
  UserCheck, 
  UserX, 
  Settings, 
  Trash2,
  Shield,
  MessageCircle,
  ExternalLink,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock
} from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { toast } from 'sonner'

interface Team {
  id: string
  name: string
  description: string
  owner_id: string
  max_members: number
  current_members: number
  is_recruiting: boolean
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
  }
}

interface JoinRequest {
  id: string
  sender_id: string
  team_id: string
  request_type: 'team_join'
  status: 'pending'
  message: string
  created_at: string
  profiles: {
    display_name: string
    avatar_url?: string
    favorite_games: string[]
    skill_levels: Record<string, string>
  }
}

export default function TeamManagePage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useAuth()
  const teamId = params.teamId as string
  
  const [team, setTeam] = useState<Team | null>(null)
  const [members, setMembers] = useState<TeamMember[]>([])
  const [joinRequests, setJoinRequests] = useState<JoinRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState<string | null>(null)

  useEffect(() => {
    if (teamId && user) {
      loadTeamData()
    }
  }, [teamId, user])

  const loadTeamData = async () => {
    try {
      // Load team details
      const { data: teamData, error: teamError } = await supabase
        .from('teams')
        .select('*')
        .eq('id', teamId)
        .single()

      if (teamError) throw teamError
      
      // Check if user is owner
      if (teamData.owner_id !== user?.id) {
        router.push(`/teams/${teamId}`)
        return
      }
      
      setTeam(teamData)

      // Load team members
      const { data: membersData, error: membersError } = await supabase
        .from('team_members')
        .select(`
          *,
          profiles(display_name, avatar_url)
        `)
        .eq('team_id', teamId)
        .eq('is_active', true)

      if (membersError) throw membersError
      setMembers(membersData || [])

      // Load join requests
      const { data: requestsData, error: requestsError } = await supabase
        .from('connection_requests')
        .select(`
          *,
          profiles!sender_id(display_name, avatar_url, favorite_games, skill_levels)
        `)
        .eq('team_id', teamId)
        .eq('request_type', 'team_join')
        .eq('status', 'pending')
        .order('created_at', { ascending: false })

      if (requestsError) throw requestsError
      setJoinRequests(requestsData || [])

    } catch (error) {
      console.error('Error loading team data:', error)
      toast.error('Failed to load team information')
    } finally {
      setLoading(false)
    }
  }

  const handleJoinRequest = async (requestId: string, action: 'accept' | 'reject') => {
    setProcessing(requestId)
    try {
      const request = joinRequests.find(r => r.id === requestId)
      if (!request) return

      // Update request status
      const { error: updateError } = await supabase
        .from('connection_requests')
        .update({ status: action === 'accept' ? 'accepted' : 'rejected' })
        .eq('id', requestId)

      if (updateError) throw updateError

      if (action === 'accept') {
        // Add user to team members
        const { error: memberError } = await supabase
          .from('team_members')
          .insert({
            user_id: request.sender_id,
            team_id: teamId,
            role: 'Member',
            is_active: true
          })

        if (memberError) throw memberError

        // Update team member count
        const { error: teamError } = await supabase
          .from('teams')
          .update({ 
            current_members: (team?.current_members || 0) + 1 
          })
          .eq('id', teamId)

        if (teamError) throw teamError

        toast.success(`${request.profiles.display_name} has been added to the team!`)
      } else {
        toast.success('Join request rejected')
      }

      // Reload data
      loadTeamData()
    } catch (error) {
      console.error('Error handling join request:', error)
      toast.error('Failed to process request')
    } finally {
      setProcessing(null)
    }
  }

  const handleRemoveMember = async (memberId: string, memberName: string) => {
    if (!confirm(`Are you sure you want to remove ${memberName} from the team?`)) {
      return
    }

    setProcessing(memberId)
    try {
      // Remove from team members
      const { error: memberError } = await supabase
        .from('team_members')
        .update({ is_active: false })
        .eq('profile_id', memberId)
        .eq('team_id', teamId)

      if (memberError) throw memberError

      // Update team member count
      const { error: teamError } = await supabase
        .from('teams')
        .update({ 
          current_members: Math.max((team?.current_members || 1) - 1, 1)
        })
        .eq('id', teamId)

      if (teamError) throw teamError

      toast.success(`${memberName} has been removed from the team`)
      loadTeamData()
    } catch (error) {
      console.error('Error removing member:', error)
      toast.error('Failed to remove member')
    } finally {
      setProcessing(null)
    }
  }

  const handlePromoteMember = async (memberId: string, memberName: string) => {
    setProcessing(memberId)
    try {
      const { error } = await supabase
        .from('team_members')
        .update({ role: 'Co-Captain' })
        .eq('profile_id', memberId)
        .eq('team_id', teamId)

      if (error) throw error

      toast.success(`${memberName} has been promoted to Co-Captain`)
      loadTeamData()
    } catch (error) {
      console.error('Error promoting member:', error)
      toast.error('Failed to promote member')
    } finally {
      setProcessing(null)
    }
  }

  const toggleRecruiting = async () => {
    if (!team) return

    try {
      const { error } = await supabase
        .from('teams')
        .update({ is_recruiting: !team.is_recruiting })
        .eq('id', teamId)

      if (error) throw error

      setTeam(prev => prev ? { ...prev, is_recruiting: !prev.is_recruiting } : null)
      toast.success(`Team is now ${!team.is_recruiting ? 'recruiting' : 'not recruiting'}`)
    } catch (error) {
      console.error('Error updating recruiting status:', error)
      toast.error('Failed to update recruiting status')
    }
  }

  const handleDisbandTeam = async () => {
    if (!team || !user) return

    // Extra confirmation (UI already confirms, this is just a guard)
    if (!confirm('Are you absolutely sure? This will permanently delete the team and related data.')) {
      return
    }

    setProcessing('disband')
    try {
      // Cleanup related records (defensive; most have ON DELETE CASCADE)
      const deletions = [
        // Delete any connection requests tied to this team
        supabase.from('connection_requests').delete().eq('team_id', teamId),
        // Delete team chat(s); cascades will remove participants and messages
        supabase.from('chats').delete().eq('team_id', teamId),
        // Delete team members explicitly (also cascades when deleting team)
        supabase.from('team_members').delete().eq('team_id', teamId),
      ]

      await Promise.allSettled(deletions)

      // Finally, delete the team itself
      const { error: teamDeleteError } = await supabase
        .from('teams')
        .delete()
        .eq('id', teamId)

      if (teamDeleteError) throw teamDeleteError

      toast.success('Team has been disbanded successfully')
      // Redirect to dashboard
      router.push('/dashboard')
    } catch (error) {
      console.error('Error disbanding team:', error)
      toast.error('Failed to disband team')
    } finally {
      setProcessing(null)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gaming-dark flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading team management..." />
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
      {/* Header */}
      <div className="border-b border-gaming-surface bg-gaming-surface/20 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white">Manage Team</h1>
              <p className="text-gaming-text-secondary">{team.name}</p>
            </div>
            
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                onClick={() => router.push(`/teams/${teamId}`)}
              >
                Back to Team
              </Button>
              <Button
                variant="gaming"
                onClick={() => router.push(`/teams/${teamId}/edit`)}
              >
                <Settings className="h-4 w-4 mr-2" />
                Edit Team
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Join Requests */}
            {joinRequests.length > 0 && (
              <Card variant="gaming" className="p-6">
                <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                  <UserCheck className="h-5 w-5 text-neon-blue" />
                  Join Requests ({joinRequests.length})
                </h2>
                
                <div className="space-y-4">
                  {joinRequests.map((request) => (
                    <motion.div
                      key={request.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-4 p-4 bg-gaming-surface/20 rounded-lg border border-neon-blue/20"
                    >
                      <div className="w-12 h-12 bg-gradient-to-br from-neon-blue to-neon-purple rounded-full flex items-center justify-center">
                        {request.profiles?.avatar_url ? (
                          <img 
                            src={request.profiles.avatar_url} 
                            alt={request.profiles.display_name}
                            className="w-full h-full rounded-full object-cover"
                          />
                        ) : (
                          <Users className="h-6 w-6 text-white" />
                        )}
                      </div>
                      
                      <div className="flex-1">
                        <h3 className="font-semibold text-white">{request.profiles?.display_name}</h3>
                        <p className="text-gaming-text-secondary text-sm">{request.message}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Clock className="h-3 w-3 text-gaming-text-secondary" />
                          <span className="text-xs text-gaming-text-secondary">
                            {new Date(request.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        
                        {/* Player's games and skills */}
                        {request.profiles?.favorite_games && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {request.profiles.favorite_games.slice(0, 3).map((game) => (
                              <Badge key={game} variant="outline" className="text-xs">
                                {game}
                                {request.profiles?.skill_levels?.[game] && (
                                  <span className="ml-1 text-neon-blue">
                                    ({request.profiles.skill_levels[game]})
                                  </span>
                                )}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => router.push(`/profile/${request.sender_id}`)}
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleJoinRequest(request.id, 'reject')}
                          disabled={processing === request.id}
                          className="text-red-400 hover:text-red-300"
                        >
                          {processing === request.id ? (
                            <LoadingSpinner size="sm" />
                          ) : (
                            <XCircle className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          variant="gaming"
                          size="sm"
                          onClick={() => handleJoinRequest(request.id, 'accept')}
                          disabled={processing === request.id}
                        >
                          {processing === request.id ? (
                            <LoadingSpinner size="sm" />
                          ) : (
                            <CheckCircle className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </Card>
            )}

            {/* Team Members */}
            <Card variant="gaming" className="p-6">
              <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                <Users className="h-5 w-5 text-neon-purple" />
                Team Members ({members.length + 1}/{team.max_members})
              </h2>
              
              <div className="space-y-4">
                {/* Owner (You) */}
                <div className="flex items-center gap-4 p-4 bg-gaming-surface/30 rounded-lg border border-neon-purple/20">
                  <div className="w-12 h-12 bg-gradient-to-br from-neon-purple to-neon-pink rounded-full flex items-center justify-center">
                    <Crown className="h-6 w-6 text-white" />
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-white">You</h3>
                      <Crown className="h-4 w-4 text-yellow-400" />
                      <Badge variant="gaming" className="text-xs">Team Captain</Badge>
                    </div>
                    <p className="text-gaming-text-secondary text-sm">Team Owner</p>
                  </div>
                </div>
                
                {/* Members */}
                {members.filter(member => member.profile_id !== user?.id).map((member) => (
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
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-white">{member.profiles?.display_name}</h3>
                        {member.role === 'Co-Captain' && (
                          <Shield className="h-4 w-4 text-neon-blue" />
                        )}
                        <Badge variant={member.role === 'Co-Captain' ? 'gaming' : 'outline'} className="text-xs">
                          {member.role}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <Clock className="h-3 w-3 text-gaming-text-secondary" />
                        <span className="text-xs text-gaming-text-secondary">
                          Joined {new Date(member.joined_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => router.push(`/profile/${member.profile_id}`)}
                      >
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                      
                      {member.role !== 'Co-Captain' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handlePromoteMember(member.profile_id, member.profiles?.display_name || 'Member')}
                          disabled={processing === member.profile_id}
                        >
                          {processing === member.profile_id ? (
                            <LoadingSpinner size="sm" />
                          ) : (
                            <Shield className="h-4 w-4" />
                          )}
                        </Button>
                      )}
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveMember(member.profile_id, member.profiles?.display_name || 'Member')}
                        disabled={processing === member.profile_id}
                        className="text-red-400 hover:text-red-300"
                      >
                        {processing === member.profile_id ? (
                          <LoadingSpinner size="sm" />
                        ) : (
                          <UserMinus className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </Card>
          </div>
          
          {/* Sidebar */}
          <div className="space-y-6">
            {/* Team Settings */}
            <Card variant="gaming" className="p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Team Settings</h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white font-medium">Recruiting</p>
                    <p className="text-gaming-text-secondary text-sm">
                      {team.is_recruiting ? 'Accepting new members' : 'Not accepting new members'}
                    </p>
                  </div>
                  <Button
                    variant={team.is_recruiting ? 'gaming' : 'outline'}
                    size="sm"
                    onClick={toggleRecruiting}
                  >
                    {team.is_recruiting ? 'On' : 'Off'}
                  </Button>
                </div>
              </div>
            </Card>

            {/* Quick Stats */}
            <Card variant="gaming" className="p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Quick Stats</h3>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-gaming-text-secondary">Total Members</span>
                  <span className="text-white font-semibold">{members.length + 1}</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-gaming-text-secondary">Pending Requests</span>
                  <span className="text-white font-semibold">{joinRequests.length}</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-gaming-text-secondary">Available Slots</span>
                  <span className="text-white font-semibold">{team.max_members - members.length - 1}</span>
                </div>
              </div>
            </Card>

            {/* Danger Zone */}
            <Card variant="gaming" className="p-6 border-red-500/20">
              <h3 className="text-lg font-semibold text-red-400 mb-4 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Danger Zone
              </h3>
              
              <div className="space-y-3">
                <Button
                  variant="outline"
                  className="w-full text-red-400 border-red-500/30 hover:bg-red-500/10"
                  onClick={handleDisbandTeam}
                  disabled={processing === 'disband'}
                >
                  {processing === 'disband' ? (
                    <div className="flex items-center justify-center w-full">
                      <LoadingSpinner size="sm" />
                    </div>
                  ) : (
                    <>
                      <Trash2 className="h-4 w-4 mr-2" />
                      Disband Team
                    </>
                  )}
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}