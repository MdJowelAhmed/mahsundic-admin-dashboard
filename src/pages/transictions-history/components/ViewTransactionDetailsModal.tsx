import type { ReactNode } from 'react'
import {
  CreditCard,
  Calendar,
  User,
  Mail,
  DollarSign,
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
} from 'lucide-react'
import { ModalWrapper } from '@/components/common'
import { Button } from '@/components/ui/button'
import type { Transaction } from '@/types'
import { cn } from '@/utils/cn'
import { formatCurrency, formatDate, formatDateTime } from '@/utils/formatters'

interface ViewTransactionDetailsModalProps {
  open: boolean
  onClose: () => void
  transaction: Transaction | null
}

function DetailRow({
  icon,
  iconClass,
  label,
  value,
  mono,
}: {
  icon: ReactNode
  iconClass: string
  label: string
  value: ReactNode
  mono?: boolean
}) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-gray-200 bg-white p-3.5 min-w-0">
      <div
        className={cn(
          'h-10 w-10 rounded-lg flex items-center justify-center flex-shrink-0',
          iconClass
        )}
      >
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-gray-500 mb-0.5">{label}</p>
        <p
          className={cn(
            'text-sm font-medium text-gray-900 break-all',
            mono && 'font-mono text-xs leading-relaxed'
          )}
        >
          {value || '—'}
        </p>
      </div>
    </div>
  )
}

export function ViewTransactionDetailsModal({
  open,
  onClose,
  transaction,
}: ViewTransactionDetailsModalProps) {
  if (!transaction) return null

  const getStatusIcon = () => {
    switch (transaction.status) {
      case 'Completed':
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case 'Pending':
        return <Clock className="h-4 w-4 text-orange-600" />
      case 'Failed':
        return <XCircle className="h-4 w-4 text-red-600" />
      case 'Cancelled':
        return <AlertCircle className="h-4 w-4 text-gray-600" />
      default:
        return <Clock className="h-4 w-4 text-gray-600" />
    }
  }

  return (
    <ModalWrapper
      open={open}
      onClose={onClose}
      title="Transaction Details"
      size="lg"
      className="max-w-2xl bg-white"
    >
      <div className="flex flex-col gap-5 pb-1">
        <div className="flex flex-col items-center text-center pb-4 border-b border-gray-100">
          <div className="h-14 w-14 rounded-full bg-blue-100 flex items-center justify-center mb-3">
            <CreditCard className="h-7 w-7 text-blue-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-1">
            {transaction.transactionId}
          </h2>
          <p className="text-xs text-gray-500 mb-2">Motly transaction</p>
          <div
            className={cn(
              'inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium',
              transaction.status === 'Completed'
                ? 'bg-green-100 text-green-800'
                : transaction.status === 'Pending'
                  ? 'bg-orange-100 text-orange-800'
                  : transaction.status === 'Failed'
                    ? 'bg-red-100 text-red-800'
                    : 'bg-gray-100 text-gray-800'
            )}
          >
            {getStatusIcon()}
            {transaction.status}
          </div>
        </div>

        <section>
          <h3 className="text-sm font-semibold mb-3 text-gray-900">
            Transaction Information
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <DetailRow
              icon={<FileText className="h-5 w-5 text-blue-600" />}
              iconClass="bg-blue-100"
              label="Transaction ID"
              value={transaction.transactionId}
            />
            <DetailRow
              icon={<DollarSign className="h-5 w-5 text-green-600" />}
              iconClass="bg-green-100"
              label="Amount"
              value={formatCurrency(
                Number(transaction.amount) || 0,
                transaction.currency || 'EUR'
              )}
            />
            <DetailRow
              icon={<Calendar className="h-5 w-5 text-purple-600" />}
              iconClass="bg-purple-100"
              label="Transaction Date"
              value={formatDate(transaction.date, 'dd MMM yyyy')}
            />
            <DetailRow
              icon={<CreditCard className="h-5 w-5 text-orange-600" />}
              iconClass="bg-orange-100"
              label="Payment Method"
              value={transaction.paymentMethod || 'N/A'}
            />
            {transaction.stripeSessionId ? (
              <DetailRow
                icon={<FileText className="h-5 w-5 text-gray-600" />}
                iconClass="bg-gray-100"
                label="Stripe session (reference)"
                value={transaction.stripeSessionId}
                mono
              />
            ) : null}
          </div>
        </section>

        <section>
          <h3 className="text-sm font-semibold mb-3 text-gray-900">
            User Information
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <DetailRow
              icon={<User className="h-5 w-5 text-pink-600" />}
              iconClass="bg-pink-100"
              label="User Name"
              value={transaction.userName}
            />
            <DetailRow
              icon={<Mail className="h-5 w-5 text-indigo-600" />}
              iconClass="bg-indigo-100"
              label="Email Address"
              value={transaction.email}
            />
          </div>
        </section>

        {transaction.description ? (
          <section>
            <h3 className="text-sm font-semibold mb-3 text-gray-900">
              Description
            </h3>
            <div className="rounded-lg border border-gray-200 bg-white p-3.5">
              <p className="text-sm text-gray-700 break-words whitespace-pre-wrap">
                {transaction.description}
              </p>
            </div>
          </section>
        ) : null}

        <section>
          <h3 className="text-sm font-semibold mb-3 text-gray-900">
            Timestamps
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <DetailRow
              icon={<Calendar className="h-5 w-5 text-gray-600" />}
              iconClass="bg-gray-100"
              label="Created At"
              value={formatDateTime(transaction.createdAt)}
            />
            <DetailRow
              icon={<Calendar className="h-5 w-5 text-gray-600" />}
              iconClass="bg-gray-100"
              label="Last Updated"
              value={formatDateTime(transaction.updatedAt)}
            />
          </div>
        </section>

        <div className="sticky bottom-0 -mx-1 flex justify-end border-t border-gray-100 bg-white pt-4">
          <Button
            onClick={onClose}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            Close
          </Button>
        </div>
      </div>
    </ModalWrapper>
  )
}
