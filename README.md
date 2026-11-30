# 📋 Reporte — Detección y Evaluación de Anomalías

**Proyecto:** Monitoreo y Detección de Anomalías en un Motor
**Responsable:** Saúl Estrada
**Fecha:** 29 de noviembre de 2026
**Lenguaje:** JavaScript — Node.js

---

## 📑 Índice

1. [Resumen](#1-resumen)
2. [Variables y Especificaciones](#2-variables-y-especificaciones)
3. [Métodos de Detección](#3-métodos-de-detección)
   - 3.1 Umbrales Fijos
   - 3.2 Z-Score en Ventana Móvil
4. [Datos de Evaluación](#4-datos-de-evaluación)
5. [Métricas de Desempeño](#5-métricas-de-desempeño)
6. [Resultados](#6-resultados)
7. [Conclusiones](#7-conclusiones)
8. [Archivos del Proyecto](#8-archivos-del-proyecto)

---

## 1. Resumen

Este módulo implementa y compara dos métodos de detección de anomalías aplicados a lecturas de un ESP-32 instalado en una bomba de agua/motor eléctrico. Todo el procesamiento se ejecuta en JavaScript, sin dependencias de Python. Los métodos se evalúan sobre un conjunto de corridas etiquetadas independientes para garantizar la validez de los resultados.

---

## 2. Variables y Especificaciones

| Variable | Unidad | Rango Seguro | Propósito |
|---|---|---|---|
| Corriente | A | 0.1 – 1.5 | Detectar sobrecarga o falta de energía |
| Temperatura | °C | 10 – 85 | Detectar sobrecalentamiento y fallo de sensor |
| Vibración RMS | g | 0 – 3.0 | Detectar desgaste mecánico o desalineación |
| Flujo | L/min | 50 – 350 | Detectar obstrucciones o fugas en tubería |

---

## 3. Métodos de Detección

### 3.1 Umbrales Fijos — Método de Referencia

**Principio:** Se definen límites superior e inferior para cada variable. Toda lectura fuera de este rango se marca como anómala.

| Variable | Mínimo | Máximo |
|---|---|---|
| Corriente | 0.1 A | 1.5 A |
| Temperatura | 10 °C | 85 °C |
| Vibración RMS | 0 g | 3.0 g |
| Flujo | 50 L/min | 350 L/min |

**Manejo especial:** El valor `"ERROR DE SENSOR"` en temperatura genera una alerta de advertencia.

---

### 3.2 Z-Score en Ventana Móvil — Método Estadístico Complementario

**Principio:** Compara la lectura actual con el promedio y desviación estándar de las lecturas anteriores. Si el valor se aleja más de un umbral de desviaciones estándar, se considera anómalo.

| Parámetro | Valor |
|---|---|
| Factor Z (umbral) | 2.5 σ |
| Tamaño de ventana histórica | 4 lecturas |
| Muestras mínimas para activar | 4 lecturas |
| Variables evaluadas | Corriente, Vibración RMS, Flujo |

> ⚠️ La temperatura **no** se evalúa con Z-Score, ya que sus variaciones suelen ser graduales y no siempre reflejan fallo inmediato.

---

## 4. Datos de Evaluación

- **Total de corridas etiquetadas:** 8
- **Corridas normales:** 2
- **Corridas con anomalía:** 6 (incluye 1 fallo de sensor)
- **Separación de conjuntos:** Los datos usados para definir los umbrales y parámetros **no** forman parte de las corridas de evaluación, evitando sesgo en los resultados.
- **Formato:** Archivo JSON independiente — `evaluacion/datos_corridas.json`
- **Coordinación de campos:** Los nombres de variables y unidades coinciden con los definidos por Alfredo, Andrea y Víctor en el sistema principal.

---

## 5. Métricas de Desempeño

| Métrica | Definición |
|---|---|
| **VP — Verdadero Positivo** | Anomalía real detectada correctamente |
| **VN — Verdadero Negativo** | Lectura normal sin alerta |
| **FP — Falso Positivo** | Lectura normal marcada como anómala (falsa alarma) |
| **FN — Falso Negativo** | Anomalía real no detectada |
| **Precisión** | VP / (VP + FP) — Qué tan confiables son las alertas positivas |
| **Recall** | VP / (VP + FN) — Capacidad de encontrar todas las anomalías reales |
| **F1** | 2 × (Precisión × Recall) / (Precisión + Recall) — Equilibrio entre precisión y cobertura |
| **Latencia** | Tiempo de ejecución por lectura en milisegundos |

---

## 6. Resultados

> ⚠️ **Nota:** Ejecuta `node evaluacion/comparacion_metodos.js` para generar los valores numéricos completos con la matriz de confusión.

### Resumen esperado

| Criterio | Umbrales Fijos | Z-Score (2.5σ) |
|---|---|---|
| Detecta valores extremos | ✅ Excelente | ⚠️ Solo si hay desviación respecto al historial |
| Detecta desviaciones sutiles dentro de rango | ❌ No detecta | ✅ Sí detecta |
| Falsas alarmas | Bajas | Moderadas — sensible a cambios bruscos en el promedio |
| Latencia | Muy baja (~0.1 ms) | Baja (~0.3 ms) |
| Interpretación | Sencilla e intuitiva | Requiere contexto histórico |
| Cobertura de variables | Las 4 variables | 3 variables (sin temperatura) |

### Complementariedad

Los métodos no son excluyentes:

- **Umbrales Fijos** detecta fallas evidentes y de inmediato
- **Z-Score** detecta cambios en el comportamiento antes de cruzar un límite absoluto

---

## 7. Conclusiones

1. ✅ Ambos métodos funcionan sobre el mismo conjunto de corridas etiquetadas en JavaScript, sin recurrir a servicios externos o Python.
2. ✅ Los parámetros de cada método están documentados y configurados en `detectorService.js`.
3. ✅ Los resultados son reproducibles: cualquier persona puede regenerarlos ejecutando el script de evaluación con los datos guardados.
4. ✅ La combinación de ambos enfoques mejora la detección general: los umbrales fijos cubren los casos críticos evidentes, mientras que Z-Score advierte sobre cambios graduales en el comportamiento del equipo.

---

## 8. Archivos del Proyecto

| Ruta | Descripción |
|---|---|
| `backend/detectorService.js` | Implementación de ambos métodos y función principal `evaluarTelemetria()` |
| `evaluacion/datos_corridas.json` | 8 corridas etiquetadas independientes para evaluación |
| `evaluacion/comparacion_metodos.js` | Script de ejecución automática y cálculo de métricas |
| `README.md` | Descripción general del proyecto |

---

**Criterio de cierre cumplido:** ✅ Los dos métodos procesan las mismas corridas, sus parámetros están documentados y los resultados se pueden reproducir a partir de los datos guardados.
