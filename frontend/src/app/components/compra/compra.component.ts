import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FuncionService } from '../../services/funcion.service';
import { PeliculaService } from '../../services/pelicula.service';
import { AsientoService } from '../../services/asiento.service';
import { BoletoService } from '../../services/boleto.service';
import { AuthService } from '../../services/auth.service';
import { WebSocketService, AsientoUpdate } from '../../services/websocket.service';
import { Funcion } from '../../models/funcion.model';
import { Pelicula } from '../../models/pelicula.model';
import { Asiento, EstadoAsiento, TipoAsiento } from '../../models/asiento.model';
import { BoletoCreateRequest } from '../../models/boleto.model';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-compra',
  templateUrl: './compra.component.html',
  styleUrls: ['./compra.component.scss']
})
export class CompraComponent implements OnInit, OnDestroy {
  // Formulario
  compraForm: FormGroup;
  
  // Datos
  funcion: Funcion | null = null;
  pelicula: Pelicula | null = null;
  asientos: Asiento[] = [];
  asientosSeleccionados: Asiento[] = [];
  
  // Estado
  currentStep = 0;
  loading = false;
  error: string | null = null;
  
  // Mapa de asientos
  asientosPorFila: { [key: string]: Asiento[] } = {};
  filas: string[] = [];
  
  // WebSocket
  private wsSubscription?: Subscription;
  private asientoUpdateSubscription?: Subscription;
  
  // Métodos de pago
  metodosPago = [
    { value: 'EFECTIVO', label: 'Efectivo' },
    { value: 'TARJETA', label: 'Tarjeta de Crédito/Débito' },
    { value: 'TRANSFERENCIA', label: 'Transferencia Bancaria' }
  ];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder,
    private funcionService: FuncionService,
    private peliculaService: PeliculaService,
    private asientoService: AsientoService,
    private boletoService: BoletoService,
    private authService: AuthService,
    private webSocketService: WebSocketService
  ) {
    this.compraForm = this.fb.group({
      metodoPago: ['', Validators.required],
      nombre: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      telefono: ['', Validators.required],
      aceptarTerminos: [false, Validators.requiredTrue]
    });
  }

  ngOnInit(): void {
    // Verificar autenticación (doble verificación por seguridad)
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/auth/login'], { 
        queryParams: { 
          returnUrl: '/compra',
          message: 'Debes iniciar sesión para comprar entradas'
        } 
      });
      return;
    }

    this.route.queryParams.subscribe(params => {
      const funcionId = +params['funcionId'];
      const peliculaId = +params['peliculaId'];
      
      if (funcionId) {
        this.cargarFuncion(funcionId);
      }
      
      if (peliculaId) {
        this.cargarPelicula(peliculaId);
      }
    });
  }

  cargarFuncion(id: number): void {
    this.loading = true;
    this.funcionService.obtenerFuncionPorId(id).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.funcion = response.data;
          this.cargarAsientos(id);
        } else {
          this.error = 'Función no encontrada';
          this.loading = false;
        }
      },
      error: (error) => {
        this.error = error.error?.message || 'Error al cargar la función';
        this.loading = false;
      }
    });
  }

  cargarPelicula(id: number): void {
    this.peliculaService.obtenerPeliculaPorId(id).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.pelicula = response.data;
        }
      },
      error: (error) => {
        console.error('Error al cargar película:', error);
      }
    });
  }

  cargarAsientos(funcionId: number): void {
    console.log('Cargando asientos para función:', funcionId);
    this.asientoService.obtenerAsientosPorFuncion(funcionId).subscribe({
      next: (response) => {
        console.log('Respuesta de asientos:', response);
        if (response && response.success) {
          this.asientos = response.data || [];
          console.log('Asientos cargados:', this.asientos.length);
          this.organizarAsientosPorFila();
          console.log('Filas organizadas:', this.filas.length);
          
          // Conectar WebSocket y suscribirse a actualizaciones en tiempo real
          this.webSocketService.connect();
          this.webSocketService.subscribeToAsientos(funcionId);
          
          // Escuchar actualizaciones de asientos
          this.asientoUpdateSubscription = this.webSocketService.asientoUpdates$.subscribe(
            (update: AsientoUpdate) => {
              this.actualizarAsientoDesdeWebSocket(update);
            }
          );
        } else {
          console.warn('Respuesta sin éxito:', response);
          this.error = response?.message || 'No se pudieron cargar los asientos';
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Error al cargar asientos:', error);
        this.error = error.error?.message || error.message || 'Error al cargar asientos';
        this.loading = false;
      }
    });
  }

  actualizarAsientoDesdeWebSocket(update: AsientoUpdate): void {
    const asiento = this.asientos.find(a => a.id === update.asientoId);
    if (asiento) {
      // Actualizar estado del asiento
      asiento.estado = update.estado as EstadoAsiento;
      
      // Si se liberó un asiento que estaba seleccionado, removerlo
      if (update.accion === 'liberar' && this.estaSeleccionado(asiento)) {
        const index = this.asientosSeleccionados.findIndex(a => a.id === asiento.id);
        if (index > -1) {
          this.asientosSeleccionados.splice(index, 1);
        }
      }
      
      // Reorganizar asientos por fila para reflejar cambios
      this.organizarAsientosPorFila();
    }
  }

  organizarAsientosPorFila(): void {
    this.asientosPorFila = {};
    this.filas = [];
    
    this.asientos.forEach(asiento => {
      if (!this.asientosPorFila[asiento.fila]) {
        this.asientosPorFila[asiento.fila] = [];
        this.filas.push(asiento.fila);
      }
      this.asientosPorFila[asiento.fila].push(asiento);
    });
    
    // Ordenar filas alfabéticamente
    this.filas.sort();
  }

  seleccionarAsiento(asiento: Asiento): void {
    if (asiento.estado !== EstadoAsiento.DISPONIBLE) {
      return;
    }

    const index = this.asientosSeleccionados.findIndex(a => a.id === asiento.id);
    
    if (index > -1) {
      // Deseleccionar asiento - liberar vía WebSocket
      this.asientosSeleccionados.splice(index, 1);
      if (this.funcion && this.funcion.id && asiento.id) {
        this.webSocketService.liberarAsiento(asiento.id, this.funcion.id);
      }
    } else {
      // Seleccionar asiento - reservar vía WebSocket
      this.asientosSeleccionados.push(asiento);
      if (this.funcion && this.funcion.id && asiento.id) {
        const currentUser = this.authService.getCurrentUser();
        const clienteId = currentUser?.clienteId ?? currentUser?.userId;
        this.webSocketService.reservarAsiento(asiento.id, this.funcion.id, clienteId);
      }
    }
  }

  estaSeleccionado(asiento: Asiento): boolean {
    return this.asientosSeleccionados.some(a => a.id === asiento.id);
  }

  obtenerClaseAsiento(asiento: Asiento): string {
    let clase = 'seat';
    
    // Verificar si el asiento está seleccionado por el usuario actual
    if (this.estaSeleccionado(asiento)) {
      clase += ' selected';
    } else if (asiento.estado === EstadoAsiento.OCUPADO) {
      clase += ' occupied';
    } else if (asiento.estado === EstadoAsiento.RESERVADO) {
      // Si está reservado por otro usuario, mostrarlo como ocupado
      clase += ' occupied';
    } else {
      clase += ' available';
    }
    
    if (asiento.tipo === TipoAsiento.VIP) {
      clase += ' vip';
    }
    
    return clase;
  }

  calcularTotal(): number {
    if (!this.funcion) return 0;
    return this.asientosSeleccionados.length * this.funcion.precio;
  }

  siguientePaso(): void {
    if (this.currentStep === 0) {
      if (this.asientosSeleccionados.length === 0) {
        this.error = 'Debes seleccionar al menos un asiento';
        return;
      }
      this.currentStep = 1;
    } else if (this.currentStep === 1) {
      if (this.compraForm.valid) {
        this.currentStep = 2;
      } else {
        this.error = 'Completa todos los campos requeridos';
      }
    }
  }

  pasoAnterior(): void {
    if (this.currentStep > 0) {
      this.currentStep--;
    }
  }

  confirmarCompra(): void {
    if (!this.funcion || this.asientosSeleccionados.length === 0) {
      this.error = 'No hay asientos seleccionados';
      return;
    }

    this.loading = true;
    this.error = null;

    // Obtener usuario autenticado
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser || !currentUser.userId) {
      this.error = 'Debes estar autenticado para realizar la compra';
      this.loading = false;
      return;
    }

    // Obtener clienteId (usar clienteId si existe, sino usar userId)
    const clienteId = currentUser.clienteId ?? currentUser.userId;
    if (!clienteId) {
      this.error = 'No se pudo identificar el cliente';
      this.loading = false;
      return;
    }

    // Verificar que funcionId y asientoId existan
    if (!this.funcion || !this.funcion.id) {
      this.error = 'Función no válida';
      this.loading = false;
      return;
    }

    // Guardar referencia local para TypeScript con validación explícita
    const funcion = this.funcion;
    const funcionId: number = funcion.id!; // Ya validamos que existe
    const precio: number = funcion.precio;

    // Crear boletos para cada asiento seleccionado
    const promesas = this.asientosSeleccionados.map(asiento => {
      if (!asiento.id) {
        throw new Error('Asiento no válido');
      }

      const boleto: BoletoCreateRequest = {
        clienteId: clienteId,
        funcionId: funcionId,
        asientoId: asiento.id,
        precio: precio
      };
      
      return this.boletoService.crearBoleto(boleto).toPromise();
    });

    Promise.all(promesas).then(() => {
      this.loading = false;
      this.currentStep = 3; // Mostrar confirmación
    }).catch(error => {
      this.error = 'Error al procesar la compra';
      this.loading = false;
      console.error('Error:', error);
    });
  }

  volverAPeliculas(): void {
    this.router.navigate(['/peliculas']);
  }

  formatearHora(fechaHora: string): string {
    return new Date(fechaHora).toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatearFecha(fechaHora: string): string {
    return new Date(fechaHora).toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  obtenerImagenPoster(pelicula: Pelicula): string {
    return pelicula.posterUrl || 'assets/images/no-poster.jpg';
  }

  generarCodigoConfirmacion(): string {
    // Genera un código alfanumérico corto para la confirmación
    return Math.random().toString(36).slice(2, 11).toUpperCase();
  }

  ngOnDestroy(): void {
    // Limpiar suscripciones
    if (this.asientoUpdateSubscription) {
      this.asientoUpdateSubscription.unsubscribe();
    }
    // Desconectar WebSocket cuando se sale del componente
    if (this.funcion && this.funcion.id) {
      // Liberar todos los asientos seleccionados al salir
      this.asientosSeleccionados.forEach(asiento => {
        if (asiento.id && this.funcion?.id) {
          this.webSocketService.liberarAsiento(asiento.id, this.funcion.id);
        }
      });
    }
    this.webSocketService.disconnect();
  }
}




