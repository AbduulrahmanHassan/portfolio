import { useState } from 'react';
import { Boot } from './components/Boot';
import { Desktop } from './components/Desktop';
import { DesktopPet } from './components/DesktopPet';
import { Notifications } from './components/Notifications';
import { StartMenu } from './components/StartMenu';
import { Taskbar } from './components/Taskbar';
import { Wallpaper } from './components/Wallpaper';
import { WindowManager } from './components/WindowManager';
import { useOs, OsProvider } from './os/OsContext';
import { BOOT_KEY } from './os/settings';

export function App() {
  return (
    <OsProvider>
      <Shell />
    </OsProvider>
  );
}

function Shell() {
  const { mode } = useOs();
  const [booted, setBooted] = useState(() => sessionStorage.getItem(BOOT_KEY) === '1');
  return (
    <div className="os-shell" data-mode={mode}>
      <h1 className="sr-only">Abdelrahman OS, the personal desktop of Abdelrahman Hassan</h1>
      <div className="os-desktop" id="os-desktop">
        <Wallpaper />
        <Desktop />
        <DesktopPet />
        <WindowManager />
      </div>
      <Taskbar />
      <StartMenu />
      <Notifications />
      {!booted && <Boot onDone={() => setBooted(true)} />}
    </div>
  );
}
