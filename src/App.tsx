import { useEffect, useState } from 'react'
import { LoginForm } from './components/LoginForm'
import { ProductTable } from './components/ProductTable'
import { AddProductModal } from './components/AddProductModal'
import { useAuthStore } from './store/auth.store'
import { Toaster } from 'sonner'
import { LogOut, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'

function App() {
  const { isAuthenticated, logout } = useAuthStore()
  const [modalOpen, setModalOpen] = useState(false)

  useEffect(() => {
    // Check if token exists in localStorage for auto-login (remember me)
    const token = localStorage.getItem('auth-storage')
    if (token) {
      try {
        const parsed = JSON.parse(token)
        if (parsed.state?.token) {
          // auto-login handled by zustand persist
        }
      } catch (err) {
        console.error('Error parsing auth storage:', err)
      }
    }
  }, [])

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Toaster position="top-right" />
        <LoginForm />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster position="top-right" />
      <AddProductModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Product Admin Dashboard</h1>
            <p className="text-gray-600">Manage your products efficiently</p>
          </div>
          <div className="flex items-center space-x-4">
            <Button
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center"
            >
              <Plus className="h-5 w-5 mr-2" />
              Add Product
            </Button>
            <Button
              variant="outline"
              onClick={logout}
              className="inline-flex items-center"
            >
              <LogOut className="h-5 w-5 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <ProductTable />
      </main>
      <footer className="mt-12 border-t py-6 text-center text-gray-500 text-sm">
        <p>Product Admin System • Using DummyJSON API • Built with React + TypeScript</p>
      </footer>
    </div>
  )
}

export default App