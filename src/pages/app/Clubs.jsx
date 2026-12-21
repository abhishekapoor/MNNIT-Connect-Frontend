import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { AlertCircle, Users, MapPin, Mail, Phone, Award, X, Search } from 'lucide-react'
import api from '@/services/api'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/hooks/use-toast'

const DOMAINS = ['ALL', 'TECHNICAL', 'CULTURAL', 'SPORTS']

export default function Clubs() {
  const { id: routeClubId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { toast } = useToast()
  const [clubsList, setClubsList] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [joining, setJoining] = useState(null)
  const [domainFilter, setDomainFilter] = useState('ALL')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedClub, setSelectedClub] = useState(null)

  const currentUserId = user?.id || user?._id

  useEffect(() => {
    fetchClubs()
  }, [])

  useEffect(() => {
    if (routeClubId && clubsList.length > 0) {
      const matched = clubsList.find((c) => c._id === routeClubId)
      if (matched) setSelectedClub(matched)
    }
  }, [routeClubId, clubsList])

  const fetchClubs = async () => {
    try {
      setLoading(true)
      setError('')
      const response = await api.get('/club')
      const fetched = response.data.clubs || []
      setClubsList(fetched)
      if (selectedClub) {
        const refreshed = fetched.find((c) => c._id === selectedClub._id)
        if (refreshed) setSelectedClub(refreshed)
      }
    } catch (err) {
      console.error('Error fetching clubs:', err)
      setError('Failed to load clubs')
    } finally {
      setLoading(false)
    }
  }

  const isClubMember = (club) => {
    if (!currentUserId || !club?.members) return false
    return club.members.some((m) => (typeof m === 'string' ? m : m._id) === currentUserId)
  }

  const handleJoinClub = async (clubId) => {
    try {
      setJoining(clubId)
      await api.post(`/club/${clubId}/join`)
      toast({ title: 'Joined club', description: 'You are now a member of this club.' })
      await fetchClubs()
    } catch (err) {
      console.error('Error joining club:', err)
      toast({
        title: 'Could not join club',
        description: err.response?.data?.message || err.message,
        variant: 'destructive'
      })
    } finally {
      setJoining(null)
    }
  }

  const handleLeaveClub = async (clubId) => {
    try {
      setJoining(clubId)
      await api.post(`/club/${clubId}/leave`)
      toast({ title: 'Left club', description: 'You have left this club.' })
      await fetchClubs()
    } catch (err) {
      console.error('Error leaving club:', err)
      toast({
        title: 'Could not leave club',
        description: err.response?.data?.message || err.message,
        variant: 'destructive'
      })
    } finally {
      setJoining(null)
    }
  }

  const filteredClubs = clubsList.filter((club) => {
    const matchesDomain = domainFilter === 'ALL' || club.domain === domainFilter
    const q = searchTerm.trim().toLowerCase()
    const matchesSearch = !q ||
      club.name?.toLowerCase().includes(q) ||
      club.description?.toLowerCase().includes(q)
    return matchesDomain && matchesSearch
  })

  const closeModal = () => {
    setSelectedClub(null)
    if (routeClubId) navigate('/app/clubs', { replace: true })
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Clubs</h1>
        <p className="text-muted-foreground mt-2">Explore campus clubs and join your interests</p>
      </div>

      <div className="flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {DOMAINS.map((domain) => (
            <Button
              key={domain}
              size="sm"
              variant={domainFilter === domain ? 'default' : 'outline'}
              onClick={() => setDomainFilter(domain)}
            >
              {domain === 'ALL' ? 'All Domains' : domain}
            </Button>
          ))}
        </div>
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
          <Input
            placeholder="Search clubs..."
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
        <p className="text-muted-foreground">Loading clubs...</p>
      ) : filteredClubs.length === 0 ? (
        <p className="text-muted-foreground">No clubs match your current filter.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredClubs.map((club) => {
            const member = isClubMember(club)
            return (
              <Card
                key={club._id}
                className="hover:shadow-lg transition-shadow flex flex-col justify-between"
              >
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-lg">{club.name}</CardTitle>
                    <Badge variant="outline">{club.domain}</Badge>
                  </div>
                  {club.description && (
                    <CardDescription className="mt-2 line-clamp-2">{club.description}</CardDescription>
                  )}
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-1.5 text-sm">
                    {club.location && (
                      <p className="flex items-center gap-1.5 text-muted-foreground">
                        <MapPin className="w-4 h-4 shrink-0" />
                        <span>{club.location}</span>
                      </p>
                    )}
                    {club.contactEmail && (
                      <p className="flex items-center gap-1.5 text-muted-foreground">
                        <Mail className="w-4 h-4 shrink-0" />
                        <span className="truncate">{club.contactEmail}</span>
                      </p>
                    )}
                    <p className="flex items-center gap-1.5 text-muted-foreground">
                      <Users className="w-4 h-4 shrink-0" />
                      <strong>{club.members?.length || 0} members</strong>
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => setSelectedClub(club)}
                    >
                      Details
                    </Button>
                    {member ? (
                      <Button
                        className="flex-1"
                        variant="destructive"
                        disabled={joining === club._id}
                        onClick={() => handleLeaveClub(club._id)}
                      >
                        {joining === club._id ? 'Leaving...' : 'Leave Club'}
                      </Button>
                    ) : (
                      <Button
                        className="flex-1"
                        disabled={joining === club._id}
                        onClick={() => handleJoinClub(club._id)}
                      >
                        {joining === club._id ? 'Joining...' : 'Join Club'}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {selectedClub && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={closeModal}
        >
          <Card
            className="w-full max-w-lg max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <CardHeader>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <CardTitle className="text-2xl">{selectedClub.name}</CardTitle>
                  <div className="mt-2 flex items-center gap-2">
                    <Badge>{selectedClub.domain}</Badge>
                    <span className="text-sm text-muted-foreground">
                      {selectedClub.members?.length || 0} members
                    </span>
                  </div>
                </div>
                <button onClick={closeModal} className="p-1 rounded-md hover:bg-muted">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              {selectedClub.description && (
                <div>
                  <p className="font-semibold mb-1">About</p>
                  <p className="text-muted-foreground">{selectedClub.description}</p>
                </div>
              )}
              {selectedClub.achievements && (
                <div className="flex items-start gap-2">
                  <Award className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold">Achievements</p>
                    <p className="text-muted-foreground">{selectedClub.achievements}</p>
                  </div>
                </div>
              )}
              <div className="space-y-1.5 pt-2 border-t">
                {selectedClub.location && (
                  <p className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-muted-foreground" />
                    <span>{selectedClub.location}</span>
                  </p>
                )}
                {selectedClub.contactEmail && (
                  <p className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    <span>{selectedClub.contactEmail}</span>
                  </p>
                )}
                {selectedClub.contactPhone && (
                  <p className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <span>{selectedClub.contactPhone}</span>
                  </p>
                )}
                {selectedClub.clubAdmin?.name && (
                  <p className="text-muted-foreground">
                    <strong>Coordinator:</strong> {selectedClub.clubAdmin.name}
                  </p>
                )}
              </div>
              <div className="pt-2">
                {isClubMember(selectedClub) ? (
                  <Button
                    className="w-full"
                    variant="destructive"
                    disabled={joining === selectedClub._id}
                    onClick={() => handleLeaveClub(selectedClub._id)}
                  >
                    {joining === selectedClub._id ? 'Leaving...' : 'Leave Club'}
                  </Button>
                ) : (
                  <Button
                    className="w-full"
                    disabled={joining === selectedClub._id}
                    onClick={() => handleJoinClub(selectedClub._id)}
                  >
                    {joining === selectedClub._id ? 'Joining...' : 'Join Club'}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
