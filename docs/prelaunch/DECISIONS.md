# Decisiones del primer ciclo

- Reutilizar production-readiness.js, prototype-readiness.js, eb-forecast-record.js y el protocolo prospectivo. Mantener una sola decisión de preparación operativa en la aplicación.
- Reservar por ingrediente según inventory-ledger.js. Preservar el orden FIFO del plan al distribuir el saldo utilizable. La proyección de «Mejor con Bodega» no modifica lotes ni reservas. Una compra pendiente no suma disponibilidad.
- Si faltan precios, mantener el costo desconocido. Cuando la cobertura es parcial, distinguir catálogo estimado de Bodega.
- Conservar la convención del catálogo. Una lista vacía excluye todas las especies y un campo ausente conserva la compatibilidad anterior.
- No inferir una especie desconocida al guardar. Un registro antiguo sin instantánea permanece sin ella.
- El ensayo local distingue la falta de datos de campo de una regresión. La falta de datos no impide ensayar el software. Tampoco acredita precisión predictiva.

## Etapa 3

- Mantener el índice derivado en docs/prelaunch y la autoridad documental en knowledge_base. El índice facilita la búsqueda y conserva discrepancias. No modifica las fuentes originales.
- Separar la vigencia de metadatos de los avisos de integridad. Mostrar la última revisión disponible por campo. Consultar las copias de lote para el pasado, sin reconstruir fechas ni revisores.
- Comparar respaldos fuera de la ruta de escritura. Los cambios requieren conciliación humana. Conservar las reglas actuales de sincronización y seguridad.
- Aplicar al corpus histórico el corte estricto de assessHistory. Para contar un par prospectivo en el CLI exigir la copia externa íntegra del pronóstico, las marcas y el resultado. Mantener el acceso a expedientes antiguos incompletos. Ningún cambio en el modelo ni en su calibración.
