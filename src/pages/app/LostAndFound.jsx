import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AlertCircle, Loader, Upload, CheckCircle, Trash2, Phone, Mail } from 'lucide-react'
import api from '@/services/api'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/hooks/use-toast'

export default function LostAndFound() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [tab, setTab] = useState('found')
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [revealedContactId, setRevealedContactId] = useState(null)
  const [formData, setFormData] = useState({
    item: '',
    description: '',
    location: '',
    contact: user?.email || '',
    status: 'LOST',
    imageUrl: null
  })
  const [imagePreview, setImagePreview] = useState(null)

  const currentUserId = user?.id || user?._id

  useEffect(() => {
    if (tab !== 'report') {
      fetchItems()
    }
  }, [tab])

  const fetchItems = async () => {
    try {
      setLoading(true)
      setError('')
      const statusMap = {
        found: 'FOUND',
        lost: 'LOST',
        claimed: 'CLAIMED'
      }
      const status = statusMap[tab] || 'FOUND'
      const res = await api.get(`/lostfound?status=${status}`)
      setItems(res.data.items || [])
    } catch (err) {
      console.error('Error fetching items:', err)
      setError('Failed to load items')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result)
        setFormData((prev) => ({ ...prev, imageUrl: reader.result }))
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      setLoading(true)
      setError('')

      const res = await api.post('/lostfound', formData)
      if (res.data.success) {
        toast({ title: 'Item posted', description: 'Your Lost & Found listing is now live.' })
        const targetTab = formData.status === 'FOUND' ? 'found' : 'lost'
        setFormData({
          item: '',
          description: '',
          location: '',
          contact: user?.email || '',
          status: 'LOST',
          imageUrl: null
        })
        setImagePreview(null)
        setTab(targetTab)
      } else {
        setError('Failed to post item: ' + (res.data.message || 'Unknown error'))
      }
    } catch (err) {
      console.error('Error posting item:', err)
      setError('Failed to post item: ' + (err.response?.data?.message || err.message))
    } finally {
      setLoading(false)
    }
  }

  const handleMarkClaimed = async (id) => {
    try {
      await api.post(`/lostfound/${id}/claimed`)
      toast({ title: 'Marked as claimed', description: 'Item status updated to CLAIMED.' })
      await fetchItems()
    } catch (err) {
      toast({
        title: 'Action failed',
        description: err.response?.data?.message || err.message,
        variant: 'destructive'
      })
    }
  }

  const handleDelete = async (id) => {
    try {
      await api.delete(`/lostfound/${id}`)
      toast({ title: 'Deleted', description: 'Listing removed.' })
      await fetchItems()
    } catch (err) {
      toast({
        title: 'Delete failed',
        description: err.response?.data?.message || err.message,
        variant: 'destructive'
      })
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Lost & Found</h1>
        <p className="text-muted-foreground mt-2">Report or find lost and found items on campus</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button
          variant={tab === 'found' ? 'default' : 'outline'}
          onClick={() => setTab('found')}
        >
          Found Items
        </Button>
        <Button
          variant={tab === 'lost' ? 'default' : 'outline'}
          onClick={() => setTab('lost')}
        >
          Lost Items
        </Button>
        <Button
          variant={tab === 'claimed' ? 'default' : 'outline'}
          onClick={() => setTab('claimed')}
        >
          Claimed
        </Button>
        <Button
          variant={tab === 'report' ? 'default' : 'outline'}
          onClick={() => setTab('report')}
        >
          + Report Item
        </Button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-600" />
          <p className="text-red-800">{error}</p>
        </div>
      )}

      {tab !== 'report' && (
        <>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : items.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {items.map((item) => {
                const ownerId = item.postedBy?._id || item.postedBy
                const canManage = currentUserId && (ownerId === currentUserId || user?.role === 'ADMIN')
                const isContactShown = revealedContactId === item._id
                const isEmailContact = item.contact?.includes('@')
                return (
                  <Card key={item._id} className="hover:shadow-lg transition-shadow overflow-hidden flex flex-col justify-between">
                    <div>
                      {item.imageUrl && (
                        <div className="w-full h-48 overflow-hidden bg-gray-100">
                          <img src={item.imageUrl} alt={item.item} className="w-full h-full object-cover" />
                        </div>
                      )}
                      <CardHeader>
                        <div className="flex items-start justify-between gap-2">
                          <CardTitle className="capitalize">{item.item}</CardTitle>
                          <Badge variant={item.status === 'CLAIMED' ? 'secondary' : 'outline'}>
                            {item.status}
                          </Badge>
                        </div>
                        <CardDescription>{item.description || 'No description'}</CardDescription>
                      </CardHeader>
                    </div>
                    <CardContent className="space-y-3">
                      <div className="text-sm space-y-1.5">
                        <p><span className="font-medium">Location:</span> {item.location}</p>
                        <p><span className="font-medium">Posted:</span> {new Date(item.createdAt).toLocaleDateString()}</p>
                        {item.postedBy && (
                          <p><span className="font-medium">Posted By:</span> {item.postedBy.name}</p>
                        )}
                      </div>

                      {isContactShown && (
                        <div className="p-2.5 bg-muted rounded-md text-sm flex items-center justify-between gap-2">
                          <span className="truncate font-medium">{item.contact}</span>
                          {item.contact && (
                            <a
                              href={isEmailContact ? `mailto:${item.contact}` : `tel:${item.contact}`}
                              className="text-primary hover:underline flex items-center gap-1 shrink-0"
                            >
                              {isEmailContact ? <Mail className="w-3.5 h-3.5" /> : <Phone className="w-3.5 h-3.5" />}
                              Reach out
                            </a>
                          )}
                        </div>
                      )}

                      <div className="flex gap-2">
                        <Button
                          className="flex-1"
                          size="sm"
                          variant="outline"
                          onClick={() => setRevealedContactId(isContactShown ? null : item._id)}
                        >
                          {isContactShown ? 'Hide Contact' : 'Contact Poster'}
                        </Button>
                        {canManage && item.status !== 'CLAIMED' && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-green-600"
                            title="Mark as Claimed"
                            onClick={() => handleMarkClaimed(item._id)}
                          >
                            <CheckCircle className="w-4 h-4" />
                          </Button>
                        )}
                        {canManage && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-red-600"
                            title="Delete Listing"
                            onClick={() => handleDelete(item._id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">No {tab} items yet</p>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {tab === 'report' && (
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>Report Lost or Found Item</CardTitle>
            <CardDescription>Help the campus community reunite items with their owners</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="status">Report Type *</Label>
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-input rounded-md bg-background text-sm"
                >
                  <option value="LOST">Lost (I lost this item)</option>
                  <option value="FOUND">Found (I found this item)</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="item">Item Name *</Label>
                <Input
                  id="item"
                  name="item"
                  placeholder="e.g., Blue Water Bottle"
                  value={formData.item}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <textarea
                  id="description"
                  name="description"
                  placeholder="Describe color, brand, identifying marks..."
                  value={formData.description}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-input rounded-md bg-background text-sm"
                  rows={4}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Location *</Label>
                <Input
                  id="location"
                  name="location"
                  placeholder="Where was it lost or found?"
                  value={formData.location}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact">Contact Information *</Label>
                <Input
                  id="contact"
                  name="contact"
                  placeholder="Your email or phone"
                  value={formData.contact}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Upload Photo (Optional)</Label>
                <div className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:bg-muted/50">
                  <input
                    type="file"
                    id="image"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <label htmlFor="image" className="cursor-pointer block">
                    {imagePreview ? (
                      <div className="space-y-2">
                        <img src={imagePreview} alt="Preview" className="w-32 h-32 object-cover mx-auto rounded" />
                        <p className="text-sm text-primary">Click to change</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <Upload className="w-8 h-8 mx-auto text-gray-400" />
                        <p className="text-sm font-medium">Click to upload photo</p>
                      </div>
                    )}
                  </label>
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Posting...' : 'Submit Listing'}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
