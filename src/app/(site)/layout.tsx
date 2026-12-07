import SmoothScroll from "@/components/site/SmoothScroll";
import MotionProvider from "@/components/site/MotionProvider";
import ArrowCursor from "@/components/site/ArrowCursor";
import OffscreenPause from "@/components/site/OffscreenPause";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const tr = t(await getLang());
  return (
    <>
      <a href="#main" className="sr-only z-[60] rounded-full bg-ink px-4 py-2 text-bg focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        {tr.nav.skip}
      </a>
      <SmoothScroll />
      <ArrowCursor />
      <OffscreenPause />
      <MotionProvider>{children}</MotionProvider>
    </>
  );
}
