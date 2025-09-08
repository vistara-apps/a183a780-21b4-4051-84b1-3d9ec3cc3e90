import axios from 'axios';

const NEYNAR_API_BASE = 'https://api.neynar.com/v2';
const NEYNAR_API_KEY = process.env.NEYNAR_API_KEY;

if (!NEYNAR_API_KEY) {
  console.warn('NEYNAR_API_KEY not found in environment variables');
}

const neynarClient = axios.create({
  baseURL: NEYNAR_API_BASE,
  headers: {
    'Content-Type': 'application/json',
    'X-API-KEY': NEYNAR_API_KEY || '',
  },
});

export interface FarcasterUser {
  fid: number;
  username: string;
  display_name: string;
  pfp_url?: string;
  bio?: string;
  follower_count: number;
  following_count: number;
  verified_addresses: {
    eth_addresses: string[];
    sol_addresses: string[];
  };
}

export interface Cast {
  hash: string;
  thread_hash: string;
  parent_hash?: string;
  parent_url?: string;
  root_parent_url?: string;
  parent_author?: {
    fid: number;
  };
  author: FarcasterUser;
  text: string;
  timestamp: string;
  embeds: any[];
  reactions: {
    likes_count: number;
    recasts_count: number;
    likes: Array<{
      fid: number;
      fname: string;
    }>;
    recasts: Array<{
      fid: number;
      fname: string;
    }>;
  };
  replies: {
    count: number;
  };
  mentioned_profiles: FarcasterUser[];
}

export class NeynarAPI {
  /**
   * Get user information by FID
   */
  static async getUserByFid(fid: number): Promise<FarcasterUser | null> {
    try {
      const response = await neynarClient.get(`/user/bulk?fids=${fid}`);
      return response.data.users?.[0] || null;
    } catch (error) {
      console.error('Error fetching user by FID:', error);
      return null;
    }
  }

  /**
   * Get user information by username
   */
  static async getUserByUsername(username: string): Promise<FarcasterUser | null> {
    try {
      const response = await neynarClient.get(`/user/by_username?username=${username}`);
      return response.data.user || null;
    } catch (error) {
      console.error('Error fetching user by username:', error);
      return null;
    }
  }

  /**
   * Get multiple users by FIDs
   */
  static async getUsersByFids(fids: number[]): Promise<FarcasterUser[]> {
    try {
      const fidsString = fids.join(',');
      const response = await neynarClient.get(`/user/bulk?fids=${fidsString}`);
      return response.data.users || [];
    } catch (error) {
      console.error('Error fetching users by FIDs:', error);
      return [];
    }
  }

  /**
   * Post a cast to Farcaster
   */
  static async postCast(
    signerUuid: string,
    text: string,
    options?: {
      parent?: string;
      embeds?: Array<{ url: string }>;
      channelId?: string;
    }
  ): Promise<Cast | null> {
    try {
      const payload: any = {
        signer_uuid: signerUuid,
        text,
      };

      if (options?.parent) {
        payload.parent = options.parent;
      }

      if (options?.embeds) {
        payload.embeds = options.embeds;
      }

      if (options?.channelId) {
        payload.channel_id = options.channelId;
      }

      const response = await neynarClient.post('/cast', payload);
      return response.data.cast || null;
    } catch (error) {
      console.error('Error posting cast:', error);
      return null;
    }
  }

  /**
   * Get cast by hash
   */
  static async getCastByHash(hash: string): Promise<Cast | null> {
    try {
      const response = await neynarClient.get(`/cast?identifier=${hash}&type=hash`);
      return response.data.cast || null;
    } catch (error) {
      console.error('Error fetching cast by hash:', error);
      return null;
    }
  }

  /**
   * Get casts by user FID
   */
  static async getCastsByUser(
    fid: number,
    limit: number = 25,
    cursor?: string
  ): Promise<{ casts: Cast[]; next_cursor?: string }> {
    try {
      let url = `/casts?fid=${fid}&limit=${limit}`;
      if (cursor) {
        url += `&cursor=${cursor}`;
      }

      const response = await neynarClient.get(url);
      return {
        casts: response.data.casts || [],
        next_cursor: response.data.next?.cursor,
      };
    } catch (error) {
      console.error('Error fetching casts by user:', error);
      return { casts: [] };
    }
  }

  /**
   * Search for casts
   */
  static async searchCasts(
    query: string,
    limit: number = 25,
    cursor?: string
  ): Promise<{ casts: Cast[]; next_cursor?: string }> {
    try {
      let url = `/cast/search?q=${encodeURIComponent(query)}&limit=${limit}`;
      if (cursor) {
        url += `&cursor=${cursor}`;
      }

      const response = await neynarClient.get(url);
      return {
        casts: response.data.casts || [],
        next_cursor: response.data.next?.cursor,
      };
    } catch (error) {
      console.error('Error searching casts:', error);
      return { casts: [] };
    }
  }

  /**
   * Like a cast
   */
  static async likeCast(signerUuid: string, castHash: string): Promise<boolean> {
    try {
      await neynarClient.post('/reaction', {
        signer_uuid: signerUuid,
        reaction_type: 'like',
        target: castHash,
        target_type: 'cast',
      });
      return true;
    } catch (error) {
      console.error('Error liking cast:', error);
      return false;
    }
  }

  /**
   * Unlike a cast
   */
  static async unlikeCast(signerUuid: string, castHash: string): Promise<boolean> {
    try {
      await neynarClient.delete('/reaction', {
        data: {
          signer_uuid: signerUuid,
          reaction_type: 'like',
          target: castHash,
          target_type: 'cast',
        },
      });
      return true;
    } catch (error) {
      console.error('Error unliking cast:', error);
      return false;
    }
  }

  /**
   * Recast a cast
   */
  static async recast(signerUuid: string, castHash: string): Promise<boolean> {
    try {
      await neynarClient.post('/reaction', {
        signer_uuid: signerUuid,
        reaction_type: 'recast',
        target: castHash,
        target_type: 'cast',
      });
      return true;
    } catch (error) {
      console.error('Error recasting:', error);
      return false;
    }
  }

  /**
   * Remove recast
   */
  static async removeRecast(signerUuid: string, castHash: string): Promise<boolean> {
    try {
      await neynarClient.delete('/reaction', {
        data: {
          signer_uuid: signerUuid,
          reaction_type: 'recast',
          target: castHash,
          target_type: 'cast',
        },
      });
      return true;
    } catch (error) {
      console.error('Error removing recast:', error);
      return false;
    }
  }
}

export default NeynarAPI;
