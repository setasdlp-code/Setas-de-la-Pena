# Perito y Formulador de Setas OS

Base de trabajo del 14 de diciembre de 2026 en `1d781918`. La primera entrega comparte el diagnóstico de balance entre los dos paneles e identifica errores de composición. El siguiente objetivo es que el operador pueda pasar del aviso a la fila que debe corregir y comprobar el resultado sin perder el borrador.

## Reparto para la siguiente entrega

Terra integra la entrega. Las asignaciones son propuestas según los perfiles de [enrutamiento](ccr-routing-strategy.md). Los topes incluyen reintentos y son estimaciones de planificación, sin medición de consumo ni reserva de cuota.

| Orden y responsable | Trabajo y archivos dentro de `field-os-simulador/setas-os/` | Entrada | Salida |
|---|---|---:|---:|
| 1. Luna, tareas repetitivas de bajo coste | Ampliar `perito-readiness.test.js` y `mass-balance.test.js` con la matriz inferior. Entregar los casos que fallan y el comando mínimo para reproducirlos. | 6 000 | 1 500 |
| 2. Terra, implementación e integración | A partir de esos casos, incluir identificador de fila y revisión en la acción del Perito en `perito-readiness.js` y `perito-ui-bridge.js`. En `simulador-app.jsx`, enfocar el campo correspondiente y anunciar el error. Si la revisión cambió, volver a evaluar antes de enfocar. Regenerar con `node build.js`. | 10 000 | 3 000 |
| 3. Luna, verificación | Cubrir navegación por teclado y pantalla estrecha en `e2e/perito-readiness.browser.cjs`. Devolver resultado y primer fallo reproducible. | 4 000 | 1 000 |
| 4. Sol, revisión condicional de casos complejos | Si hay discrepancias entre paneles, riesgo de editar otra revisión o cambios de reglas, revisar solo el diff y el caso fallido. Entregar causa, riesgo y prueba de aceptación a Terra. Solo lectura. | 4 000 | 1 000 |

Presupuesto normal de 25 500 tokens y máximo previsto de 30 500 con Sol. Registrar por tarea el modelo y los tokens reales de entrada y salida cuando haya telemetría. Al alcanzar el 80 % del tope, resumir avances y pendientes en 200 palabras y recortar el contexto al caso fallido. Evitar enviar el paquete generado, el historial completo o registros extensos.

## Criterios de cierre

- Probar receta vacía, ingrediente desconocido, duplicado y porcentaje cero. El aviso debe priorizar el error de fila antes de sugerir un ajuste del total.
- Verificar 99,49 %, 99,5 %, 100,5 % y 100,51 %. Los extremos muestran la diferencia hasta el 100 %. Los dos valores interiores son válidos. Incluir ruido decimal de 1e-10 en ambos límites.
- Abrir el aviso, reordenar filas y volver al Formulador. El foco debe corresponder al ingrediente actual. Si desapareció, enfocar la lista. No modificar cantidades, bloqueos ni existencias.
- Terra ejecuta `node --test mass-balance.test.js perito-readiness.test.js`, `npm test`, la prueba de navegador y `git diff --check`. Adjunta resultados y bloqueos. Ante una regresión, retirar el cambio de navegación y conservar las pruebas de reproducción.
- Mantener intactos los parámetros científicos, el puntaje y la autorización de producción. La fusión y el despliegue quedan a decisión humana.
