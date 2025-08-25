'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { useSession } from 'next-auth/react'
import Image from 'next/image'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { PhotoGrid } from '@/components/photos/photo-grid'
import { Heart, ArrowLeft, Share, User, Calendar, Eye, EyeOff } from 'lucide-react'
import { formatDate } from '@/lib/utils'

interface LookbookDetail {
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
    id: string
    photo: {
      id: string
      url: string
      caption?: string
      width?: number
      height?: number
    }
    order: number
    notes?: string
  }>
  tags: Array<{
    id: string
    name: string
    color: string
  }>
  _count: {
    likes: number
  }
}

export default function LookbookDetailPage() {
  const params = useParams()
  const { data: session } = useSession()
  const [lookbook, setLookbook] = useState<LookbookDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [liked, setLiked] = useState(false)
  const [likeCount, setLikeCount] = useState(0)

  useEffect(() => {
    if (params.slug) {
      fetchLookbook(params.slug as string)
    }
  }, [params.slug])

  const fetchLookbook = async (slug: string) => {
    try {
      const response = await fetch(`/api/lookbooks/${slug}`)
      const data = await response.json()
      
      if (response.ok) {
        setLookbook(data.lookbook)
        setLikeCount(data.lookbook._count.likes)
        setLiked(data.isLiked || false)
      } else {
        console.error('Error fetching lookbook:', data.error)
      }
    } catch (error) {
      console.error('Error fetching lookbook:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLike = async () => {
    if (!session || !lookbook) return

    try {
      const response = await fetch(`/api/lookbooks/${lookbook.slug}/like`, {
        method: 'POST',
      })
      
      if (response.ok) {
        setLiked(!liked)
        setLikeCount(prev => liked ? prev - 1 : prev + 1)
      }
    } catch (error) {
      console.error('Error toggling like:', error)
    }
  }

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: lookbook?.title,
          text: lookbook?.description,
          url: window.location.href,
        })
      } catch (error) {
        console.error('Error sharing:', error)
      }
    } else {
      // Fallback to copying URL
      navigator.clipboard.writeText(window.location.href)
      alert('Link copied to clipboard!')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p>Loading lookbook...</p>
        </div>
      </div>
    )
  }

  if (!lookbook) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Lookbook Not Found
          </h2>
          <p className="text-gray-600 mb-6">
            The lookbook you're looking for doesn't exist or has been removed.
          </p>
          <Link href="/">
            <Button>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  const isOwner = session?.user?.id === lookbook.user.id
  const sortedPhotos = lookbook.photos
    .sort((a, b) => a.order - b.order)
    .map(item => ({
      id: item.photo.id,
      url: item.photo.url,
      caption: item.photo.caption || item.notes,
      width: item.photo.width,
      height: item.photo.height,
    }))

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
            </Link>
            
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handleShare}>
                <Share className="w-4 h-4 mr-2" />
                Share
              </Button>
              
              {session && !isOwner && (
                <Button
                  variant={liked ? "default" : "outline"}
                  size="sm"
                  onClick={handleLike}
                >
                  <Heart className={`w-4 h-4 mr-2 ${liked ? 'fill-current' : ''}`} />
                  {liked ? 'Liked' : 'Like'}
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Lookbook Header */}
        <div className="bg-white rounded-lg shadow-sm border p-6 mb-8">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {lookbook.title}
              </h1>
              
              {lookbook.description && (
                <p className="text-gray-600 text-lg mb-4">
                  {lookbook.description}
                </p>
              )}

              <div className="flex flex-wrap gap-2 mb-4">
                {lookbook.tags.map((tag) => (
                  <span
                    key={tag.id}
                    className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium"
                    style={{ 
                      backgroundColor: `${tag.color}20`, 
                      color: tag.color 
                    }}
                  >
                    {tag.name}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-center ml-4">
              {!lookbook.isPublic && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800 mr-3">
                  <EyeOff className="w-3 h-3 mr-1" />
                  Private
                </span>
              )}
            </div>
          </div>

          {/* User Info & Stats */}
          <div className="flex items-center justify-between pt-4 border-t border-gray-100">
            <div className="flex items-center">
              {lookbook.user.image ? (
                <Image
                  src={lookbook.user.image}
                  alt={lookbook.user.name || 'User'}
                  width={40}
                  height={40}
                  className="rounded-full mr-3"
                />
              ) : (
                <User className="w-10 h-10 text-gray-400 mr-3" />
              )}
              <div>
                <p className="font-medium text-gray-900">
                  {lookbook.user.name || lookbook.user.username || 'Unknown User'}
                </p>
                <div className="flex items-center text-sm text-gray-500">
                  <Calendar className="w-4 h-4 mr-1" />
                  {formatDate(new Date(lookbook.createdAt))}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-6 text-sm text-gray-500">
              <div className="flex items-center">
                <Heart className="w-4 h-4 mr-1" />
                {likeCount} {likeCount === 1 ? 'like' : 'likes'}
              </div>
              <div className="flex items-center">
                <Eye className="w-4 h-4 mr-1" />
                {lookbook.photos.length} {lookbook.photos.length === 1 ? 'photo' : 'photos'}
              </div>
            </div>
          </div>
        </div>

        {/* Photo Grid */}
        {sortedPhotos.length > 0 ? (
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Photos ({sortedPhotos.length})
            </h2>
            <PhotoGrid photos={sortedPhotos} />
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500">No photos in this lookbook yet.</p>
          </div>
        )}
      </main>
    </div>
  )
}