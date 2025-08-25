'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { CreateLookbookForm } from '@/components/lookbook/create-lookbook-form'
import { SignInButton } from '@/components/auth/signin-button'
import { Button } from '@/components/ui/button'
import { Camera, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

interface Photo {
  id: string
  url: string
  caption?: string
  width?: number
  height?: number
}

export default function CreatePage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [photos, setPhotos] = useState<Photo[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/')
    } else if (status === 'authenticated') {
      fetchUserPhotos()
    }
  }, [status, router])

  const fetchUserPhotos = async () => {
    try {
      const response = await fetch('/api/photos')
      const data = await response.json()
      
      if (response.ok) {
        setPhotos(data.photos || [])
      } else {
        console.error('Error fetching photos:', data.error)
      }
    } catch (error) {
      console.error('Error fetching photos:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateLookbook = async (data: {
    title: string
    description: string
    isPublic: boolean
    photoIds: string[]
    tags: Array<{ name: string; color: string }>
  }) => {
    setCreating(true)
    try {
      const response = await fetch('/api/lookbooks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })
      
      const result = await response.json()
      
      if (response.ok) {
        // Redirect to the new lookbook
        router.push(`/lookbook/${result.lookbook.slug}`)
      } else {
        throw new Error(result.error || 'Failed to create lookbook')
      }
    } catch (error) {
      console.error('Error creating lookbook:', error)
      throw error
    } finally {
      setCreating(false)
    }
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p>Loading...</p>
        </div>
      </div>
    )
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Camera className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Sign in to Create Lookbooks
          </h2>
          <p className="text-gray-600 mb-6">
            Connect your Instagram account to start creating lookbooks.
          </p>
          <SignInButton />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <Link href="/" className="mr-4">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back
                </Button>
              </Link>
              <h1 className="text-2xl font-bold text-gray-900">Create New Lookbook</h1>
            </div>
            
            <SignInButton />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="py-8">
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p>Loading your photos...</p>
          </div>
        ) : photos.length === 0 ? (
          <div className="text-center py-12">
            <Camera className="w-16 h-16 text-gray-400 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              No Photos Found
            </h2>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              You need to import photos from Instagram before creating a lookbook.
            </p>
            <Link href="/import">
              <Button size="lg">
                Import Instagram Photos
              </Button>
            </Link>
          </div>
        ) : (
          <CreateLookbookForm
            photos={photos}
            onSubmit={handleCreateLookbook}
            isLoading={creating}
          />
        )}
      </main>
    </div>
  )
}