import "./globals.css";
import AppShell from "@/components/layout/AppShell";
import WorkspaceProvider from "@/components/providers/WorkspaceProvider";

export const metadata = {
  title: "PulseCore ERP",
  description: "One platform to manage the PulseCore business group.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <WorkspaceProvider>
          <AppShell>{children}</AppShell>
        </WorkspaceProvider>
      </body>
    </html>
  );
}