import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { PeliculaService } from '../../services/pelicula.service';
import { FuncionService } from '../../services/funcion.service';
import { SalaService } from '../../services/sala.service';
import { Sala, TipoSala } from '../../models/sala.model';

@Component({
  selector: 'app-admin',
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.scss']
})
export class AdminComponent implements OnInit {
  loading = false;
  estadisticas = {
    totalPeliculas: 0,
    totalFunciones: 0,
    totalSalas: 0,
    ventasHoy: 0
  };

  // Gestión de Salas
  salas: Sala[] = [];
  salaForm: FormGroup;
  mostrarFormSala = false;
  salaEditando: Sala | null = null;
  tiposSala = Object.values(TipoSala);

  constructor(
    private peliculaService: PeliculaService,
    private funcionService: FuncionService,
    private salaService: SalaService,
    private fb: FormBuilder,
    private snackBar: MatSnackBar
  ) {
    this.salaForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(3)]],
      capacidad: ['', [Validators.required, Validators.min(1), Validators.max(500)]],
      tipo: [TipoSala.NORMAL, Validators.required],
      descripcion: [''],
      activa: [true]
    });
  }

  ngOnInit(): void {
    this.cargarEstadisticas();
    this.cargarSalas();
  }

  cargarEstadisticas(): void {
    this.loading = true;
    
    // Cargar estadísticas básicas
    this.peliculaService.obtenerTodasLasPeliculas().subscribe({
      next: (response) => {
        if (response.success) {
          this.estadisticas.totalPeliculas = response.data.length;
        }
      }
    });

    this.funcionService.obtenerTodasLasFunciones().subscribe({
      next: (response) => {
        if (response.success) {
          this.estadisticas.totalFunciones = response.data.length;
        }
      }
    });

    this.salaService.obtenerTodasLasSalas().subscribe({
      next: (response) => {
        if (response.success) {
          this.estadisticas.totalSalas = response.data.length;
        }
        this.loading = false;
      }
    });
  }

  sincronizarTMDb(): void {
    this.loading = true;
    this.peliculaService.sincronizarConTMDb(2).subscribe({
      next: (response) => {
        if (response.success) {
          this.snackBar.open('Sincronización con TMDb exitosa', 'Cerrar', {
            duration: 3000,
            panelClass: ['success-snackbar']
          });
          this.cargarEstadisticas();
        }
        this.loading = false;
      },
      error: (error) => {
        this.snackBar.open('Error al sincronizar con TMDb', 'Cerrar', {
          duration: 5000,
          panelClass: ['error-snackbar']
        });
        this.loading = false;
      }
    });
  }

  // ===== GESTIÓN DE SALAS =====
  cargarSalas(): void {
    this.salaService.obtenerTodasLasSalas().subscribe({
      next: (response) => {
        if (response.success) {
          this.salas = response.data;
        }
      },
      error: (error) => {
        console.error('Error al cargar salas:', error);
      }
    });
  }

  nuevaSala(): void {
    this.salaEditando = null;
    this.salaForm.reset({
      tipo: TipoSala.NORMAL,
      activa: true
    });
    this.mostrarFormSala = true;
  }

  editarSala(sala: Sala): void {
    this.salaEditando = sala;
    this.salaForm.patchValue({
      nombre: sala.nombre,
      capacidad: sala.capacidad,
      tipo: sala.tipo,
      descripcion: sala.descripcion || '',
      activa: sala.activa !== false
    });
    this.mostrarFormSala = true;
  }

  cancelarFormSala(): void {
    this.mostrarFormSala = false;
    this.salaEditando = null;
    this.salaForm.reset();
  }

  guardarSala(): void {
    if (this.salaForm.valid) {
      const salaData: Sala = this.salaForm.value;
      
      if (this.salaEditando && this.salaEditando.id) {
        // Actualizar sala existente
        this.salaService.actualizarSala(this.salaEditando.id, salaData).subscribe({
          next: (response) => {
            if (response.success) {
              this.snackBar.open('Sala actualizada exitosamente', 'Cerrar', {
                duration: 3000,
                panelClass: ['success-snackbar']
              });
              this.cargarSalas();
              this.cargarEstadisticas();
              this.cancelarFormSala();
            }
          },
          error: (error) => {
            this.snackBar.open('Error al actualizar la sala', 'Cerrar', {
              duration: 5000,
              panelClass: ['error-snackbar']
            });
          }
        });
      } else {
        // Crear nueva sala
        this.salaService.crearSala(salaData).subscribe({
          next: (response) => {
            if (response.success) {
              this.snackBar.open('Sala creada exitosamente', 'Cerrar', {
                duration: 3000,
                panelClass: ['success-snackbar']
              });
              this.cargarSalas();
              this.cargarEstadisticas();
              this.cancelarFormSala();
            }
          },
          error: (error) => {
            this.snackBar.open('Error al crear la sala', 'Cerrar', {
              duration: 5000,
              panelClass: ['error-snackbar']
            });
          }
        });
      }
    }
  }

  eliminarSala(sala: Sala): void {
    if (confirm(`¿Estás seguro de eliminar la sala "${sala.nombre}"?`)) {
      if (sala.id) {
        this.salaService.eliminarSala(sala.id).subscribe({
          next: (response) => {
            if (response.success) {
              this.snackBar.open('Sala eliminada exitosamente', 'Cerrar', {
                duration: 3000,
                panelClass: ['success-snackbar']
              });
              this.cargarSalas();
              this.cargarEstadisticas();
            }
          },
          error: (error) => {
            this.snackBar.open('Error al eliminar la sala', 'Cerrar', {
              duration: 5000,
              panelClass: ['error-snackbar']
            });
          }
        });
      }
    }
  }

  obtenerTipoSalaLabel(tipo: TipoSala): string {
    return tipo === TipoSala.NORMAL ? 'Normal' : 'Cine 2D';
  }
}




