import type { Scene, SceneId } from '@/types'

export const SCENES: Record<SceneId, Scene> = {
  studio_white: {
    id: 'studio_white',
    name: 'Stüdyo Beyaz',
    description: 'Temiz beyaz arka plan, e-ticaret standart',
    thumbnail_url: '/scenes/studio-white.jpg',
    prompt_template:
      'professional product photography of {product_description}, ' +
      'clean white studio background, soft diffused lighting, ' +
      'high-end commercial photography, sharp focus, 8k resolution',
    negative_prompt:
      'blurry, grainy, watermark, text, logo, shadow, dark background, ' +
      'person, model, hands, low quality, distorted',
    tier: 'free',
    is_active: true,
  },
  studio_gray: {
    id: 'studio_gray',
    name: 'Stüdyo Gri',
    description: 'Nötr gri zemin, premium his',
    thumbnail_url: '/scenes/studio-gray.jpg',
    prompt_template:
      'professional product photography of {product_description}, ' +
      'neutral light gray seamless background, studio lighting, ' +
      'commercial product shot, crisp details',
    negative_prompt:
      'blurry, watermark, text, person, dark shadows, low quality',
    tier: 'free',
    is_active: true,
  },
  outdoor_natural: {
    id: 'outdoor_natural',
    name: 'Doğal Açık Hava',
    description: 'Lifestyle görsel, organik ortam',
    thumbnail_url: '/scenes/outdoor.jpg',
    prompt_template:
      'lifestyle product photography of {product_description}, ' +
      'natural outdoor setting, soft natural daylight, ' +
      'bokeh background, editorial style, warm atmosphere',
    negative_prompt:
      'blurry, watermark, text, dark, overexposed, low quality',
    tier: 'free',
    is_active: true,
  },
  premium_dark: {
    id: 'premium_dark',
    name: 'Premium Koyu',
    description: 'Lüks segment, dramatik ışık',
    thumbnail_url: '/scenes/dark.jpg',
    prompt_template:
      'luxury product photography of {product_description}, ' +
      'dark premium background, dramatic moody lighting, ' +
      'high contrast, sophisticated, upscale brand aesthetic',
    negative_prompt:
      'blurry, watermark, text, low quality, flat lighting',
    tier: 'free',
    is_active: true,
  },
  minimal_flat: {
    id: 'minimal_flat',
    name: 'Minimal Flat Lay',
    description: 'Yukarıdan bakış, düz zemin',
    thumbnail_url: '/scenes/flat.jpg',
    prompt_template:
      'flat lay product photography of {product_description}, ' +
      'top-down view, minimalist white surface, ' +
      'clean composition, even lighting, editorial minimal style',
    negative_prompt:
      'person, model, 3d render, blurry, shadow, dark, watermark',
    tier: 'free',
    is_active: true,
  },
  warm_lifestyle: {
    id: 'warm_lifestyle',
    name: 'Sıcak Yaşam',
    description: 'Ev & yaşam, sıcak tonlar',
    thumbnail_url: '/scenes/warm.jpg',
    prompt_template:
      'cozy lifestyle product photography of {product_description}, ' +
      'warm interior setting, golden hour light, ' +
      'home environment, soft warm tones, inviting atmosphere',
    negative_prompt:
      'cold light, blurry, watermark, person, low quality',
    tier: 'free',
    is_active: true,
  },
}

export const SCENE_LIST = Object.values(SCENES)
