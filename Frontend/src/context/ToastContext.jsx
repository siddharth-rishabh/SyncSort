import { createContext, useCallback, useContext, useState } from 'react'
import { CheckCircle2, XCircle, Info } from 'lucide-react'

const ToastContext = createContext(null)

const STYLES = {
  success: { bg: 'bg-stamp-sage', Icon: CheckCircle2 },
  error: { bg: 'bg-stamp-red', Icon: XCircle },
  info: { bg: 'bg-ink', Icon: Info },
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const showToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random()}`
    setToasts((prev) => [...prev, { id, message, type }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 4500)
  }, [])

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 w-[min(360px,calc(100vw-2.5rem))]">
        {toasts.map((t) => {
          const style = STYLES[t.type] || STYLES.info
          const Icon = style.Icon
          return (
            <div
              key={t.id}
              role="status"
              className={`flex items-start gap-2.5 rounded-md px-4 py-3 shadow-stamp text-paper text-sm font-medium animate-fadeIn ${style.bg}`}
            >
              <Icon size={18} className="mt-0.5 shrink-0" />
              <span>{t.message}</span>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within a ToastProvider')
  return ctx
}
