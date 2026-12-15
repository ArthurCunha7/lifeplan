export declare const MIN_REGISTROS_RESUMO: number;
export declare const JANELA_ATIVO_DIAS: number;

export interface UsuarioPeso {
  user_id: string;
  daily?: boolean | null;
  monthly?: boolean | null;
  ultimoPeso: string | null;
  pesouHoje: boolean;
  registrosNoMes: number;
}

export interface AvisoPeso {
  user_id: string;
  kind: 'peso' | 'resumo_peso';
  title: string;
  body: string;
  data: Record<string, string>;
  dedupe_key: string;
}

export declare function ehUltimoDiaDoMes(hojeISO: string): boolean;
export declare function mesDe(hojeISO: string): string;
export declare function nomeDoMes(hojeISO: string): string;
export declare function avisosPeso(entrada: { hoje: string; usuarios: UsuarioPeso[] }): AvisoPeso[];
