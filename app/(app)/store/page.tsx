// @ts-nocheck
'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { Search, ShoppingBag, Star, Zap } from 'lucide-react'
import { Button } from '@/src/components/ui/button'
import { Card, CardContent } from '@/src/components/ui/card'
import { Input } from '@/src/components/ui/input'
import { cn } from '@/src/lib/utils'

export default function StorePage() {
  const { data: session } = useSession()
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('all')

  const miniPrograms = [
    {
      id: '1',
      name: 'Weather App',
      description: 'Get real-time weather information for your location',
      icon: 'https://images.unsplash.com/photo-1592210454359-9043f067919b?w=100&h=100&fit=crop',
      rating: 4.8,
      downloads: '10K+',
      category: 'utilities',
      developer: 'Weather Co',
    },
    {
      id: '2',
      name: 'Fitness Tracker',
      description: 'Track your workouts and daily activities',
      icon: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=100&h=100&fit=crop',
      rating: 4.6,
      downloads: '50K+',
      category: 'health',
      developer: 'FitLife Inc',
    },
    {
      id: '3',
      name: 'Photo Editor',
      description: 'Edit photos with professional filters',
      icon: 'https://images.unsplash.com/photo-1542038784456-1ea8e935640e?w=100&h=100&fit=crop',
      rating: 4.7,
      downloads: '100K+',
      category: 'media',
      developer: 'PhotoPro',
    },
    {
      id: '4',
      name: 'Currency Converter',
      description: 'Real-time currency exchange rates',
      icon: 'https://images.unsplash.com/photo-1580519542036-c47de6196ba5?w=100&h=100&fit=crop',
      rating: 4.5,
      downloads: '25K+',
      category: 'utilities',
      developer: 'Finance App',
    },
    {
      id: '5',
      name: 'Recipe Book',
      description: 'Thousands of recipes for every occasion',
      icon: 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=100&h=100&fit=crop',
      rating: 4.9,
      downloads: '75K+',
      category: 'lifestyle',
      developer: 'Chef Apps',
    },
    {
      id: '6',
      name: 'Task Manager',
      description: 'Organize your tasks and boost productivity',
      icon: 'https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=100&h=100&fit=crop',
      rating: 4.4,
      downloads: '30K+',
      category: 'productivity',
      developer: 'Productivity Co',
    },
  ]

  const categories = [
    { id: 'all', name: 'All', icon: Zap },
    { id: 'utilities', name: 'Utilities', icon: Zap },
    { id: 'health', name: 'Health', icon: Star },
    { id: 'media', name: 'Media', icon: ShoppingBag },
    { id: 'lifestyle', name: 'Lifestyle', icon: Star },
    { id: 'productivity', name: 'Productivity', icon: Zap },
  ]

  const filteredPrograms = miniPrograms.filter(program => {
    const matchesSearch = program.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         program.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = activeCategory === 'all' || program.category === activeCategory
    return matchesSearch && matchesCategory
  })

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div>
          <h1 className="text-3xl font-bold">Mini-Program Store</h1>
          <p className="text-muted-foreground">Discover amazing apps and extend your experience</p>
        </div>

        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search mini-programs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Categories */}
        <div className="flex space-x-2 overflow-x-auto scrollbar-hide pb-2">
          {categories.map((category) => (
            <Button
              key={category.id}
              variant={activeCategory === category.id ? 'default' : 'outline'}
              size="sm"
              onClick={() => setActiveCategory(category.id)}
              className="whitespace-nowrap"
            >
              <category.icon className="mr-2 h-4 w-4" />
              {category.name}
            </Button>
          ))}
        </div>
      </div>

      {/* Mini-Programs Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPrograms.map((program) => (
          <Card key={program.id} className="overflow-hidden hover:shadow-lg transition-shadow">
            <CardContent className="p-6 space-y-4">
              <div className="flex items-start space-x-4">
                <img
                  src={program.icon}
                  alt={program.name}
                  className="h-16 w-16 rounded-lg"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-lg truncate">{program.name}</h3>
                  <p className="text-sm text-muted-foreground">{program.developer}</p>
                  <div className="flex items-center mt-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="ml-1 text-sm font-medium">{program.rating}</span>
                    <span className="ml-2 text-xs text-muted-foreground">
                      ({program.downloads})
                    </span>
                  </div>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">{program.description}</p>
              <div className="flex space-x-2">
                <Button className="flex-1">Install</Button>
                <Button variant="outline" size="icon">
                  <Star className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredPrograms.length === 0 && (
        <div className="text-center py-12">
          <ShoppingBag className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No mini-programs found</h3>
          <p className="text-muted-foreground">
            Try adjusting your search or filter criteria
          </p>
        </div>
      )}
    </div>
  )
}
