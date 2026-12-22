import { StrictMode, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowRight, LockKeyhole, Mail, X } from 'lucide-react'
import BackgroundVideo from './BackgroundVideo'
import './style.css'

const display = { fontFamily: "'Instrument Serif', serif" }

function Landing() {
  const preview = useRef<HTMLDialogElement>(null)

  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-black text-white supports-[height:100dvh]:min-h-dvh">
      <BackgroundVideo />
      <section className="relative z-10 flex flex-1 -translate-y-[20%] flex-col items-center justify-center px-6 py-12 text-center">
        <h1 style={display} className="text-[2.5rem] leading-none tracking-tight sm:text-5xl">
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => preview.current?.showModal()}
            className="liquid-glass group flex items-center gap-8 rounded-full py-2.5 pl-9 pr-2.5 tracking-tight hover:bg-white/5 motion-safe:transition motion-safe:duration-300 motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.98] sm:gap-12 sm:pl-11"
          >
            Login
            <span className="grid size-12 place-items-center rounded-full bg-white text-black sm:size-14">
              <ArrowRight size={22} strokeWidth={1.8} aria-hidden="true"
                className="motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" />
            </span>
          </button>
        </h1>
      </section>

      <dialog
        ref={preview}
        aria-labelledby="login-title"
        aria-describedby="preview-note"
        className="m-auto w-[min(24rem,90vw)] rounded-[2rem] border border-white/20 bg-black/75 p-7 text-white shadow-2xl backdrop-blur-xl"
        onClick={event => {
          if (event.target === event.currentTarget) {
            const bounds = event.currentTarget.getBoundingClientRect()
            if (event.clientX < bounds.left || event.clientX > bounds.right ||
                event.clientY < bounds.top || event.clientY > bounds.bottom) {
              preview.current?.close()
            }
          }
        }}
      >
        <div className="mb-6 flex items-center justify-between">
          <h2 id="login-title" className="text-5xl tracking-tight" style={display}>Login</h2>
          <button type="button" aria-label="Close" onClick={() => preview.current?.close()}
            className="liquid-glass rounded-full p-3 hover:bg-white/10">
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <p id="preview-note" className="mb-5 text-sm leading-relaxed text-white/75">
          Preview only. Sign-in isn't connected yet.
        </p>
        <fieldset disabled className="space-y-3">
          <label className="liquid-glass flex items-center gap-3 rounded-full px-5 py-4">
            <Mail size={18} aria-hidden="true" />
            <input aria-label="Email" type="email" placeholder="Email" className="min-w-0 bg-transparent placeholder:text-white/60" />
          </label>
          <label className="liquid-glass flex items-center gap-3 rounded-full px-5 py-4">
            <LockKeyhole size={18} aria-hidden="true" />
            <input aria-label="Password" type="password" placeholder="Password" className="min-w-0 bg-transparent placeholder:text-white/60" />
          </label>
        </fieldset>
      </dialog>
    </main>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode><Landing /></StrictMode>
)
