import toast, { Toaster } from 'react-hot-toast'

export const showToast = {
  success: (message: string) => {
    toast.success(message, {
      className: 'dark:bg-dark-surface dark:text-white border dark:border-dark-border shadow-lg rounded-xl font-sans',
    })
  },
  error: (message: string) => {
    toast.error(message, {
      className: 'dark:bg-dark-surface dark:text-white border dark:border-dark-border shadow-lg rounded-xl font-sans',
    })
  },
  loading: (message: string) => {
    return toast.loading(message, {
      className: 'dark:bg-dark-surface dark:text-white border dark:border-dark-border shadow-lg rounded-xl font-sans',
    })
  },
  dismiss: (toastId?: string) => {
    toast.dismiss(toastId)
  }
}

export { Toaster }
