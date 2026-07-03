# Documentación del Rediseño de UI - Pokémon Champions

## 1. Arquitectura de Componentes

Se ha pasado de un componente monolítico a una arquitectura modular y escalable:

### Componentes Base (Shared)
- **AppButton**: Soporta múltiples variantes (primary, secondary, danger, ghost) y tamaños. Utiliza escalado activo y estados deshabilitados.
- **AppCard**: Base para todos los contenedores con bordes redondeados de 16-24px y efectos de cristal (backdrop-blur).
- **AppInput / AppSelect**: Implementan `ControlValueAccessor` para integración total con `ngModel` y `ReactiveForms`.
- **TeamCard**: Visualización compacta de equipos con previsualización de integrantes.
- **SearchBar**: Input de búsqueda con icono y estados de foco optimizados.

### Componentes de Funcionalidad (Features)
- **TeambuilderShell**: Actúa como orquestador de vistas (Lista vs Editor).
- **TeamList**: Grid responsivo para la gestión de múltiples equipos.
- **TeamEditor**: Interfaz de edición dividida en bloques funcionales:
    - **Navegación**: Sistema de pestañas (Tabs) para los 6 Pokémon.
    - **Pokemon Info**: Ficha con sprite grande, tipos y datos básicos.
    - **EV Editor**: Sistema de sliders sincronizados con inputs numéricos y cálculo en tiempo real.
    - **Nature Footer**: Selector de naturaleza con visualización clara de efectos (+/-).

## 2. Cambios Realizados y Justificación

| Cambio | Justificación |
|--------|---------------|
| **Persistencia Local** | Los equipos ahora se guardan en `localStorage` automáticamente, evitando la pérdida de datos al recargar. |
| **Gestión Multi-equipo** | Permite a los usuarios organizar diferentes estrategias sin sobreescribir el equipo actual. |
| **Navegación por Pestañas** | Mejora drásticamente la velocidad de edición al evitar clics innecesarios para cambiar de Pokémon. |
| **Diseño SaaS Moderno** | Se ha adoptado una paleta de colores oscuros (#0F172A) y acentos indigo para una apariencia profesional y menos fatigante. |
| **Cálculo en Tiempo Real** | Uso de Angular Signals y `computed` para asegurar que las estadísticas se actualizan instantáneamente sin lags. |

## 3. Tecnologías Utilizadas
- **Angular 19+**: Standalone components y Control Flow (@if, @for).
- **Angular Signals**: Gestión de estado reactiva y eficiente.
- **TailwindCSS 4**: Estilizado moderno y responsivo.
- **Lucide Icons (SVG)**: Iconografía limpia y consistente.

## 4. Mantenimiento Futuro
La extracción de componentes base permite que cualquier nueva pantalla (como la Calculadora o el Metagame) pueda adoptar el mismo lenguaje visual de forma instantánea simplemente reutilizando los componentes `App*`.
