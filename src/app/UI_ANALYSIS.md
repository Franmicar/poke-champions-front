# Auditoría de Interfaz - Pokémon Champions Team Builder

## 1. Problemas de la Interfaz Actual

### Estructura y UX
- **Componente Monolítico**: `TeambuilderComponent` gestiona tanto la vista de lista como la edición, lo que dificulta el mantenimiento y la escalabilidad.
- **Flujo de Navegación**: El cambio entre la vista de equipo y la edición de un Pokémon requiere clics adicionales ("Volver al equipo"). Se siente como una navegación interrumpida en lugar de un flujo continuo.
- **Gestión de Equipos**: No existe una pantalla dedicada para gestionar múltiples equipos. Solo se permite trabajar con el equipo actual en memoria.
- **Jerarquía Visual**: La información está comprimida. Los inputs de EVs, naturalezas y datos básicos compiten por la atención sin una separación clara por bloques funcionales.
- **Feedback Visual**: Falta de estados hover claros, transiciones suaves y animaciones que guíen al usuario durante la edición.

### Diseño y Estética
- **Paleta de Colores**: Se usan colores básicos de Tailwind. Falta una identidad visual propia (SaaS-like) con contrastes suaves y profundidad.
- **Componentes Ad-hoc**: Muchos elementos (selects, inputs, tarjetas) están definidos directamente en el HTML del componente en lugar de ser componentes reutilizables.
- **Densidad de Información**: En pantallas pequeñas, la interfaz se vuelve difícil de usar debido a la cantidad de controles sin una estrategia de colapso o reorganización clara.

## 2. Componentes Reutilizables Identificados (a crear)

Para modernizar la interfaz, se deben extraer y generalizar los siguientes componentes:

| Componente | Descripción |
|------------|-------------|
| `AppButton` | Botón base con variantes (primary, danger, ghost) y soporte para iconos. |
| `AppCard` | Contenedor base con bordes redondeados (16px), sombras suaves y fondos configurables. |
| `AppInput` / `AppSelect` | Controles de formulario estilizados con focus states modernos. |
| `TeamCard` | Previsualización de un equipo con sus 6 integrantes (sprites) y metadatos. |
| `StatBar` | Barra de progreso para estadísticas con colores dinámicos según el valor. |
| `EVSlider` | Slider personalizado sincronizado con input numérico. |
| `PokemonTab` | Pestaña de navegación para el selector de Pokémon en el header. |
| `TypeBadge` | Etiqueta con el color y nombre del tipo de Pokémon. |

## 3. Problemas de Accesibilidad
- **Contraste**: Algunos textos secundarios en gris sobre fondo oscuro podrían no cumplir los ratios de contraste WCAG AA.
- **Navegación por Teclado**: No está optimizada. Los sliders y selects personalizados necesitan asegurar que son accesibles vía `Tab`.
- **ARIA Labels**: Faltan etiquetas descriptivas en iconos de acción (eliminar, editar).

## 4. Oportunidades de Mejora
- **Layout de Dashboard**: Implementar un diseño de dos paneles (Sidebar para lista de equipos, Main para el editor).
- **Angular Animations**: Usar `fade-in`, `slide-in` y transiciones de escalado para que la app se sienta "viva".
- **Signals**: Aprovechar al máximo los `computed` signals para cálculos de estadísticas en tiempo real sin sobrecargar el ciclo de detección de cambios.
- **Skeleton Screens**: Añadir estados de carga para la lista de Pokémon y equipos.

## 5. Prioridades de Ejecución

1.  **Fundación (UI Kit)**: Crear los componentes atómicos base (Button, Card, Input).
2.  **Refactor de Servicio**: Actualizar `TeambuilderService` para soportar múltiples equipos y persistencia local (opcional).
3.  **Layout Principal**: Implementar la estructura de Sidebar + Contenedor de Editor.
4.  **Lista de Equipos**: Desarrollar la pantalla de "Mis Equipos" con filtros y búsqueda.
5.  **Editor de Pokémon**: Rediseñar la ficha de configuración basada en el mockup (Tabs, Moves Card, EV Panel).
6.  **Pulido y Animaciones**: Implementar transiciones de Angular y feedback visual.
