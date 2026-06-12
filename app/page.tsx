// Server Component (Default in Next.js App Router)
import { staticRooms, staticLetter, staticConfig } from '../lib/memories';
import ClientPageWrapper from '../components/ClientPageWrapper';

// Clean statically optimized homepage with 0 CMS overhead or network fetch bottlenecks
export default function Page() {
  return (
    <main className="relative min-h-screen select-none" id="app-viewport-root">
      {/* Client wrapper coordinates 3D Canvas rendering, HUD overlays, and origami letter unfold */}
      <ClientPageWrapper
        rooms={staticRooms}
        letter={staticLetter}
        config={staticConfig}
      />
    </main>
  );
}
