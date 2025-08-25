import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { InstagramAPI } from '@/lib/instagram'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { instagramToken: true }
    })

    if (!user?.instagramToken) {
      return NextResponse.json({ error: 'Instagram not connected' }, { status: 400 })
    }

    const instagram = new InstagramAPI(user.instagramToken)
    const photos = await instagram.getUserMedia(50)

    return NextResponse.json({ photos })
  } catch (error) {
    console.error('Error fetching Instagram photos:', error)
    return NextResponse.json(
      { error: 'Failed to fetch Instagram photos' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { photoIds } = await request.json()

    if (!Array.isArray(photoIds)) {
      return NextResponse.json({ error: 'Invalid photo IDs' }, { status: 400 })
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { instagramToken: true }
    })

    if (!user?.instagramToken) {
      return NextResponse.json({ error: 'Instagram not connected' }, { status: 400 })
    }

    const instagram = new InstagramAPI(user.instagramToken)
    const importedPhotos = []

    for (const photoId of photoIds) {
      try {
        // Check if photo already exists
        const existingPhoto = await prisma.photo.findFirst({
          where: { 
            userId: session.user.id,
            instagramId: photoId
          }
        })

        if (!existingPhoto) {
          const photoDetails = await instagram.getMediaDetails(photoId)
          
          const newPhoto = await prisma.photo.create({
            data: {
              userId: session.user.id,
              instagramId: photoDetails.id,
              url: photoDetails.media_url,
              caption: photoDetails.caption || '',
              width: photoDetails.width,
              height: photoDetails.height,
            }
          })
          
          importedPhotos.push(newPhoto)
        }
      } catch (error) {
        console.error(`Error importing photo ${photoId}:`, error)
        // Continue with other photos
      }
    }

    return NextResponse.json({ 
      imported: importedPhotos.length,
      photos: importedPhotos
    })
  } catch (error) {
    console.error('Error importing Instagram photos:', error)
    return NextResponse.json(
      { error: 'Failed to import photos' },
      { status: 500 }
    )
  }
}