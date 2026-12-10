import { onCLS, onINP, onLCP, onFCP, onTTFB } from 'web-vitals'

/**
 * Mide Web Vitals localmente y los registra en la consola del navegador,
 * sin enviar datos a servicios externos.
 */
export default function reportWebVitals(onReport) {
  const logger =
    typeof onReport === 'function'
      ? onReport
      : (metric) => {
          console.info(`[Web Vitals] ${metric.name}: ${Math.round(metric.value * 100) / 100}`, metric)
        }

  onCLS(logger)
  onINP(logger)
  onLCP(logger)
  onFCP(logger)
  onTTFB(logger)
}
