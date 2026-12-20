import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { menu } from '../data/menu'

const storageKey = 'grilli.savedDishes'
const SavedDishes = createContext<{ ids: string[]; toggle: (id: string) => void } | null>(null)

function readSavedDishes(): string[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
    if (Array.isArray(stored)) {
      return menu.filter((dish) => stored.includes(dish.id)).map((dish) => dish.id)
    }
  } catch {
    // Storage may be disabled or contain invalid data.
  }
  return []
}

export function SavedDishesProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState(readSavedDishes)
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(ids))
    } catch {
      // The in-memory list still works for the current visit.
    }
  }, [ids])

  const toggle = (id: string) => {
    setIds((prev) => prev.includes(id) ? prev.filter((key) => key !== id) : [...prev, id])
  }

  return <SavedDishes.Provider value={{ ids, toggle }}>{children}</SavedDishes.Provider>
}

export function useSavedDishes() {
  const value = useContext(SavedDishes)
  if (!value) throw new Error('SavedDishesProvider is missing')
  return value
}
