import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { AlertCircle, Calendar as CalendarIcon, Clock } from 'lucide-react'
import api from '@/services/api'
import { useAuth } from '@/context/AuthContext'

const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const BRANCH_OPTIONS = ['ALL', 'CSE', 'ECE', 'MECH', 'EE', 'CIVIL', 'IT', 'CHE']
const YEAR_OPTIONS = ['ALL', '1', '2', '3', '4']

export default function Timetable() {
  const { user } = useAuth()
  const [activeView, setActiveView] = useState('timetable')
  const [selectedBranch, setSelectedBranch] = useState(
    BRANCH_OPTIONS.includes(user?.branch) ? user.branch : 'ALL'
  )
  const [selectedYear, setSelectedYear] = useState('ALL')
  const [entries, setEntries] = useState([])
  const [calendarEntries, setCalendarEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchScheduleData()
  }, [selectedBranch, selectedYear])

  const fetchScheduleData = async () => {
    try {
      setLoading(true)
      setError('')
      const params = new URLSearchParams()
      if (selectedBranch !== 'ALL') params.append('branch', selectedBranch)
      if (selectedYear !== 'ALL') params.append('year', selectedYear)

      const [ttRes, calRes] = await Promise.all([
        api.get(`/timetable${params.toString() ? `?${params.toString()}` : ''}`),
        api.get('/academic/calendar')
      ])
      setEntries(Array.isArray(ttRes.data) ? ttRes.data : ttRes.data.data || [])
      setCalendarEntries(Array.isArray(calRes.data) ? calRes.data : calRes.data.data || [])
    } catch (err) {
      console.error('Error fetching timetable:', err)
      setError('Failed to load timetable and academic calendar')
    } finally {
      setLoading(false)
    }
  }

  const organizedTimetable = daysOfWeek.reduce((acc, day) => {
    acc[day] = entries
      .filter((slot) => slot.day?.toLowerCase() === day.toLowerCase())
      .sort((a, b) => String(a.startTime).localeCompare(String(b.startTime)))
    return acc
  }, {})

  const getCalendarBadgeVariant = (type) => {
    if (type === 'EXAM' || type === 'DEADLINE') return 'destructive'
    if (type === 'HOLIDAY') return 'secondary'
    return 'default'
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Timetable & Academic Calendar</h1>
          <p className="text-muted-foreground mt-2">Your weekly class schedule and important academic dates</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={activeView === 'timetable' ? 'default' : 'outline'}
            onClick={() => setActiveView('timetable')}
            className="flex items-center gap-2"
          >
            <Clock className="w-4 h-4" />
            Weekly Timetable
          </Button>
          <Button
            variant={activeView === 'calendar' ? 'default' : 'outline'}
            onClick={() => setActiveView('calendar')}
            className="flex items-center gap-2"
          >
            <CalendarIcon className="w-4 h-4" />
            Academic Calendar
          </Button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-600" />
          <p className="text-red-800">{error}</p>
        </div>
      )}

      {activeView === 'timetable' ? (
        <>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <label htmlFor="branch-select" className="text-sm font-medium whitespace-nowrap">Branch:</label>
              <select
                id="branch-select"
                value={selectedBranch}
                onChange={(e) => setSelectedBranch(e.target.value)}
                className="px-3 py-2 border border-input rounded-lg bg-background text-foreground text-sm"
              >
                {BRANCH_OPTIONS.map((b) => (
                  <option key={b} value={b}>{b === 'ALL' ? 'All Branches' : b}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="year-select" className="text-sm font-medium whitespace-nowrap">Year:</label>
              <select
                id="year-select"
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="px-3 py-2 border border-input rounded-lg bg-background text-foreground text-sm"
              >
                {YEAR_OPTIONS.map((y) => (
                  <option key={y} value={y}>{y === 'ALL' ? 'All Years' : `Year ${y}`}</option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <p className="text-muted-foreground">Loading timetable...</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {daysOfWeek.map((day) => (
                <Card key={day}>
                  <CardHeader>
                    <CardTitle className="text-lg">{day}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {organizedTimetable[day].length === 0 ? (
                      <p className="text-sm text-muted-foreground">No classes scheduled</p>
                    ) : (
                      organizedTimetable[day].map((slot) => (
                        <div key={slot._id} className="space-y-1 p-3 bg-muted rounded-lg">
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-semibold text-sm">{slot.subject}</p>
                            <Badge variant="outline" className="text-xs">
                              {slot.branch} Y{slot.year}{slot.section ? `-${slot.section}` : ''}
                            </Badge>
                          </div>
                          <p className="text-xs font-medium">{slot.startTime} - {slot.endTime}</p>
                          {slot.room && <p className="text-xs text-muted-foreground">Room: {slot.room}</p>}
                          {slot.faculty && <p className="text-xs text-muted-foreground">{slot.faculty}</p>}
                        </div>
                      ))
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Academic Calendar</CardTitle>
            <CardDescription>Upcoming exams, deadlines, holidays, and institute events</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading ? (
              <p className="text-muted-foreground">Loading calendar...</p>
            ) : calendarEntries.length === 0 ? (
              <p className="text-muted-foreground">No academic calendar entries available.</p>
            ) : (
              calendarEntries.map((item) => (
                <div key={item._id} className="flex items-start justify-between gap-4 p-4 border rounded-lg">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{item.title}</h3>
                      <Badge variant={getCalendarBadgeVariant(item.type)}>{item.type}</Badge>
                    </div>
                    {item.description && (
                      <p className="text-sm text-muted-foreground">{item.description}</p>
                    )}
                  </div>
                  <div className="text-sm font-medium whitespace-nowrap text-primary">
                    {new Date(item.date).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
