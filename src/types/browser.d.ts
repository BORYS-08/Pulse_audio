interface Window {
  webkitAudioContext?: typeof AudioContext;
  google?: {
    accounts?: {
      oauth2?: GoogleOAuth2;
    };
  };
}

interface GoogleTokenResponse {
  access_token?: string;
  expires_in?: number;
  error?: string;
  error_description?: string;
}

interface GoogleTokenClient {
  requestAccessToken: () => void;
}

interface GoogleOAuth2 {
  initTokenClient: (config: {
    client_id: string;
    scope: string;
    prompt?: string;
    callback: (response: GoogleTokenResponse) => void;
    error_callback?: (error: { type?: string; message?: string }) => void;
  }) => GoogleTokenClient;
  revoke?: (token: string, callback: () => void) => void;
}

interface PulseBatteryStatus extends EventTarget {
  level: number;
  charging: boolean;
}

interface Navigator {
  getBattery?: () => Promise<PulseBatteryStatus>;
}
