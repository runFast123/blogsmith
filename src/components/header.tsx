"use client";

import { Sparkles, LogOut, Shield, Sun, Moon, Settings } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useAuth } from './auth-provider';
import { useTheme } from './theme-provider';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export function Header() {
  const { user, logout, loading } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <header className="py-3 px-4 md:px-6 border-b border-border/50 glass sticky top-0 z-50">
      <div className="container mx-auto max-w-5xl flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="absolute inset-0 bg-primary/20 rounded-xl blur-md" />
            <Image
              src="/logo.svg"
              alt="Blogsmith AI"
              width={42}
              height={42}
              className="relative rounded-xl shadow-lg shadow-primary/20"
              priority
            />
          </div>
          <div>
            <h1 className="text-xl font-bold font-headline text-foreground tracking-tight">
              Blogsmith AI
            </h1>
            <p className="text-[11px] text-muted-foreground leading-none hidden sm:block">
              Content to Image Prompt Generator
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden md:flex items-center gap-1.5 text-xs text-muted-foreground bg-muted/50 px-3 py-1.5 rounded-full border border-border/50">
            <Sparkles className="w-3 h-3 text-primary" />
            <span>Powered by AI</span>
          </div>

          <Button
            variant="ghost"
            size="icon"
            aria-label="Toggle dark mode"
            onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
            className="h-9 w-9"
          >
            {resolvedTheme === 'dark' ? (
              <Sun className="h-4 w-4 transition-transform duration-300 rotate-0" />
            ) : (
              <Moon className="h-4 w-4 transition-transform duration-300 rotate-0" />
            )}
          </Button>

          {!loading && user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="gap-2 text-sm font-medium">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-orange-400 to-amber-600 flex items-center justify-center text-white text-xs font-bold">
                    {user.name?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <span className="hidden sm:inline max-w-[100px] truncate">{user.name}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <div className="px-2 py-1.5">
                  <p className="text-sm font-medium">{user.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/settings" className="cursor-pointer">
                    <Settings className="w-4 h-4 mr-2" />
                    Settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                {user.role === 'admin' && (
                  <>
                    <DropdownMenuItem asChild>
                      <Link href="/admin" className="cursor-pointer">
                        <Shield className="w-4 h-4 mr-2" />
                        Admin Panel
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                  </>
                )}
                <DropdownMenuItem onClick={logout} className="text-destructive cursor-pointer">
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : !loading && !user ? (
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/login" className="text-sm font-medium">
                  Sign In
                </Link>
              </Button>
              <Button size="sm" asChild className="bg-gradient-to-r from-orange-500 to-amber-600 text-white hover:opacity-90">
                <Link href="/register" className="text-sm font-medium">
                  Sign Up
                </Link>
              </Button>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
