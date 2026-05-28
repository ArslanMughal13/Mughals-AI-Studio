export interface ChatAttachment {
  name: string;
  size: string;
  type: string;
  data?: string;
  duration?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
  attachment?: ChatAttachment;
}

export interface VideoProject {
  id: string;
  prompt: string;
  startFrame?: string; // base64 or url
  endFrame?: string;   // base64 or url
  aspectRatio: '16:9' | '9:16' | '1:1' | '4:3';
  resolution: '720p' | '1080p' | '2k' | '4k' | '16k';
  duration: string | number; // Support standard and custom duration lengths
  motionPreset: 'pan_right' | 'zoom_in' | 'dolly_zoom' | 'orbit_left' | 'roll_cw' | 'static';
  cameraSpeed: number; // 1 to 5
  status: 'idle' | 'queued' | 'rendering' | 'completed' | 'failed';
  videoUrl: string;
  createdAt: string;
  isSimulated: boolean;
  error?: string;
}

export interface ImageProject {
  id: string;
  prompt: string;
  url: string; // base64 or url
  aspectRatio: string;
  type: 'generated' | 'edited';
  createdAt: string;
}

export interface CameraControlSettings {
  pan: number;  // -100 to 100
  tilt: number; // -100 to 100
  zoom: number; // -100 to 100
  roll: number; // -100 to 100
  noiseStrength: number; // 0 to 100
  shutterAngle: number; // 90 to 360
  customLens: string; // "35mm anamorphic", "50mm prime", etc.
}
