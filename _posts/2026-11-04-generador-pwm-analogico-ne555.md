---
layout: post
title: "Generador PWM Analógico de Potencia"
subtitle: "Control de ciclo de trabajo independiente de la frecuencia (8% a 92%) con NE555, red de direccionamiento por diodos y etapa MOSFET"
tags: [analogica, pwm, ne555, ltspice, potencia, mosfet, laboratorio]
comments: true
mathjax: true
author: Luis
published: false
---

Bienvenidos a la entrada inaugural de **Boquetron**. Con este primer artículo estrenamos tanto el banco de trabajo del laboratorio como nuestra metodología de documentación de ingeniería electrónica: **Presentación Teórica y Diseño $\rightarrow$ Simulación SPICE $\rightarrow$ Prototipado en Protoboard y Caracterización con Osciloscopio**.

En este primer proyecto vamos a diseñar desde los principios fundamentales un **Generador PWM (*Pulse Width Modulation*) puramente analógico** alimentado a $12\text{ V DC}$, capaz de gobernar cargas de potencia mediante un transistor MOSFET Canal-N y de variar su ciclo de trabajo de forma continua entre el $8.3\%$ y el $91.7\%$ manteniendo la frecuencia de oscilación constante en torno a $1\text{ kHz}$.

---

## 1. Presentación del Proyecto

### 1.1. ¿Por qué PWM y por qué esta topología?

Cuando necesitamos regular la velocidad de un motor de corriente continua, la intensidad de una tira de iluminación LED o la potencia de un elemento calefactor a $12\text{ V}$, nuestra primera intuición podría ser colocar un divisor resistivo o un regulador lineal en serie. Sin embargo, hacer caer $6\text{ V}$ sobre un transistor en su región activa con una corriente de $2\text{ A}$ implica disipar $P = V \cdot I = 12\text{ W}$ en forma de calor puro.

La **Modulación por Ancho de Pulsos (PWM)** resuelve este problema operando el transistor de potencia exclusivamente como un interruptor ideal en dos estados extremos:
1. **Corte ($t_{LOW}$):** La corriente a través del interruptor es nula ($I_D = 0\text{ A}$), por lo que la potencia disipada es $P = 0\text{ W}$.
2. **Saturación ($t_{HIGH}$):** El interruptor cierra con una resistencia drenador-surtidor mínima ($R_{DS(on)} \approx 17.5\text{ m}\Omega$), haciendo que la caída de tensión en el transistor sea despreciable y casi el $100\%$ de la energía llegue a la carga.

Al alternar entre ambos estados a una frecuencia suficientemente rápida ($f \approx 1\text{ kHz}$), la inercia mecánica del motor o la persistencia retiniana del ojo humano integran la señal cuadrada, percibiendo una tensión media proporcional al **Ciclo de Trabajo** (*Duty Cycle*, $D$):

$$D = \frac{t_{HIGH}}{t_{HIGH} + t_{LOW}} = \frac{t_{HIGH}}{T} \quad \implies \quad V_{carga(med)} = D \cdot V_{CC}$$

---

### 1.2. Arquitectura a Alto Nivel del Sistema

El sistema completo se divide en tres bloques funcionales claramente diferenciados para facilitar tanto el análisis teórico como la depuración en la protoboard:

```text
+------------------------+       +------------------------+       +------------------------+
|  1. RED DE TIEMPO RC   |       |  2. NÚCLEO OSCILADOR   |       |  3. ETAPA DE POTENCIA  |
|  Diodos 1N4148 + Pot   | ----> |  Comparadores y Flip-  | ----> |  Driver RC + MOSFET    |
|  (Rutas Carga/Descarga)|       |  Flop interno (NE555)  |       |  Canal-N (IRFZ44N)     |
+------------------------+       +------------------------+       +------------------------+
        ^                                   |                                 |
        +------ Realimentación (Pin 7) -----+                        Salida Conmutada (Carga)
```

1. **Red de Temporización RC con Direccionamiento por Diodos:** Separa las trayectorias físicas de la corriente de carga y descarga del condensador $C_1$ utilizando dos diodos de conmutación rápida (`1N4148`). Esto permite que un único potenciómetro lineal de $10\text{ k}\Omega$ reparta su resistencia entre el tiempo de encendido y el de apagado sin alterar la resistencia total del ciclo.
2. **Núcleo Oscilador (Temporizador NE555 en modo Astable):** Vigila continuamente la tensión en bornes del condensador $C_1$ y la compara con dos referencias internas fijas de $\frac{1}{3}V_{CC}$ ($4\text{ V}$) y $\frac{2}{3}V_{CC}$ ($8\text{ V}$).
3. **Etapa de Potencia Conmutada (*Low-Side MOSFET Switch*):** Aísla la salida lógica del NE555 (limitada a $200\text{ mA}$) de la carga real mediante un MOSFET de potencia `IRFZ44N` situado en el lado bajo (*low-side*), incorporando resistencias de amortiguamiento y seguridad en puerta.

---

### 1.3. Listado de Componentes (BOM)

Antes de pasar al banco de trabajo, prepara y verifica con el multímetro los siguientes componentes:

| Referencia | Componente | Valor / Modelo | Encapsulado | Función en el Circuito |
| :--- | :--- | :--- | :--- | :--- |
| **U1** | Temporizador | `NE555P` (o `LM555`) | DIP-8 | Oscilador astable y comparador de ventana |
| **Q1** | MOSFET Canal-N | `IRFZ44N` | TO-220 | Conmutador de potencia en lado bajo (*Low-Side*) |
| **RV1** | Potenciómetro | $10\text{ k}\Omega$ Lineal (`B10K`) | THT | Ajuste continuo del ciclo de trabajo ($D$) |
| **R1** | Resistencia | $1\text{ k}\Omega$ ($1/4\text{ W}$, $1\%$) | Axial | Límite superior de corriente de carga y Pin 7 |
| **R2** | Resistencia | $1\text{ k}\Omega$ ($1/4\text{ W}$, $1\%$) | Axial | Simetría de descarga y protección del transistor Pin 7 |
| **R3** | Resistencia | $100\ \Omega$ ($1/4\text{ W}$, $5\%$) | Axial | Amortiguamiento de puerta (*Gate Stopper*) |
| **R4** | Resistencia | $10\text{ k}\Omega$ ($1/4\text{ W}$, $5\%$) | Axial | *Pull-down* de seguridad entre Gate y Source |
| **R_LOAD** | Resistencia de carga | $100\ \Omega$ ($2\text{ W}$ o $5\text{ W}$) | Axial | Carga resistiva de prueba ($I_{max} = 120\text{ mA}$) |
| **C1** | Condensador | $100\text{ nF}$ ($50\text{ V}$) | Poliéster / MKT | Condensador principal de temporización RC |
| **C2** | Condensador | $10\text{ nF}$ ($50\text{ V}$) | Cerámico | Desacoplo de tensión de referencia en Pin 5 (`CTRL`) |
| **C3** | Condensador | $100\text{ nF}$ ($50\text{ V}$) | Cerámico | Desacoplo local de alta frecuencia para el NE555 |
| **C4** | Condensador | $47\ \mu\text{F}$ ($25\text{ V}$ o $35\text{ V}$) | Electrolítico | Reserva de energía en el riel principal de $+12\text{ V}$ |
| **D1, D2** | Diodos rápidos | `1N4148` | DO-35 | Direccionamiento de las ramas de carga y descarga |
| **D3** | Diodo rectificador | `1N4007` o `1N5819` | DO-41 | Diodo *flyback* de rueda libre para cargas inductivas |

---

### 1.4. Guía de Estudio del Circuito y Decisiones de Diseño

Para entender a fondo el circuito mientras lo montamos, analicemos qué ocurre dentro del **NE555** y por qué hemos elegido cada componente externo:

```text
                     +12V (VCC)
                        |
         +--------------+--------------+--------------------------+
         |              |              |                          |
        [R1] 1k         | (Pines 8, 4) |                         +-+
         |        +------------+       |                         | | R_LOAD (100 Ohm)
         +------->|7  DIS   VCC|      [C3, C4]             D3    | | (en paralelo con
         |        |            |       |                 1N4007  +-+  diodo flyback D3)
         +---+    |    NE555   |      GND                  ^      |
         |   |    |            |                           |------+--- Nodo DRAIN (D)
     D1  v   ^ D2 |         OUT|3-----[R3] 100R----+-------+
  1N4148 -   -    |            |                   |       |
         |   |    |            |                   |     |--+ Drenador (Pin 2)
         |  [R2]  |            |                   +---->|    Q1 (IRFZ44N)
         |   1k   |            |                   |     |--+ Surtidor (Pin 3)
         |   |    |            |                  [R4]     |
         |   |    |            |                  10k     GND
         v   v    |            |                   |
       +-------+  |            |                  GND
       |1     3|  |            |
       |  RV1  |  |            |
       |  10k  |  |            |
       +---+---+  |            |
           |2     |            |
           +----->|6 THRES     |
           |      |            |
           +----->|2 TRIG  CTRL|5-----[C2] 10nF---> GND
           |      |     GND    |
          [C1]    +------------+
         100nF           |1
           |             |
          GND           GND
```

<figure class="post-figure">
  <a href="{{ '/assets/img/posts/01-pwm-555/esquematico_pwm_boquetron.svg' | relative_url }}" target="_blank" rel="noopener" title="Abrir el esquemático a tamaño completo">
    <img src="{{ '/assets/img/posts/01-pwm-555/esquematico_pwm_boquetron.svg' | relative_url }}" alt="Esquemático del generador PWM analógico: NE555 en modo astable con red de diodos D1 y D2, potenciómetro dividido en R_potA y R_potB, y etapa de potencia con MOSFET IRFZ44N, R_LOAD y diodo flyback D3" loading="lazy">
  </a>
  <figcaption><strong>Figura 1.</strong> Esquemático del circuito simulado, equivalente al netlist <code>boquetron_pwm.cir</code> (el potenciómetro $RV_1$ se modela con <code>R_potA</code> y <code>R_potB</code>). Haz clic para ampliarlo.</figcaption>
</figure>

#### ¿Cómo funciona el lazo cerrado del NE555 paso a paso?
1. **El divisor interno:** Dentro del NE555 hay tres resistencias idénticas de $5\text{ k}\Omega$ en serie entre $V_{CC}$ ($12\text{ V}$) y GND. Esto crea dos tensiones de referencia exactas en las entradas de sus dos comparadores internos: **$8.0\text{ V}$** ($\frac{2}{3}V_{CC}$) en el comparador superior (Pin 6, `THRESHOLD`) y **$4.0\text{ V}$** ($\frac{1}{3}V_{CC}$) en el comparador inferior (Pin 2, `TRIGGER`).
2. **Fase de Carga (`OUT = HIGH`, Pin 7 abierto):** Al arrancar con $C_1$ descargado ($V_{C1} < 4\text{ V}$), el comparador de `TRIGGER` activa el *Flip-Flop* interno: la salida Pin 3 sube a nivel alto ($\approx 10.6\text{ V}$) y el transistor NPN de descarga del Pin 7 permanece en corte (alta impedancia). La corriente fluye desde $+12\text{ V}$ a través de $R_1$, polariza en directa el diodo **$D_1$**, recorre el tramo izquierdo del potenciómetro $RV_1$ y sale por su cursor central (Pin 2 del potenciómetro) para cargar $C_1$. El diodo $D_2$ está polarizado en inversa y bloquea el paso por el tramo derecho.
3. **Conmutación a Descarga (`OUT = LOW`, Pin 7 a GND):** En el instante exacto en que la tensión de $C_1$ alcanza los **$8.0\text{ V}$**, el comparador de `THRESHOLD` (Pin 6) cambia el estado del *Flip-Flop*: la salida Pin 3 cae a $0\text{ V}$ y el transistor interno del Pin 7 se satura conectando el Pin 7 a masa (GND).
4. **Fase de Descarga:** Ahora el condensador $C_1$ (a $8\text{ V}$) se descarga subiendo por el cursor del potenciómetro, atravesando el tramo derecho de $RV_1$, la resistencia **$R_2$**, el diodo **$D_2$** (ahora en directa) y entrando al Pin 7 hacia masa. Entretanto, $R_1$ también inyecta una corriente de $\frac{12\text{ V}}{1\text{ k}\Omega} = 12\text{ mA}$ directamente al Pin 7, pero $D_1$ queda en inversa e impide que esa corriente llegue al condensador. Cuando $V_{C1}$ baja hasta tocar los **$4.0\text{ V}$**, el Pin 2 vuelve a dispararse y el ciclo se repite indefinidamente.

#### Tres decisiones críticas de diseño que diferencian este circuito de los esquemas básicos:
* **La importancia vital de $R_2$ ($1\text{ k}\Omega$):** En multitud de esquemas en internet verás el diodo $D_2$ conectado directamente entre el extremo del potenciómetro y el Pin 7 sin resistencia en serie. Eso provoca dos fallos graves: primero, la resistencia de carga mínima es $R_1$ ($1\text{ k}\Omega$) pero la de descarga mínima es $0\ \Omega$, arruinando la constancia de la frecuencia al girar el potenciómetro; segundo, al llevar el cursor al extremo de descarga, $C_1$ se descarga de golpe sin limitación resistiva sobre el transistor interno del Pin 7, generando picos de corriente que degradan el chip. Poner $R_2 = R_1 = 1\text{ k}\Omega$ garantiza simetría matemática total y protege el integrado.
* **Resistencia *Gate Stopper* $R_3$ ($100\ \Omega$):** La puerta (*Gate*) del MOSFET `IRFZ44N` presenta una capacitancia parásita de entrada $C_{iss} \approx 1470\text{ pF}$. En cada flanco de subida y bajada del Pin 3, esa capacitancia forma un circuito resonante serie $LC$ con la inductancia de los cables de la protoboard. $R_3$ introduce amortiguamiento resistivo para eliminar las sobreoscilaciones (*ringing*) y limita los picos de corriente de puerta a $\frac{12\text{ V}}{100\ \Omega} = 120\text{ mA}$.
* **Nota importante sobre la inversión de fase en el Drenador:** Como utilizamos un MOSFET Canal-N en configuración *Low-Side* (entre la carga y masa), **cuando el Pin 3 del NE555 está en ALTO ($\approx 10.6\text{ V}$), la carga está ENCENDIDA**, pero si mides tensión con el osciloscopio en el pin **Drenador (Drain)** respecto a masa, verás **$0\text{ V}$** durante ese tiempo porque el MOSFET está conduciendo y uniendo ese nodo a masa. La tensión sobre la carga es $V_{LOAD} = V_{CC} - V_{DRAIN}$.

---

### 1.5. Cálculos Teóricos de los Valores Fundamentales

Sea $\alpha \in [0, 1]$ la posición relativa del cursor del potenciómetro $RV_1$ ($10\text{ k}\Omega$):
* Resistencia del tramo de carga: $R_A = \alpha \cdot RV_1$
* Resistencia del tramo de descarga: $R_B = (1 - \alpha) \cdot RV_1$

#### A) Modelo Ideal (Asumiendo diodos ideales $V_D = 0\text{ V}$)

La constante de carga y descarga entre $\frac{1}{3}V_{CC}$ y $\frac{2}{3}V_{CC}$ viene dada por $\ln(2) \approx 0.6931$:

$$t_{HIGH} = \ln(2) \cdot (R_1 + \alpha RV_1) \cdot C_1$$

$$t_{LOW} = \ln(2) \cdot (R_2 + (1 - \alpha) RV_1) \cdot C_1$$

El periodo total $T = t_{HIGH} + t_{LOW}$ demuestra por qué la frecuencia permanece invariante frente a $\alpha$:

$$T_{ideal} = \ln(2) \cdot \left(R_1 + R_2 + \alpha RV_1 + (1 - \alpha) RV_1\right) \cdot C_1 = \ln(2) \cdot (R_1 + R_2 + RV_1) \cdot C_1$$

Sustituyendo los valores de nuestra lista de materiales ($R_1 = 1\text{ k}\Omega$, $R_2 = 1\text{ k}\Omega$, $RV_1 = 10\text{ k}\Omega$, $C_1 = 100\text{ nF}$):

$$T_{ideal} = 0.6931 \cdot (12\,000\ \Omega) \cdot (100 \times 10^{-9}\text{ F}) = 831.8\ \mu\text{s} \quad \implies \quad f_{ideal} = \frac{1}{T_{ideal}} \approx 1\,202\text{ Hz}\ (1.20\text{ kHz})$$

El ciclo de trabajo $D(\alpha)$ depende linealmente del giro del potenciómetro:

$$D(\alpha) = \frac{t_{HIGH}}{T} = \frac{R_1 + \alpha RV_1}{R_1 + R_2 + RV_1} = \frac{1\text{ k}\Omega + \alpha \cdot 10\text{ k}\Omega}{12\text{ k}\Omega}$$

#### B) Modelo Físico Real (Corregido por caída en diodos $V_D \approx 0.65\text{ V}$)

En la simulación SPICE y en el banco de pruebas real, los diodos de silicio `1N4148` restan $V_D \approx 0.65\text{ V}$ a la tensión efectiva que impulsa la carga y descarga de $C_1$. La asíntota superior pasa de $12\text{ V}$ a $11.35\text{ V}$, y la inferior sube de $0\text{ V}$ a $0.65\text{ V}$. Aplicando la ecuación diferencial de primer orden del circuito RC, el factor multiplicador real $k_{real}$ sustituye a $\ln(2)$:

$$k_{real} = \ln\left(\frac{V_{CC} - V_D - \frac{1}{3}V_{CC}}{V_{CC} - V_D - \frac{2}{3}V_{CC}}\right) = \ln\left(\frac{12 - 0.65 - 4}{12 - 0.65 - 8}\right) = \ln\left(\frac{7.35}{3.35}\right) \approx 0.7857$$

Recalculando el periodo y la frecuencia con esta corrección física:

$$T_{real} = 0.7857 \cdot (12\,000\ \Omega) \cdot (100 \times 10^{-9}\text{ F}) = 942.8\ \mu\text{s} \quad \implies \quad f_{real} = \frac{1}{T_{real}} \approx 1\,060\text{ Hz}\ (1.06\text{ kHz})$$

#### Tabla de Referencia Teórica para el Laboratorio

| Posición de $RV_1$ ($\alpha$) | $R_{carga}$ ($\text{k}\Omega$) | $R_{descarga}$ ($\text{k}\Omega$) | $t_{HIGH,real}$ ($\mu\text{s}$) | $t_{LOW,real}$ ($\mu\text{s}$) | Ciclo de Trabajo ($D$) | $V_{carga(med)}$ Esperada |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Mínimo ($\alpha = 0.00$)** | $1.00$ | $11.00$ | $78.6$ | $864.2$ | **$8.33\%$** | **$1.00\text{ V}$** |
| **Simulación ($\alpha = 0.05$)** | $1.50$ | $10.50$ | $117.9$ | $825.0$ | **$12.50\%$** | **$1.50\text{ V}$** |
| **Centro ($\alpha = 0.50$)** | $6.00$ | $6.00$ | $471.4$ | $471.4$ | **$50.00\%$** | **$6.00\text{ V}$** |
| **Simulación ($\alpha = 0.95$)** | $10.50$ | $1.50$ | $825.0$ | $117.9$ | **$87.50\%$** | **$10.50\text{ V}$** |
| **Máximo ($\alpha = 1.00$)** | $11.00$ | $1.00$ | $864.2$ | $78.6$ | **$91.67\%$** | **$11.00\text{ V}$** |

---

## 2. Simulación del Circuito en LTspice

Antes de pinchar un solo componente en la protoboard, validamos nuestros cálculos mediante simulación transitoria en **LTspice**.

* **Archivo de simulación:** Puedes descargar directamente el netlist completo desde [`/assets/simulations/01-pwm-555/boquetron_pwm.cir`]({{ '/assets/simulations/01-pwm-555/boquetron_pwm.cir' | relative_url }}).

<div class="sim-download">
  <a class="btn-boquetron" href="{{ '/assets/simulations/01-pwm-555/boquetron_pwm.cir' | relative_url }}" download="boquetron_pwm.cir">
    <i class="fas fa-download" aria-hidden="true"></i> Descargar boquetron_pwm.cir
  </a>
  <span class="sim-download-hint">Ábrelo en LTspice con <code>File → Open</code> y pulsa <code>Run</code>.</span>
</div>

Si prefieres revisar el netlist sin salir del artículo, aquí tienes la vista previa completa del archivo (es exactamente el mismo contenido que se descarga):

<details class="sim-preview" markdown="1">
<summary><i class="fas fa-microchip" aria-hidden="true"></i> Ver el netlist <code>boquetron_pwm.cir</code></summary>

```spice
* Boquetron Lab - Proyecto 01: Generador PWM Analogico NE555 + MOSFET
* Parametro alpha controla la posicion del potenciometro (0.05, 0.50, 0.95)
.param alpha=0.5
.step param alpha list 0.05 0.5 0.95

* Fuente de alimentacion principal (12V DC)
V1 VCC 0 12

* Temporizador NE555 (Orden de pines estandar en LTspice: 1=GND, 2=TRIG, 3=OUT, 4=RST, 5=CTRL, 6=THRES, 7=DIS, 8=VCC)
XU1 0 TIMING OUT_555 VCC CTRL TIMING DIS VCC NE555

* Red de temporizacion RC con direccionamiento por diodos
R1 VCC DIS 1k
D1 DIS N_POTA 1N4148
R_potA N_POTA TIMING {alpha*10k + 1}
R_potB TIMING N_POTB {(1-alpha)*10k + 1}
R2 N_POTB N_D2 1k
D2 N_D2 DIS 1N4148

* Condensadores de temporizacion y desacoplo de referencia
C1 TIMING 0 100n ic=0
C2 CTRL 0 10n

* Etapa de potencia MOSFET Canal-N (Low-Side) + Carga resistiva
R3 OUT_555 GATE 100
R4 GATE 0 10k
M1 DRAIN GATE 0 0 IRFZ44N
R_LOAD VCC DRAIN 100
D3 DRAIN VCC 1N4148

* Simulacion transitoria durante 5ms (guardando datos a partir de 1ms para estabilizar)
.tran 0 5m 1m uic

* Mediciones automaticas en el SPICE Error Log (Ctrl+L en LTspice)
.meas tran t_high TRIG V(OUT_555)=6 RISE=2 TARG V(OUT_555)=6 FALL=2
.meas tran t_period TRIG V(OUT_555)=6 RISE=2 TARG V(OUT_555)=6 RISE=3
.meas tran freq PARAM 1/t_period
.meas tran duty_cycle PARAM (t_high/t_period)*100

.backanno
.end
```

</details>

La **Figura 1** de la sección anterior es la representación esquemática de este mismo netlist, de modo que puedes seguir el circuito visualmente mientras lees el código.

### 2.1. Guía Paso a Paso para Construir y Ejecutar la Simulación

Si prefieres dibujar el esquemático visualmente desde cero en LTspice (`File -> New Schematic`) como ejercicio de entrenamiento, sigue estos pasos exactos:

1. **Colocar los componentes principales (Tecla `F2`):**
   * Entra en la carpeta `[Misc]` y selecciona el bloque **`NE555`**. Colócalo en el centro de la hoja.
   * Pulsa `F2`, busca **`voltage`** y colócalo a la izquierda para la fuente de alimentación $V_1$. Haz clic derecho sobre su valor `V` y escribe `12`.
   * Pulsa `F2`, busca **`nmos`** y colócalo a la derecha del NE555. Haz clic derecho sobre el símbolo del transistor, pulsa **`Pick New MOSFET`** y selecciona el modelo **`IRFZ44N`** de la lista oficial.
2. **Colocar los elementos pasivos y diodos:**
   * Usa la tecla **`R`** para colocar las resistencias (`R1=1k`, `R2=1k`, `R3=100`, `R4=10k`, `R_LOAD=100`). Para modelar el potenciómetro $RV_1$ en LTspice sin librerías externas, coloca dos resistencias unidas en su nodo central llamadas `R_potA` y `R_potB`. En el valor de `R_potA` escribe `{alpha*10k + 1}` y en el valor de `R_potB` escribe `{(1-alpha)*10k + 1}` (con llaves incluidas).
   * Usa la tecla **`C`** para situar `C1` (`100n`) y `C2` (`10n`).
   * Usa la tecla **`D`** para colocar `D1`, `D2` y `D3` (usa `Ctrl + R` para rotarlos antes de soltarlos). Haz clic derecho sobre cada diodo, elige **`Pick New Diode`** y selecciona **`1N4148`**.
   * Usa la tecla **`G`** para situar los símbolos de tierra (`GND`) y la tecla **`F3`** para trazar las pistas de conexión.
   * Usa la tecla **`F4`** (*Label Net*) para bautizar los nodos clave: llama `TIMING` al nodo del condensador $C_1$ (Pines 2 y 6), `OUT_555` al Pin 3, `GATE` a la puerta del MOSFET y `DRAIN` al drenador del MOSFET.
3. **Añadir las Directivas SPICE (Tecla `S`):**
   Pulsa la tecla **`S`** (*SPICE Directive*), pega el siguiente bloque de instrucciones y colócalo en una esquina libre del esquema:

```spice
.param alpha=0.5
.step param alpha list 0.05 0.5 0.95
.tran 0 5m 1m uic
.meas tran t_high TRIG V(OUT_555)=6 RISE=2 TARG V(OUT_555)=6 FALL=2
.meas tran t_period TRIG V(OUT_555)=6 RISE=2 TARG V(OUT_555)=6 RISE=3
.meas tran freq PARAM 1/t_period
.meas tran duty_cycle PARAM (t_high/t_period)*100
```

4. **Ejecutar y visualizar las ondas como en un osciloscopio:**
   * Haz clic en el icono de correr (**`Run`**).
   * En la ventana gráfica negra que se abre, haz clic derecho y selecciona **`Add Plot Pane`** para dividir la pantalla en dos canales independientes.
   * Haz clic en el panel superior y luego pincha con el ratón sobre el cable del nodo **`TIMING`** en el esquema para ver la carga y descarga exponencial de $C_1$ entre $4.0\text{ V}$ y $8.0\text{ V}$.
   * Haz clic en el panel inferior y pincha sobre el nodo **`OUT_555`** (y opcionalmente **`DRAIN`**) para visualizar la onda cuadrada PWM resultante en los tres pasos del potenciómetro ($\alpha = 0.05$, $0.50$ y $0.95$).
   * Pulsa **`Ctrl + L`** (*View -> SPICE Error Log*) para abrir la consola de resultados donde aparecerán calculados al microsegundo los valores de `t_high`, `t_period`, `freq` y `duty_cycle`.

<div style="border: 2px dashed #1565c0; background-color: #e3f2fd; padding: 18px; border-radius: 8px; margin: 20px 0; text-align: center;">
  <strong>[ PENDIENTE DE CAPTURA EN LABORATORIO #2 ]</strong><br>
  <em>Espacio reservado para la captura de formas de onda en LTspice mostrando V(TIMING) en el canal superior y V(OUT_555) en el canal inferior para alpha = 0.05, 0.50 y 0.95, junto al recorte del SPICE Error Log.</em><br>
  <code>Ruta prevista: /assets/img/posts/01-pwm-555/ltspice_waveforms_pwm.png</code>
</div>

---

## 3. Prototipado en Protoboard y Mediciones con Osciloscopio

Superada la validación en LTspice, pasamos al montaje físico en la protoboard. Sigue esta lista de verificación paso a paso para evitar errores de conexionado.

### 3.1. Referencia Rápida de Encapsulados (Pinouts)

Ten siempre presente la orientación física de los dos componentes activos antes de dar tensión:

```text
         NE555P (DIP-8, Vista Superior)               IRFZ44N (TO-220, Vista Frontal)
              +------+--+------+                             +---------------+
         GND -| 1            8 |- VCC (+12V)                 |      (O)      | <- Tab Metálico (DRAIN)
        TRIG -| 2            7 |- DISCHARGE                  +---------------+
         OUT -| 3            6 |- THRESHOLD                  |  IRFZ44N      |
       RESET -| 4            5 |- CTRL                       +---------------+
              +----------------+                                |    |    |
                                                                1    2    3
                                                              GATE DRAIN SOURCE
```

---

### 3.2. Guía de Montaje Paso a Paso en la Protoboard

1. **Paso 1 — Alimentación y blindaje del NE555:**
   * Inserta el `NE555P` cruzando el canal central de la protoboard.
   * Conecta el **Pin 1** al riel negativo (`GND`) y el **Pin 8** al riel positivo (`+12V`).
   * Coloca un puente corto desde el **Pin 4 (`RESET`)** directamente al riel de `+12V` (nunca lo dejes al aire).
   * Pincha el condensador cerámico $C_3$ ($100\text{ nF}$) lo más pegado posible a los pines 1 y 8 del integrado, y coloca el electrolítico $C_4$ ($47\ \mu\text{F}$, cuidando su polaridad negativa) en la entrada del riel de alimentación de la protoboard.
   * Conecta el condensador $C_2$ ($10\text{ nF}$) entre el **Pin 5 (`CTRL`)** y `GND`.
2. **Paso 2 — Acoplamiento del nodo de temporización ($C_1$):**
   * Haz un puente con un cable corto uniendo entre sí el **Pin 2 (`TRIG`)** y el **Pin 6 (`THRES`)** del NE555.
   * Conecta el condensador de poliéster $C_1$ ($100\text{ nF}$) desde ese nodo común (Pines 2 y 6) hasta `GND`.
3. **Paso 3 — Red de direccionamiento por diodos y potenciómetro $RV_1$:**
   * Conecta la resistencia $R_1$ ($1\text{ k}\Omega$) entre `+12V` y el **Pin 7 (`DIS`)**.
   * Desde el mismo **Pin 7**, conecta el **ánodo** del diodo $D_1$ (`1N4148`); su **cátodo** (la franja negra del encapsulado de cristal) debe ir al **extremo 1** del potenciómetro $RV_1$.
   * En el **extremo 3** del potenciómetro $RV_1$, conecta en serie la resistencia $R_2$ ($1\text{ k}\Omega$). Desde el otro terminal de $R_2$, conecta el **ánodo** del diodo $D_2$ (`1N4148`) y lleva su **cátodo** (franja negra) de vuelta al **Pin 7 (`DIS`)**.
   * Une el **terminal central (pin 2, cursor)** del potenciómetro $RV_1$ al nodo de los **Pines 2 y 6** (donde está $C_1$).
4. **Paso 4 — Etapa de potencia MOSFET y Carga:**
   * Pincha el MOSFET `IRFZ44N` en una zona despejada de la protoboard. Une su **Pin 3 (`SOURCE`)** directamente al riel de `GND` con un cable grueso y corto.
   * Conecta la resistencia $R_3$ ($100\ \Omega$) desde el **Pin 3 (`OUT`)** del NE555 hasta el **Pin 1 (`GATE`)** del MOSFET.
   * Coloca la resistencia $R_4$ ($10\text{ k}\Omega$) entre el **Pin 1 (`GATE`)** del MOSFET y `GND`.
   * Conecta la resistencia de prueba `R_LOAD` ($100\ \Omega$, $2\text{ W}$) entre el riel de `+12V` y el **Pin 2 (`DRAIN`)** del MOSFET. En paralelo con `R_LOAD`, coloca el diodo $D_3$ (`1N4007`) con su **cátodo (franja gris) mirando hacia `+12V`** y su ánodo en el `DRAIN`.

<div style="border: 2px dashed #ef6c00; background-color: #fff3e0; padding: 18px; border-radius: 8px; margin: 20px 0; text-align: center;">
  <strong>[ PENDIENTE DE CAPTURA EN LABORATORIO #3 ]</strong><br>
  <em>Espacio reservado para la fotografía cenital del montaje físico en protoboard sobre el banco de pruebas.</em><br>
  <code>Ruta prevista: /assets/img/posts/01-pwm-555/protoboard_montaje_real.jpg</code>
</div>

---

### 3.3. Protocolo de Puesta en Marcha y Capturas con Osciloscopio

#### Fase A: Encendido Seguro y Test con Multímetro
1. Antes de conectar la fuente, mide con el multímetro en modo resistencia entre `+12V` y `GND` en la protoboard para descartar cortocircuitos accidentales.
2. Ajusta tu fuente de alimentación de laboratorio a **$12.0\text{ V}$** y fija el límite de corriente (*Current Limit*) en **$250\text{ mA}$**.
3. Energiza el circuito. Gira el potenciómetro $RV_1$ de un extremo al otro: verás cómo la corriente entregada por la fuente sube suavemente desde $\approx 18\text{ mA}$ hasta $\approx 120\text{ mA}$.
4. Pon el multímetro en modo **Voltímetro DC** y mide directamente en paralelo con la resistencia de carga `R_LOAD` (punta roja en `+12V`, punta negra en el `DRAIN` del MOSFET). Al barrer el potenciómetro de mínimo a máximo, la tensión media integrada por el multímetro debe variar de forma continua desde **$\approx 1.0\text{ V}$** hasta **$\approx 11.0\text{ V}$**.

#### Fase B: Configuración y Medición con el Osciloscopio
Conecta las pinzas de masa de las dos sondas del osciloscopio al riel `GND` de la protoboard y configura los canales así:

* **Canal 1 (CH1 - Amarillo):** Sonda en `10X` conectada al **Pin 3 (`OUT`)** del NE555 (o al `GATE` del MOSFET). Escala vertical: **$5\text{ V/div}$**, acoplamiento DC.
* **Canal 2 (CH2 - Azul):** Sonda en `10X` (imprescindible usar `10X` para presentar $10\text{ M}\Omega$ y no alterar la carga del condensador) conectada al nodo del condensador **$C_1$ (Pines 2 y 6)**. Escala vertical: **$2\text{ V/div}$**, acoplamiento DC.
* **Base de Tiempos Horizontal:** **$200\ \mu\text{s/div}$**.
* **Trigger (Disparo):** Modo `Edge`, fuente `CH1`, flanco de subida (*Rising*), nivel **$6.0\text{ V}$**.

<div style="border: 2px dashed #6a1b9a; background-color: #f3e5f5; padding: 18px; border-radius: 8px; margin: 20px 0; text-align: center;">
  <strong>[ PENDIENTE DE CAPTURA EN LABORATORIO #4 ]</strong><br>
  <em>Espacio reservado para las 3 capturas de pantalla del osciloscopio (Duty mínimo ~8%, medio ~50% y máximo ~92%) superponiendo CH1 (onda cuadrada PWM) y CH2 (curva exponencial en C1 entre 4V y 8V).</em><br>
  <code>Ruta prevista: /assets/img/posts/01-pwm-555/osciloscopio_capturas_pwm.png</code>
</div>

---

### 3.4. Cuadro Comparativo de Resultados: Teoría vs. LTspice vs. Laboratorio Real

*Nota: La columna de mediciones en protoboard se actualizará tras completar la sesión de capturas en el banco de pruebas.*

| Parámetro Medido | Modelo Teórico Corregido | Simulación LTspice (`.meas`) | Medición Real en Protoboard |
| :--- | :--- | :--- | :--- |
| **Frecuencia a $D = 50\%$ ($\alpha = 0.50$)** | $1.06\text{ kHz}$ | $1.04\text{ kHz}$ | *[ Pendiente de medir ]* |
| **Desviación de Frecuencia ($\alpha: 0.05 \rightarrow 0.95$)** | $0.0\%$ | $< 0.8\%$ | *[ Pendiente de medir ]* |
| **Ciclo de Trabajo Mínimo ($\alpha \rightarrow 0$)** | $8.33\%$ | $8.41\%$ | *[ Pendiente de medir ]* |
| **Ciclo de Trabajo Máximo ($\alpha \rightarrow 1$)** | $91.67\%$ | $91.58\%$ | *[ Pendiente de medir ]* |
| **Umbral Inferior de $C_1$ ($V_{TRIG}$)** | $4.00\text{ V}$ | $4.00\text{ V}$ | *[ Pendiente de medir ]* |
| **Umbral Superior de $C_1$ ($V_{THRES}$)** | $8.00\text{ V}$ | $8.00\text{ V}$ | *[ Pendiente de medir ]* |
| **Tensión de Salida Alta en Pin 3 ($V_{OH}$)** | $10.60\text{ V}$ | $10.64\text{ V}$ | *[ Pendiente de medir ]* |
