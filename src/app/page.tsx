'use client'

import { useState, useEffect } from 'react'
import { StackInput } from '@/components/StackInput'
import { ExplanationCard } from '@/components/ExplanationCard'
import { Toast } from '@/components/Toast'
import { askAI } from '@/lib/ai'

interface StackItem {
  id: string
  rawTrace: string
  errorType: string
  filePath: string
  explanation: string
  fix: string
  docsUrl: string
  timestamp: string
  resolved: boolean
  language: string
}

const initialItems: StackItem[] = [
  {
    id: '1',
    rawTrace: "Error: Minified React error #185; visit https://reactjs.org/docs/error-decoder.html?invariant=185 for the full message or use the non-minified dev environment for full errors and additional helpful warnings.\n    at ra (https://static.js/react-dom.production.min.js:12:456)\n    at https://static.js/main.abc123.js:45:12",
    errorType: 'React Render Loop',
    filePath: 'src/components/Dashboard.tsx',
    explanation: 'This error occurs when a component triggers too many re-renders in a recursive loop. This typically happens when setState is called during the render phase or within a useEffect hook without proper dependency management, causing an infinite update cycle.',
    fix: 'Add an empty dependency array to useEffect or ensure all dependencies are properly listed. Move setState calls to event handlers rather than during render.',
    docsUrl: 'https://react.dev/reference/react/useEffect',
    timestamp: '2024-03-15T14:30:00Z',
    resolved: false,
    language: 'React'
  },
  {
    id: '2',
    rawTrace: "Error: Cannot find module 'express'\n    at Function.Module._resolveFilename (internal/modules/cjs/loader.js:902:15)\n    at Function.Module._load (internal/modules/cjs/loader.js:746:27)\n    at Module.require (internal/modules/cjs/loader.js:974:19)",
    errorType: 'Module Not Found',
    filePath: 'server/index.js',
    explanation: 'Node.js cannot locate the express package in your node_modules directory. This usually occurs when dependencies are not installed or when the package was accidentally removed from package.json during a merge conflict.',
    fix: 'Run npm install express or yarn add express to install the missing dependency. Ensure it is listed in your package.json dependencies.',
    docsUrl: 'https://nodejs.org/api/modules.html',
    timestamp: '2024-03-14T09:15:00Z',
    resolved: true,
    language: 'Node.js'
  },
  {
    id: '3',
    rawTrace: "TypeScript error: Property 'map' does not exist on type 'unknown'.\n    const items = data.map(item => item.id);\n                      ^^^",
    errorType: 'Type Inference Error',
    filePath: 'src/utils/parser.ts',
    explanation: 'TypeScript cannot guarantee that the data variable is an array, so it does not recognize the map method. This commonly happens when fetching data from an API without proper type annotations or when the variable could be null.',
    fix: 'Add explicit type annotation: const items = (data as Array<{id: string}>).map(...) or use type guards to check if Array.isArray(data) before mapping.',
    docsUrl: 'https://www.typescriptlang.org/docs/handbook/2/everyday-types.html',
    timestamp: '2024-03-13T16:45:00Z',
    resolved: false,
    language: 'TypeScript'
  },
  {
    id: '4',
    rawTrace: "IndentationError: unexpected indent\n    def calculate_total():\n    ^\nIndentationError: unexpected indent",
    errorType: 'Indentation Error',
    filePath: 'app/calculator.py',
    explanation: 'Python uses indentation to define code blocks, and this error indicates inconsistent use of tabs and spaces or an unexpected indentation level. Python requires exactly 4 spaces per indentation level in standard conventions.',
    fix: 'Ensure consistent use of spaces throughout the file. Configure your editor to insert 4 spaces when pressing Tab. Remove the extra indent before the function definition.',
    docsUrl: 'https://docs.python.org/3/reference/lexical_analysis.html#indentation',
    timestamp: '2024-03-12T11:20:00Z',
    resolved: true,
    language: 'Python'
  },
  {
    id: '5',
    rawTrace: "Error: Image with src \"/hero.jpg\" requires 'width' and 'height' properties or 'fill' property.\n    at Image (node_modules/next/dist/client/image.tsx:123:11)",
    errorType: 'Next.js Image Optimization',
    filePath: 'src/app/page.tsx',
    explanation: 'The Next.js Image component requires explicit dimensions to prevent layout shift and enable proper optimization. Without width and height, the browser cannot reserve space for the image while it loads, causing cumulative layout shift.',
    fix: 'Add width={800} height={600} props to the Image component, or use fill={true} with a parent container that has position: relative and defined dimensions.',
    docsUrl: 'https://nextjs.org/docs/app/api-reference/components/image',
    timestamp: '2024-03-11T08:00:00Z',
    resolved: false,
    language: 'Next.js'
  },
  {
    id: '6',
    rawTrace: "Error: connect ETIMEDOUT 10.0.0.5:5432\n    at TCPConnectWrap.afterConnect [as oncomplete] (net.js:1141:16)\n    at Connection.connectingErrorHandler (/app/node_modules/pg/lib/connection.js:102:24)",
    errorType: 'Database Connection Timeout',
    filePath: 'config/database.ts',
    explanation: 'The application cannot establish a connection to the PostgreSQL database within the allotted timeout period. This typically indicates network connectivity issues, firewall rules blocking the port, or the database server being overloaded.',
    fix: 'Check that the DATABASE_URL environment variable is correct. Verify the database server is running and accessible. Increase connectionTimeoutMillis in the Pool configuration.',
    docsUrl: 'https://node-postgres.com/apis/pool',
    timestamp: '2024-03-10T19:30:00Z',
    resolved: true,
    language: 'PostgreSQL'
  },
  {
    id: '7',
    rawTrace: "TypeError: Cannot read property 'name' of undefined\n    at UserProfile.render (src/components/UserProfile.tsx:42:15)\n    at UserProfile.componentDidMount",
    errorType: 'Null Reference Error',
    filePath: 'src/components/UserProfile.tsx',
    explanation: 'The code attempts to access the name property on an object that is undefined. This occurs when the user data has not loaded yet from the API, or when the API returned null for a missing user record.',
    fix: 'Use optional chaining: user?.name or add a null check before accessing properties. Provide a default value: user?.name || \"Anonymous\".',
    docsUrl: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors/Unexpected_type',
    timestamp: '2024-03-09T13:10:00Z',
    resolved: false,
    language: 'JavaScript'
  },
  {
    id: '8',
    rawTrace: "error[E0382]: borrow of moved value: `user`\n    --> src/main.rs:15:24\n     |\n  12 |     let user = get_user();\n     |         ---- move occurs because `user` has type `User`, which does not implement the `Copy` trait",
    errorType: 'Ownership Violation',
    filePath: 'src/main.rs',
    explanation: 'Rust ownership system prevents using a value after it has been moved to another scope. The user variable was consumed by a previous function call and is no longer valid in the current scope.',
    fix: 'Clone the value before moving: get_user(user.clone()) or pass by reference: get_user(&user). Alternatively, restructure the code to avoid the move.',
    docsUrl: 'https://doc.rust-lang.org/book/ch04-02-references-and-borrowing.html',
    timestamp: '2024-03-08T10:45:00Z',
    resolved: true,
    language: 'Rust'
  },
  {
    id: '9',
    rawTrace: "Error response from daemon: driver failed programming external connectivity on endpoint nginx: Bind for 0.0.0.0:80 failed: port is already allocated",
    errorType: 'Port Conflict',
    filePath: 'docker-compose.yml',
    explanation: 'Docker cannot bind the container port 80 to the host port 80 because another process is already using that port. This commonly happens when another instance of the container is running or a system service is bound to port 80.',
    fix: 'Stop the conflicting container with docker stop <id> or use a different host port mapping: \"8080:80\". Check running containers with docker ps.',
    docsUrl: 'https://docs.docker.com/config/containers/container-networking/',
    timestamp: '2024-03-07T16:20:00Z',
    resolved: false,
    language: 'Docker'
  },
  {
    id: '10',
    rawTrace: "Auto-merging src/App.tsx\nCONFLICT (content): Merge conflict in src/App.tsx\nAutomatic merge failed; fix conflicts and then commit the result.",
    errorType: 'Git Merge Conflict',
    filePath: 'src/App.tsx',
    explanation: 'Git detected conflicting changes in the App.tsx file between your current branch and the branch being merged. Both branches modified the same lines of code, and Git cannot automatically determine which version to keep.',
    fix: 'Open the file and resolve the conflict markers (<<<<<<< HEAD). Remove the markers and unwanted code sections. Stage the file with git add and complete the merge with git commit.',
    docsUrl: 'https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging',
    timestamp: '2024-03-06T09:00:00Z',
    resolved: true,
    language: 'Git'
  },
  {
    id: '11',
    rawTrace: "warn - The class `text-gray-950` does not exist. If you're sure the class exists, make sure that any `@import` statements are being properly processed.",
    errorType: 'Tailwind Class Not Found',
    filePath: 'src/styles/globals.css',
    explanation: 'Tailwind CSS cannot find the text-gray-950 class in its generated stylesheet. This occurs when using a color that is not defined in the tailwind.config.js theme or when the content configuration does not include the file using this class.',
    fix: 'Add the color to tailwind.config.js theme.extend.colors or use an existing color like text-gray-900. Ensure your content array includes all template files.',
    docsUrl: 'https://tailwindcss.com/docs/content-configuration',
    timestamp: '2024-03-05T14:15:00Z',
    resolved: false,
    language: 'CSS'
  },
  {
    id: '12',
    rawTrace: "PrismaClientKnownRequestError: Unique constraint failed on the fields: (`email`)\n    at RequestHandler.handleErrorResponse (/app/node_modules/@prisma/client/runtime/index.js:123:456)",
    errorType: 'Database Constraint Violation',
    filePath: 'src/app/api/users/route.ts',
    explanation: 'Prisma attempted to insert or update a record with an email address that already exists in the database. The email field has a unique constraint, preventing duplicate values to maintain data integrity.',
    fix: 'Check if the email exists before creating: await prisma.user.findUnique({where: {email}}). If found, return a 409 Conflict error. Otherwise, proceed with creation.',
    docsUrl: 'https://www.prisma.io/docs/reference/api-reference/error-reference#p2002',
    timestamp: '2024-03-04T11:30:00Z',
    resolved: true,
    language: 'Prisma'
  }
]

export default function Home() {
  const [activeTab, setActiveTab] = useState<'home' | 'dashboard' | 'settings'>('home')
  const [items, setItems] = useState<StackItem[]>(initialItems)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<'date' | 'type' | 'resolved'>('date')
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error'} | null>(null)
  const [userName, setUserName] = useState('Alex Chen')
  const [isDarkMode, setIsDarkMode] = useState(true)
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
    const saved = localStorage.getItem('stackItems')
    const savedUser = localStorage.getItem('stackUserName')
    const savedDark = localStorage.getItem('stackDarkMode')
    
    if (saved) {
      try {
        setItems(JSON.parse(saved))
      } catch {}
    }
    if (savedUser) setUserName(savedUser)
    if (savedDark) setIsDarkMode(JSON.parse(savedDark))
  }, [])

  useEffect(() => {
    if (isClient) {
      localStorage.setItem('stackItems', JSON.stringify(items))
    }
  }, [items, isClient])

  useEffect(() => {
    if (isClient) {
      localStorage.setItem('stackUserName', userName)
    }
  }, [userName, isClient])

  useEffect(() => {
    if (isClient) {
      localStorage.setItem('stackDarkMode', JSON.stringify(isDarkMode))
    }
  }, [isDarkMode, isClient])

  const handleAddTrace = async (rawTrace: string) => {
    if (!rawTrace.trim()) {
      setToast({ message: 'Please enter a stack trace', type: 'error' })
      return
    }
    
    setLoading(true)
    try {
      const errorMatch = rawTrace.match(/(Error|Exception|TypeError|ReferenceError):?\s*([^\n]+)/)
      const fileMatch = rawTrace.match(/(?:at\s+)?(?:.*?)\s*\(?([^)]+?:\d+:\d+)\)?/)
      
      const errorType = errorMatch ? (errorMatch[2] || errorMatch[1]) : 'Unknown Error'
      const filePath = fileMatch ? fileMatch[1].split(':')[0] : 'unknown file'
      
      const systemPrompt = 'You are a senior developer explaining errors. Provide a concise 2-sentence explanation and a one-line code fix. Return JSON with fields: explanation, fix, docsUrl, language.'
      const prompt = `Analyze this error and return JSON:\n\n${rawTrace}\n\nReturn format: {"explanation": "...", "fix": "...", "docsUrl": "...", "language": "..."}`
      
      let aiResponse
      try {
        aiResponse = await askAI(prompt, systemPrompt)
      } catch {
        aiResponse = '{"explanation": "API key not configured. Add NVIDIA_API_KEY to .env.local.", "fix": "Configure API key to enable AI analysis.", "docsUrl": "https://github.com", "language": "Unknown"}'
      }
      
      let parsed
      try {
        parsed = JSON.parse(aiResponse)
      } catch {
        parsed = {
          explanation: aiResponse.substring(0, 200),
          fix: 'See explanation above',
          docsUrl: 'https://developer.mozilla.org',
          language: 'Unknown'
        }
      }
      
      const newItem: StackItem = {
        id: Date.now().toString(),
        rawTrace,
        errorType,
        filePath,
        explanation: parsed.explanation,
        fix: parsed.fix,
        docsUrl: parsed.docsUrl || 'https://developer.mozilla.org',
        timestamp: new Date().toISOString(),
        resolved: false,
        language: parsed.language || 'JavaScript'
      }
      
      setItems(prev => [newItem, ...prev])
      setToast({ message: 'Stack trace analyzed successfully', type: 'success' })
    } catch {
      setToast({ message: 'Failed to analyze trace', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = (id: string) => {
    setItems(prev => prev.filter(i => i.id !== id))
    setToast({ message: 'Item deleted', type: 'success' })
  }

  const toggleResolved = (id: string) => {
    setItems(prev => prev.map(i => i.id === id ? { ...i, resolved: !i.resolved } : i))
  }

  const handleExport = () => {
    const data = JSON.stringify(items, null, 2)
    navigator.clipboard.writeText(data)
    setToast({ message: 'Data copied to clipboard', type: 'success' })
  }

  const clearAllData = () => {
    setItems([])
    setToast({ message: 'All data cleared', type: 'success' })
  }

  const filteredItems = items
    .filter(i => 
      i.errorType.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.rawTrace.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.language.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'date') return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      if (sortBy === 'type') return a.errorType.localeCompare(b.errorType)
      if (sortBy === 'resolved') return Number(a.resolved) - Number(b.resolved)
      return 0
    })

  const stats = {
    total: items.length,
    resolved: items.filter(i => i.resolved).length,
    byLanguage: items.reduce((acc, i) => {
      acc[i.language] = (acc[i.language] || 0) + 1
      return acc
    }, {} as Record<string, number>)
  }

  if (!isClient) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="animate-pulse flex space-x-4">
          <div className="h-12 w-12 bg-[#141414] rounded-full"></div>
          <div className="space-y-2">
            <div className="h-4 w-48 bg-[#141414] rounded"></div>
            <div className="h-4 w-32 bg-[#141414] rounded"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-[#0a0a0a]' : 'bg-gray-50'} transition-colors duration-150`}>
      <nav className="sticky top-0 z-50 h-12 border-b border-white/[.08] bg-[#0a0a0a]/80 backdrop-blur-md">
        <div className="max-w-[1200px] mx-auto px-4 h-full flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-[#a78bfa]"></div>
            <span className="text-white font-medium text-sm tracking-tight">StackTranslate</span>
          </div>
          <div className="flex gap-1">
            <button
              onClick={() => setActiveTab('home')}
              className={`px-3 py-1.5 rounded-full text-[13px] font-medium transition-all ${
                activeTab === 'home' 
                  ? 'bg-[#a78bfa]/10 text-[#a78bfa]' 
                  : 'text-white/60 hover:text-white hover:bg-white/5'
              }`}
            >
              Home
            </button>
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-3 py-1.5 rounded-full text-[13px] font-medium transition-all ${
                activeTab === 'dashboard' 
                  ? 'bg-[#a78bfa]/10 text-[#a78bfa]' 
                  : 'text-white/60 hover:text-white hover:bg-white/5'
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`px-3 py-1.5 rounded-full text-[13px] font-medium transition-all ${
                activeTab === 'settings' 
                  ? 'bg-[#a78bfa]/10 text-[#a78bfa]' 
                  : 'text-white/60 hover:text-white hover:bg-white/5'
              }`}
            >
              Settings
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-[1200px] mx-auto px-4 py-6">
        {activeTab === 'home' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
              <div>
                <h1 className="text-white text-xl font-semibold tracking-tight">Error Decoder</h1>
                <p className="text-white/60 text-sm mt-1">Paste cryptic stack traces to get human-readable explanations</p>
              </div>
              <div className="flex gap-3 w-full sm:w-auto">
                <input
                  type="text"
                  placeholder="Search errors..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-8 px-3 rounded-lg bg-[#141414] border border-white/[.08] text-white text-[13px] placeholder:text-white/40 focus:border-[#a78bfa] focus:outline-none transition-colors flex-1 sm:w-64"
                />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="h-8 px-3 rounded-lg bg-[#141414] border border-white/[.08] text-white text-[13px] focus:border-[#a78bfa] focus:outline-none cursor-pointer"
                >
                  <option value="date">Sort by Date</option>
                  <option value="type">Sort by Type</option>
                  <option value="resolved">Sort by Status</option>
                </select>
              </div>
            </div>

            <StackInput onSubmit={handleAddTrace} loading={loading} />

            {filteredItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-12 h-12 rounded-full bg-[#141414] border border-white/[.08] flex items-center justify-center mb-4">
                  <svg className="w-6 h-6 text-white/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3 className="text-white font-medium text-sm">No stack traces found</h3>
                <p className="text-white/60 text-[13px] mt-1 max-w-sm">Paste your first cryptic error above to get an AI-powered explanation and fix.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {filteredItems.map((item) => (
                  <ExplanationCard
                    key={item.id}
                    item={item}
                    onDelete={() => handleDelete(item.id)}
                    onToggleResolved={() => toggleResolved(item.id)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <h1 className="text-white text-xl font-semibold tracking-tight">Dashboard</h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-[#141414] rounded-[20px] border border-white/[.08] p-4">
                <div className="text-white/60 text-[13px] mb-1">Total Errors</div>
                <div className="text-white text-2xl font-semibold tabular-nums">{stats.total}</div>
              </div>
              <div className="bg-[#141414] rounded-[20px] border border-white/[.08] p-4">
                <div className="text-white/60 text-[13px] mb-1">Resolved</div>
                <div className="text-[#a78bfa] text-2xl font-semibold tabular-nums">{stats.resolved}</div>
              </div>
              <div className="bg-[#141414] rounded-[20px] border border-white/[.08] p-4">
                <div className="text-white/60 text-[13px] mb-1">Resolution Rate</div>
                <div className="text-white text-2xl font-semibold tabular-nums">
                  {stats.total > 0 ? Math.round((stats.resolved / stats.total) * 100) : 0}%
                </div>
              </div>
              <div className="bg-[#141414] rounded-[20px] border border-white/[.08] p-4">
                <div className="text-white/60 text-[13px] mb-1">Pending</div>
                <div className="text-white text-2xl font-semibold tabular-nums">{stats.total - stats.resolved}</div>
              </div>
            </div>
            
            <div className="bg-[#141414] rounded-[20px] border border-white/[.08] p-4">
              <h2 className="text-white font-medium text-sm mb-4">Errors by Language</h2>
              <div className="space-y-3">
                {Object.entries(stats.byLanguage).map(([lang, count]) => (
                  <div key={lang} className="flex items-center gap-3">
                    <div className="w-24 text-white/60 text-[13px]">{lang}</div>
                    <div className="flex-1 h-2 bg-white/[.08] rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-[#a78bfa] rounded-full transition-all"
                        style={{ width: `${(count / stats.total) * 100}%` }}
                      />
                    </div>
                    <div className="w-8 text-white text-[13px] tabular-nums text-right">{count}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-[#141414] rounded-[20px] border border-white/[.08] p-4">
              <h2 className="text-white font-medium text-sm mb-4">Recent Activity</h2>
              <div className="space-y-2">
                {items.slice(0, 5).map(item => (
                  <div key={item.id} className="flex items-center justify-between py-2 border-b border-white/[.04] last:border-0">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${item.resolved ? 'bg-[#30a46c]' : 'bg-[#f0a000]'}`} />
                      <span className="text-white text-[13px]">{item.errorType}</span>
                    </div>
                    <span className="text-white/40 text-[12px]">{new Date(item.timestamp).toLocaleDateString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="max-w-md space-y-6">
            <h1 className="text-white text-xl font-semibold tracking-tight">Settings</h1>
            
            <div className="bg-[#141414] rounded-[20px] border border-white/[.08] p-4 space-y-4">
              <div>
                <label className="block text-white text-[13px] font-medium mb-2">Display Name</label>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="e.g., Sarah Chen"
                  className="w-full h-8 px-3 rounded-lg bg-[#0a0a0a] border border-white/[.08] text-white text-[13px] placeholder:text-white/40 focus:border-[#a78bfa] focus:outline-none transition-colors"
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-white text-[13px] font-medium">Dark Mode</div>
                  <div className="text-white/60 text-[12px]">Toggle between dark and light theme</div>
                </div>
                <button
                  onClick={() => setIsDarkMode(!isDarkMode)}
                  className={`w-11 h-6 rounded-full transition-colors relative ${isDarkMode ? 'bg-[#a78bfa]' : 'bg-white/20'}`}
                >
                  <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${isDarkMode ? 'left-6' : 'left-1'}`} />
                </button>
              </div>
            </div>

            <div className="bg-[#141414] rounded-[20px] border border-white/[.08] p-4 space-y-3">
              <h3 className="text-white text-[13px] font-medium">Data Management</h3>
              <button
                onClick={handleExport}
                className="w-full h-8 px-4 bg-white text-black font-medium rounded-full text-[13px] hover:bg-gray-200 active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                </svg>
                Export Data to Clipboard
              </button>
              <button
                onClick={clearAllData}
                className="w-full h-8 px-4 bg-[#e5484d]/10 border border-[#e5484d]/30 text-[#e5484d] font-medium rounded-full text-[13px] hover:bg-[#e5484d]/20 active:scale-95 transition-all"
              >
                Clear All Data
              </button>
            </div>
          </div>
        )}
      </main>

      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={() => setToast(null)} 
        />
      )}
    </div>
  )
}