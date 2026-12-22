import "./globals.css";

export const metadata = {
  title: "SelfText",
  description: "AI capture via text message",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
