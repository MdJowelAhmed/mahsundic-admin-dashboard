import React from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { cn } from '@/utils/cn'

interface ModalWrapperProps {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  children: React.ReactNode
  footer?: React.ReactNode
  className?: string
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full'
}

const sizeClasses = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-xl sm:max-w-xl',
  xl: 'max-w-2xl',
  full: 'max-w-4xl',
}

export function ModalWrapper({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  className,
  size = 'md',
}: ModalWrapperProps) {
  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent
        className={cn(
          sizeClasses[size],
          'flex w-[calc(100%-1.5rem)] max-h-[min(90dvh,90vh)] flex-col gap-0 overflow-hidden bg-white p-0 text-gray-900',
          className
        )}
      >
        <DialogHeader className="flex-shrink-0 space-y-1 border-b border-gray-100 px-4 pb-3 pt-5 pr-12 sm:px-6">
          <DialogTitle className="text-left text-base sm:text-lg font-semibold text-slate-900">
            {title}
          </DialogTitle>
          {description ? (
            <DialogDescription className="text-left text-sm text-gray-500">
              {description}
            </DialogDescription>
          ) : null}
        </DialogHeader>
        <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-5 py-4 sm:px-6">
          {children}
        </div>
        {footer ? (
          <div className="flex-shrink-0 border-t border-gray-100 bg-white px-5 py-3 sm:px-6">
            {footer}
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
