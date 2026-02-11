'use client'

import { useState } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Loader2, Copy, Download, RefreshCw, X, Send, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Label } from '@/components/ui/label'

// Agent ID
const LINKEDIN_AGENT_ID = '698c1b2bb4a5905ab2b7ad69'

// Sunset theme colors
const THEME_VARS = {
  '--background': '30 40% 98%',
  '--foreground': '20 40% 10%',
  '--card': '30 40% 96%',
  '--card-foreground': '20 40% 10%',
  '--popover': '30 40% 96%',
  '--popover-foreground': '20 40% 10%',
  '--primary': '24 95% 53%',
  '--primary-foreground': '30 40% 98%',
  '--secondary': '30 30% 90%',
  '--secondary-foreground': '20 40% 10%',
  '--muted': '30 30% 90%',
  '--muted-foreground': '20 25% 45%',
  '--accent': '12 80% 50%',
  '--accent-foreground': '30 40% 98%',
  '--destructive': '0 84% 60%',
  '--destructive-foreground': '30 40% 98%',
  '--border': '30 35% 88%',
  '--input': '30 30% 80%',
  '--ring': '24 95% 53%',
  '--radius': '0.875rem',
} as React.CSSProperties

// TypeScript interfaces
interface ArtifactFile {
  file_name: string
  file_type: string
  file_url: string
  file_size: number
  description: string
}

interface ModuleOutputs {
  artifact_files: ArtifactFile[]
}

interface LinkedInResponse {
  status: string
  result: string
  metadata?: {
    agent_id: string
    timestamp: string
  }
  module_outputs?: ModuleOutputs
}

interface AgentResult {
  success: boolean
  response: LinkedInResponse
  module_outputs?: ModuleOutputs
}

const TONE_OPTIONS = ['Professional', 'Casual', 'Inspirational', 'Educational']

export default function Home() {
  const [topic, setTopic] = useState('')
  const [tone, setTone] = useState('Professional')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<AgentResult | null>(null)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [imageError, setImageError] = useState(false)

  const handleGenerate = async () => {
    if (!topic.trim()) {
      setError('Please enter a topic for your LinkedIn post')
      return
    }

    setLoading(true)
    setError('')
    setResult(null)
    setImageError(false)

    try {
      const message = `Topic: ${topic}\nTone: ${tone}`
      const response = await callAIAgent(message, LINKEDIN_AGENT_ID)

      if (response.success) {
        setResult(response as AgentResult)
      } else {
        setError('Failed to generate post. Please try again.')
      }
    } catch (err) {
      setError('An error occurred while generating your post. Please try again.')
      console.error('Agent call error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = async () => {
    const caption = result?.response?.result
    if (!caption) return

    try {
      await navigator.clipboard.writeText(caption)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const handleDownload = () => {
    const files = Array.isArray(result?.module_outputs?.artifact_files)
      ? result.module_outputs.artifact_files
      : []
    const imageUrl = files[0]?.file_url
    const imageName = files[0]?.file_name || 'linkedin_post_image.png'

    if (!imageUrl) return

    const link = document.createElement('a')
    link.href = imageUrl
    link.download = imageName
    link.target = '_blank'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleClear = () => {
    setTopic('')
    setTone('Professional')
    setResult(null)
    setError('')
    setCopied(false)
    setImageError(false)
  }

  const handleRegenerate = () => {
    handleGenerate()
  }

  const caption = result?.response?.result || ''
  const files = Array.isArray(result?.module_outputs?.artifact_files)
    ? result.module_outputs.artifact_files
    : []
  const imageUrl = files[0]?.file_url || ''
  const imageDescription = files[0]?.description || 'Generated LinkedIn post image'

  return (
    <div
      style={THEME_VARS}
      className="min-h-screen bg-gradient-to-br from-[hsl(30,40%,98%)] via-[hsl(25,50%,96%)] to-[hsl(20,45%,94%)] text-foreground font-sans"
    >
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight leading-relaxed text-[hsl(20,40%,10%)] mb-2">
            LinkedIn Post Generator
          </h1>
          <p className="text-lg text-muted-foreground tracking-tight">
            Create engaging LinkedIn posts with AI-generated captions and professional images
          </p>
        </div>

        {/* Input Section */}
        <Card className="backdrop-blur-[16px] bg-[hsl(30,40%,96%)]/75 border border-[rgba(255,255,255,0.18)] rounded-[0.875rem] shadow-md mb-6">
          <CardHeader>
            <CardTitle className="text-xl font-medium tracking-tight">Create Your Post</CardTitle>
            <CardDescription className="text-muted-foreground">
              Enter a topic and select a tone to generate a professional LinkedIn post
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="topic" className="text-sm font-medium">
                Topic
              </Label>
              <Textarea
                id="topic"
                placeholder="e.g., Leadership lessons from startup failures, tips for remote team management, insights on industry trends..."
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="min-h-[120px] resize-none bg-[hsl(30,30%,80%)] border-border rounded-[0.875rem] focus:ring-primary"
                maxLength={500}
              />
              <div className="flex justify-between items-center">
                <p className="text-xs text-muted-foreground">
                  Be specific about your topic for better results
                </p>
                <p className="text-xs text-muted-foreground">
                  {topic.length}/500
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="tone" className="text-sm font-medium">
                Tone
              </Label>
              <Select value={tone} onValueChange={setTone}>
                <SelectTrigger
                  id="tone"
                  className="bg-[hsl(30,30%,80%)] border-border rounded-[0.875rem] focus:ring-primary"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-card border-border rounded-[0.875rem]">
                  {TONE_OPTIONS.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {error && (
              <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-[0.875rem] text-destructive text-sm">
                {error}
              </div>
            )}

            <Button
              onClick={handleGenerate}
              disabled={loading || !topic.trim()}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground rounded-[0.875rem] h-12 font-medium tracking-tight transition-all duration-300 shadow-md"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Generating Your Post...
                </>
              ) : (
                <>
                  <Send className="mr-2 h-5 w-5" />
                  Generate Post
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Output Section */}
        {result && (
          <div className="space-y-6">
            {/* Action Bar */}
            <div className="flex justify-end gap-3">
              <Button
                onClick={handleRegenerate}
                disabled={loading}
                variant="outline"
                className="border-border bg-background/50 hover:bg-muted rounded-[0.875rem] font-medium tracking-tight"
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                Regenerate
              </Button>
              <Button
                onClick={handleClear}
                variant="outline"
                className="border-border bg-background/50 hover:bg-muted rounded-[0.875rem] font-medium tracking-tight"
              >
                <X className="mr-2 h-4 w-4" />
                Clear
              </Button>
            </div>

            {/* Two-Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Caption Card */}
              <Card className="backdrop-blur-[16px] bg-[hsl(30,40%,96%)]/75 border border-[rgba(255,255,255,0.18)] rounded-[0.875rem] shadow-md">
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-xl font-medium tracking-tight">
                      LinkedIn Caption
                    </CardTitle>
                    <Button
                      onClick={handleCopy}
                      size="sm"
                      variant="outline"
                      className="border-border bg-background/50 hover:bg-muted rounded-[0.875rem]"
                    >
                      {copied ? (
                        <>
                          <CheckCircle className="mr-2 h-4 w-4 text-accent" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="mr-2 h-4 w-4" />
                          Copy
                        </>
                      )}
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="prose prose-sm max-w-none">
                      {caption.split('\n').map((line, i) => {
                        // Style hashtags distinctly
                        if (line.includes('#')) {
                          const parts = line.split(/(#\w+)/g)
                          return (
                            <p key={i} className="text-sm leading-relaxed mb-2">
                              {parts.map((part, j) =>
                                part.startsWith('#') ? (
                                  <span key={j} className="text-accent font-medium">
                                    {part}
                                  </span>
                                ) : (
                                  part
                                )
                              )}
                            </p>
                          )
                        }
                        // Handle emojis and regular text
                        if (!line.trim()) {
                          return <div key={i} className="h-2" />
                        }
                        return (
                          <p key={i} className="text-sm leading-relaxed mb-2 text-foreground">
                            {line}
                          </p>
                        )
                      })}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Image Card */}
              <Card className="backdrop-blur-[16px] bg-[hsl(30,40%,96%)]/75 border border-[rgba(255,255,255,0.18)] rounded-[0.875rem] shadow-md">
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-xl font-medium tracking-tight">
                      Post Image
                    </CardTitle>
                    {imageUrl && !imageError && (
                      <Button
                        onClick={handleDownload}
                        size="sm"
                        variant="outline"
                        className="border-border bg-background/50 hover:bg-muted rounded-[0.875rem]"
                      >
                        <Download className="mr-2 h-4 w-4" />
                        Download
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  {imageUrl && !imageError ? (
                    <div className="relative rounded-[0.875rem] overflow-hidden border border-border shadow-md">
                      <img
                        src={imageUrl}
                        alt={imageDescription}
                        className="w-full h-auto object-contain"
                        style={{ maxHeight: '500px', aspectRatio: '1200/627' }}
                        onError={() => setImageError(true)}
                      />
                    </div>
                  ) : imageUrl && imageError ? (
                    <div className="flex flex-col items-center justify-center p-12 bg-muted rounded-[0.875rem] border border-border">
                      <p className="text-sm text-muted-foreground mb-4">
                        Image failed to load
                      </p>
                      <a
                        href={imageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-primary hover:underline"
                      >
                        Open image in new tab
                      </a>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center p-12 bg-muted rounded-[0.875rem] border border-border">
                      <p className="text-sm text-muted-foreground">
                        No image generated
                      </p>
                    </div>
                  )}
                  {files[0]?.description && !imageError && (
                    <p className="text-xs text-muted-foreground mt-4 italic">
                      {files[0].description}
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!result && !loading && (
          <div className="text-center py-16">
            <div className="backdrop-blur-[16px] bg-[hsl(30,40%,96%)]/50 border border-[rgba(255,255,255,0.18)] rounded-[0.875rem] shadow-md p-12 max-w-2xl mx-auto">
              <h3 className="text-xl font-medium tracking-tight mb-3 text-foreground">
                Ready to Create Your LinkedIn Post?
              </h3>
              <p className="text-muted-foreground leading-relaxed mb-6">
                Enter a topic above and click Generate Post to create a professional LinkedIn post with an AI-generated caption and image.
              </p>
              <div className="grid grid-cols-2 gap-4 text-left">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-foreground">Professional Tone</p>
                  <p className="text-xs text-muted-foreground">Formal, business-focused content</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-foreground">Casual Tone</p>
                  <p className="text-xs text-muted-foreground">Friendly, conversational style</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-foreground">Inspirational Tone</p>
                  <p className="text-xs text-muted-foreground">Motivational, uplifting messages</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-foreground">Educational Tone</p>
                  <p className="text-xs text-muted-foreground">Informative, teaching-focused</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Agent Info */}
        <Card className="backdrop-blur-[16px] bg-[hsl(30,40%,96%)]/50 border border-[rgba(255,255,255,0.18)] rounded-[0.875rem] shadow-sm mt-8">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-1">Powered by</p>
                <p className="text-sm font-medium text-foreground">LinkedIn Post Generator Agent</p>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-accent animate-pulse" />
                <span className="text-xs text-muted-foreground">
                  {loading ? 'Generating...' : 'Ready'}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
