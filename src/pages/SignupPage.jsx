import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { GraduationCap, Loader2, Info, CheckCircle } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import api from '@/services/api'

const ACADEMIC_OPTIONS = {
  'B.Tech': {
    branches: [
      { value: 'CSE', label: 'Computer Science & Engineering (CSE)' },
      { value: 'ECE', label: 'Electronics & Communication Engineering (ECE)' },
      { value: 'EE', label: 'Electrical Engineering (EE)' },
      { value: 'ME', label: 'Mechanical Engineering (ME)' },
      { value: 'CE', label: 'Civil Engineering (CE)' },
      { value: 'CHE', label: 'Chemical Engineering (CHE)' },
      { value: 'PIE', label: 'Production & Industrial Engineering (PIE)' },
      { value: 'BT', label: 'Biotechnology (BT)' },
      { value: 'ECM', label: 'Engineering & Computational Mechanics (ECM)' },
      { value: 'MME', label: 'Materials Engineering (MME)' },
    ],
    semesters: [1, 2, 3, 4, 5, 6, 7, 8],
  },
  MCA: {
    branches: [
      { value: 'CSE', label: 'Computer Science & Engineering (CSE)' },
    ],
    semesters: [1, 2, 3, 4, 5, 6],
  },
  'M.Tech': {
    branches: [
      { value: 'CSE', label: 'Computer Science & Engineering' },
      { value: 'AI_DS', label: 'Artificial Intelligence & Data Science' },
      { value: 'IS', label: 'Information Security' },
      { value: 'SE', label: 'Software Engineering' },
      { value: 'VLSI', label: 'Microelectronics & VLSI Design' },
      { value: 'PE', label: 'Power Electronics & Drives' },
      { value: 'STRUCT', label: 'Structural Engineering' },
    ],
    semesters: [1, 2, 3, 4],
  },
  MBA: {
    branches: [
      { value: 'MBA', label: 'Master of Business Administration' },
    ],
    semesters: [1, 2, 3, 4],
  },
  'M.Sc': {
    branches: [
      { value: 'MSC_MATH', label: 'Mathematics & Scientific Computing' },
      { value: 'MSC_PHY', label: 'Physics' },
      { value: 'MSC_CHEM', label: 'Applied Chemistry' },
    ],
    semesters: [1, 2, 3, 4],
  },
}

const SECTIONS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']

const selectClassName =
  'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50'

export default function SignupPage() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    registrationNumber: '',
    course: '',
    branch: '',
    semester: '',
    section: '',
    password: '',
    confirmPassword: '',
    agreeTerms: false,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const navigate = useNavigate()

  const isBTech = formData.course === 'B.Tech'

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target

    if (name === 'course') {
      const courseConfig = ACADEMIC_OPTIONS[value]
      const autoBranch =
        courseConfig?.branches.length === 1 ? courseConfig.branches[0].value : ''

      setFormData((prev) => ({
        ...prev,
        course: value,
        branch: autoBranch,
        semester: '1',
        // Require explicit section pick only for B.Tech; default to 'A' for other programs
        section: value === 'B.Tech' ? '' : 'A',
      }))
      return
    }

    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    if (
      !formData.fullName ||
      !formData.email ||
      !formData.registrationNumber ||
      !formData.course ||
      !formData.branch ||
      !formData.semester ||
      (isBTech && !formData.section) ||
      !formData.password ||
      !formData.confirmPassword
    ) {
      setError('All fields are required')
      setLoading(false)
      return
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match')
      setLoading(false)
      return
    }

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long')
      setLoading(false)
      return
    }

    if (!formData.agreeTerms) {
      setError('You must agree to the terms and conditions')
      setLoading(false)
      return
    }

    try {
      const signupData = {
        name: formData.fullName.trim(),
        email: formData.email.trim().toLowerCase(),
        regNo: formData.registrationNumber.trim().toUpperCase(),
        course: formData.course,
        branch: formData.branch,
        semester: Number(formData.semester),
        section: isBTech ? formData.section : 'A',
        password: formData.password,
      }

      await api.post('/auth/signup', signupData)

      setSuccess(true)
      setFormData({
        fullName: '',
        email: '',
        registrationNumber: '',
        course: '',
        branch: '',
        semester: '',
        section: '',
        password: '',
        confirmPassword: '',
        agreeTerms: false,
      })

      setTimeout(() => {
        navigate('/login')
      }, 2000)
    } catch (error) {
      console.error('Signup Failed:', error.response?.data || error.message)
      const errorMsg =
        error.response?.data?.message || error.message || 'Failed to register. Please try again.'
      setError(errorMsg)
    } finally {
      setLoading(false)
    }
  }

  const availableBranches = formData.course ? ACADEMIC_OPTIONS[formData.course]?.branches || [] : []
  const availableSemesters = formData.course ? ACADEMIC_OPTIONS[formData.course]?.semesters || [] : []

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-950 p-4">
      <div className="w-full max-w-lg">
        <div className="flex justify-center mb-6">
          <Link to="/" className="flex items-center justify-center gap-2">
            <GraduationCap className="h-8 w-8 text-primary" />
            <span className="font-semibold text-2xl">MNNIT-Connect</span>
          </Link>
        </div>
        <Card>
          <CardHeader className="space-y-1 text-center">
            <CardTitle className="text-2xl">Create Your Account</CardTitle>
            <CardDescription>
              Join MNNIT-Connect and connect with your college community
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  name="fullName"
                  placeholder="John Doe"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email">College Email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="mithu.2026ca002@mnnit.ac.in"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="registrationNumber">Registration Number</Label>
                  <Input
                    id="registrationNumber"
                    name="registrationNumber"
                    placeholder="e.g., 2026CA002"
                    value={formData.registrationNumber}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {/* Standardized Course & Branch Dropdowns */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="course">Course / Program</Label>
                  <select
                    id="course"
                    name="course"
                    value={formData.course}
                    onChange={handleChange}
                    className={selectClassName}
                    required
                  >
                    <option value="">Select Course</option>
                    {Object.keys(ACADEMIC_OPTIONS).map((courseKey) => (
                      <option key={courseKey} value={courseKey}>
                        {courseKey}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="branch">Branch / Department</Label>
                  <select
                    id="branch"
                    name="branch"
                    value={formData.branch}
                    onChange={handleChange}
                    disabled={!formData.course}
                    className={selectClassName}
                    required
                  >
                    <option value="">
                      {formData.course ? 'Select Branch' : 'Select Course First'}
                    </option>
                    {availableBranches.map((b) => (
                      <option key={b.value} value={b.value}>
                        {b.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Semester (always shown) & Section (pops up ONLY when B.Tech is selected) */}
              <div className={`grid grid-cols-1 ${isBTech ? 'sm:grid-cols-2' : ''} gap-4`}>
                <div className="space-y-2">
                  <Label htmlFor="semester">Semester</Label>
                  <select
                    id="semester"
                    name="semester"
                    value={formData.semester}
                    onChange={handleChange}
                    disabled={!formData.course}
                    className={selectClassName}
                    required
                  >
                    <option value="">Select Semester</option>
                    {availableSemesters.map((sem) => (
                      <option key={sem} value={sem}>
                        Semester {sem}
                      </option>
                    ))}
                  </select>
                </div>

                {isBTech && (
                  <div className="space-y-2">
                    <Label htmlFor="section">Section / Batch</Label>
                    <select
                      id="section"
                      name="section"
                      value={formData.section}
                      onChange={handleChange}
                      className={selectClassName}
                      required
                    >
                      <option value="">Select Section</option>
                      {SECTIONS.map((sec) => (
                        <option key={sec} value={sec}>
                          Section {sec}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    placeholder="At least 8 characters"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm Password</Label>
                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    placeholder="Confirm password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {/* <Alert className="border-blue-200 bg-blue-50">
                <Info className="h-4 w-4 text-blue-600" />
                <AlertTitle className="text-blue-900">Password Requirements</AlertTitle>
                <AlertDescription className="text-blue-800">
                  • At least 8 characters long
                  <br />• Mix of letters and numbers
                </AlertDescription>
              </Alert> */}

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="terms"
                  name="agreeTerms"
                  checked={formData.agreeTerms}
                  onChange={handleChange}
                  className="w-4 h-4 text-primary rounded border-gray-300 focus:ring-primary"
                />
                <label htmlFor="terms" className="text-sm">
                  I agree to the{' '}
                  <Link to="#" className="underline">
                    terms and conditions
                  </Link>
                </label>
              </div>
              {error && (
              <Alert variant="destructive" className="mb-4">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {success && (
              <Alert className="mb-4 border-green-200 bg-green-50">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <AlertTitle className="text-green-800">Success!</AlertTitle>
                <AlertDescription className="text-green-700">
                  Account created successfully. Redirecting to login...
                </AlertDescription>
              </Alert>
            )}
              <Button type="submit" className="w-full" disabled={loading || success}>
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating Account...
                  </>
                ) : success ? (
                  <>
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Account Created!
                  </>
                ) : (
                  'Sign Up'
                )}
              </Button>

              <div className="text-center text-sm">
                Already have an account?{' '}
                <Link to="/login" className="underline">
                  Sign in
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
