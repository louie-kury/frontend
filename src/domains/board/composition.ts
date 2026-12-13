import type { BoardPort } from '@/domains/board/application/port';
import { springBoardAdapter } from '@/domains/board/infrastructure/spring/boardAdapter';

export const boardGateway: BoardPort = springBoardAdapter;
