'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Users, Lock, Key, Shield, LogOut, Sun, Moon } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { getPersonalInfo, logout } from '@/lib/slices/authSlice';
import { Button } from '@/components/ui/button';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: Shield },
  { href: '/users', label: 'Users', icon: Users },
  { href: '/roles', label: 'Roles', icon: Lock },
  { href: '/permissions', label: 'Permissions', icon: Key },
  { href: '/permission-groups', label: 'Permission Groups', icon: Key },
];

export function Sidebar() {
  const pathname = usePathname();
  const dispatch = useAppDispatch();
const { user, loading } = useAppSelector((state) => state.auth);

useEffect(() => {
  // Chỉ gọi nếu chưa có user và không đang trong quá trình load
  if (!user && !loading) {
    dispatch(getPersonalInfo());
  }
}, [dispatch, user, loading]);

  // Quản lý state cho theme
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [mounted, setMounted] = useState(false);

  // Chạy một lần khi component mount để check theme hiện tại (từ localStorage hoặc system)
  useEffect(() => {
    setMounted(true);
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
      setTheme('dark');
      document.documentElement.classList.add('dark');
    } else {
      setTheme('light');
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleTheme = () => {
    if (theme === 'light') {
      setTheme('dark');
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      setTheme('light');
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  const handleLogout = () => {
    dispatch(logout());
  };

  return (
    <aside className="w-64 border-r border-border bg-card px-4 py-6 flex flex-col h-screen">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">RBAC Admin</h1>
        <p className="text-sm text-muted-foreground">Manage roles & permissions</p>
      </div>

      <nav className="space-y-2 mb-8 flex-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2 rounded-md px-3 py-2 transition-colors ${
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-foreground hover:bg-secondary'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border pt-4 space-y-4 mt-auto">
        {/* Nút toggle Dark/Light Mode */}
        <div className="flex items-center justify-between px-1">
          <span className="text-sm font-medium text-foreground">Theme</span>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={toggleTheme}
            aria-label="Toggle theme"
          >
            {/* Ẩn icon cho đến khi mount xong để tránh lỗi Hydration mismatch của Next.js */}
            {mounted ? (
              theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />
            ) : (
              <div className="h-4 w-4" /> 
            )}
          </Button>
        </div>

        <div className="rounded-md bg-secondary px-3 py-2">
          <p className="text-xs font-medium text-muted-foreground">LOGGED IN AS</p>
          <p className="text-sm font-semibold text-foreground">{user?.username || 'User'}</p>
          <p className="text-xs text-muted-foreground">{user?.email}</p>
        </div>
        
        <Button
          variant="outline"
          className="w-full"
          onClick={handleLogout}
        >
          <LogOut className="h-4 w-4 mr-2" />
          Logout
        </Button>
      </div>
    </aside>
  );
}