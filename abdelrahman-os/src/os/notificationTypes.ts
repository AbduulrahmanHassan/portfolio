export type NoticeCategory = 'app' | 'portfolio' | 'system' | 'yuki';

export type CenterNotice = {
  id: string;
  title: string;
  message: string;
  category: NoticeCategory;
  at: number;
  read: boolean;
  appId?: string;
  projectId?: string;
  /** Dedup key so refresh / repeats do not spam. */
  fingerprint?: string;
};

export type PushNoticeInput = Omit<CenterNotice, 'id' | 'at' | 'read'> & {
  id?: string;
  cooldownMs?: number;
};
