'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { useAuth } from '@/hooks/use-auth'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { LoadingSpinner } from '@/components/gaming/loading-spinner'
import { 
  Save, 
  X, 
  Plus, 
  Users, 
  Gamepad2, 
  Target, 
  Settings,
  Sparkles
} from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { toast } from 'sonner'

interface Game {
  id: string
  name: string
  icon_url?: string
}

interface TeamForm {
  name: string
  description: string
  game_id: string
  max_members: number
  skill_level_min: string
  skill_level_max: string
  required_roles: string[]
  tags: string[]
  is_recruiting: boolean
}

const SKILL_LEVELS = ['Beginner', 'Casual', 'Intermediate', 'Advanced', 'Expert', 'Professional']

const COMMON_ROLES = [
  'Tank', 'DPS', 'Support', 'Healer', 'Carry', 'Jungler', 'Mid Laner', 'ADC',
  'Top Laner', 'Entry Fragger', 'AWPer', 'IGL', 'Lurker', 'Anchor',
  'Flex', 'Initiator', 'Controller', 'Duelist', 'Sentinel'
]

const COMMON_TAGS = [
  'Competitive', 'Casual', 'Ranked', 'Tournament', 'Practice', 'Learning',
  'Coaching', 'Scrimmage', 'Fun', 'Serious', 'Beginner Friendly', 'Experienced',
  'Voice Chat', 'Text Only', 'Discord', 'Flexible Schedule', 'Weekend Warriors',
  'Daily Players', 'Regional', 'International'
]

export default function CreateTeamPage() {
  const router = useRouter()
  const { user, loading: authLoading } = useAuth()
  
  const [team, setTeam] = useState<TeamForm>({
    name: '',
    description: '',
    game_id: '',
    max_members: 5,
    skill_level_min: 'Beginner',
    skill_level_max: 'Professional',
    required_roles: [],
    tags: [],
    is_recruiting: true
  })
  
  const [games, setGames] = useState<Game[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [newRole, setNewRole] = useState('')
  const [newTag, setNewTag] = useState('')
  const [showRoleInput, setShowRoleInput] = useState(false)
  const [showTagInput, setShowTagInput] = useState(false)

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login')
    }
  }, [user, authLoading, router])

  useEffect(() => {
    if (user) {
      loadGames()
    }
  }, [user])

  const loadGames = async () => {
    try {
      const { data, error } = await supabase
        .from('games')
        .select('id, name, icon_url')
        .eq('is_active', true)
        .order('name')

      if (error) throw error
      setGames(data || [])
    } catch (error) {
      console.error('Error loading games:', error)
      toast.error('Failed to load games')
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async () => {
    if (!user) return

    if (!team.name.trim()) {
      toast.error('Team name is required')
      return
    }

    if (!team.description.trim()) {
      toast.error('Team description is required')
      return
    }

    if (!team.game_id) {
      toast.error('Please select a game')
      return
    }

    setCreating(true)
    try {
      // Create the team
      const { data: teamData, error: teamError } = await supabase
        .from('teams')
        .insert({
          name: team.name.trim(),
          description: team.description.trim(),
          game_id: team.game_id,
          owner_id: user.id,
          max_members: team.max_members,
          current_members: 1,
          skill_level_min: team.skill_level_min,
          skill_level_max: team.skill_level_max,
          required_roles: team.required_roles,
          tags: team.tags,
          is_recruiting: team.is_recruiting
        })
        .select()
        .single()

      if (teamError) throw teamError

      // Add the creator as the first team member
      const { error: memberError } = await supabase
        .from('team_members')
        .insert({
          profile_id: user.id,
          team_id: teamData.id,
          role: 'Captain',
          is_active: true
        })

      if (memberError) throw memberError

      toast.success('Team created successfully!')
      router.push(`/teams/${teamData.id}`)
    } catch (error) {
      console.error('Error creating team:', error)
      toast.error('Failed to create team')
    } finally {
      setCreating(false)
    }
  }

  const addRole = (role: string) => {
    if (role && !team.required_roles.includes(role)) {
      setTeam(prev => ({
        ...prev,
        required_roles: [...prev.required_roles, role]
      }))
    }
    setNewRole('')
    setShowRoleInput(false)
  }

  const removeRole = (role: string) => {
    setTeam(prev => ({
      ...prev,
      required_roles: prev.required_roles.filter(r => r !== role)
    }))
  }

  const addTag = (tag: string) => {
    if (tag && !team.tags.includes(tag)) {
      setTeam(prev => ({
        ...prev,
        tags: [...prev.tags, tag]
      }))
    }
    setNewTag('')
    setShowTagInput(false)
  }

  const removeTag = (tag: string) => {
    setTeam(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tag)
    }))
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gaming-dark flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading..." />
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-gaming-dark">
      {/* Header */}
      <div className="border-b border-gaming-surface bg-gaming-surface/20 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                <Sparkles className="h-6 w-6 text-neon-purple" />
                Create New Team
              </h1>
              <p className="text-gaming-text-secondary">Build your dream team and find the perfect teammates</p>
            </div>
            
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                onClick={() => router.back()}
                disabled={creating}
              >
                <X className="h-4 w-4 mr-2" />
                Cancel
              </Button>
              <Button
                variant="gaming"
                onClick={handleCreate}
                disabled={creating}
              >
                {creating ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  <Save className="h-4 w-4 mr-2" />
                )}
                Create Team
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Basic Information */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card variant="gaming" className="p-6">
              <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                <Users className="h-5 w-5 text-neon-blue" />
                Basic Information
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <Label htmlFor="name" className="text-white">Team Name *</Label>
                  <Input
                    id="name"
                    value={team.name}
                    onChange={(e) => setTeam(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter your team name"
                    className="mt-2"
                  />
                </div>
                
                <div>
                  <Label htmlFor="game" className="text-white">Game *</Label>
                  <select
                    id="game"
                    value={team.game_id}
                    onChange={(e) => setTeam(prev => ({ ...prev, game_id: e.target.value }))}
                    className="mt-2 w-full bg-gaming-surface border border-gaming-border rounded-lg px-3 py-2 text-white"
                  >
                    <option value="">Select a game</option>
                    {games.map(game => (
                      <option key={game.id} value={game.id}>{game.name}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <Label htmlFor="max_members" className="text-white">Team Size</Label>
                  <Input
                    id="max_members"
                    type="number"
                    min="2"
                    max="20"
                    value={team.max_members}
                    onChange={(e) => setTeam(prev => ({ ...prev, max_members: parseInt(e.target.value) || 5 }))}
                    className="mt-2"
                  />
                  <p className="text-gaming-text-secondary text-sm mt-1">
                    Maximum number of team members (including you)
                  </p>
                </div>
              </div>
              
              <div className="mt-6">
                <Label htmlFor="description" className="text-white">Team Description *</Label>
                <Textarea
                  id="description"
                  value={team.description}
                  onChange={(e) => setTeam(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe your team's goals, playstyle, and what you're looking for in teammates..."
                  className="mt-2"
                  rows={4}
                />
              </div>
            </Card>
          </motion.div>

          {/* Skill Requirements */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card variant="gaming" className="p-6">
              <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                <Target className="h-5 w-5 text-neon-purple" />
                Skill Requirements
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="skill_min" className="text-white">Minimum Skill Level</Label>
                  <select
                    id="skill_min"
                    value={team.skill_level_min}
                    onChange={(e) => setTeam(prev => ({ ...prev, skill_level_min: e.target.value }))}
                    className="mt-2 w-full bg-gaming-surface border border-gaming-border rounded-lg px-3 py-2 text-white"
                  >
                    {SKILL_LEVELS.map(level => (
                      <option key={level} value={level}>{level}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <Label htmlFor="skill_max" className="text-white">Maximum Skill Level</Label>
                  <select
                    id="skill_max"
                    value={team.skill_level_max}
                    onChange={(e) => setTeam(prev => ({ ...prev, skill_level_max: e.target.value }))}
                    className="mt-2 w-full bg-gaming-surface border border-gaming-border rounded-lg px-3 py-2 text-white"
                  >
                    {SKILL_LEVELS.map(level => (
                      <option key={level} value={level}>{level}</option>
                    ))}
                  </select>
                </div>
              </div>
              
              <p className="text-gaming-text-secondary text-sm mt-3">
                Set the skill range you're looking for in potential teammates
              </p>
            </Card>
          </motion.div>

          {/* Required Roles */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card variant="gaming" className="p-6">
              <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                <Gamepad2 className="h-5 w-5 text-neon-green" />
                Required Roles
              </h2>
              
              <div className="space-y-4">
                {/* Current Roles */}
                <div className="flex flex-wrap gap-2">
                  {team.required_roles.map((role) => (
                    <Badge key={role} variant="gaming" className="flex items-center gap-1">
                      {role}
                      <button
                        onClick={() => removeRole(role)}
                        className="ml-1 hover:text-red-300"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                  {team.required_roles.length === 0 && (
                    <p className="text-gaming-text-secondary text-sm">No specific roles required</p>
                  )}
                </div>
                
                {/* Add Role */}
                {showRoleInput ? (
                  <div className="flex gap-2">
                    <Input
                      value={newRole}
                      onChange={(e) => setNewRole(e.target.value)}
                      placeholder="Enter role name"
                      onKeyPress={(e) => e.key === 'Enter' && addRole(newRole)}
                      className="flex-1"
                    />
                    <Button variant="gaming" size="sm" onClick={() => addRole(newRole)}>
                      Add
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setShowRoleInput(false)}>
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowRoleInput(true)}
                      className="mb-3"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Custom Role
                    </Button>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      {COMMON_ROLES.filter(role => !team.required_roles.includes(role)).map((role) => (
                        <Button
                          key={role}
                          variant="outline"
                          size="sm"
                          onClick={() => addRole(role)}
                          className="text-xs"
                        >
                          {role}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
                
                <p className="text-gaming-text-secondary text-sm">
                  Specify what roles you need for your team (optional)
                </p>
              </div>
            </Card>
          </motion.div>

          {/* Tags */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card variant="gaming" className="p-6">
              <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                <Settings className="h-5 w-5 text-neon-pink" />
                Team Tags
              </h2>
              
              <div className="space-y-4">
                {/* Current Tags */}
                <div className="flex flex-wrap gap-2">
                  {team.tags.map((tag) => (
                    <Badge key={tag} variant="outline" className="flex items-center gap-1">
                      {tag}
                      <button
                        onClick={() => removeTag(tag)}
                        className="ml-1 hover:text-red-300"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                  {team.tags.length === 0 && (
                    <p className="text-gaming-text-secondary text-sm">No tags added</p>
                  )}
                </div>
                
                {/* Add Tag */}
                {showTagInput ? (
                  <div className="flex gap-2">
                    <Input
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      placeholder="Enter tag"
                      onKeyPress={(e) => e.key === 'Enter' && addTag(newTag)}
                      className="flex-1"
                    />
                    <Button variant="gaming" size="sm" onClick={() => addTag(newTag)}>
                      Add
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setShowTagInput(false)}>
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowTagInput(true)}
                      className="mb-3"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Custom Tag
                    </Button>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      {COMMON_TAGS.filter(tag => !team.tags.includes(tag)).map((tag) => (
                        <Button
                          key={tag}
                          variant="outline"
                          size="sm"
                          onClick={() => addTag(tag)}
                          className="text-xs"
                        >
                          {tag}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
                
                <p className="text-gaming-text-secondary text-sm">
                  Add tags to help others find your team
                </p>
              </div>
            </Card>
          </motion.div>

          {/* Team Settings */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Card variant="gaming" className="p-6">
              <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                <Settings className="h-5 w-5 text-neon-blue" />
                Team Settings
              </h2>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gaming-surface/20 rounded-lg">
                  <div>
                    <h3 className="text-white font-medium">Start Recruiting Immediately</h3>
                    <p className="text-gaming-text-secondary text-sm">
                      Allow players to request to join your team right after creation
                    </p>
                  </div>
                  <Button
                    variant={team.is_recruiting ? 'gaming' : 'outline'}
                    onClick={() => setTeam(prev => ({ ...prev, is_recruiting: !prev.is_recruiting }))}
                  >
                    {team.is_recruiting ? 'Yes' : 'No'}
                  </Button>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Create Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="flex justify-center"
          >
            <Button
              variant="gaming"
              size="lg"
              onClick={handleCreate}
              disabled={creating}
              className="px-12 py-3 text-lg"
            >
              {creating ? (
                <LoadingSpinner size="sm" />
              ) : (
                <Sparkles className="h-5 w-5 mr-2" />
              )}
              Create Your Team
            </Button>
          </motion.div>
        </div>
      </div>
    </div>
  )
}