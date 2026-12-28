export const SITE = 'https://zodiac.luca-felix.com'

const AUTHOR = {
  '@type': 'Person',
  '@id': `${SITE}/#author`,
  name: 'Luca Félix',
  url: 'https://luca-felix.com',
  sameAs: ['https://github.com/flixlix'],
}

const WEBSITE = {
  '@type': 'WebSite',
  '@id': `${SITE}/#website`,
  name: 'Zodiac eXPERT in Home Assistant',
  url: `${SITE}/`,
  inLanguage: 'en',
  publisher: { '@id': AUTHOR['@id'] },
}

type Page = {
  path: string
  title: string
  heading: string
  description: string
  image: string
  imageAlt: string
  published: string
  data?: object[]
}

/** Title, description, link preview and structured data of a page. */
export function pageHead(page: Page) {
  const url = SITE + page.path
  const image = SITE + page.image
  const article = {
    '@type': 'TechArticle',
    '@id': `${url}#article`,
    headline: page.heading,
    description: page.description,
    image,
    url,
    mainEntityOfPage: url,
    datePublished: page.published,
    inLanguage: 'en',
    author: { '@id': AUTHOR['@id'] },
    publisher: { '@id': AUTHOR['@id'] },
    isPartOf: { '@id': WEBSITE['@id'] },
    about: [
      { '@type': 'Thing', name: 'Zodiac eXPERT salt chlorinator' },
      { '@type': 'Thing', name: 'Home Assistant' },
      { '@type': 'Thing', name: 'ESPHome' },
    ],
  }

  return {
    meta: [
      { title: page.title },
      { name: 'description', content: page.description },
      { name: 'author', content: AUTHOR.name },
      { property: 'og:site_name', content: WEBSITE.name },
      { property: 'og:locale', content: 'en_US' },
      { property: 'og:type', content: 'article' },
      { property: 'og:url', content: url },
      { property: 'og:title', content: page.title },
      { property: 'og:description', content: page.description },
      { property: 'og:image', content: image },
      { property: 'og:image:type', content: 'image/png' },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { property: 'og:image:alt', content: page.imageAlt },
      { property: 'article:published_time', content: page.published },
      { property: 'article:author', content: AUTHOR.url },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: page.title },
      { name: 'twitter:description', content: page.description },
      { name: 'twitter:image', content: image },
      { name: 'twitter:image:alt', content: page.imageAlt },
      { 'script:ld+json': { '@context': 'https://schema.org', '@graph': [AUTHOR, WEBSITE, article, ...(page.data ?? [])] } },
    ],
    links: [{ rel: 'canonical', href: url }],
  }
}
