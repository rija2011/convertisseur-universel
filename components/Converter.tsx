'use client'

import { useState, useCallback, useEffect } from 'react'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import {
  Copy, Check, Download, X, ChevronDown, ChevronUp,
  Palette, Ruler, Key, Database, Clock, Shield, Type, Globe,
  Loader2, AlertCircle, Info
} from 'lucide-react'
import { converters, categories, type Converter, type ConverterCategory } from '@/lib/converters'

const cn = (...inputs: (string | undefined | null | false)[]) => twMerge(clsx(inputs))

const categoryIcons: Record<string, React.ReactNode> = {
  palette: <Palette className="w-5 h-5" />,
  ruler: <Ruler className="w-5 h-5" />,
  key: <Key className="w-5 h-5" />,
  database: <Database className="w-5 h-5" />,
  clock: <Clock className="w-5 h-5" />,
  shield: <Shield className="w-5 h-5" />,
  type: <Type className="w-5 h-5" />,
  globe: <Globe className="w-5 h-5" />,
}

interface ConverterCardProps {
  converter: Converter
  isOpen: boolean
  onToggle: () => void
  activeConverterId: string | null
  onSelect: (id: string) => void
}

function ConverterCard({ converter, isOpen, onToggle, activeConverterId, onSelect }: ConverterCardProps) {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState<string>('')
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [loading, setLoading] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const outputRef = useRef<HTMLPreElement>(null)

  const handleConvert = useCallback(async () => {
    if (!input.trim() && converter.inputLabel) {
      setOutput('')
      setError(null)
      return
    }
    setLoading(true)
    setError(null)
    try {
      const result = await converter.convert(input)
      setOutput(result)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur de conversion')
      setOutput('')
    } finally {
      setLoading(false)
    }
  }, [input, converter])

  useEffect(() => {
    const timer = setTimeout(handleConvert, 150)
    return () => clearTimeout(timer)
  }, [input, handleConvert])

  const handleCopy = async () => {
    if (!output) return
    try {
      await navigator.clipboard.writeText(output)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // fallback
      if (outputRef.current) {
        const range = document.createRange()
        range.selectNode(outputRef.current)
        window.getSelection()?.removeAllRanges()
        window.getSelection()?.addRange(range)
        document.execCommand('copy')
        window.getSelection()?.removeAllRanges()
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      }
    }
  }

  const handleDownload = () => {
    if (!output) return
    const blob = new Blob([output], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${converter.id}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleClear = () => {
    setInput('')
    setOutput('')
    setError(null)
    textareaRef.current?.focus()
  }

  return (
    <div className={cn('bg-card border border-border rounded-xl overflow-hidden transition-all duration-200', isOpen ? 'ring-2 ring-primary/20' : '')}>
      <button
        onClick={onToggle}
        className={cn('w-full px-4 py-3 flex items-center justify-between gap-4 text-left hover:bg-accent/50 transition-colors', activeConverterId === converter.id && 'bg-accent/30')}
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <span className={cn('p-2 rounded-lg bg-primary/10 text-primary', !converter.inputLabel && 'bg-muted text-muted-foreground')}>
            {categoryIcons[converter.category] || <Info className="w-5 h-5" />}
          </span>
          <div className="min-w-0">
            <h3 className="font-medium text-foreground truncate">{converter.name}</h3>
            <p className="text-sm text-muted-foreground truncate">{converter.description}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {activeConverterId === converter.id && <span className="text-xs px-2 py-0.5 bg-primary/10 text-primary rounded-full">Actif</span>}
          {isOpen ? <ChevronUp className="w-5 h-5 text-muted-foreground" /> : <ChevronDown className="w-5 h-5 text-muted-foreground" />}
        </div>
      </button>

      {isOpen && (
        <div className="border-t border-border p-4 space-y-4 bg-muted/30 animate-in slide-in-from-top-2 duration-200">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-foreground">{converter.inputLabel || 'Entrée'}</label>
            <div className="relative">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={converter.placeholder || ''}
                className={cn('w-full min-h-[100px] px-3 py-2 bg-background border border-input rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent resize-y font-mono text-sm', error && 'border-destructive')}
                rows={4}
                spellCheck={false}
              />
              {error && (
                <div className="absolute bottom-[-20px] left-0 text-xs text-destructive flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {error}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-foreground">{converter.outputLabel || 'Résultat'}</label>
              <div className="flex items-center gap-1">
                {converter.copyButton && (
                  <button
                    onClick={handleCopy}
                    disabled={!output || loading}
                    className={cn('p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors disabled:opacity-50', copied && 'text-primary')}
                    title={copied ? 'Copié !' : 'Copier'}
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </button>
                )}
                {converter.downloadButton && output && (
                  <button
                    onClick={handleDownload}
                    className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                    title="Télécharger"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                )}
                {(input || output) && (
                  <button
                    onClick={handleClear}
                    className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                    title="Effacer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
            <div className={cn('min-h-[80px] max-h-[400px] overflow-auto p-3 bg-background border border-input rounded-lg font-mono text-sm text-foreground', loading && 'opacity-50')}>
              {loading ? (
                <div className="flex items-center justify-center h-full gap-2 text-muted-foreground">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Conversion en cours...
                </div>
              ) : output ? (
                <pre ref={outputRef} className="whitespace-pre-wrap word-break-break-all m-0">{output}</pre>
              ) : (
                <span className="text-muted-foreground">Le résultat apparaîtra ici…</span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

import { useRef } from 'react'

export function ConverterGrid({ selectedCategory, activeConverterId, onSelectConverter }: { 
  selectedCategory: ConverterCategory | 'all'
  activeConverterId: string | null
  onSelectConverter: (id: string) => void
}) {
  const [openCards, setOpenCards] = useState<Set<string>>(new Set())
  
  const filteredConverters = selectedCategory === 'all' 
    ? converters 
    : converters.filter(c => c.category === selectedCategory)

  const grouped = filteredConverters.reduce((acc, conv) => {
    if (!acc[conv.category]) acc[conv.category] = []
    acc[conv.category].push(conv)
    return acc
  }, {} as Record<ConverterCategory, Converter[]>)

  return (
    <div className="space-y-6">
      {Object.entries(grouped).map(([categoryId, convs]) => {
        const cat = categories.find(c => c.id === categoryId)
        return (
          <section key={categoryId} className="space-y-3">
            <div className="flex items-center gap-2 px-1">
              <span className="p-1.5 rounded-lg bg-primary/10 text-primary">{categoryIcons[cat?.icon || 'info']}</span>
              <h2 className="font-semibold text-foreground">{cat?.name || categoryId}</h2>
              <span className="ml-auto text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">{convs.length} outils</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {convs.map(conv => (
                <ConverterCard
                  key={conv.id}
                  converter={conv}
                  isOpen={openCards.has(conv.id) || activeConverterId === conv.id}
                  onToggle={() => setOpenCards(prev => {
                    const next = new Set(prev)
                    if (next.has(conv.id)) next.delete(conv.id)
                    else next.add(conv.id)
                    return next
                  })}
                  activeConverterId={activeConverterId}
                  onSelect={onSelectConverter}
                />
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}

export function CategoryTabs({ activeCategory, onChange }: { 
  activeCategory: ConverterCategory | 'all'
  onChange: (cat: ConverterCategory | 'all') => void
}) {
  return (
    <div className="flex flex-wrap gap-2 p-1 bg-muted/50 rounded-xl" role="tablist" aria-label="Catégories de convertisseurs">
      <button
        role="tab"
        aria-selected={activeCategory === 'all'}
        onClick={() => onChange('all')}
        className={cn(
          'px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200',
          activeCategory === 'all'
            ? 'bg-background text-primary shadow-sm'
            : 'text-muted-foreground hover:text-foreground'
        )}
      >
        Tout
      </button>
      {categories.map(cat => (
        <button
          key={cat.id}
          role="tab"
          aria-selected={activeCategory === cat.id}
          onClick={() => onChange(cat.id)}
          className={cn(
            'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200',
            activeCategory === cat.id
              ? 'bg-background text-primary shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          {categoryIcons[cat.icon]}
          <span>{cat.name}</span>
        </button>
      ))}
    </div>
  )
}