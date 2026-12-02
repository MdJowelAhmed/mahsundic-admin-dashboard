import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Eye, Mail, Trash2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ConfirmDialog, ModalWrapper, SearchInput } from '@/components/common'
import { Pagination } from '@/components/common/Pagination'
import {
  contactService,
  type ContactMessage,
  type ContactStatus,
} from '@/services/contact.service'
import { ApiError } from '@/lib/api/types'
import { toast } from '@/utils/toast'
import { cn } from '@/utils/cn'

const STATUS_OPTIONS: Array<ContactStatus | 'all'> = [
  'all',
  'NEW',
  'READ',
  'RESOLVED',
]

function statusClass(status: ContactStatus) {
  switch (status) {
    case 'NEW':
      return 'bg-amber-100 text-amber-800'
    case 'READ':
      return 'bg-sky-100 text-sky-800'
    case 'RESOLVED':
      return 'bg-emerald-100 text-emerald-800'
    default:
      return 'bg-slate-100 text-slate-700'
  }
}

function formatDate(raw?: string) {
  if (!raw) return '—'
  const d = new Date(raw)
  if (Number.isNaN(d.getTime())) return raw
  return d.toLocaleString()
}

export default function ContactMessages() {
  const [rows, setRows] = useState<ContactMessage[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<ContactStatus | 'all'>('all')
  const [page, setPage] = useState(1)
  const [limit] = useState(10)
  const [totalPage, setTotalPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [selected, setSelected] = useState<ContactMessage | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null)
  const [busy, setBusy] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const res = await contactService.list({
        page,
        limit,
        status,
        search,
      })
      setRows(res.data)
      setTotal(res.pagination?.total ?? res.data.length)
      setTotalPage(res.pagination?.totalPage ?? 1)
    } catch (err) {
      toast({
        title: 'Failed to load messages',
        description: err instanceof ApiError ? err.message : 'Please try again.',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, limit, status, search])

  const filteredHint = useMemo(() => {
    if (status === 'all' && !search.trim()) return `${total} total`
    return `${rows.length} on this page · ${total} total`
  }, [rows.length, search, status, total])

  const openView = async (row: ContactMessage) => {
    setSelected(row)
    if (row.status === 'NEW') {
      try {
        const updated = await contactService.updateStatus(row.id, 'READ')
        setSelected(updated)
        setRows((prev) =>
          prev.map((r) => (r.id === row.id ? { ...r, status: 'READ' } : r))
        )
      } catch {
        // View still works even if status update fails.
      }
    }
  }

  const setStatusFor = async (id: string, next: ContactStatus) => {
    setBusy(true)
    try {
      const updated = await contactService.updateStatus(id, next)
      setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...updated } : r)))
      if (selected?.id === id) setSelected(updated)
      toast({ title: 'Status updated', description: `Marked as ${next}.` })
    } catch (err) {
      toast({
        title: 'Update failed',
        description: err instanceof ApiError ? err.message : 'Please try again.',
        variant: 'destructive',
      })
    } finally {
      setBusy(false)
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setBusy(true)
    try {
      await contactService.remove(deleteTarget.id)
      setDeleteTarget(null)
      if (selected?.id === deleteTarget.id) setSelected(null)
      toast({ title: 'Deleted', description: 'Contact message removed.' })
      await load()
    } catch (err) {
      toast({
        title: 'Delete failed',
        description: err instanceof ApiError ? err.message : 'Please try again.',
        variant: 'destructive',
      })
    } finally {
      setBusy(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Contact Messages</h1>
        <p className="text-sm text-muted-foreground">
          Messages submitted from the Motly app Contact Us form.
        </p>
      </div>

      <Card>
        <CardHeader className="gap-4 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Mail className="h-5 w-5" />
            Inbox
            <span className="text-sm font-normal text-muted-foreground">
              ({filteredHint})
            </span>
          </CardTitle>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <SearchInput
              value={search}
              onChange={(v) => {
                setSearch(v)
                setPage(1)
              }}
              placeholder="Search name, email, subject…"
            />
            <select
              className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value as ContactStatus | 'all')
                setPage(1)
              }}
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s === 'all' ? 'All statuses' : s}
                </option>
              ))}
            </select>
            <Button variant="outline" onClick={() => void load()}>
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="py-16 text-center text-sm text-muted-foreground">
              Loading messages…
            </div>
          ) : rows.length === 0 ? (
            <div className="py-16 text-center text-sm text-muted-foreground">
              No contact messages yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead>
                  <tr className="border-b text-muted-foreground">
                    <th className="px-3 py-2 font-medium">Date</th>
                    <th className="px-3 py-2 font-medium">Name</th>
                    <th className="px-3 py-2 font-medium">Email</th>
                    <th className="px-3 py-2 font-medium">Subject</th>
                    <th className="px-3 py-2 font-medium">Status</th>
                    <th className="px-3 py-2 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id} className="border-b last:border-0">
                      <td className="px-3 py-3 whitespace-nowrap">
                        {formatDate(row.createdAt)}
                      </td>
                      <td className="px-3 py-3">{row.name}</td>
                      <td className="px-3 py-3">{row.email}</td>
                      <td className="px-3 py-3 max-w-[220px] truncate">
                        {row.subject}
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={cn(
                            'inline-flex rounded-full px-2 py-0.5 text-xs font-medium',
                            statusClass(row.status)
                          )}
                        >
                          {row.status}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => void openView(row)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setDeleteTarget(row)}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {totalPage > 1 && (
            <div className="mt-4">
              <Pagination
                currentPage={page}
                totalPages={totalPage}
                totalItems={total}
                itemsPerPage={limit}
                onPageChange={setPage}
                showItemsPerPage={false}
              />
            </div>
          )}
        </CardContent>
      </Card>

      <ModalWrapper
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.subject || 'Message'}
        size="lg"
      >
        {selected && (
          <div className="space-y-3 text-sm">
            <div className="grid gap-1">
              <p>
                <span className="text-muted-foreground">From:</span> {selected.name}
              </p>
              <p>
                <span className="text-muted-foreground">Email:</span>{' '}
                {selected.email}
              </p>
              <p>
                <span className="text-muted-foreground">Date:</span>{' '}
                {formatDate(selected.createdAt)}
              </p>
              <p>
                <span className="text-muted-foreground">Status:</span>{' '}
                {selected.status}
              </p>
            </div>
            <div className="rounded-md border bg-muted/30 p-3 whitespace-pre-wrap">
              {selected.message}
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <Button
                size="sm"
                variant="outline"
                disabled={busy || selected.status === 'READ'}
                onClick={() => void setStatusFor(selected.id, 'READ')}
              >
                Mark Read
              </Button>
              <Button
                size="sm"
                disabled={busy || selected.status === 'RESOLVED'}
                onClick={() => void setStatusFor(selected.id, 'RESOLVED')}
              >
                Mark Resolved
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setSelected(null)}
              >
                Close
              </Button>
            </div>
          </div>
        )}
      </ModalWrapper>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
        title="Delete message?"
        description="This contact message will be permanently removed."
        confirmText="Delete"
        isLoading={busy}
        variant="danger"
      />
    </motion.div>
  )
}
