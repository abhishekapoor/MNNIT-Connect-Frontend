import { useEffect, useRef, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import api from '@/services/api'
import { ACADEMIC_OPTIONS, CLUB_CATEGORIES, DAYS, SECTIONS } from '@/constants/academics'
import {
  Plus,
  Trash2,
  ExternalLink,
  ImagePlus,
  Images,
  Pencil,
  Star,
  X,
  Loader2,
} from 'lucide-react'

const selectClass = 'w-full rounded-md border border-input bg-background px-3 py-2 text-sm'

const INITIAL_CLUB_FORM = {
  name: '',
  category: CLUB_CATEGORIES[0] || 'TECHNICAL',
  description: '',
  achievements: '',
  location: '',
  contactEmail: '',
  contactPhone: '',
  socialLink: '',
  coverImage: '',
  gallery: [],
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export default function SuperAdminDashboard({ activeModule = 'users' }) {
  const clubFormRef = useRef(null)
  const activeTab = activeModule

  const [feedback, setFeedback] = useState({ type: '', text: '' })
  const [users, setUsers] = useState([])
  const [userSearch, setUserSearch] = useState('')
  const [usersError, setUsersError] = useState('')
  const [clubs, setClubs] = useState([])
  const [resources, setResources] = useState([])

  // Club Form & Gallery State
  const [clubForm, setClubForm] = useState(INITIAL_CLUB_FORM)
  const [editingClubId, setEditingClubId] = useState(null)
  const [galleryUrlInput, setGalleryUrlInput] = useState('')
  const [savingClub, setSavingClub] = useState(false)

  // Resources & Timetable State
  const [resForm, setResForm] = useState({
    course: 'B.Tech',
    branch: 'CSE',
    semester: '1',
    driveLink: '',
  })
  const [ttFilter, setTtFilter] = useState({
    course: 'B.Tech',
    branch: 'CSE',
    semester: '1',
    section: 'A',
  })
  const [slots, setSlots] = useState([])
  const [originalSlots, setOriginalSlots] = useState([])
  const [newSlot, setNewSlot] = useState({
    dayOfWeek: DAYS[0],
    startTime: '09:00',
    endTime: '10:00',
    subjectName: '',
    room: '',
    faculty: '',
  })

  const notify = (type, text) => {
    setFeedback({ type, text })
    setTimeout(() => setFeedback({ type: '', text: '' }), 3500)
  }

  // Initial Load
  useEffect(() => {
    fetchUsers()
    fetchClubs()
    fetchResources()
  }, [])

  const fetchUsers = async (query = '') => {
    try {
      const { data } = await api.get(`/admin/users?search=${encodeURIComponent(query)}`)
      setUsers(data.users || [])
      setUsersError('')
    } catch (err) {
      setUsersError(
        err.response?.data?.message || 'User management is unavailable from the current backend.'
      )
    }
  }

  const fetchClubs = async () => {
    try {
      const { data } = await api.get('/club')
      setClubs(data.clubs || [])
    } catch (err) {
      notify('error', err.response?.data?.message || 'Failed to load clubs')
    }
  }

  const fetchResources = async () => {
    try {
      const { data } = await api.get('/material/semester-resources')
      setResources(data.resources || [])
    } catch (err) {
      notify('error', err.response?.data?.message || 'Failed to load semester resources')
    }
  }

  const loadTimetable = async () => {
    try {
      const params = new URLSearchParams({
        branch: ttFilter.branch,
        year: String(Math.ceil(Number(ttFilter.semester) / 2)),
        ...(ttFilter.course === 'B.Tech' ? { section: ttFilter.section } : {}),
      })
      const { data } = await api.get(`/timetable?${params}`)
      const loadedSlots = data.data || []
      setSlots(loadedSlots)
      setOriginalSlots(loadedSlots)
    } catch (err) {
      notify('error', err.response?.data?.message || 'Failed to load timetable')
    }
  }

  useEffect(() => {
    if (activeTab === 'timetable') loadTimetable()
  }, [activeTab, ttFilter])

  // Club Image & Gallery Handlers
  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 1.5 * 1024 * 1024) {
      notify('error', 'Cover image must be smaller than 1.5 MB')
      e.target.value = ''
      return
    }

    const base64 = await fileToBase64(file)
    setClubForm((prev) => ({ ...prev, coverImage: base64 }))
    e.target.value = ''
  }

  const handleGalleryUpload = async (e) => {
    const files = Array.from(e.target.files || [])
    if (!files.length) return

    const validFiles = files.filter((file) => file.size <= 1.5 * 1024 * 1024)
    if (validFiles.length < files.length) {
      notify('error', 'Some photos exceeded 1.5 MB and were skipped')
    }

    const encodedPhotos = await Promise.all(validFiles.map(fileToBase64))
    setClubForm((prev) => ({
      ...prev,
      coverImage: prev.coverImage || encodedPhotos[0] || '',
      gallery: Array.from(new Set([...prev.gallery, ...encodedPhotos])).slice(0, 10),
    }))
    e.target.value = ''
  }

  const handleAddGalleryUrl = () => {
    const trimmed = galleryUrlInput.trim()
    if (!trimmed) return

    setClubForm((prev) => ({
      ...prev,
      coverImage: prev.coverImage || trimmed,
      gallery: Array.from(new Set([...prev.gallery, trimmed])).slice(0, 10),
    }))
    setGalleryUrlInput('')
  }

  const handleEditClub = (club) => {
    const extractedSocial =
      typeof club.socialLinks === 'object' && club.socialLinks !== null
        ? club.socialLinks.website || ''
        : club.socialLinks || ''

    setEditingClubId(club._id)
    setClubForm({
      name: club.name || '',
      category: club.domain || club.category || CLUB_CATEGORIES[0] || 'TECHNICAL',
      description: club.description || '',
      achievements: club.achievements || '',
      location: club.location || '',
      contactEmail: club.contactEmail || '',
      contactPhone: club.contactPhone || '',
      socialLink: extractedSocial,
      coverImage: club.coverImage || '',
      gallery: Array.isArray(club.gallery) ? club.gallery : [],
    })

    clubFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const resetClubForm = () => {
    setEditingClubId(null)
    setClubForm(INITIAL_CLUB_FORM)
    setGalleryUrlInput('')
  }

  const handleSaveClub = async (e) => {
    e.preventDefault()
    if (!clubForm.name.trim()) return

    const payload = {
      name: clubForm.name.trim(),
      domain: clubForm.category,
      description: clubForm.description,
      achievements: clubForm.achievements,
      location: clubForm.location,
      contactEmail: clubForm.contactEmail,
      contactPhone: clubForm.contactPhone,
      socialLinks: clubForm.socialLink ? { website: clubForm.socialLink } : {},
      coverImage: clubForm.coverImage,
      gallery: clubForm.gallery,
    }

    try {
      setSavingClub(true)
      if (editingClubId) {
        await api.put(`/club/${editingClubId}`, payload)
        notify('success', 'Club updated successfully')
      } else {
        await api.post('/club', payload)
        notify('success', 'Club created successfully')
      }
      resetClubForm()
      await fetchClubs()
    } catch (err) {
      notify('error', err.response?.data?.message || 'Failed to save club')
    } finally {
      setSavingClub(false)
    }
  }

  const handleDeleteClub = async (club) => {
    try {
      await api.delete(`/club/${club._id}`)
      if (editingClubId === club._id) resetClubForm()
      notify('success', `${club.name} deleted`)
      await fetchClubs()
    } catch (err) {
      notify('error', err.response?.data?.message || 'Failed to delete club')
    }
  }

  // Resources & Timetable Handlers
  const handleSaveResource = async (e) => {
    e.preventDefault()
    try {
      await api.post('/material/semester-resource', resForm)
      notify('success', 'Semester study material Drive link saved!')
      setResForm((prev) => ({ ...prev, driveLink: '' }))
      fetchResources()
    } catch (err) {
      notify('error', err.response?.data?.message || 'Failed to save Drive link')
    }
  }

  const handleAddSlot = () => {
    if (!newSlot.subjectName || !newSlot.room) {
      return notify('error', 'Subject name and room are required')
    }
    setSlots((prev) => [...prev, newSlot])
    setNewSlot((prev) => ({ ...prev, subjectName: '', room: '', faculty: '' }))
  }

  const handleSaveTimetable = async () => {
    const remainingIds = new Set(slots.filter((slot) => slot._id).map((slot) => slot._id))
    const removedSlots = originalSlots.filter((slot) => !remainingIds.has(slot._id))
    const addedSlots = slots.filter((slot) => !slot._id)
    const year = Math.ceil(Number(ttFilter.semester) / 2)

    try {
      for (const slot of removedSlots) {
        await api.delete(`/timetable/${slot._id}`)
      }
      for (const slot of addedSlots) {
        await api.post('/timetable', {
          branch: ttFilter.branch,
          year,
          ...(ttFilter.course === 'B.Tech' ? { section: ttFilter.section } : {}),
          day: slot.dayOfWeek,
          subject: slot.subjectName,
          faculty: slot.faculty,
          room: slot.room,
          startTime: slot.startTime,
          endTime: slot.endTime,
        })
      }
      notify('success', 'Timetable published successfully')
      await loadTimetable()
    } catch (err) {
      notify('error', err.response?.data?.message || 'Failed to publish timetable')
      await loadTimetable()
    }
  }

  return (
    <div className="space-y-6 pb-8">
      {feedback.text && (
        <div
          className={`rounded-md border p-3 text-sm ${
            feedback.type === 'error'
              ? 'border-destructive text-destructive'
              : 'border-green-600 text-green-700'
          }`}
          role="status"
        >
          {feedback.text}
        </div>
      )}

      {/* MODULE 1: STUDENTS */}
      {activeTab === 'users' && (
        <Card>
          <CardHeader>
            <CardTitle>Student Directory</CardTitle>
            <CardDescription>Search registered students across programs and semesters.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {usersError && (
              <p
                className="rounded-md border border-destructive/50 p-3 text-sm text-destructive"
                role="alert"
              >
                {usersError}
              </p>
            )}
            <div className="flex gap-2">
              <Input
                placeholder="Search by name, registration number, or email..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
              />
              <Button onClick={() => fetchUsers(userSearch)}>Search</Button>
            </div>

            <div className="overflow-x-auto border rounded-md">
              <table className="w-full text-sm text-left">
                <thead className="bg-muted text-muted-foreground">
                  <tr>
                    <th className="p-3">Student</th>
                    <th className="p-3">Program</th>
                    <th className="p-3">Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {users.map((u) => (
                    <tr key={u._id}>
                      <td className="p-3">
                        <div className="font-medium">{u.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {u.regNo} • {u.email}
                        </div>
                      </td>
                      <td className="p-3">
                        {u.course} ({u.branch}) • Sem {u.semester}
                        {u.section ? ` • Sec ${u.section}` : ''}
                      </td>
                      <td className="p-3">
                        <Badge variant="outline">{u.role}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* MODULE 2: CAMPUS CLUBS */}
      {activeTab === 'clubs' && (
        <div className="space-y-6">
          <Card ref={clubFormRef}>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <CardTitle>{editingClubId ? 'Edit Club' : 'Add New Club'}</CardTitle>
                  <CardDescription>
                    Manage club details, contacts, cover image, and photo gallery.
                  </CardDescription>
                </div>
                {editingClubId && (
                  <Button type="button" variant="outline" size="sm" onClick={resetClubForm}>
                    <X className="h-4 w-4 mr-1" />
                    Cancel Edit
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveClub} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="space-y-1">
                    <Label>Club Name</Label>
                    <Input
                      placeholder="e.g., Robotics Club / Computer Coding Club"
                      value={clubForm.name}
                      onChange={(e) => setClubForm({ ...clubForm, name: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <Label>Category</Label>
                    <select
                      className={selectClass}
                      value={clubForm.category}
                      onChange={(e) => setClubForm({ ...clubForm, category: e.target.value })}
                    >
                      {CLUB_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <Label>Contact Email</Label>
                    <Input
                      type="email"
                      placeholder="club@mnnit.ac.in"
                      value={clubForm.contactEmail}
                      onChange={(e) =>
                        setClubForm({ ...clubForm, contactEmail: e.target.value })
                      }
                    />
                  </div>

                  <div className="space-y-1">
                    <Label>Contact Phone</Label>
                    <Input
                      placeholder="+91 9876543210"
                      value={clubForm.contactPhone}
                      onChange={(e) =>
                        setClubForm({ ...clubForm, contactPhone: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <Label>Location / Venue</Label>
                    <Input
                      placeholder="e.g., SAC Room 102"
                      value={clubForm.location}
                      onChange={(e) => setClubForm({ ...clubForm, location: e.target.value })}
                    />
                  </div>

                  <div className="space-y-1">
                    <Label>Instagram / Website Link</Label>
                    <Input
                      placeholder="https://..."
                      value={clubForm.socialLink}
                      onChange={(e) => setClubForm({ ...clubForm, socialLink: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <Label>Description</Label>
                    <textarea
                      rows={3}
                      placeholder="Short overview for students..."
                      value={clubForm.description}
                      onChange={(e) => setClubForm({ ...clubForm, description: e.target.value })}
                      className={selectClass}
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <Label>Achievements</Label>
                    <textarea
                      rows={3}
                      placeholder="Notable wins, fests, or milestones..."
                      value={clubForm.achievements}
                      onChange={(e) => setClubForm({ ...clubForm, achievements: e.target.value })}
                      className={selectClass}
                    />
                  </div>
                </div>

                {/* Cover & Gallery Uploads */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-3 border-t">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label>Cover Photo</Label>
                      <Button type="button" variant="outline" size="sm" asChild>
                        <label className="cursor-pointer">
                          <ImagePlus className="h-4 w-4 mr-1.5" />
                          <span>Upload</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleCoverUpload}
                            className="hidden"
                          />
                        </label>
                      </Button>
                    </div>
                    <Input
                      placeholder="Or paste cover image URL..."
                      value={clubForm.coverImage}
                      onChange={(e) => setClubForm({ ...clubForm, coverImage: e.target.value })}
                    />
                    {clubForm.coverImage && (
                      <div className="relative aspect-video max-h-44 w-full rounded-md overflow-hidden border bg-muted">
                        <img
                          src={clubForm.coverImage}
                          alt="Cover preview"
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => setClubForm((p) => ({ ...p, coverImage: '' }))}
                          className="absolute top-2 right-2 p-1 rounded-full bg-black/70 text-white"
                          aria-label="Remove cover image"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label>Gallery Photos ({clubForm.gallery.length}/10)</Label>
                      <Button type="button" variant="outline" size="sm" asChild>
                        <label className="cursor-pointer">
                          <Images className="h-4 w-4 mr-1.5" />
                          <span>Add Photos</span>
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={handleGalleryUpload}
                            className="hidden"
                          />
                        </label>
                      </Button>
                    </div>
                    <div className="flex gap-2">
                      <Input
                        placeholder="Or paste photo URL..."
                        value={galleryUrlInput}
                        onChange={(e) => setGalleryUrlInput(e.target.value)}
                      />
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={handleAddGalleryUrl}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>

                    {clubForm.gallery.length > 0 && (
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 pt-1">
                        {clubForm.gallery.map((photo, idx) => (
                          <div
                            key={idx}
                            className="relative aspect-video rounded overflow-hidden border bg-muted"
                          >
                            <img src={photo} alt="" className="h-full w-full object-cover" />
                            <div className="absolute inset-x-0 bottom-0 flex justify-between px-1.5 py-1 bg-black/65 text-white">
                              <button
                                type="button"
                                onClick={() => setClubForm((p) => ({ ...p, coverImage: photo }))}
                                title="Set as cover photo"
                              >
                                <Star className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setClubForm((p) => ({
                                    ...p,
                                    gallery: p.gallery.filter((_, i) => i !== idx),
                                  }))
                                }
                                title="Remove photo"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  <Button type="submit" disabled={savingClub}>
                    {savingClub && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    {editingClubId ? 'Save Changes' : 'Create Club'}
                  </Button>
                  {editingClubId && (
                    <Button type="button" variant="outline" onClick={resetClubForm}>
                      Cancel
                    </Button>
                  )}
                </div>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Registered Campus Clubs ({clubs.length})</CardTitle>
              <CardDescription>
                Click Edit on any club to update its details or upload gallery photos.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {clubs.length === 0 ? (
                <p className="text-sm text-muted-foreground">No clubs registered yet.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {clubs.map((club) => {
                    const photoCount = new Set(
                      [club.coverImage, ...(club.gallery || [])].filter(Boolean)
                    ).size
                    
                    return (
                      <div
                        key={club._id}
                        className="p-4 border rounded-lg flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                      >
                        <div className="flex gap-3 min-w-0">
                          <div className="min-w-0">
                            <div className="font-semibold flex flex-wrap items-center gap-2">
                              <span>{club.name}</span>
                              <span className="text-xs px-2 py-0.5 rounded bg-primary/10 text-primary">
                                {club.domain || club.category}
                              </span>
                            </div>
                            
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => handleEditClub(club)}
                          >
                            <Pencil className="h-3.5 w-3.5 mr-1" />
                            Edit
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDeleteClub(club)}
                          >
                            <Trash2 className="h-3.5 w-3.5 mr-1" />
                            Delete
                          </Button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* MODULE 3: STUDY RESOURCES */}
      {activeTab === 'resources' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Set Semester Drive Link</CardTitle>
              <CardDescription>One master Google Drive folder per semester.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveResource} className="space-y-4">
                <div className="space-y-1">
                  <Label>Course</Label>
                  <select
                    className={selectClass}
                    value={resForm.course}
                    onChange={(e) => {
                      const c = e.target.value
                      const firstBranch = ACADEMIC_OPTIONS[c].branches[0].value
                      setResForm({ ...resForm, course: c, branch: firstBranch, semester: '1' })
                    }}
                  >
                    {Object.keys(ACADEMIC_OPTIONS).map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <Label>Branch</Label>
                  <select
                    className={selectClass}
                    value={resForm.branch}
                    onChange={(e) => setResForm({ ...resForm, branch: e.target.value })}
                  >
                    {ACADEMIC_OPTIONS[resForm.course]?.branches.map((b) => (
                      <option key={b.value} value={b.value}>
                        {b.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <Label>Semester</Label>
                  <select
                    className={selectClass}
                    value={resForm.semester}
                    onChange={(e) => setResForm({ ...resForm, semester: e.target.value })}
                  >
                    {ACADEMIC_OPTIONS[resForm.course]?.semesters.map((s) => (
                      <option key={s} value={s}>
                        Semester {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <Label>Google Drive Folder URL</Label>
                  <Input
                    type="url"
                    placeholder="https://drive.google.com/drive/folders/..."
                    value={resForm.driveLink}
                    onChange={(e) => setResForm({ ...resForm, driveLink: e.target.value })}
                    required
                  />
                </div>

                <Button type="submit" className="w-full">
                  Save Drive Link
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Active Semester Folders</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {resources.map((res) => (
                <div
                  key={res._id}
                  className="p-4 border rounded-lg flex justify-between items-center"
                >
                  <div>
                    <div className="font-semibold">
                      {res.course} • {res.branch} • Semester {res.semester}
                    </div>
                    <div className="text-xs text-muted-foreground">{res.description}</div>
                  </div>
                  <a
                    href={res.driveLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
                  >
                    Open Drive <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {/* MODULE 4: TIMETABLE BUILDER */}
      {activeTab === 'timetable' && (
        <Card>
          <CardHeader>
            <CardTitle>Weekly Class Timetable Builder</CardTitle>
            <CardDescription>
              Select a batch to view or update its weekly class schedule.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <Label>Course</Label>
                <select
                  className={selectClass}
                  value={ttFilter.course}
                  onChange={(e) => {
                    const c = e.target.value
                    setTtFilter({
                      course: c,
                      branch: ACADEMIC_OPTIONS[c].branches[0].value,
                      semester: '1',
                      section: 'A',
                    })
                  }}
                >
                  {Object.keys(ACADEMIC_OPTIONS).map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label>Branch</Label>
                <select
                  className={selectClass}
                  value={ttFilter.branch}
                  onChange={(e) => setTtFilter({ ...ttFilter, branch: e.target.value })}
                >
                  {ACADEMIC_OPTIONS[ttFilter.course]?.branches.map((b) => (
                    <option key={b.value} value={b.value}>
                      {b.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label>Semester</Label>
                <select
                  className={selectClass}
                  value={ttFilter.semester}
                  onChange={(e) => setTtFilter({ ...ttFilter, semester: e.target.value })}
                >
                  {ACADEMIC_OPTIONS[ttFilter.course]?.semesters.map((s) => (
                    <option key={s} value={s}>
                      Semester {s}
                    </option>
                  ))}
                </select>
              </div>

              {ttFilter.course === 'B.Tech' && (
                <div>
                  <Label>Section</Label>
                  <select
                    className={selectClass}
                    value={ttFilter.section}
                    onChange={(e) => setTtFilter({ ...ttFilter, section: e.target.value })}
                  >
                    {SECTIONS.map((sec) => (
                      <option key={sec} value={sec}>
                        Section {sec}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 p-4 bg-muted/50 rounded-lg items-end">
              <div>
                <Label className="text-xs">Day</Label>
                <select
                  className={selectClass}
                  value={newSlot.dayOfWeek}
                  onChange={(e) => setNewSlot({ ...newSlot, dayOfWeek: e.target.value })}
                >
                  {DAYS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label className="text-xs">Start</Label>
                <Input
                  type="time"
                  value={newSlot.startTime}
                  onChange={(e) => setNewSlot({ ...newSlot, startTime: e.target.value })}
                />
              </div>
              <div>
                <Label className="text-xs">End</Label>
                <Input
                  type="time"
                  value={newSlot.endTime}
                  onChange={(e) => setNewSlot({ ...newSlot, endTime: e.target.value })}
                />
              </div>
              <div>
                <Label className="text-xs">Subject</Label>
                <Input
                  placeholder="e.g., Data Structures"
                  value={newSlot.subjectName}
                  onChange={(e) => setNewSlot({ ...newSlot, subjectName: e.target.value })}
                />
              </div>
              <div>
                <Label className="text-xs">Room</Label>
                <Input
                  placeholder="e.g., LH-1"
                  value={newSlot.room}
                  onChange={(e) => setNewSlot({ ...newSlot, room: e.target.value })}
                />
              </div>
              <Button type="button" onClick={handleAddSlot} className="gap-1">
                <Plus className="h-4 w-4" /> Add Slot
              </Button>
            </div>

            <div className="space-y-2">
              {slots.map((slot, idx) => (
                <div
                  key={idx}
                  className="flex justify-between items-center p-3 border rounded-md"
                >
                  <div className="text-sm">
                    <span className="font-semibold">{slot.dayOfWeek || slot.day}</span> (
                    {slot.startTime} – {slot.endTime}) •{' '}
                    <span className="font-medium text-primary">
                      {slot.subjectName || slot.subject}
                    </span>{' '}
                    • Room {slot.room}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSlots(slots.filter((_, i) => i !== idx))}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>

            <Button onClick={handleSaveTimetable} className="w-full sm:w-auto">
              Publish Timetable
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
