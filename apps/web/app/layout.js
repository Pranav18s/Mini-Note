import "./globals.css";
import StoreProvider from "../store/provider";

export const metadata = {
  title: "Notes — Mini Notes",
  description: "A simple notes app to capture and organize your thoughts.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body><StoreProvider>{children}</StoreProvider></body>
    </html>
  );
}
