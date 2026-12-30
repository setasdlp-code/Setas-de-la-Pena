# Preparación de Setas OS para el primer lote

[Estado actual](STATUS.md) · [Hallazgos](FINDINGS.md) · [Decisiones](DECISIONS.md) · [Validación](VALIDATION.md) · [Revisión humana](READINESS.md)

## Ficha de trabajo

- Objetivo observable. Repetir un ensayo local del recorrido de un lote y distinguir defectos del programa de datos de campo pendientes.
- Alcance. Setas OS, pruebas sintéticas y documentación. Se conservan el modelo científico, la base de conocimiento y los registros reales.
- Responsable. Codex integra y valida. Tres revisores independientes examinan cálculos, catálogo y trazabilidad en copias aisladas.
- Aceptación. Pruebas de regresión específicas, suite general, navegador, compilación reproducible y revisión de diferencias.
- Autorización humana. Acceso con credenciales, cambios de producción, integración a main y lanzamiento físico.

## Orden de ejecución

| Fase | Comprobación para avanzar |
|---|---|
| 0. Línea base | Identificar revisión, cambios locales y rutas activas |
| 1. Auditoría | Reproducir hallazgos con datos sintéticos |
| 2. Recomendaciones | Verificar cobertura, procedencia del costo y compatibilidad |
| 3. Expediente | Preservar registro por especie, receta y lote |
| 4. Calidad | Separar mediciones ausentes de ceros y verificar controles de preparación |
| 5. Ensayo | Ejecutar en local ciclo, sincronización, recuperación y vistas móviles |
| 6. Aprendizaje | Registrar pronósticos originales y evaluar solo resultados elegibles con fechas verificadas |

Registrar cada cambio de estado junto con su evidencia. Los resultados anteriores dejan de ser prueba suficiente cuando cambia el código relevante.

## Etapa 3 · Integridad de la evidencia

1. Reproducir [el catálogo](CATALOG.md), comprobar el [índice](bibliography.json) y separar localización, fecha y verificación primaria.
2. Revisar las alertas en Formulador → Receta → Calidad documental. Contrastar los insumos de la preparación con la copia guardada en el lote.
3. Comparar respaldos antes y después de importar. Conciliar diferencias con los originales antes de generar informes.
4. Fijar el corte antes de analizar resultados y preservar fuera del lote la instantánea original. Repetir [la validación](VALIDATION.md) y someter los pendientes de [preparación](READINESS.md) al responsable.
