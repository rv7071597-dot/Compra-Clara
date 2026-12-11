window.CC_SEED = {
  version: 4,
  users: [
    { id: 'u1', nombre: 'Camila Rojas', email: 'camila@compraclara.pe', pass: 'camila123', rol: 'cliente' },
    { id: 'u2', nombre: 'Luis Mendoza', email: 'luis@compraclara.pe', pass: 'luis123', rol: 'cliente' },
    { id: 'u3', nombre: 'Andrea Torres', email: 'andrea@compraclara.pe', pass: 'andrea123', rol: 'cliente' },
    { id: 'admin', nombre: 'Administrador', email: 'admin@compraclara.pe', pass: 'admin123', rol: 'admin' }
  ],
products: [
    {
      id: 'p1',
      n: 'Cámara Canon EOS Rebel T7',
      c: 'Tecnología',
      ic: 'cam',
      img: 'assets/img/canon-t7.jfif',
      fotos: [
        'assets/img/canon-t7.jfif',
        'assets/img/canon-t7-lente.jfif',
        'assets/img/canon-t7-pantalla.jfif',
        'assets/img/canon-t7-rayon.jfif'
      ],
      p: 950,
      o: 1700,
      seller: 'u2',
      estado: 'activo',
      fecha: '2026-11-20',
      f: [ ['v', 'Tiempo de uso', '2 años, uso personal'], ['v', 'Reparaciones', 'Ninguna declarada'], ['a', 'Defectos', 'Rayón leve en la esquina inferior'], ['v', 'Accesorios', 'Batería, cargador y correa'], ['v', 'Fotos de evidencia', '4 de 4 fotos guiadas'] ],
      k: ['Enfoque automático cerca y lejos', 'Disparo continuo (ráfaga)', 'Pantalla y todos los botones', 'Puertos y tapa de batería', 'Batería carga y dura', 'Foto del rayón coincide con la ficha'],
      q: ['¿El rayón afecta el visor o solo la carcasa?', '¿Cuántos disparos tiene el obturador?', '¿Puedo probarla con mi propia tarjeta de memoria?'],
      th: ['Vista frontal', 'Lente', 'Pantalla', 'Rayón']
    },
    {
      id: 'p2',
      n: 'Zapatillas Nike Air Max 90',
      c: 'Calzado',
      ic: 'shoe',
      img: 'assets/img/nike-airmax90.jfif',
      fotos: [
        'assets/img/nike-airmax90.jfif',
        'assets/img/nike-airmax90-suela.jfif',
        'assets/img/nike-airmax90-etiqueta.jfif',
        'assets/img/nike-airmax90-caja.jfif'
      ],
      p: 220,
      o: 599,
      seller: 'u3',
      estado: 'activo',
      fecha: '2026-11-22',
      f: [ ['v', 'Tiempo de uso', '8 meses'], ['v', 'Reparaciones', 'Ninguna'], ['a', 'Defectos', 'Desgaste leve en la suela'], ['v', 'Boleta / caja', 'Caja y boleta originales'], ['v', 'Fotos de evidencia', '5 de 5 fotos guiadas'] ],
      k: ['Etiqueta interna con código legible', 'Costuras parejas sin pegamento visible', 'Suela con desgaste igual a la foto', 'Talla real coincide con la publicada', 'Plantilla original'],
      q: ['¿Me envías una foto de la etiqueta con luz natural?', '¿Las usaste para correr o solo para salir?'],
      th: ['Lateral', 'Suela', 'Etiqueta', 'Caja']
    },
    {
      id: 'p3',
      n: 'Refrigeradora LG 260 L',
      c: 'Electrodomésticos',
      ic: 'fridge',
      img: 'assets/img/refrigeradora-lg.jfif',
      fotos: [
        'assets/img/refrigeradora-lg.jfif',
        'assets/img/refrigeradora-lg-interior.jfif',
        'assets/img/refrigeradora-lg-congelador.jfif',
        'assets/img/refrigeradora-lg-placa.jfif'
      ],
      p: 780,
      o: 1650,
      seller: 'u2',
      estado: 'activo',
      fecha: '2026-11-18',
      f: [ ['v', 'Tiempo de uso', '3 años'], ['v', 'Reparaciones', 'Cambio de empaque (2025)'], ['v', 'Defectos', 'Ninguno'], ['v', 'Consumo', 'Clase A, con manual'], ['v', 'Fotos de evidencia', '5 de 5 fotos guiadas'] ],
      k: ['Enfría en 30 minutos', 'Congelador forma hielo', 'Empaques sellan bien', 'Sin ruidos extraños', 'Luz interna funciona'],
      q: ['¿Puedo verla funcionando antes de recogerla?', '¿Por qué cambiaron el empaque?'],
      th: ['Frente', 'Interior', 'Congelador', 'Placa']
    },
    {
      id: 'p4',
      n: 'Laptop Lenovo IdeaPad 5',
      c: 'Tecnología',
      ic: 'laptop',
      img: 'assets/img/lenovo-ideapad5.jfif',
      fotos: [
        'assets/img/lenovo-ideapad5.jfif',
        'assets/img/lenovo-ideapad5-teclado.jfif',
        'assets/img/lenovo-ideapad5-puertos.jfif',
        'assets/img/lenovo-ideapad5-bateria.jfif'
      ],
      p: 1250,
      o: 2800,
      seller: 'u3',
      estado: 'activo',
      fecha: '2026-11-25',
      f: [ ['v', 'Tiempo de uso', '1 año y medio'], ['a', 'Reparaciones', 'Cambio de batería, sin boleta'], ['v', 'Defectos', 'Ninguno visible'], ['v', 'Accesorios', 'Cargador original'], ['a', 'Fotos de evidencia', '4 de 5 fotos guiadas'] ],
      k: ['Batería: porcentaje de salud', 'Teclado y touchpad', 'Pantalla sin píxeles muertos', 'Puertos USB y HDMI', 'Cámara y audio'],
      q: ['¿Tienes comprobante del cambio de batería?', '¿Qué porcentaje de salud marca la batería?'],
      th: ['Abierta', 'Teclado', 'Puertos', 'Batería']
    },
    {
      id: 'p5',
      n: 'iPhone 12 · 128 GB',
      c: 'Tecnología',
      ic: 'phone',
      img: 'assets/img/iphone12.jfif',
      fotos: [
        'assets/img/iphone12.jfif',
        'assets/img/iphone12-espalda.jfif',
        'assets/img/iphone12-bateria.jfif',
        'assets/img/iphone12-imei.jfif'
      ],
      p: 1390,
      o: 2600,
      seller: 'u2',
      estado: 'activo',
      fecha: '2026-11-27',
      f: [ ['v', 'Tiempo de uso', '2 años'], ['v', 'Reparaciones', 'Ninguna'], ['v', 'Defectos', 'Ninguno'], ['v', 'Batería', 'Salud 86 %'], ['v', 'Fotos de evidencia', '5 de 5 fotos guiadas'] ],
      k: ['IMEI coincide con la caja', 'Face ID funciona', 'Cámaras y flash', 'Pantalla táctil completa', 'Carga y altavoces'],
      q: ['¿Está libre para cualquier operador?', '¿Tiene la caja con el IMEI?'],
      th: ['Frente', 'Espalda', 'Batería', 'IMEI']
    },
    {
      id: 'p6',
      n: 'Bicicleta Oxford aro 29',
      c: 'Deporte',
      ic: 'bike',
      img: 'assets/img/bicicleta-oxford.jfif',
      fotos: [
        'assets/img/bicicleta-oxford.jfif',
        'assets/img/bicicleta-oxford-cuadro.jfif',
        'assets/img/bicicleta-oxford-frenos.jfif',
        'assets/img/bicicleta-oxford-cambios.jfif'
      ],
      p: 690,
      o: 1400,
      seller: 'u3',
      estado: 'activo',
      fecha: '2026-11-15',
      f: [ ['v', 'Tiempo de uso', '1 año'], ['a', 'Reparaciones', 'Cambio de cadena'], ['r', 'Defectos', 'Freno trasero necesita ajuste'], ['v', 'Accesorios', 'Luces delanteras'], ['v', 'Fotos de evidencia', '5 de 5 fotos guiadas'] ],
      k: ['Frenos delantero y trasero', 'Cambios pasan sin saltar', 'Cuadro sin fisuras', 'Llantas y rayos', 'Cadena lubricada'],
      q: ['¿Cuánto costaría ajustar el freno?', '¿El cuadro tuvo algún golpe?'],
      th: ['Lateral', 'Cuadro', 'Frenos', 'Cambios']
    }
  ],
  checklists: {
    'Tecnología': ['Enciende y carga correctamente', 'Pantalla sin manchas ni píxeles muertos', 'Botones y puertos funcionan', 'Número de serie coincide con la caja'],
    'Calzado': ['Etiqueta interna legible', 'Costuras parejas', 'Suela con desgaste igual a la foto', 'Talla real coincide'],
    'Electrodomésticos': ['Funciona al conectarlo', 'Sin ruidos extraños', 'Puertas y empaques sellan', 'Placa con modelo visible'],
    'Deporte': ['Estructura sin fisuras', 'Piezas móviles funcionan', 'Frenos o ajustes revisados', 'Accesorios incluidos']
  },
  photoGuides: {
    'Tecnología': ['Frente', 'Espalda', 'Pantalla encendida', 'Número de serie', 'Defecto (si hay)'],
    'Calzado': ['Lateral', 'Suela', 'Etiqueta interna', 'Caja / boleta', 'Defecto (si hay)'],
    'Electrodomésticos': ['Frente', 'Interior', 'Placa del modelo', 'Funcionando', 'Defecto (si hay)'],
    'Deporte': ['Lateral', 'Detalle principal', 'Piezas móviles', 'Accesorios', 'Defecto (si hay)']
  },
  posts: [
    { id: 'c1', autor: 'Grisel M.', tipo: 'Reseña', stars: 5, texto: 'Compré unas zapatillas y la guía de fotos me ayudó a confirmar que eran originales antes de pagar.', util: 6, replies: [] },
    { id: 'c2', autor: 'Brando V.', tipo: 'Consejo', texto: 'Si compras una refrigeradora, pide verla funcionando al menos 30 minutos. El checklist te lo recuerda.', util: 4, replies: [] },
    { id: 'c3', autor: 'Aracely P.', tipo: 'Pregunta', texto: '¿Alguien sabe cómo revisar cuántos disparos tiene una cámara Canon?', util: 2,
      replies: [{ autor: 'Rodrigo P.', texto: 'Se ve con un programa gratuito conectando la cámara a la laptop. Ya está en el checklist de cámaras.' }] }
  ],
  reports: [
    { id: 'r1', pid: 'p5', motivo: 'Las fotos no corresponden al producto', estado: 'abierto', autor: 'u1' },
    { id: 'r2', pid: 'p4', motivo: 'No declaró el cambio de batería en la primera versión', estado: 'abierto', autor: 'u1' }
  ],
  guides: {
    'camara': { t: 'Cómo probar una cámara en 5 minutos', b: ['Lleva tu propia tarjeta de memoria.', 'Toma fotos cerca y lejos para revisar el enfoque.', 'Haz una ráfaga de 10 fotos seguidas.', 'Revisa todos los botones y la pantalla.', 'Pregunta el número de disparos del obturador.'] },
    'zapatillas': { t: 'Zapatillas: cómo detectar imitaciones', b: ['Compara la etiqueta interna con la caja.', 'Revisa que las costuras sean parejas.', 'Pide foto de la suela con luz natural.', 'Desconfía de precios demasiado bajos.'] },
    'refri': { t: 'Refrigeradoras: qué preguntar antes de comprar', b: ['¿Cuántos años de uso tiene?', '¿Tuvo reparaciones? ¿De qué?', 'Pide verla funcionando 30 minutos.', 'Revisa los empaques de la puerta.'] },
    'encuentro': { t: 'Encuentros seguros: dónde y cómo', b: ['Elige un lugar público y concurrido.', 'Ve acompañado si puedes.', 'Haz el checklist antes de pagar.', 'Paga solo cuando todo esté confirmado.'] }
  }
};