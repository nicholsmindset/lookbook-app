'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { LookbookCard } from '@/components/lookbook/lookbook-card'
import { SignInButton } from '@/components/auth/signin-button'
import { Button } from '@/components/ui/button'
import { Plus, Camera } from 'lucide-react'
import Link from 'next/link'

interface Lookbook {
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

export default function Home() {
  const { data: session } = useSession()
  const [lookbooks, setLookbooks] = useState<Lookbook[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchLookbooks()
  }, [])

  const fetchLookbooks = async () => {
    try {
      const response = await fetch('/api/lookbooks?public=true')
      const data = await response.json()
      setLookbooks(data.lookbooks || [])
    } catch (error) {
      console.error('Error fetching lookbooks:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <Camera className="w-8 h-8 text-blue-600 mr-3" />
              <h1 className="text-2xl font-bold text-gray-900">Lookbook</h1>
            </div>
            
            <div className="flex items-center gap-4">
              {session && (
                <div className="flex items-center gap-2">
                  <Link href="/import">
                    <Button variant="outline" size="sm">
                      Import Photos
                    </Button>
                  </Link>
                  <Link href="/create">
                    <Button size="sm">
                      <Plus className="w-4 h-4 mr-1" />
                      Create Lookbook
                    </Button>
                  </Link>
                </div>
              )}
              <SignInButton />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!session ? (
          /* Welcome Section */
          <div className="text-center py-12">
            <Camera className="w-16 h-16 text-blue-600 mx-auto mb-6" />
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Create Beautiful Lookbooks
            </h2>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Import your Instagram photos and create stunning outfit collections to share with the world.
            </p>
            <SignInButton />
          </div>
        ) : (
          /* Dashboard */
          <div>
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-gray-900">Latest Lookbooks</h2>
              <Link href="/dashboard">
                <Button variant="outline">View My Lookbooks</Button>
              </Link>
            </div>
          </div>
        )}

        {/* Lookbooks Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-lg shadow-md animate-pulse">
                <div className="aspect-square bg-gray-200"></div>
                <div className="p-4 space-y-3">
                  <div className="h-6 bg-gray-200 rounded"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        ) : lookbooks.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {lookbooks.map((lookbook) => (
              <LookbookCard key={lookbook.id} lookbook={lookbook} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Camera className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-gray-900 mb-2">
              No lookbooks yet
            </h3>
            <p className="text-gray-600 mb-4">
              {session 
                ? "Create your first lookbook to get started!" 
                : "Sign in to start creating and viewing lookbooks."
              }
            </p>
            {session && (
              <Link href="/create">
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Your First Lookbook
                </Button>
              </Link>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
