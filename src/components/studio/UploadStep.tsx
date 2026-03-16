'use client'

import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { useStudioStore } from '@/hooks/useStudioStore'
import { cn } from '@/lib/utils'
import toast from 'react-hot-toast'
import Image from 'next/image'

const ACCEPTED = { 'image/jpeg': [], 'image/png': [], 'image/webp': [] }
const MAX_SIZE = 20 * 1024 * 1024 // 20 MB

export default function UploadStep() {
  const { uploadedFile, uploadedUrl, setUploadedFile, setUploadedUrl, setStep } = useStudioStore()
  const [bgRemoved, setBgRemoved] = useState(false)
  const [uploading, setUploading] = useState(false)

  const onDrop = useCallback(async (accepted: File[]) => {
    const file = accepted[0]
    if (!file) return

    setUploading(true)
    setBgRemoved(false)

    // Lokal preview için hemen set et
    setUploadedFile(file)

    // Upload to server
    try {
      const form = new FormData()
      form.append('file', file)

      const res = await fetch('/api/upload', { method: 'POST', body: form })
      const json = await res.json()

      if (!json.success) throw new Error(json.error)

      setUploadedUrl(json.data.url)
      setBgRemoved(true) // BG removal otomatik tetikleniyor (render sırasında)
      toast.success('Görsel yüklendi')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Yükleme başarısız')
      setUploadedFile(null)
    } finally {
      setUploading(false)
    }
  }, [setUploadedFile, setUploadedUrl])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED,
    maxSize: MAX_SIZE,
    maxFiles: 1,
    onDropRejected: (files) => {
      const err = files[0]?.errors[0]
      if (err?.code === 'file-too-large') toast.error('Dosya 20 MB limitini aşıyor')
      else if (err?.code === 'file-invalid-type') toast.error('Sadece JPG, PNG veya WEBP yükleyebilirsiniz')
    },
  })

  const localPreview = uploadedFile ? URL.createObjectURL(uploadedFile) : null

  return (
    <div className="space-y-4">
      {/* Drop Zone */}
      <div
        {...getRootProps()}
        className={cn(
          'bg-white rounded-2xl border-2 border-dashed cursor-pointer transition-all duration-200',
          isDragActive
            ? 'border-[#5B52E0] bg-[#5B52E0]/5 scale-[1.01]'
            : uploadedUrl
            ? 'border-[#5B52E0] border-solid'
            : 'border-gray-200 hover:border-[#5B52E0]/50 hover:bg-gray-50'
        )}
      >
        <input {...getInputProps()} />

        {localPreview || uploadedUrl ? (
          /* Preview mode */
          <div className="relative h-72 flex items-center justify-center p-4">
            <Image
              src={localPreview ?? uploadedUrl!}
              alt="Ürün görseli"
              fill
              className="object-contain rounded-xl"
            />
            {uploading && (
              <div className="absolute inset-0 bg-white/80 rounded-xl flex items-center justify-center">
                <div className="flex flex-col items-center gap-2">
                  <div className="w-8 h-8 border-2 border-[#5B52E0] border-t-transparent rounded-full animate-spin"/>
                  <p className="text-sm text-gray-500">Yükleniyor…</p>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Empty state */
          <div className="flex flex-col items-center justify-center py-16 px-8 text-center">
            <div className="w-14 h-14 rounded-2xl bg-[#5B52E0]/10 flex items-center justify-center mb-4">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#5B52E0" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                <polyline points="17 8 12 3 7 8"/>
                <line x1="12" y1="3" x2="12" y2="15"/>
              </svg>
            </div>
            <p className="text-[15px] font-medium text-gray-800 mb-1">
              {isDragActive ? 'Bırak!' : 'Ürün fotoğrafını buraya sürükle'}
            </p>
            <p className="text-sm text-gray-400 mb-4">veya tıklayarak seç</p>
            <div className="flex gap-2">
              {['JPG', 'PNG', 'WEBP'].map(fmt => (
                <span key={fmt} className="text-[11px] font-mono text-gray-400 bg-gray-100 px-2 py-1 rounded">
                  {fmt}
                </span>
              ))}
              <span className="text-[11px] font-mono text-gray-400 bg-gray-100 px-2 py-1 rounded">
                max 20MB
              </span>
            </div>
          </div>
        )}
      </div>

      {/* BG removed banner */}
      {bgRemoved && (
        <div className="flex items-center gap-3 p-3 bg-green-50 border border-green-100 rounded-xl animate-in slide-in-from-bottom-2">
          <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
              <polyline points="2,6 5,9 10,3"/>
            </svg>
          </div>
          <p className="text-sm text-green-700">
            Görsel yüklendi — arka plan render sırasında otomatik kaldırılacak
          </p>
        </div>
      )}

      {/* İpuçları */}
      {!uploadedUrl && (
        <div className="grid grid-cols-3 gap-3">
          {[
            { icon: '✓', text: 'Düz veya beyaz arka plan tercih et' },
            { icon: '✓', text: 'Ürün net ve odakta olsun' },
            { icon: '✓', text: 'İyi aydınlatılmış çekim daha iyi sonuç verir' },
          ].map(tip => (
            <div key={tip.text} className="bg-white rounded-xl border border-gray-100 p-3">
              <p className="text-[11px] text-gray-500 leading-relaxed">{tip.text}</p>
            </div>
          ))}
        </div>
      )}

      {/* Devam butonu */}
      <div className="flex justify-end pt-2">
        <button
          onClick={() => setStep(2)}
          disabled={!uploadedUrl || uploading}
          className="flex items-center gap-2 px-6 py-2.5 bg-[#5B52E0] text-white rounded-xl text-sm font-medium hover:bg-[#4A42CC] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        >
          Devam et
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M3 7h8M7 3l4 4-4 4"/>
          </svg>
        </button>
      </div>
    </div>
  )
}
