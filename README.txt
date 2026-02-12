# JJ Container — Calculadora de Envío (Bootstrap + JS)

## Qué incluye (nivel “profesional”)
- Bootstrap 5 (framework) + Bootstrap Icons
- Diseño oscuro azul + tipografía blanca
- Layout responsive (grid) + tarjeta de resultado sticky (desktop)
- BEM en clases propias: `.jjcalc__*`
- JavaScript moderno:
  - data-driven (tarifas en objeto)
  - validación (km >= 0)
  - localStorage (guarda selección y km)
  - botón copiar resumen + WhatsApp
  - toast de feedback

## Estructura
- index.html
- assets/style.css
- assets/app.js

## Uso
1. Abre `index.html` en tu navegador.
2. Si lo subes a tu hosting, sube TODA la carpeta.

## Reglas de cálculo
- 6 m:
  - Base: $160.000 (carga y descarga)
  - Distancia: $2.000 por km
  - Radio urbano (<= 7 km): solo base
- 12 m:
  - Servicio de rampla (sin descarga)
  - $3.000 por km
