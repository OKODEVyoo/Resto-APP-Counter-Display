import { fetchRestaurant } from '@/lib/api'
import { CounterDisplay } from './CounterDisplay'
import { notFound } from 'next/navigation'

interface Props {
  params: Promise<{ slug: string }>
}

export default async function CounterPage({ params }: Props) {
  const { slug } = await params

  let restaurant
  try {
    restaurant = await fetchRestaurant(slug)
  } catch {
    notFound()
  }

  return <CounterDisplay restaurant={restaurant} />
}
