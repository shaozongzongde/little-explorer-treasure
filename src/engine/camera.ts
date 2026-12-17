import { Capacitor } from '@capacitor/core';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

export interface ProcessedPhoto {
  photoDataUrl: string;
  thumbnailDataUrl: string;
}

export function isNativeApp(): boolean {
  return Capacitor.isNativePlatform();
}

export async function triggerHaptic(style: 'light' | 'medium' | 'heavy' = 'medium'): Promise<void> {
  if (!isNativeApp()) return;
  try {
    const map = {
      light: ImpactStyle.Light,
      medium: ImpactStyle.Medium,
      heavy: ImpactStyle.Heavy,
    };
    await Haptics.impact({ style: map[style] });
  } catch {
    // ignore if unavailable
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('图片加载失败'));
    img.src = src;
  });
}

function resizeToDataUrl(img: HTMLImageElement, maxDim: number, quality: number): string {
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  ctx.drawImage(img, 0, 0, w, h);
  return canvas.toDataURL('image/jpeg', quality);
}

export async function processImageDataUrl(rawDataUrl: string): Promise<ProcessedPhoto> {
  const img = await loadImage(rawDataUrl);
  const photoDataUrl = resizeToDataUrl(img, 960, 0.86);
  const thumbnailDataUrl = resizeToDataUrl(img, 360, 0.78);
  return { photoDataUrl, thumbnailDataUrl };
}

export async function readFileAsProcessedPhoto(file: File): Promise<ProcessedPhoto> {
  const raw = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('读取相册图片失败'));
    reader.readAsDataURL(file);
  });
  return processImageDataUrl(raw);
}

/**
 * Acquire a photo via native Capacitor Camera when running inside Android/iOS APK.
 * Returns null if cancelled or if running on web (caller triggers file input fallback).
 */
export async function captureNativePhoto(
  mode: 'camera' | 'gallery'
): Promise<ProcessedPhoto | null> {
  if (!isNativeApp()) return null;

  const photo = await Camera.getPhoto({
    quality: 88,
    allowEditing: false,
    resultType: CameraResultType.DataUrl,
    source: mode === 'camera' ? CameraSource.Camera : CameraSource.Photos,
    width: 1200,
    correctOrientation: true,
    promptLabelHeader: '选择寻宝照片',
    promptLabelPhoto: '从相册选择',
    promptLabelPicture: '立即拍照',
    promptLabelCancel: '取消',
  });

  if (!photo.dataUrl) return null;
  return processImageDataUrl(photo.dataUrl);
}
