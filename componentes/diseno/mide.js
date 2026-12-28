// Lo que ocupa un texto en la letra de los titulares, en partes de su cuerpo. Con esto un título llena el ancho desde el servidor, sin esperar a que el navegador lo mida
// Cada letra con lo que avanza, en centésimas. Medido con measureText sobre Special Gothic Expanded One
const ANCHOS = Object.fromEntries(`A90 B82 C90 D89 E76 F72 G94 H87 I32 J53 K82 L70 M120 N85 Ñ85 O91 P79 Q91 R81 S83 T80 U85 V91 W130 X90 Y95 Z83
a69 b78 c72 d78 e74 f56 g72 h72 i30 j30 k70 l30 m107 n72 ñ72 o76 p78 q78 r51 s69 t57 u72 v72 w109 x65 y70 z67 á69 é74 í30 ó76 ú72 ü72 Á90 É76 Í32 Ó91 Ú85
091 148 279 383 486 581 683 772 887 984 .29 ,29 :29 ;30 ¿76 ?77 ¡29 !30 «63 »63 (38 )38 -48 –69 /59 @108 _56`.split(/\s+/).map(x => [x[0], +x.slice(1)])), ESPACIO = 22, JUNTA = -2 // el letter-spacing de los titulares
export const mide = t => +([...t].reduce((n, c) => n + (c === ' ' ? ESPACIO : ANCHOS[c] ?? 90) + JUNTA, 0) / 100).toFixed(2)
