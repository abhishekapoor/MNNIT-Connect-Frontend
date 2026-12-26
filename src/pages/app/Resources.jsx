import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { BookOpen, ExternalLink, FolderOpen, AlertCircle } from 'lucide-react'
import api from '@/services/api'

export default function Resources() {
  const [batch, setBatch] = useState(null)
  const [resource, setResource] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchResources = async () => {
      try {
        setLoading(true)
        setError('')
        const { data } = await api.get('/student/academics')
        setBatch(data.batch)
        setResource(data.resource)
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load semester study resources.')
      } finally {
        setLoading(false)
      }
    }

    fetchResources()
  }, [])

  const driveUrl = resource?.driveLink || resource?.driveUrl || resource?.url

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Study Resources</h1>
          <p className="text-sm text-muted-foreground">
            Access lecture notes, lab manuals, and previous-year papers for your semester.
          </p>
        </div>

        {batch && (
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium w-fit">
            <BookOpen className="h-4 w-4" />
            <span>
              {batch.course} • {batch.branch} • Semester {batch.semester}
            </span>
          </div>
        )}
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
            Loading your semester drive repository...
          </CardContent>
        </Card>
      ) : resource && driveUrl ? (
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <CardTitle className="flex items-center gap-2 text-xl">
                  <FolderOpen className="h-5 w-5 text-primary" />
                  <span>
                    {resource.title || `${batch?.branch} Semester ${batch?.semester} Study Drive`}
                  </span>
                </CardTitle>
                <CardDescription>
                  {resource.description ||
                    'Centralized Google Drive folder maintained by the academic coordinators.'}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t">
            <div className="text-xs text-muted-foreground">
              {resource.updatedAt
                ? `Last updated on ${new Date(resource.updatedAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}`
                : 'Verified semester repository'}
            </div>
            <Button asChild>
              <a href={driveUrl} target="_blank" rel="noopener noreferrer">
                <span>Open Google Drive</span>
                <ExternalLink className="ml-2 h-4 w-4" />
              </a>
            </Button>
          </CardContent>
        </Card>
      ) : !error ? (
        <Card>
          <CardContent className="p-10 text-center space-y-2">
            <FolderOpen className="h-10 w-10 mx-auto text-muted-foreground/60" />
            <h3 className="font-semibold text-base">No Study Drive Linked Yet</h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              A Google Drive folder has not been published for{' '}
              {batch ? `${batch.course} ${batch.branch} (Semester ${batch.semester})` : 'your batch'}{' '}
              yet. Check back after your coordinator uploads it.
            </p>
          </CardContent>
        </Card>
      ) : null}
    </div>
  )
}
