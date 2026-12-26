import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowRight, BookOpen, Calendar, Users, Clock, ExternalLink, AlertCircle } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import api from '@/services/api'

export default function Dashboard() {
  const { user } = useAuth()
  const [upcomingEvents, setUpcomingEvents] = useState([])
  const [clubs, setClubs] = useState([])
  const [academics, setAcademics] = useState({ resource: null, timetable: null })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true)
        setError('')

        const [eventsRes, clubsRes, academicsRes] = await Promise.allSettled([
          api.get('/event'),
          api.get('/club'),
          api.get('/student/academics'),
        ])

        if (eventsRes.status === 'fulfilled') {
          const allEvents = eventsRes.value.data.events || eventsRes.value.data || []
          const startOfToday = new Date()
          startOfToday.setHours(0, 0, 0, 0)

          const upcoming = allEvents
            .filter((e) => new Date(e.eventDate) >= startOfToday)
            .sort((a, b) => new Date(a.eventDate) - new Date(b.eventDate))

          setUpcomingEvents(upcoming)
        }

        if (clubsRes.status === 'fulfilled') {
          const clubsData = clubsRes.value.data.clubs || clubsRes.value.data || []
          setClubs(clubsData)
        }

        if (academicsRes.status === 'fulfilled') {
          setAcademics({
            resource: academicsRes.value.data.resource || null,
            timetable: academicsRes.value.data.timetable || null,
          })
        }

        if (eventsRes.status === 'rejected' && clubsRes.status === 'rejected') {
          setError('Failed to load dashboard data')
        }
      } catch (err) {
        console.error('Error fetching dashboard data:', err)
        setError('Failed to load dashboard data')
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  const todayName = useMemo(
    () => new Date().toLocaleDateString('en-US', { weekday: 'long' }),
    []
  )

  const todayClasses = useMemo(() => {
    const timetable = academics.timetable
    if (!timetable) return []

    const slots = Array.isArray(timetable.slots)
      ? timetable.slots.filter((s) => s.day?.toLowerCase() === todayName.toLowerCase())
      : Array.isArray(timetable.schedule?.[todayName])
      ? timetable.schedule[todayName]
      : []

    return [...slots].sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''))
  }, [academics.timetable, todayName])

  const driveUrl =
    academics.resource?.driveLink ||
    academics.resource?.driveUrl ||
    academics.resource?.url

  const firstName = user?.name?.split(' ')[0] || 'Student'

  return (
    <div className="grid gap-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-3xl font-bold">Welcome back, {firstName}</h1>
          <p className="text-muted-foreground">
            Here is a quick overview of your classes, events, and campus clubs.
          </p>
        </div>

        {user?.course && (
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium w-fit">
            <span>
              {user.course}
              {user.branch ? ` • ${user.branch}` : ''}
              {user.semester ? ` • Sem ${user.semester}` : ''}
              {user.section ? ` • Sec ${user.section}` : ''}
            </span>
          </div>
        )}
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-600" />
          <p className="text-red-800">{error}</p>
        </div>
      )}

      {/* Top Row: Upcoming Events + Quick Stats */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Upcoming Events</span>
              <Link to="/app/events" className="text-sm font-medium text-primary hover:underline">
                View All
              </Link>
            </CardTitle>
            <CardDescription>Don&apos;t miss out on what&apos;s happening on campus.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {loading ? (
                <p className="text-muted-foreground">Loading events...</p>
              ) : upcomingEvents.length > 0 ? (
                upcomingEvents.slice(0, 3).map((event) => (
                  <div
                    key={event._id}
                    className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted transition-colors"
                  >
                    <div className="flex flex-col items-center justify-center p-2 bg-primary/10 text-primary rounded-md min-w-[48px]">
                      <span className="text-sm font-bold">
                        {new Date(event.eventDate).toLocaleDateString('en-US', { day: 'numeric' })}
                      </span>
                      <span className="text-xs">
                        {new Date(event.eventDate).toLocaleDateString('en-US', { month: 'short' })}
                      </span>
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold">{event.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        {event.category} @ {event.venue}
                      </p>
                    </div>
                    <Button variant="ghost" size="icon" asChild>
                      <Link to="/app/events" aria-label={`View ${event.title}`}>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </Button>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground">No upcoming events.</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Stats</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Today&apos;s Classes</span>
                <span className="text-2xl font-bold">{todayClasses.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total Clubs</span>
                <span className="text-2xl font-bold">{clubs.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Upcoming Events</span>
                <span className="text-2xl font-bold">{upcomingEvents.length}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Middle Row: Today's Schedule + Semester Study Drive */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" />
                <span>Today&apos;s Schedule ({todayName})</span>
              </span>
              <Link to="/app/timetable" className="text-sm font-medium text-primary hover:underline">
                Full Timetable
              </Link>
            </CardTitle>
            <CardDescription>Your lectures and labs scheduled for today.</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-muted-foreground">Loading schedule...</p>
            ) : todayClasses.length > 0 ? (
              <div className="space-y-3">
                {todayClasses.slice(0, 3).map((slot, idx) => (
                  <div
                    key={slot._id || idx}
                    className="flex items-center justify-between p-3 rounded-lg border bg-muted/30"
                  >
                    <div>
                      <p className="font-medium text-sm">
                        {slot.subject || slot.subjectName || 'Scheduled Class'}
                      </p>
                      {(slot.room || slot.venue) && (
                        <p className="text-xs text-muted-foreground">
                          Room: {slot.room || slot.venue}
                        </p>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary">
                      <Clock className="w-3.5 h-3.5" />
                      {slot.startTime}
                      {slot.endTime ? ` – ${slot.endTime}` : ''}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No classes scheduled for {todayName}.
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="flex flex-col justify-between">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-primary" />
              <span>Study Resources</span>
            </CardTitle>
            <CardDescription>
              {academics.resource?.title || 'Semester notes, lab manuals, and PYQs.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {driveUrl ? (
              <Button className="w-full" asChild>
                <a href={driveUrl} target="_blank" rel="noopener noreferrer">
                  <span>Open Semester Drive</span>
                  <ExternalLink className="ml-2 w-4 h-4" />
                </a>
              </Button>
            ) : (
              <p className="text-xs text-muted-foreground">
                No Google Drive folder linked for your semester yet.
              </p>
            )}
            <Button variant="outline" className="w-full" asChild>
              <Link to="/app/resources">View Resources Page</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Featured Clubs */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Featured Clubs</span>
            <Link to="/app/clubs" className="text-sm font-medium text-primary hover:underline">
              Explore All
            </Link>
          </CardTitle>
          <CardDescription>Join a club and connect with like-minded students.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-muted-foreground">Loading clubs...</p>
          ) : clubs.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {clubs.slice(0, 3).map((club) => (
                <Link
                  key={club._id}
                  to="/app/clubs"
                  className="p-4 border rounded-lg hover:bg-muted transition-colors"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <Users className="w-5 h-5 text-primary" />
                    <h3 className="font-semibold">{club.name}</h3>
                  </div>
                  <p className="text-sm text-muted-foreground">{club.domain}</p>
                  {club.description && (
                    <p className="text-xs text-muted-foreground mt-2 line-clamp-2">
                      {club.description}
                    </p>
                  )}
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">No clubs available yet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
