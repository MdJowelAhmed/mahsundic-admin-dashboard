import { useEffect, useState } from 'react'
import { Shield, Save, Eye } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { TiptapEditor } from '@/components/common'
import { toast } from '@/utils/toast'
import { motion } from 'framer-motion'
import { ruleService } from '@/services'
import { ApiError } from '@/lib/api/types'

export default function PrivacySettings() {
  const [privacy, setPrivacy] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [activeTab, setActiveTab] = useState('preview')

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      setIsLoading(true)
      try {
        const res = await ruleService.get('privacy')
        if (!cancelled) {
          setPrivacy(res.data?.content || '')
        }
      } catch (err) {
        if (!cancelled) {
          toast({
            title: 'Load failed',
            description:
              err instanceof ApiError
                ? err.message
                : 'Could not load privacy content.',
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
      await ruleService.save('privacy', privacy)
      toast({
        title: 'Privacy Policy Updated',
        description: 'Privacy Policy has been updated successfully.',
      })
    } catch (err) {
      toast({
        title: 'Save failed',
        description:
          err instanceof ApiError
            ? err.message
            : 'Unable to save privacy policy.',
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
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Shield className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle>Privacy Policy</CardTitle>
                <CardDescription>
                  Manage your platform's Privacy Policy
                </CardDescription>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handleSave}
                isLoading={isSubmitting}
                disabled={isLoading}
                className="bg-primary text-white hover:bg-primary/80"
              >
                <Save className="h-4 w-4 mr-2" />
                Save Changes
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-sm text-muted-foreground">Loading…</p>
          ) : (
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="mb-4">
                <TabsTrigger value="edit" className="gap-2">
                  <Shield className="h-4 w-4" />
                  Edit
                </TabsTrigger>
                <TabsTrigger value="preview" className="gap-2">
                  <Eye className="h-4 w-4" />
                  Preview
                </TabsTrigger>
              </TabsList>

              <TabsContent value="edit" className="mt-0">
                <TiptapEditor
                  content={privacy}
                  onChange={setPrivacy}
                  placeholder="Write your privacy policy here..."
                  className="min-h-[500px]"
                />
              </TabsContent>

              <TabsContent value="preview" className="mt-0">
                <div className="border rounded-xl p-6 min-h-[500px] bg-muted/20">
                  <div
                    className="prose prose-sm dark:prose-invert max-w-none"
                    dangerouslySetInnerHTML={{
                      __html: privacy || '<p>No content</p>',
                    }}
                  />
                </div>
              </TabsContent>
            </Tabs>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}
