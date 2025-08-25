'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Check, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Photo {
  id: string
  url: string
  caption?: string
  width?: number
  height?: number
}

interface PhotoGridProps {
  photos: Photo[]
  selectedPhotos?: string[]
  onSelectionChange?: (selectedIds: string[]) => void
  selectable?: boolean
  className?: string
}

export function PhotoGrid({
  photos,
  selectedPhotos = [],
  onSelectionChange,
  selectable = false,
  className
}: PhotoGridProps) {
  const [localSelected, setLocalSelected] = useState<string[]>(selectedPhotos)

  const handlePhotoClick = (photoId: string) => {
    if (!selectable) return

    const newSelected = localSelected.includes(photoId)
      ? localSelected.filter(id => id !== photoId)
      : [...localSelected, photoId]

    setLocalSelected(newSelected)
    onSelectionChange?.(newSelected)
  }

  return (
    <div className={cn('grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4', className)}>
      {photos.map((photo) => (
        <div
          key={photo.id}
          className={cn(
            'relative aspect-square group cursor-pointer overflow-hidden rounded-lg',
            selectable && 'hover:ring-2 hover:ring-blue-500',
            localSelected.includes(photo.id) && 'ring-2 ring-blue-500'
          )}
          onClick={() => handlePhotoClick(photo.id)}
        >
          <Image
            src={photo.url}
            alt={photo.caption || 'Instagram photo'}
            fill
            className="object-cover transition-transform group-hover:scale-105"
            sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
          
          {selectable && (
            <div className="absolute top-2 right-2 z-10">
              <div
                className={cn(
                  'w-6 h-6 rounded-full flex items-center justify-center',
                  localSelected.includes(photo.id)
                    ? 'bg-blue-500 text-white'
                    : 'bg-white/80 text-gray-600'
                )}
              >
                {localSelected.includes(photo.id) ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Plus className="w-4 h-4" />
                )}
              </div>
            </div>
          )}

          {photo.caption && (
            <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white p-2 text-xs">
              <p className="line-clamp-2">{photo.caption}</p>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}