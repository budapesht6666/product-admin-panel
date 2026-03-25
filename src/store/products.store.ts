import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Product } from '../types/product'

interface ProductsState {
  products: Product[]
  loading: boolean
  error: string | null
  sortBy: keyof Product | null
  sortOrder: 'asc' | 'desc'
  searchQuery: string
  fetchProducts: () => Promise<void>
  searchProducts: (query: string) => Promise<void>
  setSort: (field: keyof Product) => void
  addProduct: (product: Omit<Product, 'id'>) => void
  deleteProduct: (id: number) => void
  applySort: () => void
}

export const useProductsStore = create<ProductsState>()(
  persist(
    (set, get) => ({
      products: [],
      loading: false,
      error: null,
      sortBy: null,
      sortOrder: 'asc',
      searchQuery: '',
      fetchProducts: async () => {
        set({ loading: true, error: null })
        try {
          const response = await fetch('https://dummyjson.com/products')
          const data = await response.json()
          if (!response.ok) throw new Error(data.message || 'Failed to fetch products')
          const products = data.products
          set({ products, loading: false })
          // apply existing sort after fetch
          const { sortBy, sortOrder } = get()
          if (sortBy) {
            const sorted = [...products].sort((a, b) => {
              const aVal = a[sortBy]
              const bVal = b[sortBy]
              if (typeof aVal === 'string' && typeof bVal === 'string') {
                return sortOrder === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal)
              }
              if (typeof aVal === 'number' && typeof bVal === 'number') {
                return sortOrder === 'asc' ? aVal - bVal : bVal - aVal
              }
              return 0
            })
            set({ products: sorted })
          }
        } catch (err: unknown) {
          const message = err instanceof Error ? err.message : 'Unknown error'
          set({ error: message, loading: false })
        }
      },
      searchProducts: async (query: string) => {
        set({ loading: true, searchQuery: query, error: null })
        try {
          const response = await fetch(`https://dummyjson.com/products/search?q=${query}`)
          const data = await response.json()
          if (!response.ok) throw new Error(data.message || 'Search failed')
          const products = data.products
          set({ products, loading: false })
          // apply existing sort after search
          const { sortBy, sortOrder } = get()
          if (sortBy) {
            const sorted = [...products].sort((a, b) => {
              const aVal = a[sortBy]
              const bVal = b[sortBy]
              if (typeof aVal === 'string' && typeof bVal === 'string') {
                return sortOrder === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal)
              }
              if (typeof aVal === 'number' && typeof bVal === 'number') {
                return sortOrder === 'asc' ? aVal - bVal : bVal - aVal
              }
              return 0
            })
            set({ products: sorted })
          }
        } catch (err: unknown) {
          const message = err instanceof Error ? err.message : 'Unknown error'
          set({ error: message, loading: false })
        }
      },
      setSort: (field) => {
        const { sortBy, sortOrder, products } = get()
        let newOrder: 'asc' | 'desc' = 'asc'
        if (sortBy === field) {
          newOrder = sortOrder === 'asc' ? 'desc' : 'asc'
        }
        const sorted = [...products].sort((a, b) => {
          const aVal = a[field]
          const bVal = b[field]
          if (typeof aVal === 'string' && typeof bVal === 'string') {
            return newOrder === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal)
          }
          if (typeof aVal === 'number' && typeof bVal === 'number') {
            return newOrder === 'asc' ? aVal - bVal : bVal - aVal
          }
          return 0
        })
        set({ sortBy: field, sortOrder: newOrder, products: sorted })
      },
      addProduct: (productData) => {
        const newProduct: Product = {
          ...productData,
          id: Date.now(), // temporary local id
        }
        set((state) => ({ products: [newProduct, ...state.products] }))
      },
      deleteProduct: (id) => {
        set((state) => ({ products: state.products.filter(p => p.id !== id) }))
      },
      applySort: () => {
        const { sortBy, sortOrder, products } = get()
        if (!sortBy) return
        const sorted = [...products].sort((a, b) => {
          const aVal = a[sortBy]
          const bVal = b[sortBy]
          if (typeof aVal === 'string' && typeof bVal === 'string') {
            return sortOrder === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal)
          }
          if (typeof aVal === 'number' && typeof bVal === 'number') {
            return sortOrder === 'asc' ? aVal - bVal : bVal - aVal
          }
          return 0
        })
        set({ products: sorted })
      },
    }),
    {
      name: 'products-storage',
      partialize: (state) => ({
        sortBy: state.sortBy,
        sortOrder: state.sortOrder,
        searchQuery: state.searchQuery,
      }),
    }
  )
)