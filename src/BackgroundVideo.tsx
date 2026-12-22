import { Play } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

const VIDEO_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260328_115001_bcdaa3b4-03de-47e7-ad63-ae3e392c32d4.mp4'
const FADE_MS = 500
const FADE_OUT_AT = 0.55

export default function BackgroundVideo() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const stillRef = useRef<HTMLImageElement>(null)
  const fadingOutRef = useRef(false)
  const [blocked, setBlocked] = useState(false)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    let disposed = false
    let started = false
    let frame = 0
    let tailTimer = 0
    let restartTimer = 0
    let bufferTimer = 0
    let usingFallback = false
    let stalls = 0
    fadingOutRef.current = false

    const fadeTo = (target: 0 | 1) => {
      window.cancelAnimationFrame(frame)
      const style = video.style
      const from = Number(style.opacity)
      const start = performance.now()
      const tick = (now: number) => {
        const progress = Math.max(0, Math.min(1, (now - start) / FADE_MS))
        style.opacity = String(from + (target - from) * progress)
        if (progress < 1) frame = window.requestAnimationFrame(tick)
        else if (target === 1 && stillRef.current) stillRef.current.hidden = true
      }
      frame = window.requestAnimationFrame(tick)
    }

    // timeupdate can be several frames apart. Recheck against the media clock
    // near the fade boundary so the fade can finish before the last frame.
    const checkTail = () => {
      window.clearTimeout(tailTimer)
      if (video.paused || video.ended || fadingOutRef.current) return
      const remaining = video.duration - video.currentTime
      if (!Number.isFinite(remaining)) return
      if (remaining <= FADE_OUT_AT) {
        fadingOutRef.current = true
        fadeTo(0)
      } else {
        tailTimer = window.setTimeout(checkTail, Math.max(16, (remaining - FADE_OUT_AT) * 1000))
      }
    }

    const onPlaying = () => {
      window.clearTimeout(bufferTimer)
      setBlocked(false)
      if (!started && !fadingOutRef.current) {
        started = true
        fadeTo(1)
      }
      checkTail()
    }

    const play = () => {
      video.play().catch((error: unknown) => {
        if (!disposed && error instanceof DOMException && error.name === 'NotAllowedError') {
          window.clearTimeout(bufferTimer)
          setBlocked(true)
        }
      })
    }

    // A slow connection can stall the full-resolution video. Switch once,
    // retaining the same scene and the same loop behavior.
    const useSmallerClip = () => {
      if (disposed || usingFallback) return
      usingFallback = true
      window.clearTimeout(bufferTimer)
      window.clearTimeout(tailTimer)
      window.clearTimeout(restartTimer)
      window.cancelAnimationFrame(frame)
      started = false
      fadingOutRef.current = false
      if (stillRef.current) stillRef.current.hidden = false
      video.style.opacity = '0'
      video.src = '/functions/low-bandwidth.mp4'
      play()
    }

    const onWaiting = () => {
      if (usingFallback || !started || video.seeking) return
      window.clearTimeout(bufferTimer)
      if (++stalls >= 3) useSmallerClip()
      else bufferTimer = window.setTimeout(useSmallerClip, 2500)
    }

    const onEnded = () => {
      window.clearTimeout(tailTimer)
      window.cancelAnimationFrame(frame)
      video.style.opacity = '0'
      restartTimer = window.setTimeout(() => {
        started = false
        fadingOutRef.current = false
        video.currentTime = 0
        play()
      }, 100)
    }

    video.addEventListener('playing', onPlaying)
    video.addEventListener('waiting', onWaiting)
    video.addEventListener('error', useSmallerClip)
    bufferTimer = window.setTimeout(useSmallerClip, 6000)
    video.addEventListener('timeupdate', checkTail)
    video.addEventListener('ended', onEnded)
    if (!video.paused && video.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) onPlaying()
    else play()

    return () => {
      disposed = true
      video.removeEventListener('playing', onPlaying)
      video.removeEventListener('waiting', onWaiting)
      video.removeEventListener('error', useSmallerClip)
      window.clearTimeout(bufferTimer)
      video.removeEventListener('timeupdate', checkTail)
      video.removeEventListener('ended', onEnded)
      window.clearTimeout(tailTimer)
      window.clearTimeout(restartTimer)
      window.cancelAnimationFrame(frame)
      video.pause()
    }
  }, [])

  return (
    <>
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-black">
        {/* Keep the opening frame visible until the first fade completes. */}
        <img
          ref={stillRef}
          alt=""
          src="/functions/opening.webp"
          className="absolute inset-0 h-full w-full translate-y-[17%] object-cover"
        />
        <video
          ref={videoRef}
          src={VIDEO_URL}
          aria-hidden="true"
          className="absolute inset-0 h-full w-full translate-y-[17%] object-cover opacity-0"
          autoPlay
          muted
          playsInline
        />
      </div>
      {blocked && (
        <div className="absolute bottom-6 right-6 z-30">
          <button
            type="button"
            aria-label="Play background video"
            className="liquid-glass rounded-full p-3 text-white"
            onClick={() => void videoRef.current?.play().catch(() => {})}
          >
            <Play aria-hidden="true" size={20} />
          </button>
        </div>
      )}
    </>
  )
}
