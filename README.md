# Calculadora de la renta (IRPF)

Simulador web de la declaración de la renta en España (régimen común), parecido a un borrador de Renta WEB. Metes tus ingresos del trabajo, alquileres, ahorro, retenciones, situación familiar y deducciones, y calcula paso a paso la cuota estatal y la autonómica y si te sale **a pagar o a devolver**.

## Qué hace

- **Motor de cálculo** (`engine.js`): escalas estatal y autonómicas, escala del ahorro y mínimos personales y familiares de cada comunidad autónoma, según el *Manual práctico IRPF 2025* de la AEAT, la Ley 35/2006, la Ley 5/2025 y el RD-ley 5/2026.
- **Deducciones** (`ded.js`): deducciones estatales y un cuestionario de deducciones autonómicas por comunidad, con enlace a la página oficial de requisitos de la AEAT para cada una.
- **Desglose paso a paso**: base liquidable general y del ahorro, cuota íntegra, deducciones, cuota líquida, retenciones y resultado final.
- **Sin servidor**: todo se calcula en el navegador. Los datos que introduces no salen de tu ordenador.

## Tecnologías

HTML · CSS · JavaScript (sin frameworks ni dependencias)

## Cómo se usa

Abre `index.html` en el navegador. No hace falta instalar nada.

## Limitaciones

Todavía no incluye la tributación conjunta, el cálculo de las deducciones autonómicas (se enlazan, pero no se calculan), la bonificación de Ceuta y Melilla, las rentas irregulares, los despidos, la estimación objetiva (módulos) ni los rendimientos del trabajo en el extranjero. Es una simulación: el resultado oficial es el de Renta WEB.

## Autor

Iván Jiménez Ruiz · [LinkedIn](https://www.linkedin.com/in/iv%C3%A1n-jim%C3%A9nez-ruiz-a1771226a)
