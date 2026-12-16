---
layout: post
title: "The Hardware 'Hello World': LED Brightness Control with a Potentiometer"
title_es: "El 'Hola Mundo' del Hardware: Control de Intensidad LED con potenciómetro"
subtitle: "Ohm's Law, power dissipation calculations, and the danger of standalone potentiometers"
subtitle_es: "Ley de Ohm, cálculos de disipación de potencia y el peligro de los potenciómetros aislados"
thumbnail-img: /assets/img/posts/01-led-potenciometro/led-potenciometro-bench.jpg
tags: [fundamentals, led, ohms-law, ltspice, measurements]
tags_es: [fundamentos, led, ley-de-ohm, ltspice, mediciones]
comments: true
mathjax: true
author: Luis
---

<div class="lang-en" markdown="1">

Welcome to **Boquetron**. This is the first post that launches not just a blog, but a methodology. Before any solder is dripped or any transistor is fried, here we follow a rigorous engineering approach:

1.  **Theoretical Framework & Design:** Here we define the objective and what we want to achieve with the project. Then, the circuit schematic is established with calculations.
2.  **SPICE Simulation:** The theoretical results are verified in the virtual realm. Schematic files will also be available for download.
3.  **Physical Prototype & Validation:** It is built on the bench and measured with oscilloscopes and multimeters.

Today, we tackle the "Hello World" of electronics: **adjusting the brightness of an LED using a rheostat (variable resistor).** It sounds trivial, but within this simplicity lies the essence of electrical engineering: protecting components and understanding fundamental laws.

---

## 1. Project Overview

The most elementary circuit in electronics is **lighting up a yellow light-emitting diode (LED) with a battery or power supply**. In engineering, however, simply getting it to "turn on" is not enough; we need to control how much current flows through it to prevent its destruction and, in this project, vary that current in real time to control its brightness (analog dimming).

The first critical design detail appears as soon as we lay out the circuit: a potentiometer can bring its resistance practically down to zero ohms. If that happens, we know from **Ohm's Law $I = \frac{V}{R}$** that the current would shoot toward infinity.

Therefore, if we connect it alone in series with the LED and turn the shaft all the way down to its minimum stop, the uncontrolled surge in current would destroy both the LED semiconductor and the resistive track of the potentiometer. To prevent this, we always add a **fixed current-limiting safety resistor ($R_1$)** in series.

### Components List

Below are the components used in this circuit along with a few links where you can source them at a good price.

| Reference | Component | Value / Specification | Circuit Function | Where to Buy |
| :--- | :--- | :--- | :--- | :--- |
| **Vcc** | DC Power Supply | $12\text{ V}$ | Circuit power source | [AliExpress](https://es.aliexpress.com/item/4000092785116.html), [Amazon](https://www.amazon.es/alimentaci%C3%B3n-ajustable-conmutada-precisi%C3%B3n-laboratorio/dp/B09C8MT4KM/ref=asc_df_B09C8MT4KM?th=1), or you can also use a standard 12V battery |
| **D1** | Yellow LED ($5\text{ mm}$) | $V_f \approx 2.0\text{ V}$, $I_{\max} = 20\text{ mA}$ | Light-emitting load | [Farnell](https://es.farnell.com/multicomp-pro/mcl053yt/led-5-mm-16-amarillo/dp/1581147) |
| **R1** | Fixed Resistor | $560\ \Omega$ ($1/4\text{ W}$ or $1/2\text{ W}$, E12 Series) | Absolute maximum current limit | [Farnell](https://es.farnell.com/multicomp-pro/mccfr0w4j0561a50/carbon-film-resistor-560-ohm-250mw/dp/1128043) or [AliExpress](https://es.aliexpress.com/item/1005008321246700.html) (it always comes in handy to keep an assortment kit) |
| **RV1** | Linear Potentiometer | $10\text{ k}\Omega$ (B10K) | Variable intensity control (rheostat) | [HandsOnTec](https://handsontec.com/index.php/product/10k-single-turn-wh148-potentiometer/) or [AliExpress](https://es.aliexpress.com/item/4000092785116.html) selecting the "B10K" option |

### Circuit Schematic

![Hand-drawn schematic of the LED circuit with a rheostat](/assets/img/posts/01-led-potenciometro/esquematico.jpg)

> **Note on the rheostat:** A potentiometer has three terminals (two fixed ends and the center wiper). To use it as a variable resistor in series, we only need two connections: one outer terminal and the center wiper. For further reference, you can consult the [Datasheet here](https://www.handsontec.com/dataspecs/passive/WH148%20Pot-meter.pdf) or an equivalent one [here](https://www.mouser.com/datasheet/3/140/1/RV16AF.pdf).

---

## 2. Value Calculations

We start from a supply voltage $V_{cc} = 12\text{ V}$ and a standard yellow LED whose nominal forward voltage drop is $V_f \approx 2.0\text{ V}$ at $20\text{ mA}$.

### Voltage Across the Resistive Branch

By Kirchhoff's Voltage Law (KVL), the voltage that $R_1$ and $RV_1$ must jointly absorb is:

$$V_{R\_TOTAL} = V_{cc} - V_f = 12\text{ V} - 2.0\text{ V} = 10.0\text{ V}$$

### Safety Resistor ($R_1$)

To ensure that the current never exceeds the LED's nominal $20\text{ mA}$ ($0.02\text{ A}$) rating even with the potentiometer at its minimum stop:

$$R_{1} = \frac{V_{R\_TOTAL}}{I_{\max}} = \frac{10.0\text{ V}}{0.02\text{ A}} = 500\ \Omega$$

This occurs because at its minimum stop, the potentiometer's resistance is $0\ \Omega$ and the entire voltage drop falls across the safety resistor.

We select the next higher commercial value from the E12 series: **$R_1 = 560\ \Omega$**

### Maximum Current (when $RV_1 = 0\ \Omega$)

With this resistor value, the theoretical maximum current is bounded to:

$$I_{\max} = \frac{V_{R\_TOTAL}}{R_1} = \frac{10.0\text{ V}}{560\ \Omega} \approx 17.86\text{ mA}$$

### Thermal Verification and Power Dissipation

As mentioned earlier, in the worst-case scenario ($RV_1 = 0\ \Omega$), the entire $10\text{ V}$ drop falls across $R_1$:

$$P_{R1} = I_{\max}^2 \cdot R_1 = (0.01786\text{ A})^2 \cdot 560\ \Omega \approx 0.179\text{ W}$$

A standard $1/4\text{ W}$ ($0.25\text{ W}$) resistor can handle this power without burning out, but it operates at $71.6\%$ of its rated limit and will feel warm to the touch. Following standard design practice, a **$1/2\text{ W}$** resistor provides a much more comfortable thermal margin.

### Minimum Current ($RV_1 = 10\text{ k}\Omega$)

With the potentiometer turned all the way up, the total series resistance is $R_{\text{total}} = 560\ \Omega + 10\,000\ \Omega = 10\,560\ \Omega$:

$$I_{\min} = \frac{V_{R\_TOTAL}}{R_{\text{total}}} = \frac{10.0\text{ V}}{10\,560\ \Omega} \approx 0.95\text{ mA}$$

Below $1\text{ mA}$, the LED's light emission drops almost completely, achieving a useful dimming range.

---

## 3. LTspice Simulation

Before touching the breadboard, we validate the behavior across the entire potentiometer travel using a DC operating point sweep (`.op`).

> Current simulation I(D1)
![LTspice simulation of current I(D1)](/assets/img/posts/01-led-potenciometro/LTSpice-sim-current-D1.png)

> Voltage simulation V(v_led)
![LTspice simulation of voltage V(v_led)](/assets/img/posts/01-led-potenciometro/LTSpice-sim-voltage.png)

<a href="/assets/simulations/01-potenciometro-led/led-reostato.asc" download>Download LTspice simulation (.asc)</a>

### Waveform Analysis

* **Current curve `I(D1)`:** Exhibits a hyperbolic decay. It starts at **$17.8\text{ mA}$** at $1\ \Omega$, drops below $4\text{ mA}$ before reaching $2\text{ k}\Omega$, and finishes at **$0.97\text{ mA}$** at $10\text{ k}\Omega$. In practice, this explains why the brightness change feels very abrupt in the first quarter turn of a linear potentiometer and much more subtle across the remainder of its travel.
* **Voltage curve `V(v_led)`:** Unlike a resistor, an LED is a non-linear component. Even though the current drops by a factor of nearly $18\times$, its forward voltage barely decreases from **$2.00\text{ V}$** to **$1.78\text{ V}$**.

## 4. Lab Prototyping and Real-World Validation

### Breadboard Assembly

![Real physical assembly on the workbench](/assets/img/posts/01-led-potenciometro/montaje-componentes-protoboard.jpg)

![Real physical assembly on the workbench 2](/assets/img/posts/01-led-potenciometro/montaje-componentes-protoboard-2.jpg)

I have added photos of the circuit from two angles for greater clarity.

During breadboard assembly, you may run into the classic issue with the potentiometer's flat pins, **so make sure they are firmly inserted and making solid electrical contact.**

Another important check is **measuring the potentiometer's resistance with a multimeter before connecting DC power** to verify everything is working properly and there are no short circuits.

### Video Demonstration

Here we can see how turning the potentiometer shaft varies the luminous intensity of the LED. This brightness varies according to the `I(D1)` current curve.

<video controls autoplay loop muted playsinline width="100%">
  <source src="/assets/img/posts/01-led-potenciometro/operacion-potenciometro-led.mp4" type="video/mp4">
  Your browser does not support HTML5 video.
</video>

> **Note on perceived brightness:** Turning the potentiometer confirms that **the LED's intensity does not vary linearly**. Just as anticipated by the hyperbolic current curve in LTspice ($I \propto 1/R$), brightness increases very slowly over most of the travel and ramps up much more steeply as it approaches the minimum-resistance end.

### Results Comparison: Theory vs. Real Measurements

To measure the actual current, the circuit was opened at the LED anode to connect the multimeter in series (DC mA range), while voltages were measured in parallel (DC V range).

| Measured Quantity | Theoretical Calculation | LTspice Simulation | Real Measurements |
| :--- | :---: | :---: | :---: |
| **Supply voltage ($V_{cc}$)** | $12.00\text{ V}$ | $12.00\text{ V}$ | `11.73 V` |
| **Fixed resistor ($R_1$)** | $560\ \Omega$ | $560\ \Omega$ | `549 Ω` |
| **LED voltage at max brightness ($V_{f,\max}$)** | $2.00\text{ V}$ | $2.00\text{ V}$ | `2.10 V` |
| **LED voltage at min brightness ($V_{f,\min}$)** | $2.00\text{ V}$ | $1.78\text{ V}$ | `1.88 V` |
| **Maximum current ($I_{\max}$)** | $17.86\text{ mA}$ | $17.8\text{ mA}$ | `16.82 mA` |
| **Minimum current ($I_{\min}$)** | $0.95\text{ mA}$ | $0.97\text{ mA}$ | `0.91 mA` |

## 5. Conclusions

With this first project, we have closed the full engineering loop we will follow at **Boquetron**: laying out a circuit on paper using Kirchhoff's Laws and Ohm's Law, predicting its real behavior in **LTspice**, and physically cross-checking it on the test bench.

Beyond watching a yellow LED glow, this setup teaches a fundamental lesson about energy efficiency. If we look at our circuit's numbers at maximum brightness:
* The LED uses roughly **$35.7\text{ mW}$** to produce light.
* The safety resistor $R_1$ dissipates **$179\text{ mW}$** as heat.

In other words, out of the $12\text{ V}$ delivered by the power supply, only $2\text{ V}$ reach the LED while the rest is lost across the resistors: we are operating at an electrical efficiency of barely **$16.7\%$**. For a $5\text{ mm}$ indicator LED this is irrelevant—a few tenths of a watt won't worry anyone—but if we tried to regulate a $50\text{ W}$ LED strip or a motor this way, we would need gigantic power resistors and a heatsink just to keep from melting the workbench.

Resistive dimming is perfect for understanding the fundamentals, yet inefficient once we scale up in power. How do we regulate intensity without wasting energy as heat? Instead of throttling current with a resistor, we switch the power supply on and off thousands of times per second: **Pulse-Width Modulation (PWM)** driving a **MOSFET** in switching mode. We will tackle that in upcoming levels of the blog.

</div>

<div class="lang-es" markdown="1">

Bienvenidos a **Boquetron**. Esta es la primera entrada que inaugura no solo un blog, sino una metodología. Antes de aplicar una sola gota de estaño o de quemar cualquier transistor, aquí seguimos una metodología bien definida:

1.  **Diseño del circuito:** Definimos el objetivo y establecemos el esquemático con sus cálculos.

2.  **Simulación SPICE:** Verificamos los resultados teóricos en el entorno virtual. Los archivos de esquemáticos estarán también disponibles para descarga.

3.  **Prototipo Físico y Validación:** Lo montamos en el banco de trabajo y lo medimos con osciloscopios y multímetros.

Hoy abordamos el «Hola Mundo» de la electrónica: **ajustar el brillo de un LED utilizando un reóstato (resistencia variable).** Parece trivial, pero dentro de esta sencillez reside la esencia de los procesos de ingeniería: proteger los componentes y comprender las leyes fundamentales.

---

## 1. Presentación del Proyecto

El circuito más elemental de la electrónica es **encender un diodo emisor de luz amarillo (LED) con una pila o fuente de alimentación**. Sin embargo, en este blog no nos basta con que "encienda"; necesitamos controlar cuánta corriente circula por él para evitar su destrucción y, en este proyecto, variar esa corriente en tiempo real para controlar su brillo (dimming analógico).

El primer detalle crítico de diseño aparece nada más plantear el circuito: un potenciómetro puede llevar su resistencia prácticamente a cero ohmnios. Si esto pasa, sabemos que por la **Ley de Ohm $I = \frac{V}{R} $** de forma que la corriente se volvería infinita. 

Entonces si lo conectamos a solas en serie con el LED y giramos el eje al mínimo, la corriente al dispararse sin control destruiría tanto el semiconductor del LED como la pista resistiva del potenciómetro. Para evitarlo, añadimos siempre una **resistencia limitadora fija de seguridad ($R_1$)** en serie.

### Listado de Componentes

A continuación se detallan los componentes que se van a utilizar y algunos enlaces a sitios donde comprarlos a buen precio.

| Referencia | Componente | Valor / Especificación | Función en el circuito | Dónde comprar
| :--- | :--- | :--- | :--- |
| **Vcc** | Fuente de alimentación DC | $12\text{ V}$ | Alimentación del circuito | [AliExpress](https://es.aliexpress.com/item/4000092785116.html), [Amazon](https://www.amazon.es/alimentaci%C3%B3n-ajustable-conmutada-precisi%C3%B3n-laboratorio/dp/B09C8MT4KM/ref=asc_df_B09C8MT4KM?th=1) ó también puedes usar una pila de 12V común
| **D1** | LED Amarillo ($5\text{ mm}$) | $V_f \approx 2.0\text{ V}$, $I_{\max} = 20\text{ mA}$ | Carga luminosa | [Farnell](https://es.farnell.com/multicomp-pro/mcl053yt/led-5-mm-16-amarillo/dp/1581147)
| **R1** | Resistencia fija | $560\ \Omega$ ($1/4\text{ W}$ o $1/2\text{ W}$, Serie E12) | Límite absoluto de corriente máxima | [Farnell](https://es.farnell.com/multicomp-pro/mccfr0w4j0561a50/carbon-film-resistor-560-ohm-250mw/dp/1128043) o [AliExpress](https://es.aliexpress.com/item/1005008321246700.html)  (siempre viene bien tener un juego)
| **RV1** | Potenciómetro lineal | $10\text{ k}\Omega$ (B10K) | Control variable de intensidad (reóstato) | [HandsOnTec](https://handsontec.com/index.php/product/10k-single-turn-wh148-potentiometer/) o [AliExpress](https://es.aliexpress.com/item/4000092785116.html) seleccionando la opción "B10K"


### Esquemático del Circuito

![Esquemático a mano del circuito LED con reóstato](/assets/img/posts/01-led-potenciometro/esquematico.jpg)

> **Nota sobre el reóstato:** Un potenciómetro tiene tres terminales (dos extremos fijos y el cursor central). Para usarlo como resistencia variable en serie solo necesitamos dos conexiones: un extremo y el cursor central. Para una mejor referencia podemos consultar el [Datasheet aquí](https://www.handsontec.com/dataspecs/passive/WH148%20Pot-meter.pdf) o el equivalente [aquí](https://www.mouser.com/datasheet/3/140/1/RV16AF.pdf).

---

## 2. Cálculo de los valores
Partimos de una alimentación $V_{cc} = 12\text{ V}$ y un LED amarillo estándar cuya caída de tensión nominal es $V_f \approx 2.0\text{ V}$ a $20\text{ mA}$.

### Tensión en la rama resistiva

Por la Ley de Tensiones de Kirchhoff (LTK), la tensión que deben absorber conjuntamente $R_1$ y $RV_1$ es:

$$V_{R\_TOTAL} = V_{cc} - V_f = 12\text{ V} - 2.0\text{ V} = 10.0\text{ V}$$

### Resistencia de seguridad ($R_1$)

Para garantizar que la corriente nunca exceda los $20\text{ mA}$ ($0.02\text{ A}$) nominales del LED incluso con el potenciómetro en su tope mínimo:

$$R_{1} = \frac{V_{R\_TOTAL}}{I_{\max}} = \frac{10.0\text{ V}}{0.02\text{ A}} = 500\ \Omega$$

Esto se produce porque con el potenciómetro en su tope mínimo, su resistencia es 0 y toda la caída de tensión recae sobre la resistencia de seguridad.

Seleccionamos el valor comercial inmediatamente superior de la serie E12: **$R_1 = 560\ \Omega$**

### Corriente máxima (cuando $RV_1 = 0\ \Omega$)

Con este valor, la corriente máxima teórica queda acotada a:

$$I_{\max} = \frac{V_{R\_TOTAL}}{R_1} = \frac{10.0\text{ V}}{560\ \Omega} \approx 17.86\text{ mA}$$

### Verificación térmica y disipación de potencia

Como hemos comentado, en el peor caso ($RV_1 = 0\ \Omega$), toda la caída de $10\text{ V}$ recae sobre $R_1$:

$$P_{R1} = I_{\max}^2 \cdot R_1 = (0.01786\text{ A})^2 \cdot 560\ \Omega \approx 0.179\text{ W}$$

Una resistencia común de $1/4\text{ W}$ ($0.25\text{ W}$) soporta esta potencia sin quemarse, pero trabaja al $71.6\%$ de su límite nominal y se notará templada al tacto. Siguiendo la regla habitual de diseño, una resistencia de **$1/2\text{ W}$** ofrece un margen térmico mucho más cómodo.

### Corriente mínima ($RV_1 = 10\text{ k}\Omega$)

Con el potenciómetro girado al máximo, la resistencia total en serie es $R_{\text{total}} = 560\ \Omega + 10\,000\ \Omega = 10\,560\ \Omega$:

$$I_{\min} = \frac{V_{R\_TOTAL}}{R_{\text{total}}} = \frac{10.0\text{ V}}{10\,560\ \Omega} \approx 0.95\text{ mA}$$

Con menos de $1\text{ mA}$, la emisión luminosa del LED se reduce casi por completo, logrando un rango útil de regulación.

---

## 3. Simulación en LTspice

Antes de tocar la protoboard, validamos el comportamiento en todo el recorrido del potenciómetro mediante un barrido en punto de operación en continua (`.op`).

> Simulación de corriente I(D1)
![Simulación en LTspice de corriente I(D1)](/assets/img/posts/01-led-potenciometro/LTSpice-sim-current-D1.png)

> Simulación de tensión V(v_led)
![Simulación en LTspice de tensión V(v_led)](/assets/img/posts/01-led-potenciometro/LTSpice-sim-voltage.png)

<a href="/assets/simulations/01-potenciometro-led/led-reostato.asc" download>Descargar simulación en LTspice (.asc)</a>

### Análisis de las gráficas

* **Curva de corriente `I(D1)`:** Muestra una caída hiperbólica. Arranca en **$17.8\text{ mA}$** a $1\ \Omega$, cae por debajo de $4\text{ mA}$ antes de llegar a los $2\text{ k}\Omega$ y termina en **$0.97\text{ mA}$** a $10\text{ k}\Omega$. En la práctica, esto explica por qué el cambio de brillo se nota muy brusco en el primer cuarto de giro de un potenciómetro lineal y mucho más sutil en el resto del recorrido.
* **Curva de tensión `V(v_led)`:** Al contrario que una resistencia, el LED es un componente no lineal. Aunque la corriente cae en un factor de casi $18\times$, su tensión directa apenas desciende de **$2.00\text{ V}$** a **$1.78\text{ V}$**.

## 4. Prototipado en Laboratorio y Validación Real

### Montaje en protoboard

![Montaje físico real en el taller](/assets/img/posts/01-led-potenciometro/montaje-componentes-protoboard.jpg)

![Montaje físico real en el taller 2](/assets/img/posts/01-led-potenciometro/montaje-componentes-protoboard-2.jpg)

He añadido unas imágenes del circuito visto desde dos perspectivas para mayor claridad.

Durante el montaje en la protoboard es posible encontrar el clásico problema de las patillas planas del potenciómetro, **por lo que hay que asegurarse de que estén bien insertadas y hagan buen contacto.**

Otra comprobación importante es la de **medir la resistencia de potenciómetro con el multímetro antes de conectar a CC** para asegurarte de que está bien y no hay cortos.

### Demostración en vídeo

Aquí podemos ver cómo al ir girando el eje del potenciómetro, varía la intensidad luminosa del LED. Esta luminosidad varía a razón de la gráfica de corriente I(D1). 

<video controls autoplay loop muted playsinline width="100%">
  <source src="/assets/img/posts/01-led-potenciometro/operacion-potenciometro-led.mp4" type="video/mp4">
  Tu navegador no soporta vídeo HTML5.
</video>

> **Nota sobre la percepción del brillo:** Al girar el potenciómetro se comprueba que **la intensidad del LED no varía de forma lineal**. Tal y como adelantaba la curva hiperbólica de corriente en LTspice ($I \propto 1/R$), durante gran parte del recorrido el brillo sube muy despacio y, al acercarse al extremo mínimo de resistencia, aumenta de forma mucho más pronunciada.

### Contraste de resultados: Teoría vs. Medición Real

Para medir la corriente real se abrió el circuito en el ánodo del LED intercalando el multímetro en serie (escala mA DC), y las tensiones se midieron en paralelo (escala V DC).

| Magnitud medida | Cálculo teórico | Simulación LTspice | Mediciones reales |
| :--- | :---: | :---: | :---: |
| **Tensión de fuente ($V_{cc}$)** | $12.00\text{ V}$ | $12.00\text{ V}$ | `11.73 V` |
| **Resistencia fija ($R_1$)** | $560\ \Omega$ | $560\ \Omega$ | `549 Ω` |
| **Tensión LED a brillo máx. ($V_{f,\max}$)** | $2.00\text{ V}$ | $2.00\text{ V}$ | `2.10 V` |
| **Tensión LED a brillo mín. ($V_{f,\min}$)** | $2.00\text{ V}$ | $1.78\text{ V}$ | `1.88 V` |
| **Corriente máxima ($I_{\max}$)** | $17.86\text{ mA}$ | $17.8\text{ mA}$ | `16.82 mA` |
| **Corriente mínima ($I_{\min}$)** | $0.95\text{ mA}$ | $0.97\text{ mA}$ | `0.91 mA` |

## 5. Conclusiones

Con este primer proyecto hemos cerrado el ciclo completo con el que trabajaremos en **Boquetron**: plantear un circuito sobre el papel usando Kirchhoff y la Ley de Ohm, predecir su comportamiento real en **LTspice** y contrastarlo físicamente en el banco de pruebas.

Más allá de ver brillar un LED amarillo, este montaje deja una lección fundamental sobre eficiencia energética. Si miramos los números de nuestro circuito a brillo máximo:
* El LED aprovecha unos **$35.7\text{ mW}$** para producir luz.
* La resistencia de seguridad $R_1$ disipa **$179\text{ mW}$** en forma de calor.

En otras palabras, de los $12\text{ V}$ que entrega la fuente, solo $2\text{ V}$ llegan al LED y el resto se pierde en las resistencias: estamos trabajando con una eficiencia eléctrica de apenas el **$16.7\%$**. Para un LED indicador de $5\text{ mm}$ esto es irrelevante —unas décimas de vatio no preocupan a nadie—, pero si intentáramos regular así una tira LED de $50\text{ W}$ o un motor, necesitaríamos resistencias gigantescas y un disipador para no quemar la mesa del taller.

El *dimming* resistivo es perfecto para entender los fundamentos, pero ineficiente cuando subimos de potencia. ¿Cómo se regula entonces la intensidad sin desperdiciar energía en calor? En lugar de frenar la corriente con una resistencia, se enciende y apaga la alimentación miles de veces por segundo: **modulación por ancho de pulso (PWM)** con un **MOSFET** trabajando en conmutación. Eso lo atacaremos en próximas entradas del blog.

</div>