import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ClickSpark from '@/components/ui/ClickSpark';
import PixelTrail from '@/components/ui/PixelTrail';

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <PixelTrail gridSize={22} maxAge={650} />
      <ClickSpark sparkColor="#B45309" sparkCount={8} sparkRadius={26} />
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
