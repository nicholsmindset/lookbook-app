# Lookbook - Social Interconnected Lookbook Platform

A modern social platform for creating and sharing outfit lookbooks using Instagram photos. Built with Next.js 14, TypeScript, Tailwind CSS, and Prisma.

## ✨ Features

- **Instagram Integration**: Connect your Instagram account and import photos
- **Lookbook Creation**: Create beautiful outfit collections with your photos
- **Social Sharing**: Share lookbooks publicly or keep them private
- **Responsive Design**: Mobile-first design that works on all devices
- **Real-time Updates**: Modern UI with instant feedback
- **Tagging System**: Organize lookbooks with custom tags
- **Like System**: Engage with other users' lookbooks

## 🚀 Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js with Instagram OAuth
- **UI Components**: Custom components with Radix UI primitives
- **Icons**: Lucide React

## 🛠️ Setup Instructions

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL database (local or cloud)
- Instagram Developer App (for OAuth)

### 1. Clone and Install

```bash
cd lookbook-app
npm install
```

### 2. Database Setup

#### Option A: Local Prisma Postgres (Recommended for Development)
```bash
# Start local Prisma Postgres server
npx prisma dev
```

#### Option B: External PostgreSQL
Update the `DATABASE_URL` in `.env` to your PostgreSQL connection string:
```env
DATABASE_URL="postgresql://username:password@localhost:5432/lookbook_db"
```

### 3. Environment Variables

Update the `.env` file with your credentials:

```env
# Database (already configured for local Prisma Postgres)
DATABASE_URL="prisma+postgres://..."

# NextAuth.js (generate a secure secret)
NEXTAUTH_SECRET="your-super-secret-jwt-key-change-this"
NEXTAUTH_URL="http://localhost:3000"

# Instagram OAuth (get from Facebook Developer Console)
INSTAGRAM_CLIENT_ID="your-instagram-client-id"
INSTAGRAM_CLIENT_SECRET="your-instagram-client-secret"
```

### 4. Instagram Developer Setup

1. Go to [Facebook Developer Console](https://developers.facebook.com/)
2. Create a new app and add Instagram Basic Display
3. Configure OAuth redirect URIs:
   - `http://localhost:3000/api/auth/callback/instagram`
   - `https://yourdomain.com/api/auth/callback/instagram` (for production)
4. Copy the Client ID and Client Secret to your `.env` file

### 5. Database Migration

```bash
# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma db push

# (Optional) Seed database or view in Prisma Studio
npx prisma studio
```

### 6. Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

## 📱 Core User Flows

### 1. Authentication Flow
1. Click "Connect with Instagram" on homepage
2. Authorize the app in Instagram OAuth flow
3. User is created/logged in automatically

### 2. Photo Import Flow
1. Navigate to `/import` after signing in
2. Click "Load Instagram Photos" to fetch recent posts
3. Select photos to import into the app
4. Click "Import X Photos" to save them

### 3. Lookbook Creation Flow
1. Navigate to `/create` (or use "Create Lookbook" button)
2. Fill in lookbook title and description
3. Select photos from your imported collection
4. Add tags and set visibility (public/private)
5. Click "Create Lookbook" to publish

### 4. Sharing and Discovery
1. Browse public lookbooks on homepage
2. View individual lookbooks at `/lookbook/[slug]`
3. Like and share lookbooks
4. Use the share button for social media sharing

## 🗂️ Project Structure

```
src/
├── app/                    # Next.js 14 App Router
│   ├── api/               # API routes
│   │   ├── auth/          # NextAuth.js endpoints
│   │   ├── instagram/     # Instagram API integration
│   │   ├── lookbooks/     # Lookbook CRUD operations
│   │   └── photos/        # Photo management
│   ├── auth/              # Authentication pages
│   ├── create/            # Lookbook creation
│   ├── import/            # Instagram photo import
│   ├── lookbook/          # Lookbook detail pages
│   ├── globals.css        # Global styles and Tailwind
│   ├── layout.tsx         # Root layout with providers
│   └── page.tsx           # Homepage
├── components/
│   ├── auth/              # Authentication components
│   ├── lookbook/          # Lookbook-related components
│   ├── photos/            # Photo grid and management
│   ├── providers/         # Context providers
│   └── ui/                # Reusable UI components
├── lib/
│   ├── auth.ts            # NextAuth.js configuration
│   ├── instagram.ts       # Instagram API client
│   ├── prisma.ts          # Prisma client setup
│   └── utils.ts           # Utility functions
└── types/
    └── next-auth.d.ts     # NextAuth.js type extensions

prisma/
└── schema.prisma          # Database schema
```

## 🗃️ Database Schema

The app uses a comprehensive schema supporting:

- **Users**: Instagram-connected user accounts
- **Photos**: Imported Instagram photos with metadata
- **Lookbooks**: Outfit collections with photos
- **Tags**: Custom categorization system
- **Likes**: Social engagement features
- **Follows**: User relationship system

Key relationships:
- Users can create multiple lookbooks
- Lookbooks contain multiple photos in ordered sequence
- Users can like and follow each other
- Flexible tagging system for organization

## 🔧 API Endpoints

### Authentication
- `GET/POST /api/auth/*` - NextAuth.js endpoints

### Instagram Integration
- `GET /api/instagram/photos` - Fetch user's Instagram photos
- `POST /api/instagram/photos` - Import selected photos

### Lookbooks
- `GET /api/lookbooks` - List lookbooks (with filters)
- `POST /api/lookbooks` - Create new lookbook
- `GET /api/lookbooks/[slug]` - Get lookbook details
- `PUT /api/lookbooks/[slug]` - Update lookbook
- `DELETE /api/lookbooks/[slug]` - Delete lookbook
- `POST /api/lookbooks/[slug]/like` - Toggle like status

### Photos
- `GET /api/photos` - Get user's imported photos

## 🔐 Security Features

- **Authentication Required**: All write operations require valid session
- **Authorization Checks**: Users can only modify their own content
- **Input Validation**: All API endpoints validate input data
- **Rate Limiting**: Instagram API calls are managed responsibly
- **Privacy Controls**: Lookbooks can be private or public
- **Secure Secrets**: Environment variables for sensitive data

## 🎨 UI/UX Features

- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Loading States**: Skeleton loaders and progress indicators
- **Error Handling**: User-friendly error messages
- **Accessibility**: Proper ARIA labels and keyboard navigation
- **Dark Mode**: Automatic system preference detection
- **Social Sharing**: Native Web Share API with clipboard fallback

## 🚀 Deployment

### Vercel (Recommended)

1. Connect your GitHub repository to Vercel
2. Add environment variables in Vercel dashboard
3. Update Instagram OAuth redirect URLs for production domain
4. Deploy automatically on push to main branch

### Environment Variables for Production

```env
DATABASE_URL="your-production-postgres-url"
NEXTAUTH_SECRET="secure-production-secret"
NEXTAUTH_URL="https://yourdomain.com"
INSTAGRAM_CLIENT_ID="your-client-id"
INSTAGRAM_CLIENT_SECRET="your-client-secret"
```

## 📈 Future Enhancements

- **Image Upload**: Direct photo uploads beyond Instagram
- **Advanced Editing**: Photo filters and editing tools
- **Collections**: Organize lookbooks into collections
- **Social Features**: Comments, followers feed, notifications
- **Analytics**: Lookbook performance metrics
- **Mobile App**: React Native companion app
- **AI Features**: Automatic outfit suggestions and tagging

## 🐛 Troubleshooting

### Common Issues

1. **Instagram OAuth Error**: Verify client ID/secret and redirect URLs
2. **Database Connection**: Ensure PostgreSQL is running and accessible
3. **Photo Import Fails**: Check Instagram token validity and permissions
4. **Build Errors**: Run `npm run build` to check for TypeScript errors

### Development Tips

- Use `npx prisma studio` to inspect database contents
- Check browser network tab for API call details
- Use React DevTools for component debugging
- Enable verbose logging in development environment

## 📄 License

MIT License - feel free to use this project as a starting point for your own lookbook platform!

---

**Happy lookbooking! 📸✨**
