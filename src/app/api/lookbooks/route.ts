import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { generateSlug } from '@/lib/utils'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const searchParams = request.nextUrl.searchParams
    const userId = searchParams.get('userId')
    const isPublic = searchParams.get('public')

    let whereClause: any = {}

    if (userId) {
      whereClause.userId = userId
    }

    if (isPublic === 'true') {
      whereClause.isPublic = true
    } else if (session?.user) {
      // Show user's own lookbooks or public ones
      whereClause = {
        OR: [
          { userId: session.user.id },
          { isPublic: true }
        ]
      }
    } else {
      whereClause.isPublic = true
    }

    const lookbooks = await prisma.lookbook.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            id: true,
            username: true,
            name: true,
            image: true
          }
        },
        photos: {
          include: {
            photo: true
          },
          orderBy: {
            order: 'asc'
          }
        },
        _count: {
          select: {
            likes: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json({ lookbooks })
  } catch (error) {
    console.error('Error fetching lookbooks:', error)
    return NextResponse.json(
      { error: 'Failed to fetch lookbooks' },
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

    const { title, description, isPublic, photoIds, tags } = await request.json()

    if (!title || !Array.isArray(photoIds)) {
      return NextResponse.json({ error: 'Invalid data' }, { status: 400 })
    }

    const slug = generateSlug(title)

    // Check if slug exists and make it unique
    let finalSlug = slug
    let counter = 1
    while (await prisma.lookbook.findUnique({ where: { slug: finalSlug } })) {
      finalSlug = `${slug}-${counter}`
      counter++
    }

    const lookbook = await prisma.lookbook.create({
      data: {
        userId: session.user.id,
        title,
        description,
        isPublic: isPublic || false,
        slug: finalSlug,
        photos: {
          create: photoIds.map((photoId: string, index: number) => ({
            photoId,
            order: index
          }))
        },
        ...(tags && tags.length > 0 && {
          tags: {
            create: tags.map((tag: { name: string; color?: string }) => ({
              name: tag.name,
              color: tag.color || '#3B82F6'
            }))
          }
        })
      },
      include: {
        photos: {
          include: {
            photo: true
          }
        },
        tags: true,
        user: {
          select: {
            id: true,
            username: true,
            name: true,
            image: true
          }
        }
      }
    })

    return NextResponse.json({ lookbook })
  } catch (error) {
    console.error('Error creating lookbook:', error)
    return NextResponse.json(
      { error: 'Failed to create lookbook' },
      { status: 500 }
    )
  }
}