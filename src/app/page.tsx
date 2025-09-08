import { GetraApp } from "@/components/getra-app";
import { AuthProvider } from "@/contexts/auth-context";
import { DataProvider } from "@/contexts/data-context";

export default function Home() {
  return (
    <DataProvider>
      <AuthProvider>
        <GetraApp />
      </AuthProvider>
    </DataProvider>
  );
}
