import type { PlatformPreset } from '@/types'

export const PLATFORM_PRESETS: Record<string, PlatformPreset> = {
  trendyol: {
    id: 'trendyol',
    name: 'Trendyol',
    width: 1000,
    height: 1000,
    format: 'jpg',
    quality: 90,
    bg_color: '#FFFFFF',
    min_product_area: 70,
    rules: [
      'Beyaz veya açık gri arka plan zorunlu',
      'Ürün görselin en az %70\'ini kaplamalı',
      'Min 1000×1000px, maksimum 5MB',
      'JPG veya PNG formatı',
      'Metin, filigran veya logo yasak',
    ],
  },
  hepsiburada: {
    id: 'hepsiburada',
    name: 'Hepsiburada',
    width: 1000,
    height: 1000,
    format: 'jpg',
    quality: 90,
    bg_color: '#FFFFFF',
    min_product_area: 65,
    rules: [
      'Beyaz arka plan tercih edilir',
      'Ürün görselin %65\'ini kaplamalı',
      'Min 500×500px önerilir 1000×1000px',
      'JPG formatı',
    ],
  },
  amazon: {
    id: 'amazon',
    name: 'Amazon',
    width: 2000,
    height: 2000,
    format: 'jpg',
    quality: 95,
    bg_color: '#FFFFFF',
    min_product_area: 85,
    rules: [
      'Ana görsel: saf beyaz arka plan (#FFFFFF) zorunlu',
      'Ürün görselin %85\'ini kaplamalı',
      'Min 1000px, önerilen 2000px+',
      'JPG veya PNG formatı',
      'Manekin, metin veya filigran yasak',
    ],
  },
  shopify: {
    id: 'shopify',
    name: 'Shopify',
    width: 2048,
    height: 2048,
    format: 'webp',
    quality: 85,
    bg_color: '#FFFFFF',
    min_product_area: 60,
    rules: [
      'Kare format önerilir (1:1)',
      'Min 800×800px, önerilen 2048×2048px',
      'WebP veya JPG formatı',
      'Tüm görseller aynı oran ve boyutta olmalı',
    ],
  },
  general: {
    id: 'general',
    name: 'Genel',
    width: 1200,
    height: 1200,
    format: 'jpg',
    quality: 90,
    bg_color: '#FFFFFF',
    min_product_area: 60,
    rules: ['Standart e-ticaret formatı', '1200×1200px JPG'],
  },
}

export function getPlatformPreset(platform: string): PlatformPreset {
  return PLATFORM_PRESETS[platform] ?? PLATFORM_PRESETS.general
}

export const PLATFORM_OPTIONS = Object.values(PLATFORM_PRESETS).map(p => ({
  value: p.id,
  label: p.name,
}))
