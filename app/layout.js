import "./globals.css";

export const metadata = { title: "LIC Customer Dashboard" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
