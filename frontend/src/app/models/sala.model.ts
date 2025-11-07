export enum TipoSala {
  NORMAL = 'NORMAL',
  CINE_2D = 'CINE_2D'
}

export interface Sala {
  id?: number;
  nombre: string;
  capacidad: number;
  tipo: TipoSala;
  activa?: boolean;
  descripcion?: string;
}




