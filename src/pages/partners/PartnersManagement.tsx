import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { HeartHandshake, Pencil, Plus, Trash2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import {
  ModalWrapper,
  ConfirmDialog,
  SearchInput,
  ImageUploader,
} from '@/components/common'
import { adminService, type TrustedPartner } from '@/services/admin.service'
import { ApiError } from '@/lib/api/types'
import { toast } from '@/utils/toast'
import { cn } from '@/utils/cn'
import { resolveMediaUrl } from '@/utils/mediaUrl'

type PartnerForm = {
  name: string
  companyCode: string
  websiteUrl: string
  sortOrder: string
  isActive: boolean
  logoFile: File | null
  existingLogoUrl: string
}

const emptyForm = (): PartnerForm => ({
  name: '',
  companyCode: '',
  websiteUrl: '',
  sortOrder: '0',
  isActive: true,
  logoFile: null,
  existingLogoUrl: '',
})

export default function PartnersManagement() {
  const [partners, setPartners] = useState<TrustedPartner[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState<TrustedPartner | null>(null)
  const [form, setForm] = useState<PartnerForm>(emptyForm())
  const [deleteTarget, setDeleteTarget] = useState<TrustedPartner | null>(null)
  const [deleting, setDeleting] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const rows = await adminService.partners()
      setPartners(
        rows.map((p) => ({
          ...p,
          logoUrl: resolveMediaUrl(p.logoUrl || p.logo),
          logo: resolveMediaUrl(p.logoUrl || p.logo),
        }))
      )
    } catch (err) {
      toast({
        title: 'Failed to load partners',
        description: err instanceof ApiError ? err.message : 'Please try again.',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return partners
    return partners.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.companyCode || '').toLowerCase().includes(q)
    )
  }, [partners, search])

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm())
    setModalOpen(true)
  }

  const openEdit = (partner: TrustedPartner) => {
    setEditing(partner)
    setForm({
      name: partner.name || '',
      companyCode: partner.companyCode || '',
      websiteUrl: partner.websiteUrl || '',
      sortOrder: String(partner.sortOrder ?? 0),
      isActive: partner.isActive !== false && partner.status !== 'inactive',
      logoFile: null,
      existingLogoUrl: partner.logoUrl || partner.logo || '',
    })
    setModalOpen(true)
  }

  const handleSave = async () => {
    if (!form.name.trim()) {
      toast({ title: 'Name is required', variant: 'destructive' })
      return
    }
    if (!editing && !form.logoFile) {
      toast({ title: 'Please upload a logo image', variant: 'destructive' })
      return
    }
    setSaving(true)
    try {
      if (editing) {
        await adminService.updatePartner(editing.id, {
          name: form.name.trim(),
          companyCode: form.companyCode.trim() || undefined,
          websiteUrl: form.websiteUrl.trim() || undefined,
          sortOrder: Number(form.sortOrder) || 0,
          isActive: form.isActive,
          logoFile: form.logoFile,
        })
        toast({ title: 'Partner updated' })
      } else {
        await adminService.createPartner({
          name: form.name.trim(),
          companyCode: form.companyCode.trim() || undefined,
          websiteUrl: form.websiteUrl.trim() || undefined,
          sortOrder: Number(form.sortOrder) || 0,
          isActive: form.isActive,
          logoFile: form.logoFile as File,
        })
        toast({ title: 'Partner created' })
      }
      setModalOpen(false)
      await load()
    } catch (err) {
      toast({
        title: editing ? 'Update failed' : 'Create failed',
        description: err instanceof ApiError ? err.message : 'Please try again.',
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await adminService.deletePartner(deleteTarget.id)
      toast({ title: 'Partner deleted' })
      setDeleteTarget(null)
      await load()
    } catch (err) {
      toast({
        title: 'Delete failed',
        description: err instanceof ApiError ? err.message : 'Please try again.',
        variant: 'destructive',
      })
    } finally {
      setDeleting(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <Card className="bg-white border-0 shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between gap-3 pb-4">
          <div>
            <CardTitle className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <HeartHandshake className="h-5 w-5 text-[#21A366]" />
              Trusted Partners
            </CardTitle>
            <p className="text-xs text-gray-500 mt-1">
              Manage logos shown in the Motly app home strip
            </p>
          </div>
          <div className="flex items-center gap-3">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search partner…"
              className="w-[240px]"
            />
            <Button onClick={openCreate} className="bg-[#21A366] hover:bg-[#1a8a54]">
              <Plus className="h-4 w-4 mr-2" />
              Add Partner
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <p className="px-6 py-10 text-sm text-gray-500">Loading partners…</p>
          ) : filtered.length === 0 ? (
            <p className="px-6 py-10 text-sm text-gray-500 text-center">
              No partners found. Add one to show on the app.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px]">
                <thead>
                  <tr className="bg-[#E2FBFB] text-slate-800">
                    <th className="px-6 py-3 text-left text-sm font-bold">Partner</th>
                    <th className="px-6 py-3 text-left text-sm font-bold">Code</th>
                    <th className="px-6 py-3 text-left text-sm font-bold">Order</th>
                    <th className="px-6 py-3 text-left text-sm font-bold">Status</th>
                    <th className="px-6 py-3 text-right text-sm font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filtered.map((partner) => (
                    <tr key={partner.id} className="hover:bg-gray-50">
                      <td className="px-6 py-3">
                        <div className="flex items-center gap-3 min-w-0">
                          {partner.logoUrl || partner.logo ? (
                            <img
                              src={partner.logoUrl || partner.logo}
                              alt={partner.name}
                              className="h-10 w-10 rounded-lg object-contain bg-gray-50 border"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none'
                              }}
                            />
                          ) : (
                            <div className="h-10 w-10 rounded-lg bg-gray-100" />
                          )}
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-800 truncate">
                              {partner.name}
                            </p>
                            {partner.websiteUrl ? (
                              <a
                                href={partner.websiteUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs text-blue-600 truncate block"
                              >
                                {partner.websiteUrl}
                              </a>
                            ) : null}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-3 text-sm text-slate-700">
                        {partner.companyCode || '—'}
                      </td>
                      <td className="px-6 py-3 text-sm text-slate-700">
                        {partner.sortOrder ?? 0}
                      </td>
                      <td className="px-6 py-3">
                        <span
                          className={cn(
                            'inline-flex rounded-full px-2.5 py-1 text-xs font-medium',
                            partner.isActive !== false && partner.status !== 'inactive'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-100 text-gray-700'
                          )}
                        >
                          {partner.isActive !== false && partner.status !== 'inactive'
                            ? 'Active'
                            : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-3">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEdit(partner)}
                          >
                            <Pencil className="h-3.5 w-3.5 mr-1" />
                            Edit
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-red-600 border-red-200 hover:bg-red-50"
                            onClick={() => setDeleteTarget(partner)}
                          >
                            <Trash2 className="h-3.5 w-3.5 mr-1" />
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <ModalWrapper
        open={modalOpen}
        onClose={() => {
          if (!saving) setModalOpen(false)
        }}
        title={editing ? 'Edit Partner' : 'Add Partner'}
        description={
          editing
            ? 'Update logo and details shown in the Motly app home strip.'
            : 'Add a logo partner for the Motly app home strip.'
        }
        size="lg"
        footer={
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Label htmlFor="partner-order" className="text-xs text-gray-500 whitespace-nowrap">
                  Sort
                </Label>
                <Input
                  id="partner-order"
                  type="number"
                  className="h-9 w-20"
                  value={form.sortOrder}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, sortOrder: e.target.value }))
                  }
                />
              </div>
              <div className="flex items-center gap-2">
                <Label htmlFor="partner-active" className="text-xs text-gray-500">
                  Active
                </Label>
                <Switch
                  id="partner-active"
                  checked={form.isActive}
                  onCheckedChange={(checked) =>
                    setForm((f) => ({ ...f, isActive: checked }))
                  }
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={saving}
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                className="bg-[#21A366] text-white hover:bg-[#1a8a54]"
                onClick={() => void handleSave()}
                disabled={saving}
              >
                {saving ? 'Saving…' : editing ? 'Save changes' : 'Create'}
              </Button>
            </div>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="partner-name">Name</Label>
              <Input
                id="partner-name"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="e.g. ALAMO"
                autoComplete="off"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="partner-code">Company code (optional)</Label>
              <Input
                id="partner-code"
                value={form.companyCode}
                onChange={(e) =>
                  setForm((f) => ({ ...f, companyCode: e.target.value }))
                }
                placeholder="e.g. AL"
                autoComplete="off"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="partner-web">Website (optional)</Label>
            <Input
              id="partner-web"
              value={form.websiteUrl}
              onChange={(e) =>
                setForm((f) => ({ ...f, websiteUrl: e.target.value }))
              }
              placeholder="https://…"
              autoComplete="off"
            />
          </div>

          <div className="space-y-1.5">
            <Label>Logo image{editing ? '' : ' *'}</Label>
            <ImageUploader
              key={editing?.id || 'new-partner'}
              variant="logo"
              value={
                form.logoFile
                  ? undefined
                  : form.existingLogoUrl || null
              }
              onChange={(file) =>
                setForm((f) => ({
                  ...f,
                  logoFile: file,
                }))
              }
            />
            <p className="text-xs text-gray-500">
              Square or wide logo works best. JPG or PNG.
              {editing
                ? ' Leave as-is to keep the current logo.'
                : ' Required for new partners.'}
            </p>
          </div>
        </div>
      </ModalWrapper>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
        title="Delete partner?"
        description={
          deleteTarget
            ? `Remove “${deleteTarget.name}” from Trusted Partners? App users will stop seeing this logo.`
            : ''
        }
        confirmText="Delete"
        isLoading={deleting}
        variant="danger"
      />
    </motion.div>
  )
}
