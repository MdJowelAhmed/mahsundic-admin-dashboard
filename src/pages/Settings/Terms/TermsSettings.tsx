import { useEffect, useState } from 'react'
import { FileText, Save, Eye } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { TiptapEditor } from '@/components/common'
import { toast } from '@/utils/toast'
import { motion } from 'framer-motion'
import { ruleService } from '@/services'
import { ApiError } from '@/lib/api/types'

export default function TermsSettings() {
  const [terms, setTerms] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [activeTab, setActiveTab] = useState('preview')

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      setIsLoading(true)
      try {
        const res = await ruleService.get('terms')
        if (!cancelled) {
          setTerms(res.data?.content || '')
        }
      } catch (err) {
        if (!cancelled) {
          toast({
            title: 'Load failed',
            description:
              err instanceof ApiError
                ? err.message
                : 'Could not load terms content.',
          })
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [])

  const handleSave = async () => {
    setIsSubmitting(true)
    try {
      await ruleService.save('terms', terms)
      toast({
        title: 'Terms Updated',
        description: 'Terms and Conditions have been updated successfully.',
      })
    } catch (err) {
      toast({
        title: 'Save failed',
        description:
          err instanceof ApiError ? err.message : 'Unable to save terms.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Terms & Conditions
          </CardTitle>
          <CardDescription>
            Manage the terms content shown to users
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLoading ? (
            <p className="text-sm text-muted-foreground">Loading…</p>
          ) : (
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList>
                <TabsTrigger value="edit">Edit</TabsTrigger>
                <TabsTrigger value="preview">
                  <Eye className="h-4 w-4 mr-1" />
                  Preview
                </TabsTrigger>
              </TabsList>
              <TabsContent value="edit" className="mt-4">
                <TiptapEditor content={terms} onChange={setTerms} />
              </TabsContent>
              <TabsContent value="preview" className="mt-4">
                <div
                  className="prose max-w-none rounded-lg border p-4"
                  dangerouslySetInnerHTML={{ __html: terms || '<p>No content</p>' }}
                />
              </TabsContent>
            </Tabs>
          )}

          <div className="flex justify-end">
            <Button onClick={handleSave} isLoading={isSubmitting} disabled={isLoading}>
              {!isSubmitting && <Save className="h-4 w-4 mr-2" />}
              Save Terms
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
