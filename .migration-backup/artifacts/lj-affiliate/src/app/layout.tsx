import "./globals.css";

export const metadata = {
  title: "LJ Affiliate",
  description: "Plateforme d'affiliation digitale premium",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body className="relative">

        {/* 🔥 GLOBAL RED GLOW BACKGROUND */}
        <div className="glow-bg" />

        {/* APP CONTENT */}
        <div className="relative z-10">
          {children}
        </div>

      </body>
    </html>
  );
}