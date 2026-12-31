# Control ambiental de incubación y fructificación a 2600 m: CO2, FAE y control térmico/humedad en cámaras tipo carpa (~1.4–1.5 m³)

Ámbito: Tenjo, Cundinamarca (~2600 m, presión barométrica estándar ≈ 73.8 kPa). Especies: *Lentinula edodes* (shiitake) y *Hericium erinaceus*. Escala: carpas tipo AC Infinity CLOUDLAB 844 (~1.4–1.5 m³) y galpón aislado proyectado. Instrumentación ESP32/ESPHome.

**Nota de escala de evidencia usada en todo el documento**
- **T1 — física/metrología primaria**: ecuaciones de gases, psicrometría, hojas de datos de fabricante, normas (ASTM).
- **T2 — literatura revisada por pares** con medición directa.
- **T3 — literatura revisada por pares que cita valores de terceros** o estudios en otras especies/escalas.
- **T4 — extensión, industria, patentes, guías de cultivador**: experiencia no controlada.

---

## 1. Sensores NDIR (SCD30, MH-Z19C) a presión reducida: dependencia documentada, corrección de fabricante, configuración y error residual

### Takeaway

El SCD30 **sí** tiene compensación documentada y de rango suficiente para 74 kPa (acepta 700–1400 mBar o altitud en metros, no ambos a la vez); el MH-Z19C **no documenta ninguna** compensación de presión ni de altitud en su manual de usuario v1.2, solo compensación de temperatura, y su ABC de fábrica está explícitamente desaconsejado para agricultura. Un multiplicador fijo tipo 1.369 (razón de presiones) es **la aproximación de primer orden correcta en dirección y orden de magnitud, pero demostrablemente insuficiente**: la literatura primaria muestra que la dependencia es de segundo orden en presión y además dependiente de la concentración, y el factor polinómico publicado a ~0.72 bar es apreciablemente mayor que la razón de presiones.

### Cited Findings

**SCD30 — comandos y rangos (T1, texto literal de la Interface Description v0.94, junio 2019)**

- "The CO2 measurement value can be compensated for ambient pressure by feeding the pressure value in mBar to the sensor. Setting the ambient pressure will overwrite previous settings of altitude compensation. Setting the argument to zero will deactivate the ambient pressure compensation (default ambient pressure = 1013.25 mBar)." — [Sensirion SCD30 Interface Description §1.4.1](https://cdn.sparkfun.com/assets/f/e/d/0/1/Sensirion_CO2_Sensors_SCD30_Interface_Description.pdf)
- Rango admisible del argumento de presión: "Format: uint16 Available range: 0 & [700 … 1400]. Pressure in mBar." El comando es el mismo que arranca la medición continua (I²C `0x0010` con argumento). — [ibíd. §1.4.1](https://cdn.sparkfun.com/assets/f/e/d/0/1/Sensirion_CO2_Sensors_SCD30_Interface_Description.pdf)
- Compensación de altitud: "Measurements of CO2 concentration based on the NDIR principle are influenced by altitude. SCD30 offers to compensate deviations due to altitude by using the following command. Setting altitude is disregarded when an ambient pressure is given to the sensor." Comando I²C `0x5102`, argumento `uint16` = "Height over sea level in [m] above 0." — [ibíd. §1.4.7](https://cdn.sparkfun.com/assets/f/e/d/0/1/Sensirion_CO2_Sensors_SCD30_Interface_Description.pdf)
- Persistencia asimétrica: el valor de altitud "is saved in non-volatile memory. The last set value will be used for altitude compensation after repowering" (§1.4.7). La presión ambiente, en cambio, debe reescribirse: "For setting a new ambient pressure when continuous measurement is running the whole command has to be written to SCD30" (§1.4.1). El driver CircuitPython lo confirma: el valor de presión "is not saved and will be reset to 0=disabled on powercycle, boot or by calling reset", mientras el de altitud "is saved in NVR and will not be reset on boot, reset or powercycle." — [Adafruit CircuitPython SCD30 API](https://docs.circuitpython.org/projects/scd30/en/latest/api.html)
- El driver de Zephyr documenta la misma precedencia: la altitud se ignora mientras la compensación por presión ambiente está activa. — [Zephyr SCD30 driver docs](https://docs.zephyrproject.org/latest/doxygen/html/group__scd30__interface.html)
- Exactitud declarada del SCD30: "Accuracy CO2 sensor: ± (30 ppm + 3%)" en la propia Interface Description. — [ibíd., portada](https://cdn.sparkfun.com/assets/f/e/d/0/1/Sensirion_CO2_Sensors_SCD30_Interface_Description.pdf); SparkFun declara lo mismo, ±(30 ppm + 3%) en 400–10 000 ppm — [SparkFun SCD30](https://sparkfun.com/products/15112). Una página de retail (AliExpress Wiki) cita en cambio ±(3% rdg + 50 ppm) para 400–2000 ppm; **conflicto de fuentes, prevalece el documento de Sensirion**. — [AliExpress Wiki SCD30 vs SCD41](https://www.aliexpress.com/s/wiki-ssr/article/scd30-vs-scd41)
- Razón física declarada por Sensirion: los cambios de presión "alter the number of CO2 molecules inside the optical cavity of SCD30. For this reason, the CO2 concentration reading from SCD30 will change when the ambient pressure is changing."
- ESPHome expone la compensación de altitud del SCD30 como opción de configuración del componente. — [ESPHome SCD30 component](https://esphome.io/components/sensor/scd30.html)

**MH-Z19C — lo que el manual *no* dice (T1, manual de usuario Winsen v1.2, 2021-05-14)**

- Características declaradas: "Built-in temperature compensation"; "Temperature compensation, excellent linear output". **No aparece ninguna mención de presión barométrica ni de altitud en el manual.** No existe comando de compensación de presión ni de altitud en la lista de comandos UART (solo `0x86` leer concentración y `0x79` activar/desactivar autocalibración). — [Winsen MH-Z19C User's Manual v1.2](https://files.rct.ru/pdf/sensor/mh-z19c.pdf)
- Exactitud: "± (50ppm+5% reading value)", resolución 1 ppm, rangos 400–2000 / 400–5000 / 400–10000 ppm. — [ibíd.](https://files.rct.ru/pdf/sensor/mh-z19c.pdf)
- ABC (autocalibración de punto cero): "The calibration cycle is every 24 hours since the module is power on. The zero point is 400ppm. This method is suitable for office and home environment, **not suitable for agriculture greenhouse, farm, refrigerator, etc.. If the module is used in latter environment, please turn off this function.**" — [ibíd.](https://files.rct.ru/pdf/sensor/mh-z19c.pdf)
- Calibración manual de cero: "Connect module's HD pin to low level(0V), lasting for 7 seconds at least. Before calibrating the zero point, please ensure that the sensor is stable for more than 20 minutes at 400ppm ambient environment." — [ibíd.](https://files.rct.ru/pdf/sensor/mh-z19c.pdf)

**Magnitud y forma de la dependencia de presión (T2, el hallazgo central)**

- Kalinowski & Ekelöf / *Sensors* 2023, "Advanced Pressure Compensation in High Accuracy NDIR Sensors for Environmental Studies": la presión afecta la lectura por **dos** vías, no una — "quantitatively, by changing the number of absorbing molecules in the sensor cavity, and qualitatively, by changing the molecules' absorbing capacity (absorption cross section)". — [PMC10007445](https://pmc.ncbi.nlm.nih.gov/articles/PMC10007445/)
- Modelo de corrección: `q_comp = q_meas / K` con `K = A·(P−P₀)² + B·(P−P₀) + 1`, `P₀ = 1.013 bar`. A 400 ppm: **A = 0.2923 bar⁻², B = 1.3019 bar⁻¹**. — [ibíd.](https://pmc.ncbi.nlm.nih.gov/articles/PMC10007445/)
- Lineal vs. cuadrático: "a linear dependence gives an error in the linear fit (square sum) within 0.2 to 1.0%", mientras el polinomio de segundo orden da "an error below 0.04%"; el tercer orden añade ~0.01% y lo consideran despreciable. — [ibíd.](https://pmc.ncbi.nlm.nih.gov/articles/PMC10007445/)
- **Error residual tras compensación**, puntos de verificación directamente relevantes para 74 kPa: con un factor unidimensional (único, calibrado a 1600 ppm), el error en el punto de 800 ppm a **0.72 bar** fue **5.1%**, y −7.3% en 3000 ppm a 0.55 bar; con el modelo bidimensional (presión × concentración) bajó a **−0.02%** y 0.83% respectivamente. — [ibíd.](https://pmc.ncbi.nlm.nih.gov/articles/PMC10007445/)
- Conclusión de los autores: una corrección unidimensional "is valid for measurements carried out in gas concentrations close to reference concentration" pero "will introduce significant errors for concentrations further away from the calibration point". También matizan que la necesidad de compensación "is limited for typical indoor sensors with ±30 ppm and ±3% tolerances". Rango calibrado: 0.5–1.1 bar en pasos de 10–50 mBar; concentraciones de referencia 200–5000 ppm. — [ibíd.](https://pmc.ncbi.nlm.nih.gov/articles/PMC10007445/)
- Dirección del sesgo sin compensar: a menor presión hay menos moléculas en la cavidad óptica, menor absorción IR y por tanto **sub-lectura**. — [Micro-Hybrid, "The importance of ambient air pressure compensation in NDIR gas sensors"](https://www.microhybrid.com/en/blog/post/the-importance-of-ambient-air-pressure-compensation-in-ndir-gas-sensors) (T4, blog de fabricante)
- Coeficiente lineal de ejemplo citado por ese mismo blog: ~0.0073 Vol.-% por hPa de exceso respecto de 1013 hPa, con ejemplo numérico a 950 hPa. Es un valor de blog comercial para *su* sensor; **no transferible a SCD30/MH-Z19C**.
- Regla barométrica gruesa: ~1 hPa por cada 8 m de ascenso, válida hasta ~100 m, con tasa decreciente en altura. — [ibíd.](https://www.microhybrid.com/en/blog/post/the-importance-of-ambient-air-pressure-compensation-in-ndir-gas-sensors)
- La práctica estándar descrita en literatura es "collecting data for varying pressures for a single reference concentration", asumiendo "a simple linear dependence between variation of pressure and the sensor's reported concentration" — es decir, el factor lineal único es la práctica común, y precisamente lo que el paper de *Sensors* critica. — [PMC10007445](https://pmc.ncbi.nlm.nih.gov/articles/PMC10007445/)

### Inferences

- **Cálculo de presión en Tenjo (T1, derivable).** Con la atmósfera estándar ISA, `P = 101325·(1 − 2.25577e-5·h)^5.25588`; a h = 2600 m da **73.75 kPa (737.5 mBar)**. Ese valor cae dentro del rango admisible del SCD30 [700…1400] mBar, con margen de solo 37.5 mBar sobre el límite inferior. A 2600 m no hay riesgo, pero el margen es estrecho: cualquier chamber a >3000 m quedaría fuera de rango y el SCD30 rechazaría el argumento.
- **El "1.369" es exactamente la razón de presiones.** 101.325/74.0 = 1.3693. Es decir, el multiplicador propuesto equivale a asumir *solo* el término cuantitativo (número de moléculas) y *ninguna* corrección de sección eficaz. Es la hipótesis de primer orden, no un número arbitrario.
- **El multiplicador físicamente correcto es mayor que 1.369.** Evaluando el polinomio publicado a 400 ppm con P−P₀ = −0.2755 bar (74.0 kPa): K = 0.2923·(0.0759) + 1.3019·(−0.2755) + 1 = 0.0222 − 0.3587 + 1 = **0.6635**, y q_comp = q_meas/0.6635 = **q_meas × 1.507**. Frente a 1.369, la diferencia es ~10%. *Este cálculo es mío a partir de los coeficientes publicados*, y aplica al sensor específico de ese estudio (de modelo no identificado en lo que pude leer) y a 400 ppm; no es un coeficiente del SCD30 ni del MH-Z19C. Lo que sí sostiene es la conclusión cualitativa: **un multiplicador fijo derivado solo de la razón de presiones subestima la corrección, y además el factor correcto varía con la concentración**.
- **Defensibilidad práctica de 1.369.** Para el MH-Z19C, cuya exactitud nominal es ±(50 ppm + 5%), un error de ~10% en el factor de corrección a 1500 ppm son ~150 ppm, comparable a su propia tolerancia (125 ppm). Es decir, para ese sensor el multiplicador fijo está dentro del ruido del instrumento y es defensible *como corrección de orden cero*, siempre que se documente como tal. Para el SCD30, donde existe el comando nativo, usar un multiplicador externo es injustificable: hay que escribir 737 mBar (o 2600 m) al sensor.
- **Recomendación de configuración derivada de las fuentes.** Escribir la altitud (2600) una vez, porque persiste en NVR y sobrevive cortes de energía — un punto decisivo en operación remota con cuidador en sitio y red eléctrica rural. Si en cambio se usa presión ambiente (más exacto, porque sigue el clima real), hay que reescribirla en cada arranque del ESP32, ya que se pierde en el power-cycle. No se pueden usar las dos: la presión anula la altitud.
- **Riesgo oculto del ABC en ambos sensores.** Una cámara de fructificación nunca baja a 400 ppm; el ABC del MH-Z19C (activo de fábrica, ciclo de 24 h) forzaría el mínimo observado de 24 h a 400 ppm, introduciendo una deriva negativa grande y creciente. El propio fabricante lo desaconseja para agricultura. En el SCD30 la ASC existe análogamente y debería tratarse igual.

### Gaps

- **No encontré ningún estudio independiente, revisado por pares, que mida el SCD30 contra un instrumento de referencia a presión reducida.** Las comparaciones de sensores de bajo costo que localicé (Dubey et al. 2024, *Sensors*; el estudio con Picarro DOI 10.3390/s24092680; Martin et al. 2018 sobre el K30) **no incluyen el SCD30**. — [PMC11397870](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11397870/), [PMC11085240](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11085240/)
- No pude establecer **qué error residual queda en el SCD30 específicamente** tras aplicar su propia compensación. Sensirion no publica (en la Interface Description v0.94) ninguna especificación de exactitud *condicionada* a presión compensada, ni un rango de presión sobre el cual la especificación ±(30 ppm + 3%) siga siendo válida. Es un vacío real del fabricante, no de la búsqueda.
- No sé si el modelo del SCD30 es lineal o polinómico internamente; el comando acepta un escalar y Sensirion no publica la función.
- **Para el MH-Z19C no hay corrección de fabricante en absoluto**: cualquier compensación es necesariamente externa y no validada. No encontré ningún test publicado del MH-Z19C a presión reducida.
- No identifiqué el modelo de sensor usado en PMC10007445, así que sus coeficientes A y B no son atribuibles a ningún producto concreto de los dos en cuestión.

---

## 2. ¿Gobierna la morfología el ppm volumétrico o la presión parcial de CO2?

### Takeaway

**La literatura primaria no resuelve esta pregunta: no encontré ni un solo estudio de fructificación de hongos que exprese el CO2 en presión parcial, ni que manipule presión y fracción molar por separado.** Toda la literatura localizada reporta en % o ppm a presión ambiente ≈ 1 atm, de modo que las dos cantidades son indistinguibles en esos datos. Lo que sí es cierto y verificable es que a 74 kPa, 1000 ppm equivalen a una presión parcial y a una concentración másica un 27% menores que a nivel del mar, por lo que los setpoints de la literatura **son ambiguos por un factor de 1.37** en esta ubicación.

### Cited Findings

- *Flammulina filiformis*: "For mycelial growth and primordia stimulating, a CO2 concentration of less than 0.3%–0.5% is required, while a CO2 concentration of more than 0.1%–0.2% may support stipe elongation and a decrease in the pileus diameter." Unidades: porcentaje volumétrico, sin presión declarada. — [*Journal of Fungi* 11(8):551](https://www.mdpi.com/2309-608X/11/8/551) (T2)
- *Flammulina velutipes*, 2025: comparación directa **1000 ppm vs 10 000 ppm**. Bajo el nivel alto, "elevated CO2 levels significantly suppressed pileus expansion, reducing the average diameter by more than 50%", con el sombrero más pequeño y el estípite elongado; el efecto se vinculó a la represión de ciclinas tipo PHO80. — [*Journal of Fungi* 11(8):551](https://mdpi-res.com/d_attachment/jof/jof-11-00551/article_deploy/jof-11-00551.pdf) (T2, medición directa con tratamiento controlado)
- *Ganoderma lucidum*, estudio transcriptómico/metabolómico a **0.04% vs 0.3% CO2**: a 0.3% se afectaron "the cell cycle, DNA replication, and proteasome pathways", lo que "may reduce cell division and prevent normal pileus development"; "the differential expression of genes related to CO2 signal perception and transduction and cell wall remodeling provided a molecular basis for the morphogenesis of the antler-type fruiting bodies". — [*Journal of Fungi* 12(1):5](https://www.mdpi.com/2309-608X/12/1/5) (T2)
- *Hypsizygus marmoreus*: "Adequate ventilation is essential during the fruiting period to maintain CO2 concentration at approximately 0.3%. However, excessive ventilation may lead to the air-dried dehydration of the mushroom cap's epidermal cells and result in scars." — [*Journal of Fungi* 12(1):5](https://www.mdpi.com/2309-608X/12/1/5) (T2/T3)
- Generalización transversal en la misma literatura: "high CO2 concentrations inhibit pileus development and expansion, while promoting stipe elongation and thinning." — [*Journal of Fungi* 11(8):551](https://www.mdpi.com/2309-608X/11/8/551) (T3, afirmación de revisión)
- Práctica industrial que confirma el mecanismo por manipulación deliberada: en enoki embotellado, cuando los primordios salen 2–3 cm de la boca de la botella "rolled papers were put on immediately to increase the CO2 concentration in a small range, thus achieving the effect of promoting the stipe and inhibiting the cap." — [US patent 12532860](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/12532860) (T4)

### Inferences

- **Lo que dicta la física (T1, computable sin medición).** A 20 °C:
  - **Presión parcial.** 1000 ppm a 73.8 kPa = 73.8 Pa de CO2; a 101.3 kPa = 101.3 Pa. Para igualar la presión parcial de un setpoint de 1000 ppm de la literatura (medida a nivel del mar) hay que mantener **1373 ppm** en Tenjo.
  - **Concentración molar/másica.** n/V = P/RT → la densidad molar del aire a 73.8 kPa y 20 °C es 30.3 mol/m³ frente a 41.6 mol/m³ al nivel del mar (**72.8%**). 1000 ppm equivalen a 1.33 g CO2/m³ en Tenjo contra 1.83 g/m³ al nivel del mar.
  - Nótese que **presión parcial y concentración másica escalan igual** con la presión a temperatura fija; no son hipótesis distinguibles aquí. La única hipótesis distinguible es "fracción molar (ppm)" frente a "cantidad por volumen", y difieren exactamente por el factor 1.37.
- **Argumento biofísico a favor de la presión parcial, no de la fracción molar.** El acoplamiento del CO2 con la célula fúngica pasa por disolución en la fase acuosa del esporóforo y por la hidratación a HCO₃⁻/H⁺; la ley de Henry fija la concentración disuelta en proporción a la **presión parcial**, no a la fracción molar. Sobre esa base, mantener la misma fracción molar en ppm a 2600 m expone al hongo a ~73% del estímulo que ese mismo ppm produciría al nivel del mar. Esto es un argumento de primeros principios, **no un resultado medido**: no encontré ningún estudio que lo verifique en hongos.
- **Consecuencia operativa honesta.** Dado que (a) la literatura no distingue las dos cantidades y (b) la física favorece la presión parcial, el único procedimiento defendible es: **tratar los setpoints de la literatura como presiones parciales**, convertirlos a ppm locales multiplicando por ~1.37, y **tratar ese valor como hipótesis a validar morfológicamente in situ**, no como parámetro conocido. Para Hericium, cuya respuesta morfológica (dientes vs. coral) es un indicador visual binario y barato, esta validación es factible con un ensayo escalonado de setpoint.
- **Dos errores de 1.37 que pueden cancelarse o componerse.** Si se usa un MH-Z19C sin compensar (sub-lee por ~1.37) y además se interpreta su lectura como ppm sin convertir a presión parcial, los dos factores se cancelan aproximadamente y el control resulta accidentalmente cerca de la presión parcial correcta. Si en cambio se compensa el sensor pero no se ajusta el setpoint, se opera a ~73% del estímulo de la literatura. **Esta es la trampa concreta y hay que elegir una convención explícita y documentarla**, porque las dos decisiones (compensar sensor / convertir setpoint) deben tomarse juntas.

### Gaps

- **No existe, hasta donde pude verificar, ningún experimento de fructificación que varíe presión total.** La pregunta "¿ppm o presión parcial?" es por tanto experimentalmente abierta. Sería valioso que el informe lo diga así de plano.
- No encontré **ningún estudio controlado de CO2 contra morfología en shiitake (*Lentinula edodes*)**. Las búsquedas devuelven consistentemente enoki, *Ganoderma*, *Hypsizygus* y *Flammulina*. La literatura temprana sobre CO2 en shiitake parece estar en publicaciones japonesas no indexadas en estos resultados.
- No encontré **ningún estudio revisado por pares sobre umbrales de CO2 en *Hericium erinaceus***. La única cifra concreta localizada es de una guía de cultivador: un techo de 800 ppm en fructificación, con "If your Lion's Mane looks like a cauliflower or a coral instead of a pom-pom with teeth, your CO2 levels are too high" — [shroomcraftlab](https://shroomcraftlab.pages.dev/mushroom-species/grow-lions-mane-mushroom) (T4, sin datos experimentales de respaldo; la página no presenta evidencia).

---

## 3. Tasa de producción de CO2 de bloques en colonización y fructificación, por kg de sustrato

### Takeaway

Existe **una** fuente con mediciones directas y utilizables, en shiitake y *Pleurotus* sobre sustratos de madera, pero reporta en mg·día⁻¹·(100 g materia seca inicial)⁻¹ y **no separa la fase de fructificación de la de incubación**; además sus propios autores documentan que el analizador portátil usado sobre-leyó CO2 en un factor 1.7–1.9 frente a GC-MS. Las cifras "por kg de sustrato" que circulan en la práctica del cultivo son casi todas asumidas, no medidas.

### Cited Findings

Fuente principal (T2, medición directa): Xiong et al., "Edible Fungi Are a Hidden Source of Carbon Monoxide and Carbon Dioxide" — [PMC12909089](https://pmc.ncbi.nlm.nih.gov/articles/PMC12909089/)

- **Unidades y escala experimental**: tasas en mg de gas por día por 100 g de materia seca (DM) de sustrato inicial. Las microcajas contenían 200 g de sustrato húmedo (70 g DM). El paper **no da valores por kg ni por bloque**.
- **Pico de CO2 durante incubación**, *L. edodes* sobre abedul: **~2000 mg CO2 / 100 g sustrato inicial / día** (Exp. 2, autoclavado), el valor más alto reportado; en los experimentos de factores abióticos (Exps. 4–6), **1600–2200 mg / 100 g / día**, mayormente en los días 20–30, al alcanzarse la colonización completa.
- **Balance de masa acumulado del ciclo completo** (Tabla 3), pérdida de biomasa por CO2 por 100 g DM inicial:
  - *L. edodes* / aliso, cosecha día 74.3 ± 3.0: **23.54 g DM** (19.83 g en los primeros 60 días)
  - *L. edodes* / abedul, cosecha día 64.0 ± 4.9: **29.36 g DM** (26.81 g a 60 días)
  - *P. ostreatus* / abedul, cosecha día 36.3 ± 3.2: **14.98 g DM**
- Los primeros 60 días representan "estimated as 84%–91% of the total emission" de CO2.
- *P. ostreatus* "generated in total less CO and CO2 than *L. edodes* and *P. eryngii*".
- **Efecto de la aireación (Exp. 4, solo cualitativo)**: pasar de uno a tres filtros de intercambio de aire produjo tasas "generally rather similar"; agrandar las aberturas "increased slightly the CO emission", sobre todo tras 20–30 días. **No se dan valores numéricos para la comparación de aireación.**
- **Advertencia metodológica de los propios autores**: el analizador portátil (Ecom-J2KN) dio valores "much larger" que GC-MS, por factores de **1.7–1.9 para CO2** (y 19–22 para CO), con correlación fuerte entre métodos (R² 0.70–0.85). Solo el Exp. 6b usó GC-MS.
- **La fase de fructificación no está separada.** Las tasas se reportan para la incubación de 60 días; la fructificación empezó hacia el día 55 en un tratamiento y los días 64–67 en aliso.

Otras fuentes localizadas pero no explotables:

- Kalberer (2000), "Carbon dioxide output during incubation and crop yield of the shiitake (*Lentinus edodes*) culture", *European Journal of Horticultural Science*, DOI 10.1079/ejhs.2000/6595 — **es exactamente el trabajo que respondería esta pregunta** (relaciona salida de CO2 en incubación con rendimiento), pero no pude acceder al texto completo. — [registro bibliográfico](https://library.kab.ac.ug/Record/doaj-art-ebafcbaa43fb47309cde56119e636f0e)
- Estudio en *PLoS One* (2020): midió tasa de respiración con analizador de gas infrarrojo durante 56 días sobre serrín de roble con salvado de arroz a 25 °C, derivando un cociente metabólico microbiano. — [PMC7233531](https://pmc.ncbi.nlm.nih.gov/articles/PMC7233531/figure/pone.0232049.g004)
- Estudio en *Mycobiology* (2012): midió concentración de CO2 en bolsas de serrín de 1.3 kg y la relacionó con el crecimiento micelial, pero **no reportó tasa por kg**.
- Un estudio sueco (SLU) midió CO2 y otros gases liberados en cultivo de shiitake sobre abedul, orientado a emisiones y seguridad laboral, no a morfología; la URL del repositorio redirige y no pude recuperar el documento. — [pub.epsilon.slu.se/id/document/20462259](https://pub.epsilon.slu.se/id/document/20462259)

### Inferences

Conversión a la escala de la operación (aritmética mía sobre las cifras de Xiong et al., **no cifras del paper**):

- 2000 mg CO2 / 100 g DM / día = **20 g CO2 / kg DM / día** en el pico de colonización.
- Un bloque de 2.5 kg húmedo a ~35% de materia seca ≈ 0.875 kg DM → **≈17.5 g CO2/día ≈ 0.73 g/h** en el pico.
- En moles: 17.5/44 = 0.398 mol/día. A 73.8 kPa y 20 °C, V = nRT/P = **≈13.2 L CO2/día por bloque**.
- **Carga de ventilación resultante.** Para 10 bloques en una carpa de 1.4 m³: 132 L CO2/día = 5.5 L/h. Para sostener un delta de 1000 ppm sobre el aire exterior en régimen permanente hace falta Q = 5.5 L/h ÷ 0.001 = **5.5 m³/h ≈ 3.2 CFM ≈ 3.9 renovaciones/hora**. Para un delta de 500 ppm, **7.8 ACH ≈ 6.5 CFM**.
- **Conclusión operativa fuerte**: incluso en el pico de respiración, el caudal de aire fresco que exige el control de CO2 en una carpa de 1.4 m³ es de unos pocos CFM — **una fracción muy pequeña de la capacidad de un Cloudline S4 (≈226 CFM en aire libre)**. Esto significa que en esta escala **el FAE no está limitado por el CO2 sino por lo que el aire fresco hace a la humedad y a la temperatura**, y que el extractor operará necesariamente en ciclos cortos o a velocidad muy baja, régimen en el que su caudal real es desconocido (ver §4).
- Si se aplica el factor de sobre-lectura 1.7–1.9 que los propios autores documentan para el analizador portátil, el pico real podría ser ~1050–1180 mg/100 g DM/día, lo que **reduce todas las cifras anteriores a la mitad aproximadamente** y refuerza la conclusión.
- La tasa de fructificación es presumiblemente **menor** que el pico de colonización, puesto que los primeros 60 días (dominados por colonización) representan 84–91% de la emisión total y la cosecha ocurre hacia el día 64–74. Esto es una inferencia a partir del reparto temporal reportado, no una medición de fase.

### Gaps

- **No existe, en lo que encontré, una tasa de producción de CO2 medida y publicada específicamente para la fase de fructificación**, por especie ni por kg. Es el vacío más claro de esta sección. Cualquier cifra de fructificación "por kg" que se encuentre en manuales de cultivo debe tratarse como asumida.
- Ningún dato para *Hericium erinaceus*.
- No pude acceder al texto completo de Kalberer (2000) ni al informe de SLU, que son las dos fuentes que más directamente responderían la pregunta.
- La única fuente con datos usa microcajas de 200 g con filtros de intercambio; la **extrapolación a bloques de 2–3 kg no está validada** (relación superficie/volumen y gradientes internos de O2 distintos).

---

## 4. Especificar y verificar la tasa de renovación de aire (ACH) en cámaras pequeñas

### Takeaway

Hay una norma formal y aplicable (ASTM E741-23, decaimiento de gas trazador) y el CO2 es un trazador viable a escala de pequeña finca, pero **las recomendaciones de ACH publicadas para cámaras de fructificación se contradicen entre sí por un factor de 3–4** y ninguna proviene de medición controlada. El caudal volumétrico real con conducto y filtro instalados **no es deducible de la ficha del ventilador** y debe medirse.

### Cited Findings

**La norma (T1)**

- ASTM E741-23, "Standard Test Method for Determining Air Change in a Single Zone by Means of a Tracer Gas Dilution", edición vigente aprobada el 1 de julio de 2023; cubre tres técnicas: decaimiento de concentración, inyección constante y concentración constante. "To obtain air change rate directly, use the tracer gas decay technique"; los otros dos métodos dan caudal de aire, no tasa. — [ASTM E741-23](https://cdn.standards.iteh.ai/samples/115824/7522ab7580684db8a7fbf2861edf272b/ASTM-E741-23.pdf), [ASTM store](https://store.astm.org/e0741-00.html)
- Límites de validez de la norma: se restringe a un solo gas trazador y su análisis asume "that one can characterize the tracer gas concentration within the zone with a single value". Una zona puede ser "a building, vehicle, test cell, or any conforming enclosure". Los resultados "pertain only to those conditions of weather and zonal operation that prevailed during the measurement". — [ibíd.](https://cdn.standards.iteh.ai/samples/115824/7522ab7580684db8a7fbf2861edf272b/ASTM-E741-23.pdf)
- **Implementación de campo con CO2 como trazador** (procedimiento de Cornell EHS basado en E741): elevar el CO2 del espacio por encima de **10 000 ppm** liberando CO2 de extintores, medir el descenso en varios puntos y calcular la tasa de intercambio por **regresión no lineal**; dejar decaer por debajo de 2500 ppm antes de terminar. Advertencia de seguridad: "release of the CO2 gas creates significant noise levels and hearing protection is highly recommended." — [Cornell EHS Contaminant Clearance Procedure](https://ehs.cornell.edu/sites/default/files/2020-03/Contaminant_Clearance_Procedure_10_2018.pdf) (T4 adaptado de T1)

**Recomendaciones de ACH para hongos: en conflicto (T4 en su totalidad)**

- "Exchange the room air every three to five minutes" → equivale a **12–20 ACH**. — [farmstandapp](https://www.farmstandapp.com/?p=396196)
- "Four to five exchanges per hour for a fruiting chamber of about 800 cubic feet", y el extractor debe exceder la entrada para mantener la sala en presión negativa → **4–5 ACH**. — [Mercy For Animals, 16x16 Building Conversion Plans](https://file-cdn.mercyforanimals.org/mercy4animals.wpengine.com/sites/450/2023/06/16x16-Building-Conversion-Plans.pdf)
- **Las dos difieren por un factor de ~3–4 y ninguna cita medición.**
- Base por masa de compost (champiñón, patente de 1981): los cultivadores apuntan comúnmente a "1 CFM of fresh air per square foot of growing area per 100 tons of compost", con ejemplo de 8000 pies² y ~160 yardas³ de compost → 8000 CFM. Es base por tonelada, no por kg, y la fuente es antigua. — [US patent 4261137](https://patentimages.storage.googleapis.com/6b/c6/21/2bf7ba62de7693/US4261137.pdf)
- Tasas de invernadero (no de casa de hongos), citando NRAES-33: 8 CFM/pie² en temporada cálida, 2 CFM/pie² en temporada fresca. — [UVM Extension](https://blog.uvm.edu/cwcallah/?p=2360)
- Una revisión de Kurtzman en *Micología Aplicada International* discute las necesidades de ventilación desde primeros principios, pero el extracto recuperado no contiene valores de CFM. — [redalyc](https://www.redalyc.org/pdf/685/68514346003.pdf)

**Presión estática del ventilador en línea (T4, fabricante/retail)**

- AC Infinity CLOUDLINE S4: presión estática **223 Pa**; caudal citado por retail **226 CFM** a través de conducto de 4" a 26 dBA. — [AC Infinity S4](https://acinfinity.com/hydroponics-growers/ventilation/inline-fan-systems/cloudline-s4-quiet-inline-duct-fan-system-with-speed-controller-4-inch), [TrimLeaf](https://trimleaf.com/products/ac-infinity-cloudline-s4-inline-fan-system)
- El kit de filtro de 4" de AC Infinity lista 165 CFM de caudal solo-ventilador y 324 Pa de presión estática; el filtro de carbón especifica un máximo de 210 CFM. **Son modelos y kits distintos, no dan una cifra derateada del S4.** — [AC Infinity filtration kit](https://www.acinfinity.com/hydroponics-growers/grow-tent-filtration-systems/air-filtration-kit-inline-fan-with-filter-ducting-combo-4-inch/)
- Afirmación de marketing de retail: el ventilador "holds its airflow when pushing through a 4" carbon filter". **No encontré ninguna prueba independiente ni dato medido que la respalde.**
- Guía general de un vendedor de cajas de filtro: cualquier filtro en línea añade presión estática, lo que reduce el CFM efectivo entregado, sin cifra para el S4.

### Inferences

- **No existe una curva CFM-vs-Pa publicada para el S4**, por lo que el punto de operación con conducto y filtro instalados es indeterminado a partir de la documentación. Es un caso claro de parámetro que **debe medirse en sitio**, no especificarse.
- **Efecto de la altitud sobre el ventilador (T1, leyes de ventiladores).** Un ventilador a RPM fijas es aproximadamente un dispositivo de caudal volumétrico constante, pero su **aumento de presión escala con la densidad del aire**. A 73.8 kPa la densidad es ~0.728 de la del nivel del mar, de modo que la capacidad de presión estática del S4 cae de 223 Pa a **≈162 Pa**. Con un filtro de carbón restrictivo, el punto de operación se desplaza y el caudal real cae más que a nivel del mar. El **flujo másico** de aire fresco cae por el producto de ambos efectos. Esto es física de ventiladores estándar; no localicé una fuente que lo documente para este producto en particular.
- **El CO2 es el trazador idóneo aquí y ya está instrumentado.** Dado que los bloques producen CO2 continuamente (§3) y que ya habrá sensores NDIR en la carpa, el método de decaimiento de E741 se implementa sin reactivos: cerrar el extractor, dejar que los bloques eleven el CO2, luego arrancar el extractor a un ajuste fijo y registrar el decaimiento. El ACH es la pendiente de ln(C−C∞) contra el tiempo. **No hacen falta extintores de CO2** como en el procedimiento de Cornell; esa adaptación es para salas vacías sin fuente interna.
- **Corrección importante al método de decaimiento con fuente interna**: como los bloques siguen respirando durante el decaimiento, el ajuste debe ser a una asíntota C∞ > ambiente, no a la concentración exterior. Ignorarlo sesga el ACH a la baja. El uso de regresión no lineal que prescribe el procedimiento de Cornell acomoda esto de forma natural.
- **E741 asume un valor único de concentración en la zona** — supuesto que §5 pone en duda para una carpa pequeña con bloques. Si hay estratificación, el ACH medido depende de dónde esté el sensor, y la norma misma advierte que los resultados valen solo para las condiciones imperantes durante la medición.
- **Verificación de caudal volumétrico real**: el camino practicable a esta escala es un anemómetro de hilo caliente o de paletas en la boca del conducto con el filtro instalado, promediando una travesía, o un balance de masa de CO2 (conociendo la producción de los bloques, el delta de CO2 en estado estacionario da Q directamente). Este segundo método es atractivo porque usa instrumentación que ya existe, pero **depende de conocer la tasa de producción de los bloques, que es precisamente lo que §3 deja sin resolver**: los dos problemas son circulares y hay que romper el ciclo midiendo uno de los dos independientemente.

### Gaps

- No encontré **ningún dato medido de ACH en carpas de cultivo pequeñas** (ni de hongos ni de otros cultivos) en literatura revisada por pares o de extensión.
- No encontré la curva de ventilador (CFM vs. Pa) del CLOUDLINE S4 ni ninguna prueba de terceros con filtro instalado.
- No pude recuperar las ecuaciones ni los pasos procedimentales exactos de ASTM E741 (documento de pago); solo el alcance y la guía general. Para implementar el ajuste habría que adquirir la norma.
- No encontré material de extensión reciente y específico de hongos (tipo Penn State) con cifras de ventilación; las recomendaciones localizadas son todas de calidad T4 y mutuamente inconsistentes.

---

## 5. Estratificación de CO2 dentro de una carpa pequeña: ¿se sostiene la regla de "extraer abajo"?

### Takeaway

**No encontré ninguna medición publicada, revisada por pares o de extensión, de gradientes verticales o de esquina de CO2 dentro de carpas pequeñas.** La regla de "extraer abajo" descansa enteramente en el argumento de que el CO2 es más denso que el aire; las únicas fuentes que mencionan estratificación en este contexto son de marketing. Esto debe reportarse como un vacío, no llenarse con una cifra.

### Cited Findings

- La única mención de estratificación en contexto de cultivo que localicé es de un fabricante de sensores: un sensor inalámbrico "can be placed anywhere among the crop, allowing growers to pinpoint CO2 enrichment dead zones and stratification". Su ficha declara rango 0–10 000 ppm, NDIR, "Accuracy ± 80ppm". — [CO2Meter / GrowFlux datasheet](https://cdn.shopify.com/s/files/1/0019/5952/files/Data_Sheet_GFX-CO2.pdf) (T4)
- La solución recomendada en esa misma fuente es mezclar, no reubicar la extracción: "Integrate fans to distribute the CO2 evenly and avoid gas pockets." — [CO2Meter](https://co2meter.com/blogs/news/what-is-co2-enrichment) (T4)
- Guía de invernadero de Vaisala: cuando los invernaderos tienen varios puntos de medición de CO2, "the right concentration is shown throughout the greenhouse" — es decir, la práctica reconocida es **múltiples sensores**, aunque la nota no da alturas específicas. — [Vaisala application note](https://www.vaisala.com/sv/node/119536) (T4)
- Cifras de ppm específicas de carpa, de fabricante de carpas: 1200–1500 ppm "ideal for maximum growth", con umbral de toxicidad sobre 2000 ppm. Son afirmaciones de vendedor y además para cultivo de plantas (enriquecimiento), no de hongos (extracción) — **orientación inversa al caso de interés**. — [Gorilla Grow Tent](https://www.gorillagrowtent.com/blogs/news/how-to-increase-co2-in-grow-tent) (T4)
- Práctica de calibración señalada en guía de invernadero: los sensores de CO2 deben calibrarse periódicamente. — [Greenhouse Grower](https://www.greenhousegrower.com/production/monitoring-carbon-dioxide-in-the-greenhouse/) (T4)

### Inferences

- **El argumento de densidad es real pero probablemente irrelevante a estas concentraciones.** El CO2 puro es ~1.53 veces más denso que el aire, pero a 2000 ppm la mezcla es solo ~0.08% más densa que el aire limpio. La flotabilidad resultante es despreciable frente a (a) las plumas térmicas de los bloques en respiración (que son *exotérmicas* y por tanto ascendentes), (b) el chorro del humidificador ultrasónico y (c) cualquier ventilador de circulación. **La regla de "extraer abajo" no se sostiene desde la física a concentraciones de fructificación**; sería defendible solo en una atmósfera de varios por ciento de CO2.
- La estratificación que sí cabe esperar en una carpa de 1.4 m³ es **térmica y de humedad**, no de CO2: aire frío y niebla del humidificador abajo, aire cálido de la iluminación arriba. Si existe un gradiente de CO2, probablemente esté correlacionado con esa estratificación térmica y no la cause.
- **Implicación para la instrumentación**: la pregunta empírica relevante no es si hay un gradiente de CO2, sino **si la lectura de un solo sensor es representativa**, lo cual es exactamente el supuesto que ASTM E741 exige (§4). Dos sensores idénticos — uno a la altura del cuerpo fructífero, otro cerca del extractor — contestan la pregunta en días y la respuesta vale solo para esa geometría. Es una medición barata y de alto valor informativo.
- Un ensayo de verificación bien definido: con el ventilador de circulación apagado y luego encendido, comparar el delta entre los dos sensores. Si el delta es menor que la exactitud combinada de los sensores (±80 ppm para el GFX citado; ±(30 ppm + 3%) para el SCD30, ~75 ppm a 1500 ppm), la estratificación es indetectable con esta instrumentación y la posición de extracción es indiferente.

### Gaps

- **Vacío primario y declarable**: no hay datos publicados de gradiente de CO2 de arriba a abajo en carpas selladas pequeñas, ni alturas de sensor recomendadas con respaldo experimental.
- No encontré estudios de dinámica de fluidos (CFD o experimentales) de carpas de cultivo de este tamaño.
- No encontré ninguna fuente que someta a prueba la regla de "extraer abajo"; tampoco una fuente de calidad que la *enuncie* como regla, más allá de la práctica oral de cultivadores.

---

## 6. Control de humedad: humidificadores ultrasónicos, condensación y agua libre, punto de rocío, velocidad del aire en el cuerpo fructífero

### Takeaway

Los rangos de velocidad de aire publicados para hongos son **0.06–0.44 m/s sobre el lecho**, con un umbral inferior útil de ~0.1 m/s, y la literatura ofrece un parámetro combinado ("poder de evaporación" = VPD × velocidad, óptimo 4–10 mbar·m/min) que es más operativo que la HR sola. La restricción dura es mantener HR alta **sin agua libre en el sombrero**, que es la precondición de la mancha bacteriana. A 74 kPa la psicrometría del punto de rocío es **idéntica** a la del nivel del mar, pero el contenido de agua por kg de aire seco es ~38% mayor.

### Cited Findings

- **Velocidad de aire, umbral inferior**: "The useful range for mushroom growing is from approximately 10cms⁻¹ upwards." El propósito del flujo: "The air flow across the cropping surface is necessary to carry heat and moisture into the mushroom microclimate. It is also required for removal of moisture, heat and carbon dioxide." — revisión citada vía [Korea Science JAKO201918454913530](https://koreascience.kr/article/JAKO201918454913530.pdf) (T3)
- **Velocidad de aire, rango medido sobre lecho**: "the velocity of air flow passed over the mushroom bed in the cultivation room was 0.06~0.44 m/s", citando a Bowman (1987) en un estudio de *Pleurotus*. — [ibíd.](https://koreascience.kr/article/JAKO201918454913530.pdf) (T3, cita de segunda mano)
- **Poder de evaporación (EP)**: "Evaporation power(EP) is the value that multiplies the vapour pressure to the speed of air flow, and it has reported that when EP value was 4~10mbar·m/min, it was the optimal mushroom cultivation environment", atribuido a Bowman (1991). — [ibíd.](https://koreascience.kr/article/JAKO201918454913530.pdf) (T3; **no pude verificar la fuente original de 1991**)
- **Agua libre y patología**: "relative humidity must be sustained above 85-90% without producing free water on the cap surface, which is the precondition for bacterial blotch caused by *Pseudomonas tolaasii*." — literatura de *Agaricus* (T2/T3), vía [core.ac.uk/download/93385001.pdf](https://core.ac.uk/download/93385001.pdf)
- **Riesgo del extremo seco**: en *Stropharia rugosoannulata*, el agrietamiento del sombrero ocurre cuando la humedad es baja "(≤ 60%), with the S3 developmental stage having the highest risk of cracking." — [Nature Scientific Reports 2023](https://www.nature.com/articles/s41598-023-48608-1.pdf) (T2)
- **VPD supera a HR como variable de control**: un trabajo reciente sobre *Pleurotus* argumenta que los modelos alimentados con HR cruda predicen peor que los alimentados con VPD, porque el VPD es no lineal en temperatura — "Air vapour pressure deficit (VPD) at 90%RH and 22 ℃ exceeds that at 90%RH and 15 ℃ by a factor of 1.55." — [ibíd.](https://www.nature.com/articles/s41598-023-48608-1.pdf) (T2)
- **Exceso de flujo**: "When it gets too fast or when the relative humidity is too low, the compost [se seca]" — estudio de planta industrial. — [UniMi 2020, Evaluation of energy requirements of an industrial scale plant](https://air.unimi.it/retrieve/dfa8b9a2-c309-748b-e053-3a05fe0a3a96/2020_Evaluation%20of%20energy%20requirements%20of%20an%20industrial%20scale%20plant.pdf) (T2)
- **Desecación por sobreventilación en fructificación**: en *Hypsizygus marmoreus*, "excessive ventilation may lead to the air-dried dehydration of the mushroom cap's epidermal cells and result in scars." — [*Journal of Fungi* 12(1):5](https://www.mdpi.com/2309-608X/12/1/5) (T2/T3)
- Existe trabajo publicado sobre **condiciones ambientales dentro de casas de *Agaricus bisporus* a pequeña escala** (Penn State), que sería la fuente más cercana a la escala de interés. — [Penn State Pure, "Environmental conditions within small scale Agaricus bisporus mushroom houses"](https://pure.psu.edu/en/publications/environmental-conditions-within-small-scale-agaricus-bisporus-mus/) (registro bibliográfico; no recuperé el texto completo)

### Inferences

**Psicrometría a 73.8 kPa (T1, enteramente computable):**

- **El punto de rocío no cambia.** La presión de vapor de saturation e_s(T) es función exclusiva de la temperatura; la HR = e/e_s también. Por tanto, **para una T y HR dadas, el punto de rocío a 2600 m es idéntico al del nivel del mar**. A 20 °C y 90% HR, e = 2.105 kPa y T_rocío ≈ 18.3 °C, en ambos lugares. **Toda la lógica de control por punto de rocío y todos los umbrales de condensación transfieren sin corrección** — es el parámetro que no hay que recalcular.
- **La humedad absoluta por volumen tampoco cambia.** ρ_v = e/(R_v·T) ≈ 15.5 g/m³ a 20 °C y 90% HR, igual a ambas altitudes. Como la ventilación se especifica en volumen (m³/h), **el consumo de agua del humidificador por m³/h de aire fresco es el mismo** que al nivel del mar. Esto es útil: el dimensionamiento del humidificador no requiere corrección por altitud.
- **La razón de mezcla sí cambia, y mucho.** w = 0.622·e/(P−e): a 20 °C y 90% HR, w = 0.0132 kg/kg al nivel del mar frente a **0.0182 kg/kg a 73.8 kPa, un 38% más agua por kg de aire seco**. Esto importa solo si se calculan balances en base másica (cálculos de entalpía, selección de deshumidificador), no en base volumétrica.
- **La evaporación es más rápida a altitud para el mismo VPD.** La difusividad del vapor de agua en aire escala como 1/P, así que a 0.728 de la presión la difusividad es ~1.37 veces mayor; en convección forzada el coeficiente de transferencia de masa escala con una potencia fraccionaria de D, de modo que la desecación es apreciablemente más rápida a igual VPD y velocidad. **Consecuencia concreta: el óptimo de "poder de evaporación" de 4–10 mbar·m/min, obtenido a nivel del mar, probablemente deba alcanzarse con un VPD o una velocidad menores en Tenjo.** No encontré ninguna fuente que cuantifique el exponente para este caso; el signo del efecto es firme, la magnitud no.
- **El humidificador ultrasónico es un riesgo de agua libre por construcción.** Produce aerosol líquido, no vapor; la niebla solo se evapora si el aire tiene déficit de saturación, que es justo lo que se intenta minimizar. En una carpa a 90–95% HR, una fracción grande del agua inyectada se deposita como gotas. El control por HR no detecta esto: un higrómetro puede leer 92% mientras hay condensado sobre los bloques. **El indicador correcto es el punto de rocío frente a la temperatura de la superficie más fría**, no la HR del aire.
- **Riesgo específico del clima de Tenjo.** Con oscilación diurna grande y noches frescas, las superficies internas (lona de la carpa, conductos metálicos, paredes del galpón) se acercan de noche a la temperatura exterior mientras el aire interior se mantiene templado y cercano a saturación. Si T_superficie < T_rocío_aire, **hay condensación garantizada**, con escurrimiento sobre los cuerpos fructíferos y la precondición de *P. tolaasii* citada arriba. El control de condensación nocturna es, por física, el problema de humedad dominante en esta ubicación — más que el de alcanzar HR alta.
- **Instrumentación que esto implica**: un sensor de temperatura **de superficie** (o de contacto en la lona/pared más fría) además del sensor de aire, y un interlock que inhiba el humidificador cuando T_rocío ≥ T_superficie − margen. Con ESP32/ESPHome esto es un sensor DS18B20 y una condición de plantilla; es la intervención de mayor rendimiento por costo en esta sección.
- La **HR no es una variable de control apta a esta T**: cerca de saturación, pequeños errores en T producen errores grandes en el VPD inferido. La cita de que el VPD a 90% HR y 22 °C excede en 1.55× el de 90% HR y 15 °C cuantifica exactamente este problema, y es un argumento directo para que el software de Setas OS controle y registre VPD y punto de rocío, no HR.

### Gaps

- **No encontré ninguna fuente que integre velocidad de aire, HR y VPD en una especificación coherente de fructificación.** Las cifras de Bowman (0.06–0.44 m/s; EP 4–10 mbar·m/min) llegan de segunda mano a través de un artículo coreano y **no pude verificar las publicaciones originales de 1987 y 1991**; deben citarse con esa salvedad.
- No encontré datos de velocidad de aire específicos de shiitake ni de *Hericium*; todos los rangos localizados son de *Agaricus* o *Pleurotus*.
- No encontré ningún trabajo sobre comportamiento de humidificadores ultrasónicos (fracción depositada vs. evaporada) en cámaras pequeñas de alta HR, ni a nivel del mar ni a altitud.
- No encontré ninguna medición de velocidad de aire ni de condensación en carpas de la clase de volumen considerada.
- No recuperé el texto completo del trabajo de Penn State sobre casas de *Agaricus* a pequeña escala, que es la referencia de escala más próxima que identifiqué.

---

## 7. Control térmico: mantener temperatura de fructificación en carpa/galpón aislado con oscilación diurna grande

### Takeaway

**Esta es la sección con menos evidencia utilizable.** No encontré ningún estudio con resultados medidos de control térmico en carpas o galpones pequeños de hongos en clima tropical de altura, ni material sobre interlocks de calefacción y práctica de seguridad en estas instalaciones. Lo que sí se puede afirmar con respaldo es el acoplamiento entre flujo de aire, calor y humedad, y lo que la física impone sobre el intercambio térmico a presión reducida.

### Cited Findings

- Función térmica del flujo de aire, explícita en la literatura: "The air flow across the cropping surface is necessary to carry heat and moisture into the mushroom microclimate. It is also required for removal of moisture, heat and carbon dioxide." — [Korea Science JAKO201918454913530](https://koreascience.kr/article/JAKO201918454913530.pdf) (T3)
- Existe un estudio de requerimientos energéticos de una planta de cultivo a escala industrial, que trata el acoplamiento de ventilación, humedad y energía. — [UniMi 2020](https://air.unimi.it/retrieve/dfa8b9a2-c309-748b-e053-3a05fe0a3a96/2020_Evaluation%20of%20energy%20requirements%20of%20an%20industrial%20scale%20plant.pdf) (T2, pero escala industrial)
- Existen patentes sobre sistemas de control climático para aparatos de cultivo de hongos, que describen arquitecturas de control pero no resultados medidos. — [US 12302801](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/12302801), [US 5097623](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/5097623) (T4)
- Dato térmico indirecto relevante: la colonización de shiitake es fuertemente exotérmica — la emisión pico de ~2000 mg CO2/100 g DM/día coincide con la colonización completa (días 20–30). — [PMC12909089](https://pmc.ncbi.nlm.nih.gov/articles/PMC12909089/) (T2)

### Inferences

- **El calor metabólico de los bloques es cuantificable y pequeño pero no nulo.** A partir de la cifra de §3 (≈17.5 g CO2/día/bloque en el pico) y la entalpía de combustión de la glucosa (~467 kJ por mol de CO2 producido en respiración aeróbica completa): 0.398 mol/día × 467 kJ/mol ≈ 186 kJ/día ≈ **2.2 W por bloque** en el pico de colonización. Diez bloques ≈ **22 W**. En una carpa aislada de 1.4 m³ esto no es despreciable frente a las pérdidas, y **es la razón de que la incubación tienda a sobrecalentarse mientras la fructificación tiende a enfriarse**. Cálculo mío; los insumos están citados, la entalpía es un valor de libro de texto.
- **La capacidad de calefacción y enfriamiento por aire cae con la altitud.** El flujo de capacidad térmica de una corriente de aire es ṁ·c_p = Q·ρ·c_p; a ρ = 0.728 de la del nivel del mar, un ventilador que mueve el mismo caudal volumétrico transporta **27% menos calor**. Toda regla empírica de CFM por watt de calefacción o enfriamiento, tomada de fuentes de nivel del mar, **subdimensiona en ~37% en Tenjo**. Es un ajuste calculable, no medible.
- **El conflicto estructural del diseño**: el FAE requerido por CO2 es de pocos CFM (§3), el requerido por evacuación de calor metabólico en incubación es mayor, y el requerido por evaporación/VPD depende de la velocidad superficial (§6). Los tres objetivos piden caudales distintos y **no se satisfacen con un único lazo de control sobre el extractor**. La arquitectura que esto implica es separar el **ventilador de circulación interna** (que fija velocidad superficial y uniformidad térmica, sin coste de humedad) del **extractor de aire fresco** (que fija CO2 y evacua calor, con coste de humedad). Es inferencia de diseño, no un hallazgo citado.
- **Lo que el clima de Tenjo aporta.** La escasa variación estacional con oscilación diurna grande significa que el problema no es estacional sino de ciclo de 24 h, y que el mismo recinto necesita, en el mismo día, rechazar calor en la tarde y aportarlo en la madrugada. Un control con banda muerta amplia y consigna única puede pasar la noche entera por debajo del rango sin actuar.
- **Interlocks que se desprenden de lo anterior**, aunque no de una fuente: (a) inhibir el humidificador cuando T_rocío ≥ T_superficie (§6); (b) inhibir la calefacción si el sensor de aire no responde o si lee fuera de rango físico — un calefactor con sensor averiado en un recinto aislado de 1.4 m³ con 22 W de carga metabólica es un riesgo real de sobretemperatura y de incendio; (c) un límite superior absoluto independiente del lazo de control, preferiblemente un termostato mecánico en serie con la alimentación del calefactor, que no dependa del firmware del ESP32. **No encontré ninguna fuente que documente práctica de seguridad de calefacción en cámaras de hongos**; estas son recomendaciones derivadas de práctica general de seguridad eléctrica y deben presentarse como tales.

### Gaps

- **No encontré ningún resultado medido de estrategias de control térmico en carpas o galpones pequeños de hongos**, en ningún clima. Es un vacío grande y honesto.
- No encontré nada específico sobre climas tropicales de altura con oscilación diurna grande aplicado a cultivo de hongos.
- No encontré material sobre **interlocks de calefacción ni práctica de seguridad** en instalaciones de cultivo de hongos de pequeña escala. Toda la orientación de esta sección es derivada.
- No recuperé datos de desempeño de aislamiento ni cargas térmicas medidas a esta escala.
- No encontré literatura sobre operación remota con cuidador en sitio — qué parámetros deben ser localmente autónomos frente a controlables remotamente — en ninguna fuente agrícola.

---

## Síntesis transversal: qué se calcula, qué se mide y qué la literatura no puede resolver

### Calculable desde la física (no requiere medición ni fuente adicional)

| Cantidad | Valor a 73.8 kPa, 20 °C | Base |
|---|---|---|
| Presión barométrica a 2600 m | 73.75 kPa | Atmósfera estándar ISA |
| Razón de presiones (el "1.369") | 101.325/74.0 = 1.3693 | Definición |
| Densidad molar del aire relativa | 0.728 | P/RT |
| ppm locales para igualar presión parcial de 1000 ppm al nivel del mar | ≈1373 ppm | Ley de Dalton |
| Punto de rocío a T y HR dadas | **sin cambio** | e_s = f(T) solamente |
| Humedad absoluta g/m³ a T y HR dadas | **sin cambio** | ρ_v = e/(R_v T) |
| Razón de mezcla a T y HR dadas | +38% | w = 0.622 e/(P−e) |
| Capacidad de presión estática del ventilador | ×0.728 | Leyes de ventiladores |
| Transporte de calor por caudal volumétrico | ×0.728 | Q·ρ·c_p |

### Debe medirse en sitio (ninguna fuente lo puede aportar)

1. Caudal volumétrico real del extractor con conducto y filtro instalados, a cada ajuste de velocidad (§4).
2. ACH por decaimiento de CO2 usando los propios bloques como fuente de trazador, con ajuste no lineal a una asíntota C∞ > ambiente (§4).
3. Si existe estratificación de CO2 detectable, mediante dos sensores idénticos a distinta altura (§5).
4. Temperatura de las superficies internas más frías de noche, frente al punto de rocío del aire (§6).
5. La tasa real de producción de CO2 de los bloques propios (necesaria para romper la circularidad con el punto 1) (§3).
6. La respuesta morfológica de *Hericium* a un escalonamiento de setpoint, como validación de la convención ppm-vs-presión-parcial elegida (§2).

### Lo que la literatura no puede resolver (declararlo, no llenarlo)

1. **Si el organismo responde a ppm o a presión parcial.** Ningún estudio varía la presión total. La física favorece la presión parcial; no hay verificación biológica.
2. **El error residual del SCD30 tras su propia compensación a 74 kPa.** Sensirion no lo especifica y no hay estudio independiente que incluya este sensor a presión reducida.
3. **La tasa de producción de CO2 en fructificación**, por especie y por kg. Solo hay datos de incubación, en microcajas de 200 g, con un sesgo metodológico de 1.7–1.9× reconocido por los autores.
4. **El ACH correcto para una cámara de fructificación.** Las fuentes disponibles discrepan por un factor de 3–4 y ninguna mide.
5. **Cualquier gradiente de CO2 dentro de carpas pequeñas**, y por tanto la validez de "extraer abajo".
6. **Umbrales de CO2 para *Hericium erinaceus*** y datos controlados de CO2 contra morfología en **shiitake**: en ambos casos la literatura revisada por pares está, aparentemente, vacía.
7. **Control térmico y seguridad de calefacción a esta escala**: sin resultados medidos en ninguna fuente localizada.

**No existe un valor universal para ninguno de los setpoints de esta operación a esta altitud.** Cada cifra de la literatura fue obtenida a ~101 kPa, en un sistema de otra escala, y en la mayoría de los casos en otra especie. El valor de esta revisión no está en los números sino en saber cuál de los tres cestos ocupa cada número.
