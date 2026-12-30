'use client'

import { useState, useEffect } from 'react'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { Menu, X, Sun, Moon, Github, ExternalLink, Heart, Sparkles } from 'lucide-react'
import { ConverterGrid, CategoryTabs } from '@/components/Converter'
import { categories, type ConverterCategory } from '@/lib/converters'

const cn = (...inputs: (string | undefined | null | false)[]) => twMerge(clsx(inputs))

export default function HomePage() {
  const [selectedCategory, setSelectedCategory] = useState<ConverterCategory | 'all'>('all')
  const [activeConverterId, setActiveConverterId] = useState<string | null>(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [darkMode, setDarkMode] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const saved = localStorage.getItem('theme')
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    const isDark = saved ? saved === 'dark' : prefersDark
    setDarkMode(isDark)
    document.documentElement.classList.toggle('dark', isDark)
  }, [])

  const toggleDarkMode = () => {
    const next = !darkMode
    setDarkMode(next)
    localStorage.setItem('theme', next ? 'dark' : 'light')
    document.documentElement.classList.toggle('dark', next)
  }

  const totalConverters = categories.reduce((sum, cat) => {
    const catConverters = require('@/lib/converters').converters.filter((c: any) => c.category === cat.id)
    return sum + catConverters.length
  }, 0)

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-200">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <a href="/" className="flex items-center gap-2" aria-label="Accueil">
                <div className="p-2 rounded-xl bg-gradient-to-br from-primary to-primary/70">
                  <Sparkles className="w-5 h-5 text-primary-foreground" />
                </div>
                <span className="font-bold text-xl text-foreground">Convertisseur</span>
              </a>
            </div>

            <nav className="hidden md:flex items-center gap-1" aria-label="Navigation principale">
              <CategoryTabs activeCategory={selectedCategory} onChange={setSelectedCategory} />
            </nav>

            <div className="flex items-center gap-2">
              <button
                onClick={toggleDarkMode}
                className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                aria-label={darkMode ? 'Mode clair' : 'Mode sombre'}
              >
                {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>

              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:flex p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                aria-label="GitHub"
              >
                <Github className="w-5 h-5" />
              </a>

              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile category tabs */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-border/50 py-3 animate-in slide-in-from-top-2 duration-200">
            <CategoryTabs activeCategory={selectedCategory} onChange={setSelectedCategory} />
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <section className="mb-10 text-center" aria-labelledby="hero-title">
          <h1 id="hero-title" className="text-4xl sm:text-5xl font-bold tracking-tight text-foreground mb-4">
            Convertisseur <span className="text-primary">Universel</span>
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-6">
            {totalConverters}+ outils de conversion pour développeurs et designers.
            100% côté client, gratuit, sans tracking, sans publicité.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Heart className="w-4 h-4 text-red-500" aria-hidden="true" />
              Fait avec Next.js + Tailwind + TypeScript
            </span>
            <span className="flex items-center gap-1.5">
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
              Déployable sur Cloudflare Pages / Vercel gratuitement
            </span>
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" aria-hidden="true" />
              Zéro backend, zéro maintenance
            </span>
          </div>
        </section>

        {/* Search / Quick Access */}
        <div className="mb-8">
          <label htmlFor="search" className="sr-only">Rechercher un convertisseur</label>
          <div className="relative max-w-xl mx-auto">
            <input
              type="search"
              id="search"
              placeholder="Rechercher un convertisseur… (ex: hex, json, timestamp, jwt)"
              className="w-full px-4 py-3 pl-11 bg-background border border-input rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
              onChange={(e) => {
                const query = e.target.value.toLowerCase().trim()
                if (!query) {
                  setSelectedCategory('all')
                  return
                }
                // Auto-sélection de catégorie basée sur la recherche
                const matched = require('@/lib/converters').converters.find((c: any) => 
                  c.name.toLowerCase().includes(query) || 
                  c.id.includes(query) ||
                  c.category.includes(query)
                )
                if (matched) setSelectedCategory(matched.category)
              }}
            />
            <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        {/* Converters Grid */}
        <ConverterGrid
          selectedCategory={selectedCategory}
          activeConverterId={activeConverterId}
          onSelectConverter={setActiveConverterId}
        />

        {/* Empty state for search */}
        {selectedCategory !== 'all' && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">
              Aucun convertisseur dans cette catégorie pour votre recherche.
            </p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
            <p>
              Convertisseur Universel — Open source, gratuit, sans tracking.
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="underline hover:text-foreground ml-1">
                Voir sur GitHub
              </a>
            </p>
            <div className="flex items-center gap-4">
              <a href="#colors" className="hover:text-foreground transition-colors">Couleurs</a>
              <a href="#units" className="hover:text-foreground transition-colors">Unités</a>
              <a href="#encoding" className="hover:text-foreground transition-colors">Encodage</a>
              <a href="#data" className="hover:text-foreground transition-colors">Données</a>
              <a href="#time" className="hover:text-foreground transition-colors">Temps</a>
              <a href="#crypto" className="hover:text-foreground transition-colors">Crypto</a>
              <a href="#text" className="hover:text-foreground transition-colors">Texte</a>
              <a href="#network" className="hover:text-foreground transition-colors">Réseau</a>
            </div>
          </div>
        </div>
      </footer>

      {/* Keyboard shortcuts hint */}
      <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 opacity-50 hover:opacity-100 transition-opacity pointer-events-none">
        <kbd className="px-2 py-1 bg-muted rounded text-xs font-mono text-muted-foreground border border-border">
          ⌘K Recherche
        </kbd>
      </div>
    </div>
  )
}