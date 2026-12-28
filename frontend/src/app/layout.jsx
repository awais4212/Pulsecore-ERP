import "./globals.css";
import AuthGate from "@/components/layout/AuthGate";
import AuthProvider from "@/components/providers/AuthProvider";

export const metadata = {
  title: "PulseCore ERP",
  description: "One platform to manage the PulseCore business group.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <AuthGate>{children}</AuthGate>
        </AuthProvider>
      </body>
    </html>
  );
}