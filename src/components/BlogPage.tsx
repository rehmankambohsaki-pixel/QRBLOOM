import { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { BLOG_POSTS, BlogPost } from '../data/blogPosts';
import { QRType, RoutePath } from '../types/qr';
import { TranslationDict } from '../utils/i18n';
import { AdBanner } from './AdBanner';
import { ADSTERRA_NATIVE_BANNER, AdFrame } from './AdFrame';

interface BlogPageProps {
  slug: string | null;
  onNavigate: (route: RoutePath) => void;
  onStartGeneratorWithType: (type: QRType) => void;
  t: TranslationDict['blogPage'];
}

const BLOG_CATEGORIES = [
  'All',
  'Guides',
  'Tutorials',
  'Comparisons',
  'Print & Design',
] as const;

export function BlogPage({
  slug,
  onNavigate,
  onStartGeneratorWithType,
  t,
}: BlogPageProps) {
  const [category, setCategory] = useState<string>('All');

  const activePost: BlogPost | undefined = slug
    ? BLOG_POSTS.find((p) => p.slug === slug)
    : undefined;

  if (activePost) {
    return (
      <article className="py-10 sm:py-14">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <button
            type="button"
            onClick={() => {
              onNavigate('/blog');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.backToBlog}</span>
          </button>

          <header className="space-y-3 border-b border-slate-200 dark:border-slate-800 pb-6">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-blue-700 dark:text-blue-400">
                {activePost.category}
              </span>
              <span aria-hidden="true">·</span>
              <span>{activePost.readTime}</span>
              <span aria-hidden="true">·</span>
              <span>{activePost.publishedDate}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 text-balance leading-tight">
              {activePost.title}
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
              {activePost.excerpt}
            </p>
          </header>

          <div className="space-y-8">
            {activePost.sections.map((sec) => (
              <section key={sec.heading} className="space-y-3">
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                  {sec.heading}
                </h2>
                {sec.paragraphs.map((p, idx) => (
                  <p
                    key={idx}
                    className="text-base text-slate-700 dark:text-slate-300 leading-relaxed"
                  >
                    {p}
                  </p>
                ))}
                {sec.bullets && (
                  <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-slate-700 dark:text-slate-300">
                    {sec.bullets.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          <AdBanner slotId="blog-article-mid" placement="between" />

          <div className="p-6 sm:p-8 rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Try this directly in QRBloom
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Generate your custom QR code free in seconds—no login needed.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onStartGeneratorWithType(activePost.recommendedQrType)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors shrink-0 cursor-pointer"
            >
              <span>Open Generator</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* AD 3: Native Banner at the end of each blog article */}
          <AdFrame
            adKey={`blog-article-native-${activePost.slug}`}
            htmlSnippet={ADSTERRA_NATIVE_BANNER}
            width="100%"
            minHeight={300}
          />
        </div>
      </article>
    );
  }

  const filteredPosts =
    category === 'All'
      ? BLOG_POSTS
      : BLOG_POSTS.filter((p) => p.category === category);

  return (
    <div className="py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="max-w-3xl space-y-3">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
            {t.title}
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {t.subtitle}
          </p>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl w-fit">
          {BLOG_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                category === cat
                  ? 'bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-300 shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPosts.map((post) => (
            <article
              key={post.slug}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 flex flex-col justify-between gap-5 hover:border-blue-300 dark:hover:border-blue-700 transition-colors"
            >
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-blue-700 dark:text-blue-400">
                    {post.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{post.readTime}</span>
                  <span aria-hidden="true">·</span>
                  <span>{post.publishedDate}</span>
                </div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 leading-snug">
                  <a
                    href={`/blog/${post.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(`/blog/${post.slug}`);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors"
                  >
                    {post.title}
                  </a>
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {post.excerpt}
                </p>
              </div>

              <div>
                <a
                  href={`/blog/${post.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/blog/${post.slug}`);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors"
                >
                  <span>{t.readArticle}</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </article>
          ))}
        </div>

        <AdBanner slotId="blog-index-bottom" placement="between" />
      </div>
    </div>
  );
}
