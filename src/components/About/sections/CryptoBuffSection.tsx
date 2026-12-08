// SPDX-License-Identifier: AGPL-3.0-only
import { motion } from 'framer-motion'
import { Globe, BookOpen, ExternalLink, BookMarked } from 'lucide-react'
import { Expander } from '@/components/grammar'
import { CRYPTO_BUFF_SITES, CRYPTO_BUFF_BOOKS } from '../aboutData'

export function CryptoBuffSection() {
  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.44 }}
        className="glass-panel p-4 md:p-6"
      >
        <div className="flex items-center gap-3 mb-4">
          <BookOpen className="text-primary shrink-0" size={24} />
          <div>
            <h2 className="type-section-title text-heading">Cryptography Buff</h2>
            <p className="text-xs text-muted-foreground">Curated websites and essential reading</p>
          </div>
        </div>

        {/* Websites & Blogs subsection */}
        <Expander
          title={
            <span className="inline-flex items-center gap-2">
              <Globe className="text-primary shrink-0" size={16} aria-hidden="true" />
              <span>Websites &amp; Blogs</span>
              <span className="text-xs font-normal text-muted-foreground bg-muted/40 px-2 py-0.5 rounded-full">
                {CRYPTO_BUFF_SITES.length}
              </span>
            </span>
          }
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-1">
            {CRYPTO_BUFF_SITES.map((site) => (
              <a
                key={site.url}
                href={site.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3 p-3 rounded-lg border border-border bg-muted/30 hover:border-primary/40 hover:bg-muted/60 focus-visible:border-primary/40 focus-visible:bg-muted/60 focus-visible:outline-none transition-colors group"
              >
                <ExternalLink className="text-primary shrink-0 mt-0.5" size={16} />
                <div>
                  <p className="text-sm font-medium group-hover:text-primary group-focus-visible:text-primary transition-colors">
                    {site.label}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">{site.description}</p>
                </div>
              </a>
            ))}
          </div>
        </Expander>

        {/* Essential Books subsection */}
        <Expander
          className="mt-2 border-b-0"
          title={
            <span className="inline-flex items-center gap-2">
              <BookMarked className="text-primary shrink-0" size={16} aria-hidden="true" />
              <span>Essential Books</span>
              <span className="text-xs font-normal text-muted-foreground bg-muted/40 px-2 py-0.5 rounded-full">
                {CRYPTO_BUFF_BOOKS.length}
              </span>
            </span>
          }
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-1">
            {CRYPTO_BUFF_BOOKS.map((book) => (
              <a
                key={book.url}
                href={book.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start justify-between gap-3 p-3 rounded-lg border border-border bg-muted/30 hover:border-primary/40 hover:bg-muted/60 focus-visible:border-primary/40 focus-visible:bg-muted/60 focus-visible:outline-none transition-colors group"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold group-hover:text-primary group-focus-visible:text-primary transition-colors">
                    {book.title}
                  </p>
                  <p className="text-xs text-accent mt-0.5">by {book.author}</p>
                  <p className="text-xs text-muted-foreground mt-1">{book.description}</p>
                </div>
                <ExternalLink
                  className="text-muted-foreground shrink-0 mt-0.5 group-hover:text-primary group-focus-visible:text-primary transition-colors"
                  size={14}
                />
              </a>
            ))}
          </div>
        </Expander>
      </motion.div>

      {/* AI Acknowledgment */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.46 }}
        className="glass-panel p-4 md:p-6 text-center"
      >
        <h3 className="type-block-title mb-2 text-heading">AI Technology Acknowledgment</h3>
        <p className="text-muted-foreground text-sm max-w-2xl mx-auto">
          This site is developed, documented, validated and deployed using advanced AI technologies
          including Google Antigravity, ChatGPT, Claude AI, Perplexity, and Gemini Pro. While the
          presented information has been manually curated, it may still contain inaccuracies.
        </p>
      </motion.div>
    </>
  )
}
