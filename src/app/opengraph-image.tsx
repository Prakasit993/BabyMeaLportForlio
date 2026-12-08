import { renderPortfolioOgImage } from '@/lib/og-card'

export const runtime = 'nodejs'
export const alt = 'Prakasit Kangthin — IT Operations, Web & Marketing Data Systems'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function OpenGraphImage() {
    return renderPortfolioOgImage()
}
