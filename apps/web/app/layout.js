import "./globals.css";

export const metadata = {
  title: "Notely — Mini Notes",
  description: "A simple notes app to capture and organize your thoughts.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
