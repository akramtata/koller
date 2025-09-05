// OAuth Service for Social Login
export interface OAuthUser {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  provider: 'google' | 'github' | 'apple';
}

export interface OAuthConfig {
  google: {
    clientId: string;
    redirectUri: string;
  };
  github: {
    clientId: string;
    redirectUri: string;
  };
  apple: {
    clientId: string;
    redirectUri: string;
  };
}

class OAuthService {
  private config: OAuthConfig;

  constructor() {
    this.config = {
      google: {
        clientId: import.meta.env.VITE_GOOGLE_CLIENT_ID || 'your-google-client-id',
        redirectUri: `${window.location.origin}/auth/google/callback`
      },
      github: {
        clientId: import.meta.env.VITE_GITHUB_CLIENT_ID || 'your-github-client-id',
        redirectUri: `${window.location.origin}/auth/github/callback`
      },
      apple: {
        clientId: import.meta.env.VITE_APPLE_CLIENT_ID || 'your-apple-client-id',
        redirectUri: `${window.location.origin}/auth/apple/callback`
      }
    };
  }

  // Google OAuth
  async loginWithGoogle(): Promise<void> {
    const params = new URLSearchParams({
      client_id: this.config.google.clientId,
      redirect_uri: this.config.google.redirectUri,
      response_type: 'code',
      scope: 'openid email profile',
      access_type: 'offline',
      prompt: 'consent'
    });

    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
    window.location.href = authUrl;
  }

  // GitHub OAuth
  async loginWithGitHub(): Promise<void> {
    const params = new URLSearchParams({
      client_id: this.config.github.clientId,
      redirect_uri: this.config.github.redirectUri,
      scope: 'user:email'
    });

    const authUrl = `https://github.com/login/oauth/authorize?${params.toString()}`;
    window.location.href = authUrl;
  }

  // Apple OAuth
  async loginWithApple(): Promise<void> {
    const params = new URLSearchParams({
      client_id: this.config.apple.clientId,
      redirect_uri: this.config.apple.redirectUri,
      response_type: 'code',
      scope: 'name email',
      response_mode: 'form_post'
    });

    const authUrl = `https://appleid.apple.com/auth/authorize?${params.toString()}`;
    window.location.href = authUrl;
  }

  // Handle OAuth callback
  async handleCallback(provider: 'google' | 'github' | 'apple', code: string): Promise<OAuthUser> {
    try {
      const response = await fetch('/api/auth/oauth/callback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          provider,
          code,
          redirectUri: this.config[provider].redirectUri
        })
      });

      if (!response.ok) {
        throw new Error('OAuth callback failed');
      }

      const data = await response.json();
      return data.user;
    } catch (error) {
      console.error('OAuth callback error:', error);
      throw error;
    }
  }

  // Get user info from provider
  async getUserInfo(provider: 'google' | 'github' | 'apple', accessToken: string): Promise<OAuthUser> {
    try {
      let userInfoUrl = '';
      let headers: Record<string, string> = {};

      switch (provider) {
        case 'google':
          userInfoUrl = 'https://www.googleapis.com/oauth2/v2/userinfo';
          headers = { Authorization: `Bearer ${accessToken}` };
          break;
        case 'github':
          userInfoUrl = 'https://api.github.com/user';
          headers = { Authorization: `Bearer ${accessToken}` };
          break;
        case 'apple':
          // Apple uses different approach
          userInfoUrl = 'https://appleid.apple.com/auth/userinfo';
          headers = { Authorization: `Bearer ${accessToken}` };
          break;
      }

      const response = await fetch(userInfoUrl, { headers });
      const data = await response.json();

      return {
        id: data.id || data.sub,
        email: data.email,
        name: data.name || data.login || `${data.given_name} ${data.family_name}`,
        avatar: data.avatar_url || data.picture,
        provider
      };
    } catch (error) {
      console.error('Get user info error:', error);
      throw error;
    }
  }
}

export const oauthService = new OAuthService();
