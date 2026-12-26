import { useEffect, useMemo, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Calendar, Clock, MapPin, User, AlertCircle } from 'lucide-react'
import api from '@/services/api'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

function getInitialDay() {
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' })
  return DAYS.includes(today) ? today : 'Monday'
}

export default function Timetable() {
  const [batch, setBatch] = useState(null)
  const [timetable, setTimetable] = useState(null)
  const [selectedDay, setSelectedDay] = useState(getInitialDay)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchTimetable = async () => {
      try {
        setLoading(true)
        setError('')
        const { data } = await api.get('/student/academics')
        setBatch(data.batch)
        setTimetable(data.timetable)
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load weekly timetable.')
      } finally {
        setLoading(false)
      }
    }

    fetchTimetable()
  }, [])

  const daySlots = useMemo(() => {
    if (!timetable) return []

    const rawSlots = Array.isArray(timetable.slots)
      ? timetable.slots.filter(
          (slot) => slot.day?.toLowerCase() === selectedDay.toLowerCase()
        )
      : Array.isArray(timetable.schedule?.[selectedDay])
      ? timetable.schedule[selectedDay]
      : []

    return [...rawSlots].sort((a, b) =>
      (a.startTime || '').localeCompare(b.startTime || '')
    )
  }, [timetable, selectedDay])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Weekly Timetable</h1>
          <p className="text-sm text-muted-foreground">
            Day-by-day lecture and lab schedule for your batch.
          </p>
        </div>

        {batch && (
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium w-fit">
            <Calendar className="h-4 w-4" />
            <span>
              {batch.course} • {batch.branch} • Sem {batch.semester}
              {batch.section ? ` • Sec ${batch.section}` : ''}
            </span>
          </div>
        )}
      </div>

      {/* Day Selector Tabs */}
      <div className="flex flex-wrap gap-2">
        {DAYS.map((day) => (
          <Button
            key={day}
            type="button"
            variant={selectedDay === day ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedDay(day)}
          >
            {day}
          </Button>
        ))}
      </div>

      {error && (
        <div className="flex items-center gap-2 p-4 rounded-lg border border-red-200 bg-red-50 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <Card>
          <CardContent className="p-8 text-center text-sm text-muted-foreground">
            Loading your class schedule...
          </CardContent>
        </Card>
      ) : daySlots.length > 0 ? (
        <div className="grid gap-3">
          {daySlots.map((slot, index) => (
            <Card key={slot._id || index}>
              <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-medium text-primary">
                    <Clock className="h-3.5 w-3.5" />
                    <span>
                      {slot.startTime}
                      {slot.endTime ? ` – ${slot.endTime}` : ''}
                    </span>
                  </div>
                  <h3 className="font-semibold text-base">
                    {slot.subject || slot.subjectName || 'Scheduled Class'}
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                  {(slot.room || slot.venue) && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-4 w-4" />
                      <span>{slot.room || slot.venue}</span>
                    </span>
                  )}
                  {(slot.faculty || slot.teacher) && (
                    <span className="inline-flex items-center gap-1.5">
                      <User className="h-4 w-4" />
                      <span>{slot.faculty || slot.teacher}</span>
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : !error ? (
        <Card>
          <CardContent className="p-10 text-center space-y-2">
            <Calendar className="h-10 w-10 mx-auto text-muted-foreground/60" />
            <h3 className="font-semibold text-base">No Classes on {selectedDay}</h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              {timetable
                ? `There are no lectures or labs scheduled for ${selectedDay}.`
                : 'No timetable has been published for your batch and section yet.'}
            </p>
          </CardContent>
        </Card>
      ) : null}
    </div>
  )
}
