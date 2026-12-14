import { apiClient } from "@/lib/api";

export interface Relance {
  invoice_id: string;
  invoice_number: string;
  customer_name: string;
  due_date: string;
  jours_retard: number;
  niveau_relance: number;
  libelle_relance: string;
  reste_du: number;
  taux_penalite_applique: number;
  penalites_estimees: number;
}

export interface RelancesResponse {
  relances: Relance[];
  nb: number;
  total_reste_du: number;
  nb_mises_en_demeure: number;
  parametres: { taux_bce: number; taux_legal: number; taux_lme_applique: number };
  warnings: string[];
}

export async function getRelances(): Promise<RelancesResponse> {
  return apiClient.get<RelancesResponse>("/roadmap/relances").then((r) => r.data);
}