
"use client";

import React, { useState, useEffect } from 'react';
import { Bus, Moon, Sun, LogIn, PlusCircle, Settings, Car, LogOut, Search, ChevronDown, Github, Linkedin, Instagram } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useAuth } from '@/contexts/auth-context';
import { RequestForm } from '@/components/request/request-form';
import { AdminPanel } from '@/components/admin/admin-panel';
import { DriverDashboard } from '@/components/driver/driver-dashboard';
import { StatusCheck } from '@/components/request/status-check';
import Image from 'next/image';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import Link from 'next/link';

type Section = 'request' | 'admin' | 'driver' | 'status';

const ThemeToggle = () => {
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    const theme = localStorage.getItem('getra-theme');
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      setIsDarkMode(true);
    }
  }, []);

  const toggleTheme = () => {
    if (isDarkMode) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('getra-theme', 'light');
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('getra-theme', 'dark');
    }
    setIsDarkMode(!isDarkMode);
  };

  return (
    <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle theme">
      {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </Button>
  );
};

export function GetraApp() {
  const [activeSection, setActiveSection] = useState<Section>('request');
  const { user, logout } = useAuth();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    // Redirect user to their respective dashboard after login
    if (user?.type === 'driver') {
      setActiveSection('driver');
    } else if (user?.type === 'admin') {
      setActiveSection('admin');
    }
  }, [user]);

  const renderSection = () => {
    switch (activeSection) {
      case 'admin':
        return <AdminPanel />;
      case 'driver':
        return <DriverDashboard />;
      case 'status':
        return <StatusCheck />;
      case 'request':
      default:
        return <RequestForm />;
    }
  };

  const navItemClasses = (section: Section) =>
    `py-4 px-3 sm:px-4 border-b-2 font-medium flex items-center gap-2 transition-colors duration-300 shrink-0 ${
      activeSection === section
        ? 'border-primary text-primary'
        : 'border-transparent text-muted-foreground hover:text-foreground'
    }`;

  if (!isClient) {
    return null; // Or a loading spinner
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="bg-card shadow-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex justify-between items-center">
            {/* Left side: Logo and Title */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
              <Image 
                src="https://www.pe.gov.br/assets/img/logo/logo-pe.png" 
                alt="Logo do Governo de Pernambuco - Estado de Mudança"
                width={160}
                height={70}
                className="h-10 w-auto"
                priority
              />
              <div className="flex items-center space-x-2 sm:space-x-3">
                <div className="bg-primary text-primary-foreground p-2 rounded-lg flex">
                    <Bus className="h-5 w-5 sm:h-6 sm:w-6" />
                </div>
                <h1 className="text-base sm:text-xl md:text-2xl font-bold text-foreground">
                    Getra - Transport Management
                </h1>
              </div>
            </div>

            {/* Right side: Theme and Login/Logout */}
            <div className="flex items-center gap-1 sm:gap-2">
              <ThemeToggle />
              {user ? (
                <Button onClick={logout} size="sm">
                  <LogOut className="mr-2 h-4 w-4"/>
                  Sair
                </Button>
              ) : (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button size="sm">
                      <LogIn className="mr-2 h-4 w-4" />
                      Login
                      <ChevronDown className="ml-1 h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => setActiveSection('admin')}>
                        <Settings className="mr-2 h-4 w-4"/>
                        <span>Login Admin</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setActiveSection('driver')}>
                        <Car className="mr-2 h-4 w-4"/>
                        <span>Login Motorista</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </div>
        </div>
        
        <nav className="bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8">
            <ScrollArea className="w-full whitespace-nowrap">
              <div className="flex">
                  <button onClick={() => setActiveSection('request')} className={navItemClasses('request')}>
                    <PlusCircle size={18} />
                    <span>Nova Solicitação</span>
                  </button>
                  <button onClick={() => setActiveSection('status')} className={navItemClasses('status')}>
                    <Search size={18} />
                    <span>Consultar Protocolo</span>
                  </button>
                  
                  {/* Show admin/driver tabs only when logged in */}
                  {user?.type === 'admin' && (
                     <button onClick={() => setActiveSection('admin')} className={navItemClasses('admin')}>
                        <Settings size={18} />
                        <span>Painel Admin</span>
                      </button>
                  )}
                  
                  {user?.type === 'driver' && (
                    <button onClick={() => setActiveSection('driver')} className={navItemClasses('driver')}>
                        <Car size={18} />
                        <span>Escala Motorista</span>
                    </button>
                  )}
              </div>
              <ScrollBar orientation="horizontal" className="h-1.5"/>
            </ScrollArea>
          </div>
        </nav>
      </header>

      <main className="flex-grow">
        {renderSection()}
      </main>

      <footer className="bg-card border-t border-border mt-auto py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm text-muted-foreground text-center sm:text-left">
            Desenvolvido por Wdenberg Ramos
          </p>
          <div className="flex items-center gap-4">
            <Link href="https://www.instagram.com/wdenberg" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground">
              <Instagram className="h-5 w-5" />
              <span className="sr-only">Instagram</span>
            </Link>
            <Link href="https://github.com/wdenberg" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground">
              <Github className="h-5 w-5" />
              <span className="sr-only">GitHub</span>
            </Link>
            <Link href="https://www.linkedin.com/in/wdenberg-ramos-3b1a28182/" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground">
              <Linkedin className="h-5 w-5" />
              <span className="sr-only">LinkedIn</span>
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
