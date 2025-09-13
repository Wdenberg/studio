
"use client";
import { GetraApp } from "@/components/getra-app";
import { AuthProvider } from "@/contexts/auth-context";
import { DataProvider, useData } from "@/contexts/data-context";
import { useAuth } from "@/contexts/auth-context";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

function Home() {
  return (
    <DataProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </DataProvider>
  );
}

function AppContent() {
  const { isDataReady } = useData();
  const { loading } = useAuth();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient || !isDataReady || loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return <GetraApp />;
}

export default Home;
