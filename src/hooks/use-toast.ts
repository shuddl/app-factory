import { toast as sonnerToast } from "sonner"

type ToastProps = {
  title?: string
  description?: string
  action?: React.ReactNode
  duration?: number
}

export function useToast() {
  const toast = ({ title, description, ...props }: ToastProps & { variant?: "default" | "destructive" }) => {
    if (props.variant === "destructive") {
      return sonnerToast.error(title, {
        description,
        ...props,
      })
    }

    return sonnerToast(title, {
      description,
      ...props,
    })
  }

  return {
    toast,
    dismiss: sonnerToast.dismiss,
  }
}