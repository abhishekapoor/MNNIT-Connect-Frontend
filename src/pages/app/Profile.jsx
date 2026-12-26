import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Camera, Save, User, GraduationCap, Loader2, Trash2 } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/hooks/use-toast'
import api from '@/services/api'

const COURSES = ['B.Tech', 'M.Tech', 'MCA', 'M.Sc', 'MBA', 'Ph.D']

const COURSE_BRANCHES = {
  'B.Tech': ['CSE', 'ECE', 'EE', 'ME', 'CE', 'CHE', 'BT', 'PIE', 'ECM'],
  'M.Tech': ['CSE', 'Software Engineering', 'AI & DS', 'ECE', 'EE', 'ME', 'CE', 'CHE', 'BT'],
  'MCA': ['MCA'],
  'M.Sc': ['Mathematics & Scientific Computing', 'Physics', 'Chemistry'],
  'MBA': ['Management Studies'],
  'Ph.D': ['CSE', 'ECE', 'EE', 'ME', 'CE', 'CHE', 'BT', 'Applied Mechanics', 'Humanities'],
}

const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8]
const SECTIONS = ['A', 'B', 'C', 'D', 'E', 'F']

const selectClassName =
  'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50'

export default function Profile() {
  const { user, updateProfile } = useAuth()
  const { toast } = useToast()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    regNo: user?.regNo || '',
    course: user?.course || 'B.Tech',
    branch: user?.branch || 'CSE',
    semester: user?.semester || 1,
    section: user?.section || 'A',
    phone: user?.phone || '',
    profileImage: user?.profileImage || '',
    role: user?.role || 'STUDENT',
  })

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true)
        const { data } = await api.get('/auth/profile')
        const profile = data.user || data
        setFormData({
          name: profile.name || '',
          email: profile.email || '',
          regNo: profile.regNo || '',
          course: profile.course || 'B.Tech',
          branch: profile.branch || 'CSE',
          semester: profile.semester || 1,
          section: profile.section || 'A',
          phone: profile.phone || '',
          profileImage: profile.profileImage || '',
          role: profile.role || 'STUDENT',
        })
      } catch (err) {
        toast({
          title: 'Could not refresh profile',
          description: err.response?.data?.message || 'Showing cached profile details.',
          variant: 'destructive',
        })
      } finally {
        setLoading(false)
      }
    }

    loadProfile()
  }, [toast])

  const handleCourseChange = (newCourse) => {
    const availableBranches = COURSE_BRANCHES[newCourse] || ['CSE']
    setFormData((prev) => ({
      ...prev,
      course: newCourse,
      branch: availableBranches.includes(prev.branch) ? prev.branch : availableBranches[0],
      section: newCourse === 'B.Tech' ? prev.section || 'A' : 'A',
    }))
  }

  const handleImageChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 2 * 1024 * 1024) {
      toast({
        title: 'Image too large',
        description: 'Please upload a photo smaller than 2 MB.',
        variant: 'destructive',
      })
      return
    }

    const reader = new FileReader()
    reader.onloadend = () => {
      setFormData((prev) => ({ ...prev, profileImage: reader.result }))
    }
    reader.readAsDataURL(file)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.name.trim() || !formData.regNo.trim()) {
      toast({
        title: 'Missing required fields',
        description: 'Name and registration number cannot be empty.',
        variant: 'destructive',
      })
      return
    }

    try {
      setSaving(true)
      await updateProfile({
        name: formData.name.trim(),
        regNo: formData.regNo.trim().toUpperCase(),
        course: formData.course,
        branch: formData.branch,
        semester: Number(formData.semester),
        section: formData.course === 'B.Tech' ? formData.section : 'A',
        phone: formData.phone.trim(),
        profileImage: formData.profileImage,
      })

      toast({
        title: 'Profile saved',
        description: 'Your personal and academic details have been updated.',
      })
    } catch (err) {
      toast({
        title: 'Save failed',
        description: err.response?.data?.message || 'Unable to update profile.',
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }

  const baseBranches = COURSE_BRANCHES[formData.course] || []
  const branchOptions =
    formData.branch && !baseBranches.includes(formData.branch)
      ? [formData.branch, ...baseBranches]
      : baseBranches

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Profile & Settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage your student identity and academic batch used for study resources and timetables.
        </p>
      </div>

      {loading ? (
        <Card>
          <CardContent className="p-8 flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Loading profile details...</span>
          </CardContent>
        </Card>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Avatar & Account Header Card */}
          <Card>
            <CardContent className="p-6 flex flex-col sm:flex-row items-center gap-6">
              <div className="relative">
                <Avatar className="h-24 w-24 border">
                  {formData.profileImage ? (
                    <AvatarImage src={formData.profileImage} alt={formData.name} />
                  ) : null}
                  <AvatarFallback className="text-2xl">
                    {formData.name?.charAt(0)?.toUpperCase() || 'S'}
                  </AvatarFallback>
                </Avatar>
              </div>

              <div className="flex-1 text-center sm:text-left space-y-1">
                <h2 className="text-xl font-semibold">{formData.name || 'Student'}</h2>
                <p className="text-sm text-muted-foreground">{formData.email}</p>
                <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">
                  {formData.role}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2">
                <Button type="button" variant="outline" size="sm" asChild>
                  <label className="cursor-pointer">
                    <Camera className="h-4 w-4 mr-2" />
                    <span>Change Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                </Button>

                {formData.profileImage && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setFormData((prev) => ({ ...prev, profileImage: '' }))}
                  >
                    <Trash2 className="h-4 w-4 mr-1.5 text-destructive" />
                    <span>Remove</span>
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Personal Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <User className="h-5 w-5 text-primary" />
                <span>Personal Details</span>
              </CardTitle>
              <CardDescription>
                Your official institute registration details and contact number.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="regNo">Registration Number</Label>
                <Input
                  id="regNo"
                  value={formData.regNo}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, regNo: e.target.value.toUpperCase() }))
                  }
                  placeholder="e.g. 2025CA01"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Institute / Account Email</Label>
                <Input id="email" type="email" value={formData.email} disabled />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
                  placeholder="e.g. +91 9876543210"
                />
              </div>
            </CardContent>
          </Card>

          {/* Academic Batch Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <GraduationCap className="h-5 w-5 text-primary" />
                <span>Academic Batch</span>
              </CardTitle>
              <CardDescription>
                Updating your program, semester, or section automatically updates your Study Resources and Weekly Timetable.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-2">
                <Label htmlFor="course">Course</Label>
                <select
                  id="course"
                  value={formData.course}
                  onChange={(e) => handleCourseChange(e.target.value)}
                  className={selectClassName}
                >
                  {COURSES.map((course) => (
                    <option key={course} value={course}>
                      {course}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="branch">Branch / Department</Label>
                <select
                  id="branch"
                  value={formData.branch}
                  onChange={(e) => setFormData((prev) => ({ ...prev, branch: e.target.value }))}
                  className={selectClassName}
                >
                  {branchOptions.map((branch) => (
                    <option key={branch} value={branch}>
                      {branch}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="semester">Semester</Label>
                <select
                  id="semester"
                  value={formData.semester}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, semester: Number(e.target.value) }))
                  }
                  className={selectClassName}
                >
                  {SEMESTERS.map((sem) => (
                    <option key={sem} value={sem}>
                      Semester {sem}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="section">Section</Label>
                <select
                  id="section"
                  value={formData.course === 'B.Tech' ? formData.section : 'A'}
                  disabled={formData.course !== 'B.Tech'}
                  onChange={(e) => setFormData((prev) => ({ ...prev, section: e.target.value }))}
                  className={selectClassName}
                >
                  {SECTIONS.map((sec) => (
                    <option key={sec} value={sec}>
                      Section {sec}
                    </option>
                  ))}
                </select>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button type="submit" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  <span>Saving Changes...</span>
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  <span>Save Profile</span>
                </>
              )}
            </Button>
          </div>
        </form>
      )}
    </div>
  )
}
