
export enum ConnectionStatus {
  IDLE,
  CONNECTING,
  LISTENING,
  ERROR,
}

export interface Transcription {
  id: string;
  text: string;
}
