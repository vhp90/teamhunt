'use client'

import { motion } from 'framer-motion'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

// Helpers and static sub-component declared at module scope to satisfy lint rules
const getScoreColor = (score: number) => {
  if (score >= 90) return 'text-green-400'
  if (score >= 80) return 'text-blue-400'
  if (score >= 70) return 'text-yellow-400'
  return 'text-red-400'
}

const getScoreGlow = (score: number) => {
  if (score >= 90) return 'shadow-green-400/50'
  if (score >= 80) return 'shadow-blue-400/50'
  if (score >= 70) return 'shadow-yellow-400/50'
  return 'shadow-red-400/50'
}

const sizeClasses = {
  sm: 'w-12 h-12 text-xs',
  md: 'w-16 h-16 text-sm',
  lg: 'w-20 h-20 text-base'
} as const

type ScoreSize = 'sm' | 'md' | 'lg'

function ScoreDisplay({ score, size, className }: { score: number; size: ScoreSize; className?: string }) {
  return (
    <div className={cn(
      'relative flex items-center justify-center rounded-full border-2 font-bold font-heading',
      sizeClasses[size],
      getScoreColor(score),
      `border-current shadow-lg ${getScoreGlow(score)}`,
      className
    )}>
      <span>{score}%</span>
      <div className="absolute inset-0 rounded-full bg-current opacity-10" />
    </div>
  )
}

interface CompatibilityScoreProps {
  score: number
  className?: string
  animated?: boolean
  size?: 'sm' | 'md' | 'lg'
}

export function CompatibilityScore({
  score,
  className,
  animated = true,
  size = 'md'
}: CompatibilityScoreProps) {
  if (!animated) {
    return <ScoreDisplay score={score} size={size} className={className} />
  }

  return (
    <motion.div
      initial={{ scale: 0, rotate: -180 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{
        type: "spring",
        stiffness: 260,
        damping: 20,
        delay: 0.1
      }}
      whileHover={{ scale: 1.1 }}
      className="inline-block"
    >
      <ScoreDisplay score={score} size={size} className={className} />
    </motion.div>
  )
}

interface CompatibilityBadgeProps {
  score: number
  className?: string
  showPercentage?: boolean
}

export function CompatibilityBadge({ 
  score, 
  className, 
  showPercentage = true 
}: CompatibilityBadgeProps) {
  const getLabel = (score: number) => {
    if (score >= 90) return 'Perfect Match'
    if (score >= 80) return 'Great Match'
    if (score >= 70) return 'Good Match'
    return 'Fair Match'
  }

  const getVariant = (score: number) => {
    if (score >= 90) return 'success'
    if (score >= 80) return 'gaming'
    if (score >= 70) return 'warning'
    return 'secondary'
  }

  return (
    <Badge 
      variant={getVariant(score)} 
      className={cn("font-semibold", className)}
    >
      {getLabel(score)} {showPercentage && `(${score}%)`}
    </Badge>
  )
}