import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/space-grotesk/index.css";
import "@fontsource-variable/jetbrains-mono/index.css";
import "@fontsource-variable/newsreader/standard.css";
import "@fontsource-variable/newsreader/standard-italic.css";
import "./globals.css";
import "@/components/ui/floo-landing-scroll.css";
import "./workspace.css";
import { Navbar } from "@/components/ui/Navbar";
export const metadata = {
  title: {
    default: "Contextify — Context files for AI coding tools",
    template: "%s | Contextify",
  },
  description:
    "Turn your app idea into a clear, editable pack of project files for your AI coding tool.",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 bg-paper p-3"
        >
          Skip to content
        </a>
        <Navbar />
        {children}
      </body>
    </html>
  );
}
