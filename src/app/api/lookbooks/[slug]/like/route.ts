import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { slug } = params

    const lookbook = await prisma.lookbook.findUnique({
      where: { slug },
      select: { id: true, isPublic: true, userId: true }
    })

    if (!lookbook) {
      return NextResponse.json({ error: 'Lookbook not found' }, { status: 404 })
    }

    // Check if user can view/like this lookbook
    if (!lookbook.isPublic && lookbook.userId !== session.user.id) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 })
    }

    // Can't like your own lookbook
    if (lookbook.userId === session.user.id) {
      return NextResponse.json({ error: 'Cannot like your own lookbook' }, { status: 400 })
    }

    // Check if already liked
    const existingLike = await prisma.lookbookLike.findUnique({
      where: {
        userId_lookbookId: {
          userId: session.user.id,
          lookbookId: lookbook.id
        }
      }
    })

    if (existingLike) {
      // Unlike
      await prisma.lookbookLike.delete({
        where: { id: existingLike.id }
      })
      return NextResponse.json({ liked: false, message: 'Unliked' })
    } else {
      // Like
      await prisma.lookbookLike.create({
        data: {
          userId: session.user.id,
          lookbookId: lookbook.id
        }
      })
      return NextResponse.json({ liked: true, message: 'Liked' })
    }
  } catch (error) {
    console.error('Error toggling like:', error)
    return NextResponse.json(
      { error: 'Failed to toggle like' },
      { status: 500 }
    )
  }
}