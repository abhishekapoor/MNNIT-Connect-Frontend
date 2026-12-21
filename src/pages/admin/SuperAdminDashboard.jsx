import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Users, ShieldCheck, FolderKanban, CalendarClock, Plus, Trash2, ExternalLink } from 'lucide-react'
import { ACADEMIC_OPTIONS, SECTIONS, DAYS, CLUB_CATEGORIES } from '@/constants/academics'
import api from '@/services/api'

const selectClass =
  'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'

export default function SuperAdminDashboard() {
  const [activeTab, setActiveTab] = useState('users')
  const [feedback, setFeedback] = useState({ type: '', text: '' })

  // Data States
  const [users, setUsers] = useState([])
  const [userSearch, setUserSearch] = useState('')
  const [clubs, setClubs] = useState([])
  const [resources, setResources] = useState([])

  // Club Form State
  const [clubForm, setClubForm] = useState({
    name: '',
    category: 'TECHNICAL',
    description: '',
    socialLink: '',
  })

  // Semester Drive Link Form State
  const [resForm, setResForm] = useState({
    course: 'B.Tech',
    branch: 'CSE',
    semester: '1',
    driveLink: '',
    description: 'Complete Semester Notes, PYQs & Syllabus',
  })

  // Timetable Builder State
  const [ttFilter, setTtFilter] = useState({
    course: 'B.Tech',
    branch: 'CSE',
    semester: '1',
    section: 'A',
  })
  const [slots, setSlots] = useState([])
  const [newSlot, setNewSlot] = useState({
    dayOfWeek: 'MONDAY',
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
    } catch (err) {
      console.error(err)
    }
  }

  const fetchClubs = async () => {
    try {
      const { data } = await api.get('/admin/clubs')
      setClubs(data.clubs || [])
    } catch (err) {
      console.error(err)
    }
  }

  const fetchResources = async () => {
    try {
      const { data } = await api.get('/admin/semester-resources')
      setResources(data.resources || [])
    } catch (err) {
      console.error(err)
    }
  }

  const loadTimetable = async () => {
    try {
      const params = new URLSearchParams({
        ...ttFilter,
        section: ttFilter.course === 'B.Tech' ? ttFilter.section : 'A',
      })
      const { data } = await api.get(`/admin/timetable?${params}`)
      setSlots(data.timetable?.slots || [])
    } catch (err) {
      console.error(err)
    }
  }

  useEffect(() => {
    if (activeTab === 'timetable') loadTimetable()
  }, [activeTab, ttFilter])

  // Handlers
  const handleRoleChange = async (userId, role, clubId = null) => {
    try {
      await api.patch(`/admin/users/${userId}/role`, { role, clubId })
      notify('success', `User role updated to ${role}`)
      fetchUsers(userSearch)
      fetchClubs()
    } catch (err) {
      notify('error', err.response?.data?.message || 'Failed to update role')
    }
  }

  const handleCreateClub = async (e) => {
    e.preventDefault()
    try {
      await api.post('/admin/clubs', clubForm)
      notify('success', 'Club created successfully')
      setClubForm({ name: '', category: 'TECHNICAL', description: '', socialLink: '' })
      fetchClubs()
    } catch (err) {
      notify('error', err.response?.data?.message || 'Failed to create club')
    }
  }

  const handleSaveResource = async (e) => {
    e.preventDefault()
    try {
      await api.post('/admin/semester-resource', resForm)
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
    try {
      await api.post('/admin/timetable', {
        ...ttFilter,
        section: ttFilter.course === 'B.Tech' ? ttFilter.section : 'A',
        slots,
      })
      notify('success', 'Timetable published for students!')
    } catch (err) {
      notify('error', err.response?.data?.message || 'Failed to save timetable')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Super Admin Control Panel</h1>
          <p className="text-muted-foreground">
            Manage roles, campus clubs, semester Drive folders, and class timetables.
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b pb-3">
          {[
            { id: 'users', label: 'Users & Club Admins', icon: Users },
            { id: 'clubs', label: 'Campus Clubs', icon: ShieldCheck },
            { id: 'resources', label: 'Semester Drive Links', icon: FolderKanban },
            { id: 'timetable', label: 'Timetable Builder', icon: CalendarClock },
          ].map((tab) => {
            const Icon = tab.icon
            return (
              <Button
                key={tab.id}
                variant={activeTab === tab.id ? 'default' : 'outline'}
                onClick={() => setActiveTab(tab.id)}
                className="gap-2"
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </Button>
            )
          })}
        </div>

        {feedback.text && (
          <Alert variant={feedback.type === 'error' ? 'destructive' : 'default'}>
            <AlertDescription>{feedback.text}</AlertDescription>
          </Alert>
        )}

        {/* TAB 1: USERS & ROLES */}
        {activeTab === 'users' && (
          <Card>
            <CardHeader>
              <CardTitle>Student Directory & Role Assignment</CardTitle>
              <CardDescription>Promote students to Club Admin or Super Admin.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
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
                      <th className="p-3">Current Role</th>
                      <th className="p-3">Assign Club (for Club Admin)</th>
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
                        </td>
                        <td className="p-3">
                          <select
                            className={selectClass}
                            value={u.role}
                            onChange={(e) => {
                              const nextRole = e.target.value
                              if (nextRole !== 'CLUB_ADMIN') handleRoleChange(u._id, nextRole)
                              else if (clubs[0]) handleRoleChange(u._id, 'CLUB_ADMIN', clubs[0]._id)
                              else notify('error', 'Create a club first before assigning CLUB_ADMIN')
                            }}
                          >
                            <option value="STUDENT">STUDENT</option>
                            <option value="CLUB_ADMIN">CLUB_ADMIN</option>
                            <option value="ADMIN">ADMIN</option>
                          </select>
                        </td>
                        <td className="p-3">
                          {u.role === 'CLUB_ADMIN' ? (
                            <select
                              className={selectClass}
                              value={u.managedClub?._id || ''}
                              onChange={(e) => handleRoleChange(u._id, 'CLUB_ADMIN', e.target.value)}
                            >
                              <option value="">Select Club</option>
                              {clubs.map((c) => (
                                <option key={c._id} value={c._id}>
                                  {c.name}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* TAB 2: CAMPUS CLUBS */}
        {activeTab === 'clubs' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Add New Club</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateClub} className="space-y-4">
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
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <Label>Description</Label>
                    <Input
                      placeholder="Short overview for freshers..."
                      value={clubForm.description}
                      onChange={(e) => setClubForm({ ...clubForm, description: e.target.value })}
                      required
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
                  <Button type="submit" className="w-full">Create Club</Button>
                </form>
              </CardContent>
            </Card>

            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Registered Campus Clubs ({clubs.length})</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {clubs.map((club) => (
                  <div key={club._id} className="p-4 border rounded-lg flex justify-between items-center">
                    <div>
                      <div className="font-semibold">
                        {club.name}{' '}
                        <span className="text-xs px-2 py-0.5 rounded bg-primary/10 text-primary ml-2">
                          {club.category}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">{club.description}</p>
                      <p className="text-xs mt-1">
                        Club Admin: <strong>{club.clubAdmin?.name || 'Unassigned'}</strong>
                      </p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        )}

        {/* TAB 3: SEMESTER STUDY MATERIAL DRIVE LINKS */}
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
                        <option key={c} value={c}>{c}</option>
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
                        <option key={b.value} value={b.value}>{b.label}</option>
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
                        <option key={s} value={s}>Semester {s}</option>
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

                  <Button type="submit" className="w-full">Save Drive Link</Button>
                </form>
              </CardContent>
            </Card>

            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Active Semester Folders</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {resources.map((res) => (
                  <div key={res._id} className="p-4 border rounded-lg flex justify-between items-center">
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

        {/* TAB 4: TIMETABLE BUILDER */}
        {activeTab === 'timetable' && (
          <Card>
            <CardHeader>
              <CardTitle>Weekly Class Timetable Builder</CardTitle>
              <CardDescription>Select a batch to view or update its weekly class schedule.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Batch Selector */}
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
                      <option key={c} value={c}>{c}</option>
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
                      <option key={b.value} value={b.value}>{b.label}</option>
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
                      <option key={s} value={s}>Semester {s}</option>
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
                        <option key={sec} value={sec}>Section {sec}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* Add Slot Row */}
              <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 p-4 bg-muted/50 rounded-lg items-end">
                <div>
                  <Label className="text-xs">Day</Label>
                  <select
                    className={selectClass}
                    value={newSlot.dayOfWeek}
                    onChange={(e) => setNewSlot({ ...newSlot, dayOfWeek: e.target.value })}
                  >
                    {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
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

              {/* Current Slots List */}
              <div className="space-y-2">
                {slots.map((slot, idx) => (
                  <div key={idx} className="flex justify-between items-center p-3 border rounded-md">
                    <div className="text-sm">
                      <span className="font-semibold">{slot.dayOfWeek}</span> ({slot.startTime} – {slot.endTime}) •{' '}
                      <span className="font-medium text-primary">{slot.subjectName}</span> • Room {slot.room}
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
    </div>
  )
}
