-- Supabase seed file for Totally Printed Lookbook Platform

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create custom types
CREATE TYPE user_role AS ENUM ('user', 'creator', 'admin');
CREATE TYPE lookbook_status AS ENUM ('draft', 'published', 'archived');
CREATE TYPE privacy_level AS ENUM ('public', 'private', 'unlisted');

-- Users table (extends auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  instagram_id TEXT UNIQUE,
  username TEXT UNIQUE NOT NULL,
  display_name TEXT,
  bio TEXT,
  avatar_url TEXT,
  website TEXT,
  role user_role DEFAULT 'user',
  instagram_access_token TEXT,
  instagram_token_expires_at TIMESTAMPTZ,
  follower_count INTEGER DEFAULT 0,
  following_count INTEGER DEFAULT 0,
  lookbook_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Photos table
CREATE TABLE IF NOT EXISTS photos (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  instagram_id TEXT,
  url TEXT NOT NULL,
  thumbnail_url TEXT,
  caption TEXT,
  alt_text TEXT,
  width INTEGER,
  height INTEGER,
  file_size INTEGER,
  mime_type TEXT,
  dominant_color TEXT,
  tags TEXT[],
  instagram_permalink TEXT,
  instagram_created_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Lookbooks table
CREATE TABLE IF NOT EXISTS lookbooks (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  slug TEXT UNIQUE NOT NULL,
  cover_image_url TEXT,
  template_id TEXT,
  layout_data JSONB,
  status lookbook_status DEFAULT 'draft',
  privacy privacy_level DEFAULT 'public',
  view_count INTEGER DEFAULT 0,
  like_count INTEGER DEFAULT 0,
  share_count INTEGER DEFAULT 0,
  tags TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  published_at TIMESTAMPTZ
);

-- Lookbook photos junction table
CREATE TABLE IF NOT EXISTS lookbook_photos (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  lookbook_id UUID REFERENCES lookbooks(id) ON DELETE CASCADE NOT NULL,
  photo_id UUID REFERENCES photos(id) ON DELETE CASCADE NOT NULL,
  position INTEGER NOT NULL,
  x_position DECIMAL,
  y_position DECIMAL,
  width DECIMAL,
  height DECIMAL,
  rotation DECIMAL DEFAULT 0,
  z_index INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(lookbook_id, position)
);

-- Follows table for social features
CREATE TABLE IF NOT EXISTS follows (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  follower_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  following_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(follower_id, following_id),
  CHECK (follower_id != following_id)
);

-- Likes table
CREATE TABLE IF NOT EXISTS likes (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  lookbook_id UUID REFERENCES lookbooks(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, lookbook_id)
);

-- Comments table
CREATE TABLE IF NOT EXISTS comments (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  lookbook_id UUID REFERENCES lookbooks(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  parent_id UUID REFERENCES comments(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Print orders table
CREATE TABLE IF NOT EXISTS print_orders (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  lookbook_id UUID REFERENCES lookbooks(id) ON DELETE CASCADE NOT NULL,
  product_type TEXT NOT NULL, -- magazine, book, poster, etc.
  quantity INTEGER NOT NULL DEFAULT 1,
  format TEXT NOT NULL, -- A4, A3, 8x10, etc.
  paper_type TEXT, -- matte, glossy, premium
  total_amount INTEGER NOT NULL, -- in cents
  status TEXT DEFAULT 'pending', -- pending, processing, shipped, delivered
  shipping_address JSONB NOT NULL,
  tracking_number TEXT,
  external_order_id TEXT, -- Printful/Gooten order ID
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_photos_user_id ON photos(user_id);
CREATE INDEX IF NOT EXISTS idx_photos_instagram_id ON photos(instagram_id);
CREATE INDEX IF NOT EXISTS idx_photos_created_at ON photos(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_lookbooks_user_id ON lookbooks(user_id);
CREATE INDEX IF NOT EXISTS idx_lookbooks_slug ON lookbooks(slug);
CREATE INDEX IF NOT EXISTS idx_lookbooks_status ON lookbooks(status);
CREATE INDEX IF NOT EXISTS idx_lookbooks_privacy ON lookbooks(privacy);
CREATE INDEX IF NOT EXISTS idx_lookbooks_created_at ON lookbooks(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_lookbooks_view_count ON lookbooks(view_count DESC);
CREATE INDEX IF NOT EXISTS idx_lookbooks_like_count ON lookbooks(like_count DESC);

CREATE INDEX IF NOT EXISTS idx_lookbook_photos_lookbook_id ON lookbook_photos(lookbook_id);
CREATE INDEX IF NOT EXISTS idx_lookbook_photos_position ON lookbook_photos(lookbook_id, position);

CREATE INDEX IF NOT EXISTS idx_follows_follower_id ON follows(follower_id);
CREATE INDEX IF NOT EXISTS idx_follows_following_id ON follows(following_id);

CREATE INDEX IF NOT EXISTS idx_likes_user_id ON likes(user_id);
CREATE INDEX IF NOT EXISTS idx_likes_lookbook_id ON likes(lookbook_id);

CREATE INDEX IF NOT EXISTS idx_comments_lookbook_id ON comments(lookbook_id);
CREATE INDEX IF NOT EXISTS idx_comments_parent_id ON comments(parent_id);

-- Row Level Security (RLS) policies
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE lookbooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE lookbook_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE print_orders ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Public profiles are viewable by everyone" ON profiles
  FOR SELECT USING (true);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Photos policies
CREATE POLICY "Users can view their own photos" ON photos
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own photos" ON photos
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own photos" ON photos
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own photos" ON photos
  FOR DELETE USING (auth.uid() = user_id);

-- Lookbooks policies
CREATE POLICY "Public lookbooks are viewable by everyone" ON lookbooks
  FOR SELECT USING (privacy = 'public' AND status = 'published');

CREATE POLICY "Users can view their own lookbooks" ON lookbooks
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own lookbooks" ON lookbooks
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own lookbooks" ON lookbooks
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own lookbooks" ON lookbooks
  FOR DELETE USING (auth.uid() = user_id);

-- Lookbook photos policies
CREATE POLICY "Lookbook photos inherit lookbook permissions" ON lookbook_photos
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM lookbooks l 
      WHERE l.id = lookbook_id 
      AND (l.privacy = 'public' AND l.status = 'published' OR l.user_id = auth.uid())
    )
  );

CREATE POLICY "Users can manage their lookbook photos" ON lookbook_photos
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM lookbooks l 
      WHERE l.id = lookbook_id AND l.user_id = auth.uid()
    )
  );

-- Follows policies
CREATE POLICY "Users can view all follows" ON follows
  FOR SELECT USING (true);

CREATE POLICY "Users can follow others" ON follows
  FOR INSERT WITH CHECK (auth.uid() = follower_id);

CREATE POLICY "Users can unfollow" ON follows
  FOR DELETE USING (auth.uid() = follower_id);

-- Likes policies
CREATE POLICY "Users can view all likes" ON likes
  FOR SELECT USING (true);

CREATE POLICY "Users can like lookbooks" ON likes
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can unlike lookbooks" ON likes
  FOR DELETE USING (auth.uid() = user_id);

-- Comments policies
CREATE POLICY "Comments on public lookbooks are viewable by everyone" ON comments
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM lookbooks l 
      WHERE l.id = lookbook_id 
      AND l.privacy = 'public' AND l.status = 'published'
    )
  );

CREATE POLICY "Users can comment on public lookbooks" ON comments
  FOR INSERT WITH CHECK (
    auth.uid() = user_id AND
    EXISTS (
      SELECT 1 FROM lookbooks l 
      WHERE l.id = lookbook_id 
      AND l.privacy = 'public' AND l.status = 'published'
    )
  );

CREATE POLICY "Users can update their own comments" ON comments
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own comments" ON comments
  FOR DELETE USING (auth.uid() = user_id);

-- Print orders policies
CREATE POLICY "Users can view their own orders" ON print_orders
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create orders for their lookbooks" ON print_orders
  FOR INSERT WITH CHECK (
    auth.uid() = user_id AND
    EXISTS (
      SELECT 1 FROM lookbooks l 
      WHERE l.id = lookbook_id AND l.user_id = auth.uid()
    )
  );

-- Functions for updating counts
CREATE OR REPLACE FUNCTION update_profile_counts()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_TABLE_NAME = 'follows' THEN
    -- Update follower and following counts
    IF TG_OP = 'INSERT' THEN
      UPDATE profiles SET following_count = following_count + 1 WHERE id = NEW.follower_id;
      UPDATE profiles SET follower_count = follower_count + 1 WHERE id = NEW.following_id;
    ELSIF TG_OP = 'DELETE' THEN
      UPDATE profiles SET following_count = following_count - 1 WHERE id = OLD.follower_id;
      UPDATE profiles SET follower_count = follower_count - 1 WHERE id = OLD.following_id;
    END IF;
  ELSIF TG_TABLE_NAME = 'lookbooks' THEN
    -- Update lookbook count
    IF TG_OP = 'INSERT' THEN
      UPDATE profiles SET lookbook_count = lookbook_count + 1 WHERE id = NEW.user_id;
    ELSIF TG_OP = 'DELETE' THEN
      UPDATE profiles SET lookbook_count = lookbook_count - 1 WHERE id = OLD.user_id;
    END IF;
  END IF;
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION update_lookbook_counts()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_TABLE_NAME = 'likes' THEN
    IF TG_OP = 'INSERT' THEN
      UPDATE lookbooks SET like_count = like_count + 1 WHERE id = NEW.lookbook_id;
    ELSIF TG_OP = 'DELETE' THEN
      UPDATE lookbooks SET like_count = like_count - 1 WHERE id = OLD.lookbook_id;
    END IF;
  END IF;
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Create triggers
CREATE TRIGGER update_profile_counts_trigger
  AFTER INSERT OR DELETE ON follows
  FOR EACH ROW EXECUTE FUNCTION update_profile_counts();

CREATE TRIGGER update_lookbook_counts_trigger_follows
  AFTER INSERT OR DELETE ON lookbooks
  FOR EACH ROW EXECUTE FUNCTION update_profile_counts();

CREATE TRIGGER update_lookbook_counts_trigger_likes
  AFTER INSERT OR DELETE ON likes
  FOR EACH ROW EXECUTE FUNCTION update_lookbook_counts();

-- Update timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_photos_updated_at
  BEFORE UPDATE ON photos
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_lookbooks_updated_at
  BEFORE UPDATE ON lookbooks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_comments_updated_at
  BEFORE UPDATE ON comments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_print_orders_updated_at
  BEFORE UPDATE ON print_orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert sample data
INSERT INTO profiles (id, username, display_name, bio, role) VALUES
  ('f47ac10b-58cc-4372-a567-0e02b2c3d479', 'demo_user', 'Demo User', 'Welcome to my lookbook!', 'creator'),
  ('6ba7b810-9dad-11d1-80b4-00c04fd430c8', 'style_guru', 'Style Guru', 'Fashion enthusiast and trend setter', 'creator'),
  ('6ba7b811-9dad-11d1-80b4-00c04fd430c8', 'casual_chris', 'Chris M.', 'Casual style, maximum comfort', 'user');

-- Sample lookbooks
INSERT INTO lookbooks (user_id, title, description, slug, status, privacy, tags) VALUES
  ('f47ac10b-58cc-4372-a567-0e02b2c3d479', 'Summer Vibes 2024', 'My favorite summer outfits and accessories', 'summer-vibes-2024', 'published', 'public', ARRAY['summer', 'casual', 'bright']),
  ('6ba7b810-9dad-11d1-80b4-00c04fd430c8', 'Business Casual Essentials', 'Professional looks for the modern workplace', 'business-casual-essentials', 'published', 'public', ARRAY['business', 'professional', 'versatile']),
  ('f47ac10b-58cc-4372-a567-0e02b2c3d479', 'Date Night Outfits', 'Romantic and stylish looks for special evenings', 'date-night-outfits', 'draft', 'private', ARRAY['romantic', 'elegant', 'evening']);