export type ViewType = 'Side' | 'Back';

export interface GeneratedImage {
  type: ViewType;
  url: string;
  isLoading: boolean;
  error?: string;
}

export interface ImageUploadProps {
  onImageUpload: (base64: string, mimeType: string) => void;
  selectedImage: string | null;
}
