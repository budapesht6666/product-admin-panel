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

  const getRatingColor = (rating: number) => {
    if (rating < 3) return 'bg-red-100 text-red-800'
    if (rating < 4) return 'bg-yellow-100 text-yellow-800'
    return 'bg-green-100 text-green-800'
  }

  if (loading && products.length === 0) {
    return (
      <div className="p-8">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
          <p className="mt-2">Loading products...</p>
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
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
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
        <div className="overflow-x-auto">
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
              {products.map((product) => (
                <TableRow key={product.id} className="hover:bg-gray-50">
                  <TableCell>
                    <div className="flex items-center">
                      <img
                        src={product.thumbnail}
                        alt={product.title}
                        className="h-10 w-10 rounded-md object-cover mr-3"
                      />
                      <div>
                        <div className="font-medium text-gray-900">{product.title}</div>
                        <div className="text-sm text-gray-500">{product.category}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-gray-900">${product.price}</div>
                    {product.discountPercentage > 0 && (
                      <div className="text-sm text-green-600">
                        {product.discountPercentage}% off
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="text-gray-900">{product.brand || 'N/A'}</div>
                    {product.vendor && (
                      <div className="text-sm text-gray-500">{product.vendor}</div>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={product.rating < 3 ? 'destructive' : product.rating < 4 ? 'secondary' : 'default'}
                      className={getRatingColor(product.rating)}
                    >
                      {product.rating.toFixed(1)} ★
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <Progress value={Math.min(100, product.stock)} className="w-24" />
                      <span className="ml-2 text-gray-700">{product.stock}</span>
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
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {products.length === 0 && !loading && (
            <div className="text-center py-8 text-gray-500">
              No products found. Try a different search.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}