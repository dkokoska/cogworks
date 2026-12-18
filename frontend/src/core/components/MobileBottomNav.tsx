import { Film, GitFork, Search, Sparkles } from "lucide-react";
import { useVideoStudio } from "../VideoStudioContext";
import { CogWorksBrandEmblem } from "./CogWorksArt";

interface MobileBottomNavProps {
  isHome: boolean;
  searchOpen: boolean;
  athenaOpen: boolean;
  mapOpen: boolean;
  onGoHome: () => void;
  onOpenSearch: () => void;
  onToggleAthena: () => void;
  onToggleMap: () => void;
}

export function MobileBottomNav({
  isHome,
  searchOpen,
  athenaOpen,
  mapOpen,
  onGoHome,
  onOpenSearch,
  onToggleAthena,
  onToggleMap,
}: MobileBottomNavProps) {
  const { drawerOpen: videosOpen, openVideoStudio, closeVideoStudio, totalCount } = useVideoStudio();

  const handleToggleVideos = () => {
    if (videosOpen) {
      closeVideoStudio();
    } else {
      openVideoStudio({
        factoryId: "global",
        factoryName: "CogWorks",
        libraryMode: true,
        initialTab: "shelf",
      });
    }
  };

  return (
    <nav
      aria-label="Mobile quick navigation"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0d1424]/95 backdrop-blur-md border-t border-slate-800/90 shadow-[0_-8px_24px_rgba(0,0,0,0.45)]"
    >
      <div className="grid grid-cols-5 h-14">
        <button
          type="button"
          onClick={onGoHome}
          aria-current={isHome ? "page" : undefined}
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition touch-manipulation active:scale-95 ${
            isHome && !searchOpen && !videosOpen && !athenaOpen && !mapOpen
              ? "text-cyan-300"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <CogWorksBrandEmblem className="h-[18px] w-[18px]" />
          <span>Hub</span>
        </button>

        <button
          type="button"
          onClick={onOpenSearch}
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition touch-manipulation active:scale-95 ${
            searchOpen ? "text-cyan-300" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <Search className="h-[18px] w-[18px]" />
          <span>Search</span>
        </button>

        <button
          type="button"
          onClick={handleToggleVideos}
          className={`relative flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition touch-manipulation active:scale-95 ${
            videosOpen ? "text-cyan-300" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <span className="relative">
            <Film className="h-[18px] w-[18px]" />
            {totalCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 min-w-[15px] h-[14px] px-1 rounded-full bg-cyan-500 text-slate-950 text-[9px] font-bold flex items-center justify-center leading-none">
                {totalCount > 99 ? "99+" : totalCount}
              </span>
            )}
          </span>
          <span>Videos</span>
        </button>

        <button
          type="button"
          onClick={onToggleAthena}
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition touch-manipulation active:scale-95 ${
            athenaOpen ? "text-indigo-300" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <Sparkles className="h-[18px] w-[18px]" />
          <span>Athena</span>
        </button>

        <button
          type="button"
          onClick={onToggleMap}
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition touch-manipulation active:scale-95 ${
            mapOpen ? "text-teal-300" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <GitFork className="h-[18px] w-[18px]" />
          <span>Map</span>
        </button>
      </div>
    </nav>
  );
}
