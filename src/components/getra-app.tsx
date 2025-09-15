
"use client";

import React, { useState, useEffect } from 'react';
import { Bus, Moon, Sun, LogIn, PlusCircle, Settings, Car, LogOut, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/auth-context';
import { RequestForm } from '@/components/request/request-form';
import { AdminPanel } from '@/components/admin/admin-panel';
import { DriverDashboard } from '@/components/driver/driver-dashboard';
import { StatusCheck } from '@/components/request/status-check';
import Image from 'next/image';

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
    `py-4 px-2 border-b-2 font-medium flex items-center gap-2 transition-colors duration-300 ${
      activeSection === section
        ? 'border-primary text-primary'
        : 'border-transparent text-muted-foreground hover:text-foreground'
    }`;

  if (!isClient) {
    return null; // Or a loading spinner
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card shadow-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-3">
            <div className="flex items-center space-x-4">
              <Image 
                src="https://www.pe.gov.br/static/images/marcas/governo-de-pernambuco-estado-de-mudanca.png" 
                alt="Logo do Governo de Pernambuco - Estado de Mudança"
                width={160}
                height={70}
                className="h-16 w-auto"
                priority
              />
              <div className="border-l border-border h-12 mx-4"></div>
               <div className="flex items-center space-x-3">
                <div className="bg-primary text-primary-foreground p-2 rounded-lg">
                    <Bus className="h-6 w-6" />
                </div>
                <h1 className="text-xl md:text-2xl font-bold text-foreground">
                    Getra - Gerência de Transporte
                </h1>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <ThemeToggle />
              {user ? (
                <Button onClick={logout}>
                  <LogOut className="mr-2 h-4 w-4" /> Sair
                </Button>
              ) : (
                <Button onClick={() => setActiveSection('admin')}>
                  <LogIn className="mr-2 h-4 w-4" /> Login
                </Button>
              )}
            </div>
          </div>
        </div>
        <nav className="bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex space-x-4 sm:space-x-8">
              <button onClick={() => setActiveSection('request')} className={navItemClasses('request')}>
                <PlusCircle size={18} />
                <span>Nova Solicitação</span>
              </button>
               <button onClick={() => setActiveSection('status')} className={navItemClasses('status')}>
                <Search size={18} />
                <span>Consultar Protocolo</span>
              </button>
              <button onClick={() => setActiveSection('admin')} className={navItemClasses('admin')}>
                <Settings size={18} />
                <span>Painel Admin</span>
              </button>
              <button onClick={() => setActiveSection('driver')} className={navItemClasses('driver')}>
                <Car size={18} />
                <span>Escala Motorista</span>
              </button>
            </div>
          </div>
        </nav>
      </header>

      <main>
        {renderSection()}
      </main>
    </div>
  );
}
