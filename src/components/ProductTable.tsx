import { useProductsStore } from '../store/products.store'
import type { Product } from '../types/product'
import { ArrowUpDown, Search } from 'lucide-react'
import { useState, useEffect } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { motion, AnimatePresence } from 'framer-motion'

const MotionTableRow = motion(TableRow)

export function ProductTable() {
  const {
    products,
    loading,
    error,
    sortBy,
    sortOrder,
    fetchProducts,
    searchProducts,
    setSort,
    deleteProduct,
  } = useProductsStore()

  const [localSearch, setLocalSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')

  // Fetch products on mount
  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(localSearch)
    }, 300)
    return () => clearTimeout(timer)
  }, [localSearch])

  useEffect(() => {
    if (debouncedSearch.trim() === '') {
      fetchProducts()
    } else {
      searchProducts(debouncedSearch)
    }
  }, [debouncedSearch, fetchProducts, searchProducts])

  const handleSort = (field: keyof Product) => {
    setSort(field)
  }

  

  if (loading && products.length === 0) {
    return (
      <div className="p-8 space-y-4">
        <div className="flex items-center space-x-4">
          <Skeleton className="h-12 w-12 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-[250px]" />
            <Skeleton className="h-4 w-[200px]" />
          </div>
        </div>
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center justify-between">
              <div className="space-y-2">
                <Skeleton className="h-4 w-[200px]" />
                <Skeleton className="h-4 w-[150px]" />
              </div>
              <Skeleton className="h-10 w-20" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <Card className="p-4 bg-red-50 border-red-200">
        <CardContent className="text-red-700">
          <p>Error: {error}</p>
          <Button
            onClick={() => fetchProducts()}
            className="mt-2 bg-red-600 hover:bg-red-700"
          >
            Retry
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Products</CardTitle>
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-400 h-5 w-5" />
          <Input
            type="text"
            placeholder="Search products..."
            className="pl-10"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
          />
        </div>
      </CardHeader>
      <CardContent>
        {/* Desktop table (hidden on small screens) */}
        <div className="hidden md:block overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead
                  className="cursor-pointer"
                  onClick={() => handleSort('title')}
                >
                  <div className="flex items-center">
                    Product
                    <ArrowUpDown className="ml-1 h-4 w-4" />
                    {sortBy === 'title' && (
                      <span className="ml-1">{sortOrder === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </TableHead>
                <TableHead
                  className="cursor-pointer"
                  onClick={() => handleSort('price')}
                >
                  <div className="flex items-center">
                    Price
                    <ArrowUpDown className="ml-1 h-4 w-4" />
                    {sortBy === 'price' && (
                      <span className="ml-1">{sortOrder === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </TableHead>
                <TableHead
                  className="cursor-pointer"
                  onClick={() => handleSort('brand')}
                >
                  <div className="flex items-center">
                    Vendor
                    <ArrowUpDown className="ml-1 h-4 w-4" />
                    {sortBy === 'brand' && (
                      <span className="ml-1">{sortOrder === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </TableHead>
                <TableHead
                  className="cursor-pointer"
                  onClick={() => handleSort('rating')}
                >
                  <div className="flex items-center">
                    Rating
                    <ArrowUpDown className="ml-1 h-4 w-4" />
                    {sortBy === 'rating' && (
                      <span className="ml-1">{sortOrder === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </TableHead>
                <TableHead>Stock</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <AnimatePresence>
                {products.map((product) => (
                  <MotionTableRow
                    key={product.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="hover:bg-zinc-50"
                  >
                    <TableCell>
                      <div className="flex items-center">
                        <img
                          src={product.thumbnail}
                          alt={product.title}
                          className="h-10 w-10 rounded-md object-cover mr-3"
                        />
                        <div>
                          <div className="font-medium text-zinc-900">{product.title}</div>
                          <div className="text-sm text-zinc-500">{product.category}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-zinc-900">${product.price}</div>
                      {product.discountPercentage > 0 && (
                        <div className="text-sm text-green-600">
                          {product.discountPercentage}% off
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="text-zinc-900">{product.brand || 'N/A'}</div>
                      {product.vendor && (
                        <div className="text-sm text-zinc-500">{product.vendor}</div>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={product.rating < 3 ? 'destructive' : product.rating < 4 ? 'secondary' : 'default'}
                      >
                        {product.rating.toFixed(1)} ★
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <Progress value={Math.min(100, product.stock)} className="w-24" />
                        <span className="ml-2 text-zinc-700">{product.stock}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => deleteProduct(product.id)}
                      >
                        Delete
                      </Button>
                    </TableCell>
                  </MotionTableRow>
                ))}
              </AnimatePresence>
            </TableBody>
          </Table>
          {products.length === 0 && !loading && (
            <div className="text-center py-8 text-zinc-500">
              No products found. Try a different search.
            </div>
          )}
        </div>

        {/* Mobile cards (visible on small screens) */}
        <div className="md:hidden space-y-4">
          <AnimatePresence>
            {products.map((product) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="border border-zinc-200 rounded-lg p-4 bg-white shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <img
                      src={product.thumbnail}
                      alt={product.title}
                      className="h-12 w-12 rounded-md object-cover"
                    />
                    <div>
                      <div className="font-medium text-zinc-900">{product.title}</div>
                      <div className="text-sm text-zinc-500">{product.category}</div>
                    </div>
                  </div>
                  <Badge
                    variant={product.rating < 3 ? 'destructive' : product.rating < 4 ? 'secondary' : 'default'}
                  >
                    {product.rating.toFixed(1)} ★
                  </Badge>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div>
                    <div className="text-sm text-zinc-500">Price</div>
                    <div className="font-medium text-zinc-900">${product.price}</div>
                    {product.discountPercentage > 0 && (
                      <div className="text-xs text-green-600">
                        {product.discountPercentage}% off
                      </div>
                    )}
                  </div>
                  <div>
                    <div className="text-sm text-zinc-500">Vendor</div>
                    <div className="font-medium text-zinc-900">{product.brand || 'N/A'}</div>
                    {product.vendor && (
                      <div className="text-xs text-zinc-500">{product.vendor}</div>
                    )}
                  </div>
                  <div>
                    <div className="text-sm text-zinc-500">Stock</div>
                    <div className="flex items-center space-x-2">
                      <Progress value={Math.min(100, product.stock)} className="w-16" />
                      <span className="text-sm text-zinc-700">{product.stock}</span>
                    </div>
                  </div>
                  <div className="flex items-end">
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => deleteProduct(product.id)}
                      className="w-full"
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {products.length === 0 && !loading && (
            <div className="text-center py-8 text-zinc-500">
              No products found. Try a different search.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}