# Costa Palma 86

Explora dos islas costeras en 1986, roba coches para Robin y atraca bancos. Las antiguas entregas se han sustituido por cinco encargos de robo de vehículos.

## Jugar

Descarga el repositorio, descomprime el ZIP y abre `index.html` en un navegador de escritorio con WebGL. El juego incluye todos sus recursos y funciona sin conexión.

Elige **Modo libre** para empezar junto al cine Astor o **Robar para Robin** para aceptar el primer encargo.

- **Robin** está junto al cine Astor, marcado con **R** en el mapa. Acércate y pulsa **E**, o pulsa **M** para ver sus encargos. Cada encargo pide un coche concreto, identificado por modelo, color y marcador naranja. Mantén **F** junto al objetivo para robarlo, aléjate más de 85 m del lugar del robo hasta perder la alerta y aparca ese mismo coche en el círculo verde junto a Robin. Otro coche no sirve. Recompensas: 1.500–3.200 $.
- **Banco Palma** y **Banco del Viento** aparecen con **$** en el mapa (**Tab**). Entra con **E**, busca el círculo dorado junto a la caja fuerte y mantén **E** durante ocho segundos sin moverte. Sal del banco y permanece más de 85 m alejado hasta que se agote la alerta de treinta segundos. El botín se cobra al escapar: 4.500 o 6.500 $. Cada banco tiene su propio tiempo de espera entre atracos.
- Los coches de la calle también se pueden robar manteniendo **F**. Los del tráfico deben estar detenidos o circular despacio. Tu coche inicial se puede usar directamente.
- El dinero, los encargos completados y los tiempos de espera de los bancos se guardan en el navegador.

| Acción | Control |
| --- | --- |
| Caminar o conducir | W, A, S, D o flechas |
| Mirar alrededor | Ratón |
| Correr a pie | Mayús |
| Saltar a pie o frenar en coche | Espacio |
| Robar un coche | Mantener F junto al coche |
| Subir a tu coche o bajar del coche parado | F |
| Entrar, salir o hablar con Robin | E |
| Robar la caja fuerte | Mantener E durante 8 segundos |
| Ver el mapa | Tab |
| Elegir un encargo de Robin | M |
| Pausar y liberar el ratón | Esc |

## Comprobaciones

Ejecuta `node --test tests/crime.test.cjs` para comprobar los robos de coches, la identidad del objetivo de Robin, las interrupciones, las alertas y el cobro y los tiempos de espera de los bancos.

## Créditos y licencias

El código original del juego utiliza la licencia del repositorio. [GNU GPL v3](LICENSE)

El motor gráfico y el cargador de modelos son de Three.js y se distribuyen bajo la licencia MIT. [Licencia de Three.js](https://github.com/mrdoob/three.js/blob/r159/LICENSE)

El protagonista incorpora **Low Poly Soldiers Demo**, de Polygon Blacksmith. El modelo forma parte de la versión jugable y tiene su propia licencia de Unity Asset Store. [Condiciones del modelo](https://unity.com/legal/as-terms)
