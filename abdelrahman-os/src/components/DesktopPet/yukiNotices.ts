import { pushNotification } from '../../os/notificationStore';

export function emitYukiEventNotice(kind: 'nap' | 'play' | 'catch') {
  const map = {
    nap: { title: 'Yuki', message: 'Yuki is taking a nap.', fingerprint: 'yuki-nap' },
    play: { title: 'Yuki', message: 'Yuki wants to play!', fingerprint: 'yuki-play' },
    catch: { title: 'Yuki', message: 'Yuki caught her wool ball!', fingerprint: 'yuki-catch' },
  } as const;
  const item = map[kind];
  pushNotification({
    title: item.title,
    message: item.message,
    category: 'yuki',
    fingerprint: item.fingerprint,
    cooldownMs: 180000,
  });
}
