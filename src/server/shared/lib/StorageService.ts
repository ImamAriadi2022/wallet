import crypto from 'crypto';
import { getSupabaseAdmin, STORAGE_BUCKET } from '@/server/shared/lib/Supabase';

export type StorageFolder = 'avatars' | 'receipts' | 'activities' | 'attachments';

interface FolderRule {
  maxBytes: number;
  allowedMimeTypes: Set<string>;
}

const FOLDER_RULES: Record<StorageFolder, FolderRule> = {
  avatars: {
    maxBytes: 5 * 1024 * 1024, // 5MB
    allowedMimeTypes: new Set(['image/webp', 'image/png', 'image/jpeg', 'image/jpg']),
  },
  receipts: {
    maxBytes: 10 * 1024 * 1024, // 10MB
    allowedMimeTypes: new Set(['image/webp', 'image/png', 'image/jpeg', 'image/jpg', 'application/pdf']),
  },
  activities: {
    maxBytes: 10 * 1024 * 1024, // 10MB
    allowedMimeTypes: new Set(['image/webp', 'image/png', 'image/jpeg', 'image/jpg']),
  },
  attachments: {
    maxBytes: 15 * 1024 * 1024, // 15MB
    allowedMimeTypes: new Set(['image/webp', 'image/png', 'image/jpeg', 'image/jpg', 'application/pdf']),
  },
};

const MIME_TO_EXT: Record<string, string> = {
  'image/webp': 'webp',
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'application/pdf': 'pdf',
};

export const DEFAULT_SIGNED_URL_TTL_SECONDS = 60 * 60; // 1 hour
export const AVATAR_SIGNED_URL_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export class StorageService {
  private static buildPath(folder: StorageFolder, userId: string, ext: string, subPath?: string): string {
    const cleanSub = subPath ? subPath.replace(/^\/+|\/+$/g, '').replace(/\.\./g, '') : '';
    const uniqueName = `${Date.now()}-${crypto.randomUUID()}.${ext}`;
    return cleanSub ? `${folder}/${userId}/${cleanSub}/${uniqueName}` : `${folder}/${userId}/${uniqueName}`;
  }

  static validateFile(folder: StorageFolder, file: File): { contentType: string; ext: string } {
    const rule = FOLDER_RULES[folder];
    if (file.size > rule.maxBytes) {
      const maxMb = Math.round(rule.maxBytes / (1024 * 1024));
      throw new Error(`File size exceeds ${maxMb}MB limit for ${folder}`);
    }

    const contentType = file.type || 'application/octet-stream';
    if (!rule.allowedMimeTypes.has(contentType)) {
      throw new Error(`Unsupported file type "${contentType}" for ${folder}`);
    }

    return {
      contentType,
      ext: MIME_TO_EXT[contentType] || 'bin',
    };
  }

  static async uploadFile(params: {
    folder: StorageFolder;
    userId: string;
    file: File;
    subPath?: string;
    signedUrlTtlSeconds?: number;
  }): Promise<{ path: string; signedUrl: string; size: number; mimeType: string }> {
    const { folder, userId, file, subPath, signedUrlTtlSeconds } = params;
    const { contentType, ext } = this.validateFile(folder, file);
    const filePath = this.buildPath(folder, userId, ext, subPath);
    const buffer = Buffer.from(await file.arrayBuffer());

    const supabase = getSupabaseAdmin();
    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(filePath, buffer, {
        contentType,
        upsert: false,
      });

    if (uploadError) {
      throw new Error(`Storage upload failed: ${uploadError.message}`);
    }

    const ttl = signedUrlTtlSeconds ?? (folder === 'avatars' ? AVATAR_SIGNED_URL_TTL_SECONDS : DEFAULT_SIGNED_URL_TTL_SECONDS);
    const signedUrl = await this.getSignedUrl(filePath, ttl);

    return {
      path: filePath,
      signedUrl,
      size: file.size,
      mimeType: contentType,
    };
  }

  static async getSignedUrl(path: string, expiresInSeconds = DEFAULT_SIGNED_URL_TTL_SECONDS): Promise<string> {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .createSignedUrl(path, expiresInSeconds);

    if (error || !data?.signedUrl) {
      throw new Error(`Failed to create signed URL: ${error?.message || 'unknown error'}`);
    }

    return data.signedUrl;
  }

  static async deleteFile(path: string): Promise<void> {
    if (!path) return;
    const supabase = getSupabaseAdmin();
    const { error } = await supabase.storage.from(STORAGE_BUCKET).remove([path]);
    if (error) {
      console.error('Failed to delete file from Supabase Storage:', error.message);
    }
  }

  static isPrivateStoragePath(value: string | null | undefined): boolean {
    if (!value) return false;
    return /^(avatars|receipts|activities|attachments)\//.test(value);
  }

  static isOwnedByUser(path: string, userId: string): boolean {
    const normalized = path.replace(/^\/+/, '');
    if (normalized.includes('..')) return false;
    const parts = normalized.split('/');
    return parts.length >= 3 && parts[1] === userId && ['avatars', 'receipts', 'activities', 'attachments'].includes(parts[0]);
  }

  static async resolveAvatarUrl(avatarValue: string | null | undefined): Promise<string | null> {
    if (!avatarValue) return null;
    if (!this.isPrivateStoragePath(avatarValue)) {
      return avatarValue;
    }
    try {
      return await this.getSignedUrl(avatarValue, AVATAR_SIGNED_URL_TTL_SECONDS);
    } catch (error) {
      console.error('Failed to resolve avatar signed URL:', error);
      return null;
    }
  }
}
