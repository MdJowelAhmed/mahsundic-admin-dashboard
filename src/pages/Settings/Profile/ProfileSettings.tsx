import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Camera } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { FormInput } from '@/components/common'
import { toast } from '@/utils/toast'
import { motion } from 'framer-motion'
import { useAppDispatch, useAppSelector } from '@/redux/hooks'
import { loginSuccess } from '@/redux/slices/authSlice'
import { userService } from '@/services'
import { ApiError } from '@/lib/api/types'
import { joinDisplayName, splitDisplayName } from '@/utils/roleMap'
import { resolveMediaUrl } from '@/utils/mediaUrl'

const profileSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().optional(),
  email: z.string().email('Please enter a valid email'),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
})

type ProfileFormData = z.infer<typeof profileSchema>

export default function ProfileSettings() {
  const dispatch = useAppDispatch()
  const auth = useAppSelector((s) => s.auth)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [avatar, setAvatar] = useState('')
  const [avatarFile, setAvatarFile] = useState<File | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      address: '',
      city: '',
      country: '',
    },
  })

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      setIsLoading(true)
      try {
        const res = await userService.getProfile()
        const profile = res.data
        if (!profile || cancelled) return
        const { firstName, lastName } = splitDisplayName(profile.name)
        reset({
          firstName,
          lastName,
          email: profile.email || '',
          phone: profile.contact || '',
          address: profile.residentialAddress || '',
          city: profile.city || '',
          country: profile.country || '',
        })
        setAvatar(resolveMediaUrl(profile.image))
      } catch (err) {
        if (!cancelled) {
          toast({
            title: 'Load failed',
            description:
              err instanceof ApiError
                ? err.message
                : 'Could not load profile.',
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
  }, [reset])

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setAvatarFile(file)
    const reader = new FileReader()
    reader.onload = () => {
      setAvatar(reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  const onSubmit = async (data: ProfileFormData) => {
    setIsSubmitting(true)
    try {
      const res = await userService.updateProfile({
        name: joinDisplayName(data.firstName, data.lastName),
        contact: data.phone,
        city: data.city,
        country: data.country,
        residentialAddress: data.address,
        imageFile: avatarFile,
      })
      const updated = res.data
      if (updated && auth.token) {
        const names = splitDisplayName(updated.name)
        dispatch(
          loginSuccess({
            token: auth.token,
            user: {
              id: String(updated._id),
              email: updated.email,
              firstName: names.firstName,
              lastName: names.lastName,
              avatar: resolveMediaUrl(updated.image),
              role: auth.user?.role || 'admin',
            },
          })
        )
        setAvatar(resolveMediaUrl(updated.image))
        setAvatarFile(null)
      }
      toast({
        title: 'Profile Updated',
        description: 'Your profile has been updated successfully.',
      })
    } catch (err) {
      toast({
        title: 'Update failed',
        description:
          err instanceof ApiError ? err.message : 'Unable to update profile.',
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
      className="space-y-6 max-w-4xl mx-auto"
    >
      <Card>
        <CardHeader>
          <CardTitle>Profile Information</CardTitle>
          <CardDescription>
            Update your personal information and profile picture
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-sm text-muted-foreground">Loading profile…</p>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
              <div className="flex items-center gap-6">
                <div className="relative">
                  <Avatar className="h-24 w-24">
                    <AvatarImage src={avatar} />
                    <AvatarFallback>
                      {(auth.user?.firstName || 'U').slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <label
                    htmlFor="avatar-upload"
                    className="absolute bottom-0 right-0 h-8 w-8 rounded-full bg-primary flex items-center justify-center cursor-pointer hover:bg-primary/90 transition-colors"
                  >
                    <Camera className="h-4 w-4 text-primary-foreground" />
                    <input
                      id="avatar-upload"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleAvatarChange}
                    />
                  </label>
                </div>
                <div>
                  <h3 className="font-semibold">Profile Picture</h3>
                  <p className="text-sm text-muted-foreground">
                    JPG, PNG or WebP. Max size 5MB.
                  </p>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="font-semibold">Personal Information</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormInput
                    label="First Name"
                    placeholder="Enter first name"
                    error={errors.firstName?.message}
                    required
                    {...register('firstName')}
                  />
                  <FormInput
                    label="Last Name"
                    placeholder="Enter last name"
                    error={errors.lastName?.message}
                    {...register('lastName')}
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormInput
                    label="Email"
                    type="email"
                    placeholder="Enter email"
                    error={errors.email?.message}
                    required
                    disabled
                    {...register('email')}
                  />
                  <FormInput
                    label="Phone"
                    placeholder="Enter phone number"
                    error={errors.phone?.message}
                    {...register('phone')}
                  />
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="font-semibold">Address</h3>
                <FormInput
                  label="Street Address"
                  placeholder="Enter street address"
                  error={errors.address?.message}
                  {...register('address')}
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormInput
                    label="City"
                    placeholder="Enter city"
                    error={errors.city?.message}
                    {...register('city')}
                  />
                  <FormInput
                    label="Country"
                    placeholder="Enter country"
                    error={errors.country?.message}
                    {...register('country')}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <Button type="submit" isLoading={isSubmitting}>
                  Save Changes
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}
