export type ConsultChatView = {
  id: string;
  from: 'me' | 'vet' | 'system';
  text: string;
  time: string;
  mediaKind?: 'image' | 'video';
  mediaName?: string;
};

export type ConsultLive = {
  roomId: string;
  openedAt: string;
  messages: ConsultChatView[];
  vetName: string;
  vetField: string;
  clinic: string;
  clinicAddress: string;
  clinicPhone: string;
  ended: boolean;
  error: string;
};

export const emptyConsultLive: ConsultLive = {
  roomId: '',
  openedAt: '',
  messages: [],
  vetName: '',
  vetField: '',
  clinic: '',
  clinicAddress: '',
  clinicPhone: '',
  ended: false,
  error: '',
};
