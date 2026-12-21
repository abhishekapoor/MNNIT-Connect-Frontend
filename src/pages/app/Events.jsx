import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { AlertCircle, Calendar, MapPin, Users, Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import api from '@/services/api'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/hooks/use-toast'

const CATEGORIES = ['ALL', 'WORKSHOP', 'FEST', 'CULTURAL', 'SPORTS', 'ACADEMIC', 'OTHER']

export default function Events() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [registering, setRegistering] = useState(null)
  const [categoryFilter, setCategoryFilter] = useState('ALL')
  const [searchTerm, setSearchTerm] = useState('')

  const currentUserId = user?.id || user?._id

  useEffect(() => {
    fetchEvents()
  }, [])

  const fetchEvents = async () => {
    try {
      setLoading(true)
      setError('')
      const response = await api.get('/event')
      setEvents(response.data.events || response.data || [])
    } catch (err) {
      console.error('Error fetching events:', err)
      setError('Failed to load events')
    } finally {
      setLoading(false)
    }
  }

  const isRegistered = (event) => {
    if (!currentUserId || !event?.registeredUsers) return false
    return event.registeredUsers.some((u) => (typeof u === 'string' ? u : u._id) === currentUserId)
  }

  const handleRegisterEvent = async (eventId) => {
    try {
      setRegistering(eventId)
      await api.post(`/event/${eventId}/register`)
      toast({ title: 'Registered', description: 'Successfully registered for this event!' })
      await fetchEvents()
    } catch (err) {
      console.error('Error registering:', err)
      toast({
        title: 'Registration failed',
        description: err.response?.data?.message || err.message,
        variant: 'destructive'
      })
    } finally {
      setRegistering(null)
    }
  }

  const handleUnregisterEvent = async (eventId) => {
    try {
      setRegistering(eventId)
      await api.post(`/event/${eventId}/unregister`)
      toast({ title: 'Unregistered', description: 'Removed your registration from this event.' })
      await fetchEvents()
    } catch (err) {
      console.error('Error unregistering:', err)
      toast({
        title: 'Could not unregister',
        description: err.response?.data?.message || err.message,
        variant: 'destructive'
      })
    } finally {
      setRegistering(null)
    }
  }

  const getCategoryColor = (category) => {
    const colors = {
      WORKSHOP: 'bg-blue-100 text-blue-800',
      FEST: 'bg-purple-100 text-purple-800',
      CULTURAL: 'bg-pink-100 text-pink-800',
      SPORTS: 'bg-green-100 text-green-800',
      ACADEMIC: 'bg-yellow-100 text-yellow-800',
      OTHER: 'bg-gray-100 text-gray-800'
    }
    return colors[category] || colors.OTHER
  }

  const filteredEvents = events.filter((event) => {
    const matchesCat = categoryFilter === 'ALL' || event.category === categoryFilter
    const q = searchTerm.trim().toLowerCase()
    const matchesSearch = !q ||
      event.title?.toLowerCase().includes(q) ||
      event.description?.toLowerCase().includes(q) ||
      event.venue?.toLowerCase().includes(q)
    return matchesCat && matchesSearch
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Events</h1>
        <p className="text-muted-foreground mt-2">Discover and attend campus events</p>
      </div>

      <div className="flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <Button
              key={cat}
              size="sm"
              variant={categoryFilter === cat ? 'default' : 'outline'}
              onClick={() => setCategoryFilter(cat)}
            >
              {cat === 'ALL' ? 'All' : cat}
            </Button>
          ))}
        </div>
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
          <Input
            placeholder="Search events..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-600" />
          <p className="text-red-800">{error}</p>
        </div>
      )}

      {loading ? (
        <p className="text-muted-foreground">Loading events...</p>
      ) : filteredEvents.length === 0 ? (
        <p className="text-muted-foreground">No events match your filter.</p>
      ) : (
        <div className="space-y-4">
          {filteredEvents.map((event) => {
            const registered = isRegistered(event)
            const count = event.registeredUsers?.length || 0
            const isFull = Boolean(event.maxAttendees && count >= event.maxAttendees)
            return (
              <Card key={event._id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1 flex-1">
                      <CardTitle>{event.title}</CardTitle>
                      {event.club?.name && (
                        <p className="text-xs font-medium text-primary">Hosted by {event.club.name}</p>
                      )}
                      <CardDescription>{event.description || 'No description'}</CardDescription>
                    </div>
                    <Badge className={getCategoryColor(event.category)}>
                      {event.category}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div className="flex items-start gap-2">
                      <Calendar className="w-4 h-4 text-muted-foreground mt-1" />
                      <div>
                        <p className="text-muted-foreground text-xs">Date & Time</p>
                        <p className="font-medium">
                          {new Date(event.eventDate).toLocaleDateString('en-US', {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {event.eventTime || '10:00 AM'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-muted-foreground mt-1" />
                      <div>
                        <p className="text-muted-foreground text-xs">Location</p>
                        <p className="font-medium">{event.venue}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Users className="w-4 h-4 text-muted-foreground mt-1" />
                      <div>
                        <p className="text-muted-foreground text-xs">Registrations</p>
                        <p className="font-medium">
                          {count} / {event.maxAttendees || 'Unlimited'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    {registered ? (
                      <Button
                        variant="destructive"
                        size="sm"
                        className="flex-1"
                        disabled={registering === event._id}
                        onClick={() => handleUnregisterEvent(event._id)}
                      >
                        {registering === event._id ? 'Unregistering...' : 'Unregister'}
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        className="flex-1"
                        disabled={registering === event._id || isFull}
                        onClick={() => handleRegisterEvent(event._id)}
                      >
                        {registering === event._id
                          ? 'Registering...'
                          : isFull
                            ? 'Event Full'
                            : 'Register'}
                      </Button>
                    )}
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
