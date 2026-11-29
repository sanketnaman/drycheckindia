export type NoticeSeverity = 'info' | 'warning' | 'critical';

export type Notice = {
  id: string;
  title: string;
  body: string;
  severity: NoticeSeverity;
  state?: string;
  startsAt?: string;
  endsAt?: string;
};

export const notices: Notice[] = [];
