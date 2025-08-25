'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Heart, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/utils'

interface LookbookCardProps {
  lookbook: {
    id: string
    title: string
    description?: string
    slug: string
    coverPhotoUrl?: string
    createdAt: string
    isPublic: boolean
    user: {
      id: string
      username?: string
      name?: string
      image?: string
    }
    photos: Array<{
      photo: {
        id: string
        url: string
      }
    }>
    _count: {
      likes: number
    }
  }
  showUser?: boolean
}

export function LookbookCard({ lookbook, showUser = true }: LookbookCardProps) {
  const coverPhoto = lookbook.coverPhotoUrl || lookbook.photos[0]?.photo.url
  const photoCount = lookbook.photos.length

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
      <Link href={`/lookbook/${lookbook.slug}`}>
        <div className="relative aspect-square">
          {coverPhoto ? (
            <Image
              src={coverPhoto}
              alt={lookbook.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          ) : (
            <div className="w-full h-full bg-gray-200 flex items-center justify-center">
              <span className="text-gray-400">No photos</span>
            </div>
          )}
          
          <div className="absolute top-2 right-2 bg-black/50 text-white px-2 py-1 rounded text-xs">
            {photoCount} {photoCount === 1 ? 'photo' : 'photos'}
          </div>
        </div>
      </Link>

      <div className="p-4">
        <Link href={`/lookbook/${lookbook.slug}`}>
          <h3 className="font-semibold text-lg mb-2 hover:text-blue-600 transition-colors">
            {lookbook.title}
          </h3>
        </Link>
        
        {lookbook.description && (
          <p className="text-gray-600 text-sm mb-3 line-clamp-2">
            {lookbook.description}
          </p>
        )}

        <div className="flex items-center justify-between text-sm text-gray-500">
          <span>{formatDate(new Date(lookbook.createdAt))}</span>
          
          <div className="flex items-center gap-2">
            <Heart className="w-4 h-4" />
            <span>{lookbook._count.likes}</span>
          </div>
        </div>

        {showUser && (
          <div className="flex items-center mt-3 pt-3 border-t border-gray-100">
            {lookbook.user.image ? (
              <Image
                src={lookbook.user.image}
                alt={lookbook.user.name || 'User'}
                width={24}
                height={24}
                className="rounded-full mr-2"
              />
            ) : (
              <User className="w-6 h-6 text-gray-400 mr-2" />
            )}
            <span className="text-sm text-gray-600">
              {lookbook.user.name || lookbook.user.username || 'Unknown User'}
            </span>
            {!lookbook.isPublic && (
              <span className="ml-auto text-xs text-orange-500 bg-orange-100 px-2 py-1 rounded">
                Private
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  )
}