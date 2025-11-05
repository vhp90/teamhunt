'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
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
  Trash2, 
  Users, 
  Gamepad2, 
  Target, 
  Settings,
  AlertTriangle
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
}

interface Game {
  id: string
  name: string
  icon_url?: string
}

const SKILL_LEVELS = ['Beginner', 'Casual', 'Intermediate', 'Advanced', 'Expert', 'Professional']

const COMMON_ROLES = [
  'Tank', 'DPS', 'Support', 'Healer', 'Carry', 'Jungler', 'Mid Laner', 'ADC',
  'Top Laner', 'Support', 'Entry Fragger', 'AWPer', 'IGL', 'Lurker', 'Anchor',
  'Flex', 'Initiator', 'Controller', 'Duelist', 'Sentinel'
]

const COMMON_TAGS = [
  'Competitive', 'Casual', 'Ranked', 'Tournament', 'Practice', 'Learning',
  'Coaching', 'Scrimmage', 'Fun', 'Serious', 'Beginner Friendly', 'Experienced',
  'Voice Chat', 'Text Only', 'Discord', 'Flexible Schedule', 'Weekend Warriors',
  'Daily Players', 'Regional', 'International'
]

export default function EditTeamPage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useAuth()
  const teamId = params.teamId as string
  
  const [team, setTeam] = useState<Team>({
    id: '',
    name: '',
    description: '',
    game_id: '',
    owner_id: '',
    max_members: 5,
    current_members: 1,
    skill_level_min: 'Beginner',
    skill_level_max: 'Professional',
    required_roles: [],
    tags: [],
    is_recruiting: true
  })
  
  const [games, setGames] = useState<Game[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [newRole, setNewRole] = useState('')
  const [newTag, setNewTag] = useState('')
  const [showRoleInput, setShowRoleInput] = useState(false)
  const [showTagInput, setShowTagInput] = useState(false)

  useEffect(() => {
    if (teamId && user) {
      loadTeamData()
      loadGames()
    }
  }, [teamId, user])

  const loadTeamData = async () => {
    try {
      const { data, error } = await supabase
        .from('teams')
        .select('*')
        .eq('id', teamId)
        .single()

      if (error) throw error
      
      // Check if user is owner
      if (data.owner_id !== user?.id) {
        router.push(`/teams/${teamId}`)
        return
      }
      
      setTeam(data)
    } catch (error) {
      console.error('Error loading team:', error)
      toast.error('Failed to load team information')
    } finally {
      setLoading(false)
    }
  }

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
    }
  }

  const handleSave = async () => {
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

    setSaving(true)
    try {
      const { error } = await supabase
        .from('teams')
        .update({
          name: team.name.trim(),
          description: team.description.trim(),
          game_id: team.game_id,
          max_members: team.max_members,
          skill_level_min: team.skill_level_min,
          skill_level_max: team.skill_level_max,
          required_roles: team.required_roles,
          tags: team.tags,
          is_recruiting: team.is_recruiting
        })
        .eq('id', teamId)

      if (error) throw error

      toast.success('Team updated successfully!')
      router.push(`/teams/${teamId}`)
    } catch (error) {
      console.error('Error saving team:', error)
      toast.error('Failed to save team')
    } finally {
      setSaving(false)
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gaming-dark flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading team..." />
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
              <h1 className="text-2xl font-bold text-white">Edit Team</h1>
              <p className="text-gaming-text-secondary">Update your team information</p>
            </div>
            
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                onClick={() => router.push(`/teams/${teamId}`)}
                disabled={saving}
              >
                <X className="h-4 w-4 mr-2" />
                Cancel
              </Button>
              <Button
                variant="gaming"
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  <Save className="h-4 w-4 mr-2" />
                )}
                Save Changes
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Basic Information */}
          <Card variant="gaming" className="p-6">
            <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
              <Users className="h-5 w-5 text-neon-blue" />
              Basic Information
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <Label htmlFor="name" className="text-white">Team Name</Label>
                <Input
                  id="name"
                  value={team.name}
                  onChange={(e) => setTeam(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter team name"
                  className="mt-2"
                />
              </div>
              
              <div>
                <Label htmlFor="game" className="text-white">Game</Label>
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
                <Label htmlFor="max_members" className="text-white">Max Members</Label>
                <Input
                  id="max_members"
                  type="number"
                  min="2"
                  max="20"
                  value={team.max_members}
                  onChange={(e) => setTeam(prev => ({ ...prev, max_members: parseInt(e.target.value) || 5 }))}
                  className="mt-2"
                />
              </div>
            </div>
            
            <div className="mt-6">
              <Label htmlFor="description" className="text-white">Description</Label>
              <Textarea
                id="description"
                value={team.description}
                onChange={(e) => setTeam(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Describe your team, goals, and what you're looking for..."
                className="mt-2"
                rows={4}
              />
            </div>
          </Card>

          {/* Skill Requirements */}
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
          </Card>

          {/* Required Roles */}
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
            </div>
          </Card>

          {/* Tags */}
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
            </div>
          </Card>

          {/* Team Settings */}
          <Card variant="gaming" className="p-6">
            <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
              <Settings className="h-5 w-5 text-neon-blue" />
              Team Settings
            </h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gaming-surface/20 rounded-lg">
                <div>
                  <h3 className="text-white font-medium">Recruiting Status</h3>
                  <p className="text-gaming-text-secondary text-sm">
                    {team.is_recruiting ? 'Team is accepting new members' : 'Team is not accepting new members'}
                  </p>
                </div>
                <Button
                  variant={team.is_recruiting ? 'gaming' : 'outline'}
                  onClick={() => setTeam(prev => ({ ...prev, is_recruiting: !prev.is_recruiting }))}
                >
                  {team.is_recruiting ? 'Recruiting' : 'Closed'}
                </Button>
              </div>
            </div>
          </Card>

          {/* Save Button */}
          <div className="flex justify-end">
            <Button
              variant="gaming"
              size="lg"
              onClick={handleSave}
              disabled={saving}
              className="px-8"
            >
              {saving ? (
                <LoadingSpinner size="sm" />
              ) : (
                <Save className="h-5 w-5 mr-2" />
              )}
              Save Team
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}