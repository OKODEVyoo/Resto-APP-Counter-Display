import { fetchRestaurant } from '@/lib/api'
import { CounterDisplay } from './CounterDisplay'

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const restaurant = await fetchRestaurant(slug)
  return <CounterDisplay restaurant={restaurant} slug={slug} />
}
