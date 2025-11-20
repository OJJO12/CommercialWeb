import React, { useState, useRef, useEffect } from "react"
import { ImageOff, Loader2 } from "lucide-react"

interface ImageWithFallbackProps {
  src: string
  alt: string
  className?: string
  fallbackSrc?: string
  showLoader?: boolean
  retryCount?: number
  retryDelay?: number
  onError?: (error: Event) => void
  onLoad?: (event: Event) => void
}

const ImageWithFallback: React.FC<ImageWithFallbackProps> = ({
  src,
  alt,
  className = "",
  fallbackSrc,
  showLoader = true,
  retryCount = 2,
  retryDelay = 1000,
  onError,
  onLoad,
}) => {
  const [currentSrc, setCurrentSrc] = useState(src)
  const [isLoading, setIsLoading] = useState(true)
  const [hasError, setHasError] = useState(false)
  const [attempts, setAttempts] = useState(0)
  const imgRef = useRef<HTMLImageElement>(null)
  const retryTimeoutRef = useRef<number>()

  useEffect(() => {
    setCurrentSrc(src)
    setIsLoading(true)
    setHasError(false)
    setAttempts(0)
  }, [src])

  useEffect(() => {
    return () => {
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current)
      }
    }
  }, [])

  const handleLoad = (event: React.SyntheticEvent<HTMLImageElement>) => {
    setIsLoading(false)
    setHasError(false)
    onLoad?.(event.nativeEvent)
  }

  const handleError = (event: React.SyntheticEvent<HTMLImageElement>) => {
    setIsLoading(false)

    if (attempts < retryCount) {
      // 重试加载
      setAttempts((prev) => prev + 1)
      retryTimeoutRef.current = setTimeout(() => {
        setIsLoading(true)
        setCurrentSrc(`${src}?retry=${attempts + 1}`)
      }, retryDelay)
      return
    }

    // 尝试使用备用图片
    if (fallbackSrc && currentSrc !== fallbackSrc) {
      setCurrentSrc(fallbackSrc)
      setAttempts(0)
      setIsLoading(true)
      return
    }

    // 所有尝试都失败了
    setHasError(true)
    onError?.(event.nativeEvent)
  }

  if (hasError) {
    return (
      <div
        className={`flex items-center justify-center bg-gray-100 ${className}`}
      >
        <div className="text-center p-4">
          <ImageOff className="h-8 w-8 text-gray-400 mx-auto mb-2" />
          <p className="text-xs text-gray-500">图片加载失败</p>
        </div>
      </div>
    )
  }

  return (
    <div className={`relative ${className}`}>
      {isLoading && showLoader && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
          <Loader2 className="h-6 w-6 text-gray-400 animate-spin" />
        </div>
      )}
      <img
        ref={imgRef}
        src={currentSrc}
        alt={alt}
        className={`${className} ${
          isLoading ? "opacity-0" : "opacity-100"
        } transition-opacity duration-300`}
        onLoad={handleLoad}
        onError={handleError}
        loading="lazy"
      />
    </div>
  )
}

export default ImageWithFallback
