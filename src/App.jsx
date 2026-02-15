import React, { useState, useEffect } from 'react'

function ScrollProgressIndicator() {
  const [scrollProgress, setScrollProgress] = useState(0)

  useEffect(() => {
    const handleScroll = () => {
      const windowHeight = window.innerHeight
      const documentHeight = document.documentElement.scrollHeight - windowHeight
      const scrolled = window.scrollY
      const totalScroll = (scrolled / documentHeight) * 100
      setScrollProgress(totalScroll)
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <div className="fixed top-0 left-0 h-1 w-full bg-gray-200 z-50">
      <div
        className="h-full bg-gradient-to-r from-emerald-400 to-mint-600 transition-all duration-300"
        style={{ width: `${scrollProgress}%` }}
      />
    </div>
  )
}

function Hero() {
  return (
    <section className="bg-gradient-to-r from-emerald-400 to-sky-400 text-white w-full">
      <div className="px-6 py-20 flex flex-col lg:flex-row items-center gap-10">
        <div className="lg:w-1/2">
          <h1 className="text-4xl md:text-5xl font-extrabold">Mint Money — Earn on Your Terms</h1>
          <p className="mt-4 text-lg">Find hourly or daily gigs, or post short-term work and pay securely. Two user types — Employers & Gig Workers.</p>
          <div className="mt-6 flex flex-col sm:flex-row gap-4">
            <a href="#post-job" className="bg-white text-emerald-600 px-5 py-3 rounded-md font-semibold w-full sm:w-auto text-center">Post a Job</a>
            <a href="#find-gigs" className="border border-white px-5 py-3 rounded-md w-full sm:w-auto text-center">Find Gigs</a>
          </div>
        </div>
        <div className="lg:w-1/2">
          <div className="bg-white/30 rounded-xl p-8 backdrop-blur-sm">
            <h3 className="text-xl font-semibold">How it works</h3>
            <ol className="mt-4 space-y-2 text-sm">
              <li>1. Create a profile (worker or employer).</li>
              <li>2. Employers post gig listings with pay & schedule.</li>
              <li>3. Workers accept, complete, and get paid hourly/daily.</li>
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}

function Features() {
  return (
    <section className="py-16 bg-white dark:bg-gray-900 w-full">
      <div className="px-6">
        <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">For Employers & Workers</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 border border-gray-300 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800">
            <h3 className="font-semibold text-gray-900 dark:text-white">Employers</h3>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">Post gigs, set hourly/daily rates, and manage applicants. Pay securely after completion.</p>
            <ul className="mt-4 text-sm space-y-1 list-disc list-inside text-gray-700 dark:text-gray-300">
              <li>Post quick gigs</li>
              <li>Screen applicants</li>
              <li>Secure payments</li>
            </ul>
          </div>
          <div className="p-6 border border-gray-300 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800">
            <h3 className="font-semibold text-gray-900 dark:text-white">Gig Workers</h3>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">Browse nearby gigs, work hourly or daily, and get paid fast. Build reputation with ratings.</p>
            <ul className="mt-4 text-sm space-y-1 list-disc list-inside text-gray-700 dark:text-gray-300">
              <li>Flexible schedules</li>
              <li>Hourly & daily pay</li>
              <li>Ratings & reviews</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}

function HowItWorks() {
  return (
    <section className="bg-gray-50 dark:bg-gray-900 py-16 w-full">
      <div className="px-6 text-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Get started in 3 steps</h2>
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow dark:shadow-lg">
            <div className="text-3xl">📝</div>
            <h4 className="mt-4 font-semibold text-gray-900 dark:text-white">Sign Up</h4>
            <p className="text-sm mt-2 text-gray-600 dark:text-gray-300">Create a profile and choose your role.</p>
          </div>
          <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow dark:shadow-lg">
            <div className="text-3xl">🔎</div>
            <h4 className="mt-4 font-semibold text-gray-900 dark:text-white">Find or Post Gigs</h4>
            <p className="text-sm mt-2 text-gray-600 dark:text-gray-300">Browse listings or post a quick job.</p>
          </div>
          <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow dark:shadow-lg">
            <div className="text-3xl">💸</div>
            <h4 className="mt-4 font-semibold text-gray-900 dark:text-white">Work & Get Paid</h4>
            <p className="text-sm mt-2 text-gray-600 dark:text-gray-300">Complete work and receive hourly/daily payment.</p>
          </div>
        </div>
      </div>
    </section>
  )
}

function CTA() {
  return (
    <section className="py-12 w-full">
      <div className="px-6 text-center bg-emerald-600 text-white rounded-xl py-10">
        <h3 className="text-2xl font-bold">Ready to start earning or hiring?</h3>
        <div className="mt-6 flex justify-center gap-4">
          <a href="#signup" className="bg-white text-emerald-600 px-6 py-3 rounded-md font-semibold">Sign Up</a>
          <a href="#learn-more" className="border border-white px-6 py-3 rounded-md">Learn More</a>
        </div>
      </div>
    </section>
  )
}

function About() {
  return (
    <section className="py-16 bg-white dark:bg-gray-900 w-full">
      <div className="px-6">
        <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">About Mint Money</h2>
        <div className="space-y-6">
          <p className="text-lg text-gray-700 dark:text-gray-300">
            Mint Money is a gig-based marketplace connecting job providers with skilled workers. We believe in empowering people to earn on their own terms — whether you're looking for flexible hourly gigs or need quick help with short-term projects.
          </p>
          <p className="text-lg text-gray-700 dark:text-gray-300">
            Our platform makes it easy for employers to post gigs and find reliable workers, while giving gig workers access to opportunities that fit their schedule. With secure payments, transparent pricing, and community ratings, we're building trust one transaction at a time.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
            <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
              <div className="text-3xl mb-2">🎯</div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Our Mission</h3>
              <p className="text-sm text-gray-700 dark:text-gray-300">Connect workers and employers seamlessly for fair, flexible, and secure gig work.</p>
            </div>
            <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
              <div className="text-3xl mb-2">✨</div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Our Values</h3>
              <p className="text-sm text-gray-700 dark:text-gray-300">Transparency, reliability, and fairness in every interaction on our platform.</p>
            </div>
            <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
              <div className="text-3xl mb-2">🚀</div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Our Vision</h3>
              <p className="text-sm text-gray-700 dark:text-gray-300">Transform the future of work with flexible, accessible opportunities for everyone.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function App() {
  const [open, setOpen] = useState(false)
  const [isDark, setIsDark] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme')
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    const shouldBeDark = savedTheme ? savedTheme === 'dark' : prefersDark
    setIsDark(shouldBeDark)
    if (shouldBeDark) {
      document.documentElement.classList.add('dark')
    }
  }, [])

  const toggleTheme = () => {
    const newDarkMode = !isDark
    setIsDark(newDarkMode)
    localStorage.setItem('theme', newDarkMode ? 'dark' : 'light')
    if (newDarkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }

  return (
    <div className="min-h-screen font-sans text-gray-800 dark:text-gray-100 bg-white dark:bg-gray-950 w-full">
      <ScrollProgressIndicator />
      <header className="fixed top-1 left-0 right-0 py-4 bg-white dark:bg-gray-900 shadow-sm dark:shadow-lg z-40 w-full">
        <div className="px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="text-emerald-600 dark:text-emerald-400 font-bold text-lg uppercase tracking-wide">MINT MONEY</div>
              <img src="/assets/kiwi-fruit-svgrepo-com.svg" alt="Mint Money" className="h-6 w-6" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <nav className="hidden md:flex gap-6 items-center">
              <a href="#find-gigs" className="text-sm text-gray-800 dark:text-gray-200">Find Gigs</a>
              <a href="#post-job" className="text-sm text-gray-800 dark:text-gray-200">Post Job</a>
              <a href="#contact" className="text-sm text-gray-800 dark:text-gray-200">Contact</a>
              <a href="#signup" className="px-3 py-1 bg-mint text-white rounded-md text-sm">Sign Up</a>
            </nav>
            <div className="md:hidden">
              <button onClick={() => setOpen(!open)} aria-label="menu" className="p-2 rounded-md border border-gray-300 dark:border-gray-600">
                {open ? '✕' : '☰'}
              </button>
            </div>
          </div>
        </div>
        {/* mobile menu */}
        {open && (
          <div className="md:hidden border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
            <div className="flex flex-col px-6 py-4 gap-3">
              <a href="#find-gigs" className="text-gray-800 dark:text-gray-100">Find Gigs</a>
              <a href="#post-job" className="text-gray-800 dark:text-gray-100">Post Job</a>
              <a href="#contact" className="text-gray-800 dark:text-gray-100">Contact</a>
              <a href="#signup" className="inline-block mt-2 px-4 py-2 bg-mint text-white rounded-md">Sign Up</a>
            </div>
          </div>
        )}
      </header>
      {/* Fixed Chat Button */}
      <button onClick={() => setChatOpen(!chatOpen)} aria-label="open chat" className="fixed bottom-24 right-6 p-3 rounded-full bg-mint hover:bg-emerald-700 text-black shadow-lg z-40" title="Chat with us">
                <img src="/assets/chat-line-svgrepo-com.svg" alt="Chat" className="w-6 h-6" />
      </button>
      {/* Chat Dialog */}
      {chatOpen && (
        <div className="fixed inset-0 bg-black/20 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Chat with us</h3>
              <button onClick={() => setChatOpen(false)} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">✕</button>
            </div>
            <div className="p-4">
              <p className="text-gray-700 dark:text-gray-300 mb-4">Hi there! 👋 How can we help you today?</p>
              <textarea className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400" placeholder="Type your message here..." rows="4"></textarea>
            </div>
            <div className="flex justify-end gap-3 p-4 border-t border-gray-200 dark:border-gray-700">
              <button onClick={() => setChatOpen(false)} className="px-4 py-2 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700">
                Close
              </button>
              <button className="px-4 py-2 bg-mint text-white rounded-md hover:bg-emerald-700">
                Send
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Fixed Dark Mode Button */}
      <button onClick={toggleTheme} aria-label="toggle theme" className="fixed bottom-6 right-6 p-3 rounded-full border-2 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800 shadow-lg z-40" title={isDark ? 'Light mode' : 'Dark mode'} disabled={chatOpen}>
        {isDark ? '🔆' : '🌙'}
      </button>
      <main className="pt-16">
        <Hero />
        <Features />
        <section className="py-12 bg-white dark:bg-gray-900 w-full">
          <div className="px-6">
            <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">What people say</h2>
            <div className="flex md:grid md:grid-cols-3 gap-6 overflow-x-auto md:overflow-visible py-2">
              <div className="min-w-[260px] md:min-w-0 flex-shrink-0 p-6 bg-white dark:bg-gray-800 rounded-lg shadow dark:shadow-lg">
                <div className="flex items-center gap-4">
                  <img src="/assets/avatar1.svg" alt="avatar" className="testimonial-avatar rounded-full" />
                  <div>
                    <div className="font-semibold text-gray-900 dark:text-white">Sravani</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">Gig worker</div>
                  </div>
                </div>
                <p className="mt-4 text-sm text-gray-700 dark:text-gray-300">"Mint Money helped me find flexible daily gigs nearby. Payments are fast and reliable."</p>
              </div>
              <div className="min-w-[260px] md:min-w-0 flex-shrink-0 p-6 bg-white dark:bg-gray-800 rounded-lg shadow dark:shadow-lg">
                <div className="flex items-center gap-4">
                  <img src="/assets/avatar2.svg" alt="avatar" className="testimonial-avatar rounded-full" />
                  <div>
                    <div className="font-semibold text-gray-900 dark:text-white">Rahul V.</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">Employer</div>
                  </div>
                </div>
                <p className="mt-4 text-sm text-gray-700 dark:text-gray-300">"Posting quick gigs is so easy — great for short-term needs and event staffing."</p>
              </div>
              <div className="min-w-[260px] md:min-w-0 flex-shrink-0 p-6 bg-white dark:bg-gray-800 rounded-lg shadow dark:shadow-lg">
                <div className="flex items-center gap-4">
                  <img src="/assets/avatar3.svg" alt="avatar" className="testimonial-avatar rounded-full" />
                  <div>
                    <div className="font-semibold text-gray-900 dark:text-white">Karthik</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">Worker</div>
                  </div>
                </div>
                <p className="mt-4 text-sm text-gray-700 dark:text-gray-300">"I love the hourly pay options — perfect for building income between jobs."</p>
              </div>
            </div>
          </div>
        </section>
        <HowItWorks />
        <CTA />
        <About />
      </main>
      <footer className="bg-gray-900 dark:bg-gray-950 text-gray-300 dark:text-gray-400 py-8 mt-12 w-full">
        <div className="px-6 flex flex-col md:flex-row items-center">
          {/* <div>© {new Date().getFullYear()} MINT MONEY - </div> */}
          <div className="mt-4 md:mt-0">Contact: hello@mintmoney.in</div>
        </div>
      </footer>
    </div>
  )
}
