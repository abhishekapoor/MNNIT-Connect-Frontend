import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Upload, X, FileText, ExternalLink, Trash2, Search, AlertCircle } from 'lucide-react'
import api, { resolveAssetUrl } from '@/services/api'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/hooks/use-toast'

const MATERIAL_TYPES = ['NOTES', 'PPT', 'PYQ', 'LINK']
const BRANCHES = ['ALL', 'CSE', 'ECE', 'MECH', 'EE', 'CIVIL', 'IT', 'CHE']

export default function Resources() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [resources, setResources] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [typeFilter, setTypeFilter] = useState('ALL')
  const [branchFilter, setBranchFilter] = useState('ALL')
  const [searchTerm, setSearchTerm] = useState('')
  const [uploadMode, setUploadMode] = useState('file')
  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    type: 'NOTES',
    branch: user?.branch || 'CSE',
    semester: '1',
    fileUrl: '',
    file: null
  })

  const currentUserId = user?.id || user?._id

  useEffect(() => {
    fetchMaterials()
  }, [])

  const fetchMaterials = async () => {
    try {
      setLoading(true)
      setError('')
      const res = await api.get('/material')
      setResources(res.data.materials || [])
    } catch (err) {
      console.error('Error fetching materials:', err)
      setError('Failed to load study materials')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value, files } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: files ? files[0] : value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.title.trim() || !formData.subject.trim()) {
      toast({ title: 'Missing fields', description: 'Title and subject are required.', variant: 'destructive' })
      return
    }
    if (uploadMode === 'file' && !formData.file) {
      toast({ title: 'File required', description: 'Please select a file to upload or switch to Link mode.', variant: 'destructive' })
      return
    }
    if (uploadMode === 'link' && !formData.fileUrl.trim()) {
      toast({ title: 'URL required', description: 'Please enter a valid resource URL.', variant: 'destructive' })
      return
    }

    try {
      setSubmitting(true)
      if (uploadMode === 'file') {
        const body = new FormData()
        body.append('title', formData.title.trim())
        body.append('subject', formData.subject.trim())
        body.append('type', formData.type)
        body.append('branch', formData.branch)
        body.append('semester', formData.semester)
        body.append('file', formData.file)
        await api.post('/material', body)
      } else {
        await api.post('/material', {
          title: formData.title.trim(),
          subject: formData.subject.trim(),
          type: formData.type,
          branch: formData.branch,
          semester: Number(formData.semester),
          fileUrl: formData.fileUrl.trim()
        })
      }

      toast({ title: 'Resource added', description: 'Study material published successfully.' })
      setFormData({
        title: '',
        subject: '',
        type: 'NOTES',
        branch: user?.branch || 'CSE',
        semester: '1',
        fileUrl: '',
        file: null
      })
      setShowForm(false)
      await fetchMaterials()
    } catch (err) {
      console.error('Error uploading material:', err)
      toast({
        title: 'Upload failed',
        description: err.response?.data?.message || err.message,
        variant: 'destructive'
      })
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id) => {
    try {
      await api.delete(`/material/${id}`)
      toast({ title: 'Deleted', description: 'Study material removed.' })
      await fetchMaterials()
    } catch (err) {
      toast({
        title: 'Delete failed',
        description: err.response?.data?.message || err.message,
        variant: 'destructive'
      })
    }
  }

  const filteredResources = resources.filter((item) => {
    const matchesType = typeFilter === 'ALL' || item.type === typeFilter
    const matchesBranch = branchFilter === 'ALL' || item.branch === branchFilter || item.branch === 'ALL'
    const q = searchTerm.trim().toLowerCase()
    const matchesSearch = !q ||
      item.title?.toLowerCase().includes(q) ||
      item.subject?.toLowerCase().includes(q)
    return matchesType && matchesBranch && matchesSearch
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Resources</h1>
          <p className="text-muted-foreground mt-2">Access study materials, notes, PYQs, and course links</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2">
          <Upload className="h-4 w-4" />
          Add Resource
        </Button>
      </div>

      {showForm && (
        <Card className="border-primary">
          <CardHeader>
            <CardTitle className="flex justify-between items-center">
              <span>Upload New Resource</span>
              <button type="button" onClick={() => setShowForm(false)}>
                <X className="h-5 w-5" />
              </button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Resource Title *</Label>
                  <Input
                    id="title"
                    name="title"
                    placeholder="e.g., DSA Trees & Graphs Notes"
                    value={formData.title}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="subject">Subject *</Label>
                  <Input
                    id="subject"
                    name="subject"
                    placeholder="e.g., Data Structures"
                    value={formData.subject}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="type">Type *</Label>
                  <select
                    id="type"
                    name="type"
                    value={formData.type}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground"
                  >
                    {MATERIAL_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="branch">Branch</Label>
                    <select
                      id="branch"
                      name="branch"
                      value={formData.branch}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground"
                    >
                      {BRANCHES.map((b) => (
                        <option key={b} value={b}>{b}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="semester">Semester</Label>
                    <select
                      id="semester"
                      name="semester"
                      value={formData.semester}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                        <option key={s} value={String(s)}>Sem {s}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={uploadMode === 'file' ? 'default' : 'outline'}
                  onClick={() => setUploadMode('file')}
                >
                  Upload File
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={uploadMode === 'link' ? 'default' : 'outline'}
                  onClick={() => setUploadMode('link')}
                >
                  External Link
                </Button>
              </div>

              {uploadMode === 'file' ? (
                <div className="space-y-2">
                  <Label htmlFor="file">File (PDF, PPT, DOC, etc.) *</Label>
                  <Input
                    id="file"
                    name="file"
                    type="file"
                    onChange={handleInputChange}
                    required
                  />
                  {formData.file && (
                    <p className="text-sm text-muted-foreground">Selected: {formData.file.name}</p>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  <Label htmlFor="fileUrl">Resource URL *</Label>
                  <Input
                    id="fileUrl"
                    name="fileUrl"
                    type="url"
                    placeholder="https://..."
                    value={formData.fileUrl}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              )}

              <div className="flex gap-2">
                <Button type="submit" disabled={submitting}>
                  {submitting ? 'Uploading...' : 'Publish Resource'}
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {['ALL', ...MATERIAL_TYPES].map((t) => (
            <Button
              key={t}
              size="sm"
              variant={typeFilter === t ? 'default' : 'outline'}
              onClick={() => setTypeFilter(t)}
            >
              {t === 'ALL' ? 'All Types' : t}
            </Button>
          ))}
        </div>
        <div className="flex gap-3">
          <select
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
            className="px-3 py-2 border border-input rounded-lg bg-background text-sm"
          >
            {BRANCHES.map((b) => (
              <option key={b} value={b}>{b === 'ALL' ? 'All Branches' : b}</option>
            ))}
          </select>
          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
            <Input
              placeholder="Search title or subject..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-600" />
          <p className="text-red-800">{error}</p>
        </div>
      )}

      {loading ? (
        <p className="text-muted-foreground">Loading resources...</p>
      ) : filteredResources.length === 0 ? (
        <p className="text-muted-foreground">No study materials found.</p>
      ) : (
        <div className="space-y-4">
          {filteredResources.map((resource) => {
            const uploaderId = resource.uploadedBy?._id || resource.uploadedBy
            const canDelete = currentUserId && (uploaderId === currentUserId || user?.role === 'ADMIN')
            const href = resolveAssetUrl(resource.fileUrl)
            return (
              <Card key={resource._id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-primary shrink-0" />
                        <CardTitle className="text-lg">{resource.title}</CardTitle>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {resource.subject} • {resource.branch} • Semester {resource.semester}
                      </p>
                    </div>
                    <Badge variant="outline">{resource.type}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-sm text-muted-foreground">
                      Uploaded {new Date(resource.createdAt).toLocaleDateString()}
                      {resource.uploadedBy?.name ? ` by ${resource.uploadedBy.name}` : ''}
                    </p>
                    <div className="flex items-center gap-2">
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                      >
                        Open / Download
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      {canDelete && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-red-600 hover:text-red-700"
                          onClick={() => handleDelete(resource._id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
