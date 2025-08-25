import axios from 'axios'

export interface InstagramPhoto {
  id: string
  media_url: string
  media_type: 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM'
  caption?: string
  timestamp: string
  permalink: string
  width?: number
  height?: number
}

export interface InstagramUser {
  id: string
  username: string
  account_type: string
  media_count: number
}

export class InstagramAPI {
  private accessToken: string

  constructor(accessToken: string) {
    this.accessToken = accessToken
  }

  async getUserProfile(): Promise<InstagramUser> {
    try {
      const response = await axios.get(
        `https://graph.instagram.com/me?fields=id,username,account_type,media_count&access_token=${this.accessToken}`
      )
      return response.data
    } catch (error) {
      console.error('Error fetching user profile:', error)
      throw new Error('Failed to fetch Instagram profile')
    }
  }

  async getUserMedia(limit = 25): Promise<InstagramPhoto[]> {
    try {
      const response = await axios.get(
        `https://graph.instagram.com/me/media?fields=id,media_url,media_type,caption,timestamp,permalink,width,height&limit=${limit}&access_token=${this.accessToken}`
      )
      
      // Filter to only include images (not videos for now)
      return response.data.data.filter((item: InstagramPhoto) => 
        item.media_type === 'IMAGE' || item.media_type === 'CAROUSEL_ALBUM'
      )
    } catch (error) {
      console.error('Error fetching user media:', error)
      throw new Error('Failed to fetch Instagram photos')
    }
  }

  async getMediaDetails(mediaId: string): Promise<InstagramPhoto> {
    try {
      const response = await axios.get(
        `https://graph.instagram.com/${mediaId}?fields=id,media_url,media_type,caption,timestamp,permalink,width,height&access_token=${this.accessToken}`
      )
      return response.data
    } catch (error) {
      console.error('Error fetching media details:', error)
      throw new Error('Failed to fetch media details')
    }
  }

  static async refreshAccessToken(accessToken: string): Promise<string> {
    try {
      const response = await axios.get(
        `https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${accessToken}`
      )
      return response.data.access_token
    } catch (error) {
      console.error('Error refreshing access token:', error)
      throw new Error('Failed to refresh access token')
    }
  }
}