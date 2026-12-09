import { recycleNotes } from '../data/notes';
import { useOs } from '../os/OsContext';

export default function Recycle() {
  const { unlockSignal } = useOs();
  return (
    <div className="bin app-scroll">
      <p className="kicker">Recycle bin</p>
      <h3>Kept notes</h3>
      <ul>
        {recycleNotes.map((note) => (
          <li key={note.id}>
            <strong>{note.name}</strong>
            <p>{note.body}</p>
            {note.action === 'wallpaper' && (
              <button type="button" className="text-btn" onClick={() => unlockSignal()}>
                Use Signal wallpaper
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
