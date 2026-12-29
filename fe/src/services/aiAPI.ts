import type { CategoryFurniture } from '../types/furniture';
import { apiRequest } from './apiClient';

export interface FurnitureDraft {
  name: string;
  category: CategoryFurniture;
  price: number;
  desc: string;
}

export interface AiDraftResponse {
  draft: FurnitureDraft;
  warnings: string[];
  suspicious: boolean;
}

/** Hanya meminta DRAF dari backend. Tidak menyimpan apa pun ke database. */
export const generateFurnitureDraft = (text: string) =>
  apiRequest<AiDraftResponse>('/ai/furniture-draft', {
    method: 'POST',
    body: JSON.stringify({ text }),
    withAuth: true,
  });
