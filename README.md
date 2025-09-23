# EcoPay

- ## ¿Cuál es el problema?
    La falta de concientización y toma de acción sobre los problemas ambientales ha cobrado factura hasta el día de hoy. Las campañas costosas, cuotas por transferencia así como la indiferencia de la población han sido grandes obstáculos para erradicar esta problemática tan importante.

- ## ¿Qué tecnología usarán?
    Se utilizarán  las siguientes tecnologías:
    - Node.js
    - React.js
    - Supabase (PostgreSQL)

- ## ¿Cuál es la solución?
    EcoPay permitirá a los compradores de las empresas participantes redondear sus compras, de forma que este redondeo sea donado directamente a una organización ambiental usando la API de Open Payments de Interledger.
    De esta manera las donaciones serán transparentes, rastreables, en tiempo real y con las tarifas más eficientes, logrando así un mayor impacto en pro de éstas causas. Todo esto sin modificar de manera radical el modelo de negocio de las empresas ni la forma de vida de los compradores.

- ## ¿Cuáles son los beneficios?
    - Permite el rastreo y transparencia en las donaciones de los compradores.
    - Se automatiza laas donaciones en periodos de tiempo convenientes para cada empresa (ejemplo: al final decada día).
    - Fácil implementación sin modificar los modelos de negocio de las empresas participantes.
    - Afectaciones mpinimas a la economía de los compradores cotidianos.
    - Rutas eficientes y con la menor cuota posible, maximizando el dinero recaudado.

- ## ¿Cuál es su arquitectura/stack simple?
```text
React (Frontend)  <---->  API REST en Node.js (Backend)  <---->  Supabase (DB en PostgreSQL)  
                                        |  
                                        v  
                              Open Payments API (Interledger)
```

- ## ¿Qué funciones son indispensables?
    - Registro de empresas participantes.
    - Registro de causas/organizaciones ambientales.
    - API para registrar compras y calcular el redondeo.
    - Ejecución de la donación vía Open Payments.
    - Panel para ver el historial de donaciones y reportes.
    - Rastreo de las donaciones por comprador.

- ## ¿Quién será responsable de construir qué parte?
    - Diego Malvaez Sanchez
        - Lider de equipo
        - Desarrollador Backend
    - Jonathan Iván Rojas Romero
        - Desarrollador FullStack
    - Leandro Enrique Silva Lejarazo
        - DB manager
        - Desarrollador Backend
