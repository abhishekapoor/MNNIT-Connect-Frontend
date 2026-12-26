import { useState, useEffect, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  AlertCircle,
  MapPin,
  Mail,
  Phone,
  Award,
  X,
  Search,
  User,
  Images,
  ChevronLeft,
  ChevronRight,
  Users,
} from 'lucide-react'
import api from '@/services/api'

const DOMAINS = ['ALL', 'TECHNICAL', 'CULTURAL', 'SPORTS']

function getClubPhotos(club) {
  if (!club) return []
  const list = [
    club.coverImage,
    club.image,
    ...(Array.isArray(club.gallery) ? club.gallery : []),
    ...(Array.isArray(club.photos) ? club.photos : []),
  ].filter(Boolean)

  return Array.from(new Set(list))
}

export default function Clubs() {
  const { id: routeClubId } = useParams()
  const navigate = useNavigate()
  const [clubsList, setClubsList] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [domainFilter, setDomainFilter] = useState('ALL')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedClub, setSelectedClub] = useState(null)
  const [activePhotoIndex, setActivePhotoIndex] = useState(0)

  useEffect(() => {
    fetchClubs()
  }, [])

  useEffect(() => {
    if (routeClubId && clubsList.length > 0) {
      const matched = clubsList.find((c) => c._id === routeClubId)
      if (matched) {
        setSelectedClub(matched)
        setActivePhotoIndex(0)
      }
    }
  }, [routeClubId, clubsList])

  const fetchClubs = async () => {
    try {
      setLoading(true)
      setError('')
      const response = await api.get('/club')
      setClubsList(response.data.clubs || [])
    } catch (err) {
      console.error('Error fetching clubs:', err)
      setError('Failed to load clubs')
    } finally {
      setLoading(false)
    }
  }

  const filteredClubs = clubsList.filter((club) => {
    const matchesDomain =
      domainFilter === 'ALL' || club.domain?.toUpperCase() === domainFilter
    const q = searchTerm.trim().toLowerCase()
    const matchesSearch = !q || club.name?.toLowerCase().includes(q)
    return matchesDomain && matchesSearch
  })

  const openClubModal = (club) => {
    setSelectedClub(club)
    setActivePhotoIndex(0)
  }

  const closeModal = () => {
    setSelectedClub(null)
    setActivePhotoIndex(0)
    if (routeClubId) navigate('/app/clubs', { replace: true })
  }

  const selectedPhotos = useMemo(() => getClubPhotos(selectedClub), [selectedClub])

  const handlePrevPhoto = () => {
    if (selectedPhotos.length <= 1) return
    setActivePhotoIndex((prev) => (prev - 1 + selectedPhotos.length) % selectedPhotos.length)
  }

  const handleNextPhoto = () => {
    if (selectedPhotos.length <= 1) return
    setActivePhotoIndex((prev) => (prev + 1) % selectedPhotos.length)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Clubs</h1>
        <p className="text-muted-foreground mt-2">
          Click on any club to view its photo gallery, details, and coordinator contacts
        </p>
      </div>

      {/* Domain Filter & Search */}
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
            placeholder="Search club name..."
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

      {/* Minimal Gallery Cards — No Club Info Shown Until Clicked */}
      {loading ? (
        <p className="text-muted-foreground">Loading clubs...</p>
      ) : filteredClubs.length === 0 ? (
        <p className="text-muted-foreground">No clubs match your current filter.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredClubs.map((club) => {
            const photos = getClubPhotos(club)
            const coverPhoto = photos[0]

            return (
              <Card
                key={club._id}
                role="button"
                tabIndex={0}
                onClick={() => openClubModal(club)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    openClubModal(club)
                  }
                }}
                className="group overflow-hidden cursor-pointer hover:shadow-lg transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                {/* Cover Thumbnail */}
                <div className="relative aspect-video w-full bg-muted overflow-hidden">
                  {coverPhoto ? (
                    <img
                      src={coverPhoto}
                      alt={club.name}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="h-full w-full flex flex-col items-center justify-center bg-primary/5 text-primary/60 gap-2">
                      <Users className="w-10 h-10" />
                    </div>
                  )}

                  {photos.length > 1 && (
                    <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-1 rounded-md bg-black/70 text-white text-xs font-medium">
                      <Images className="w-3.5 h-3.5" />
                      <span>{photos.length}</span>
                    </span>
                  )}
                </div>

                {/* Title & Domain Only */}
                <CardHeader className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-lg group-hover:text-primary transition-colors">
                      {club.name}
                    </CardTitle>
                    <Badge variant="outline">{club.domain}</Badge>
                  </div>
                </CardHeader>
              </Card>
            )
          })}
        </div>
      )}

      {/* Details & Photo Gallery Modal (Shown Only After Clicking a Club) */}
      {selectedClub && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={closeModal}
        >
          <Card
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <CardHeader>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <CardTitle className="text-2xl">{selectedClub.name}</CardTitle>
                  <div className="mt-2">
                    <Badge>{selectedClub.domain}</Badge>
                  </div>
                </div>
                <button
                  onClick={closeModal}
                  className="p-1.5 rounded-md hover:bg-muted"
                  aria-label="Close club details"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </CardHeader>

            <CardContent className="space-y-5 text-sm">
              {/* Club Photo Gallery */}
              {selectedPhotos.length > 0 && (
                <div className="space-y-2.5">
                  <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-muted border">
                    <img
                      src={selectedPhotos[activePhotoIndex]}
                      alt={`${selectedClub.name} gallery ${activePhotoIndex + 1}`}
                      className="h-full w-full object-cover"
                    />

                    {selectedPhotos.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={handlePrevPhoto}
                          aria-label="Previous photo"
                          className="absolute left-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-black/60 text-white hover:bg-black/80 transition-colors"
                        >
                          <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button
                          type="button"
                          onClick={handleNextPhoto}
                          aria-label="Next photo"
                          className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-black/60 text-white hover:bg-black/80 transition-colors"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </button>
                        <span className="absolute bottom-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-black/70 text-white text-xs">
                          {activePhotoIndex + 1} / {selectedPhotos.length}
                        </span>
                      </>
                    )}
                  </div>

                  {/* Clickable Thumbnail Strip */}
                  {selectedPhotos.length > 1 && (
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {selectedPhotos.map((photoUrl, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setActivePhotoIndex(idx)}
                          className={`relative h-16 w-24 shrink-0 rounded-md overflow-hidden border-2 transition-all ${
                            idx === activePhotoIndex
                              ? 'border-primary ring-2 ring-primary/30'
                              : 'border-transparent opacity-70 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={photoUrl}
                            alt={`Thumbnail ${idx + 1}`}
                            className="h-full w-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* About */}
              {selectedClub.description && (
                <div>
                  <p className="font-semibold mb-1">About</p>
                  <p className="text-muted-foreground leading-relaxed">
                    {selectedClub.description}
                  </p>
                </div>
              )}

              {/* Achievements */}
              {selectedClub.achievements && (
                <div className="flex items-start gap-2">
                  <Award className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold">Achievements</p>
                    <p className="text-muted-foreground">{selectedClub.achievements}</p>
                  </div>
                </div>
              )}

              {/* Contact & Location */}
              <div className="space-y-2 pt-3 border-t">
                <p className="font-semibold">Contact & Location</p>

                {selectedClub.location && (
                  <p className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="w-4 h-4 shrink-0" />
                    <span>{selectedClub.location}</span>
                  </p>
                )}

                {selectedClub.contactEmail && (
                  <a
                    href={`mailto:${selectedClub.contactEmail}`}
                    className="flex items-center gap-2 text-primary hover:underline"
                  >
                    <Mail className="w-4 h-4 shrink-0" />
                    <span>{selectedClub.contactEmail}</span>
                  </a>
                )}

                {selectedClub.contactPhone && (
                  <a
                    href={`tel:${selectedClub.contactPhone}`}
                    className="flex items-center gap-2 text-primary hover:underline"
                  >
                    <Phone className="w-4 h-4 shrink-0" />
                    <span>{selectedClub.contactPhone}</span>
                  </a>
                )}

                {selectedClub.clubAdmin?.name && (
                  <p className="flex items-center gap-2 text-muted-foreground">
                    <User className="w-4 h-4 shrink-0" />
                    <span>
                      <strong>Coordinator:</strong> {selectedClub.clubAdmin.name}
                    </span>
                  </p>
                )}
              </div>

              <div className="pt-2">
                <Button variant="outline" className="w-full" onClick={closeModal}>
                  Close
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
