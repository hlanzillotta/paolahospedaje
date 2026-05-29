const FECHA_INFINITA = 8640000000000000;
const TODAS_LAS_CATEGORIAS = 'all';
const PROP_AUMENTO = 0.0;
let markers = [], rangosBloqueados = [],precios = {};
let map,calendario,error;

////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function ContarDiasFeriados(fdesde,fhasta){
  const listaFechasFeriado =["2026-05-01","2026-06-20","2026-07-09",
                             "2026-08-17",
                             "2026-10-09"].map(f => new Date(f).getTime());;
  
   let desde = new Date(fdesde);
   let hasta = new Date(fhasta);
   let cantdias = 0;
   
   while(desde <= hasta){
          if (listaFechasFeriado.includes(desde.getTime())) {
              cantdias++;
             }
          desde.setDate(desde.getDate() + 1);
         }  
  return cantdias;
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function CalculoDelPrecioFinal(adults,childs,fdesde,fhasta){
 let totaduchic = adults + childs;
 let fdesde1 = new Date(fdesde),fhasta1 = new Date(fhasta);
 let importe = 0;

  while( fdesde1 <= fhasta1){
         //const fechaSeleccionada = calendario.selectedDates[0];
         const fechaStr = fdesde1.toISOString().split("T")[0];
         //console.log("precio = " + parseInt(precios[fechaStr].substring(1)));        
         importe += parseInt(precios[fechaStr].substring(1));

        fdesde1.setDate(fdesde1.getDate() + 1);
  } 

  return totaduchic * importe;
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function ModificarInterfazDePago(total){
  HabilitarDeshabilitarCampos(true);
  error = document.getElementById('error');
  document.getElementById('totalfinal').innerHTML = 'Final Price = $' + total.toFixed(2).toString();
  error.style.color = "green"; 
  error.innerHTML = 'O.K.<br> if you want modify some data, simply press Restart.<br>';
  document.getElementById('pago').disabled = false;
  document.getElementById('resetear').disabled = false;
  //document.getElementById('calcular').disabled = true;
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function CalcularPrecioFinal(adultos,chicos,destino,desde,hasta,terminos){
    let adults = parseInt(document.getElementById(adultos).value);
    let childs = parseInt(document.getElementById(chicos).value);
    let fdesde = document.getElementById(desde).value;
    let fhasta  = document.getElementById(hasta).value;
    let termcond  = document.getElementById(terminos);
    let resultado,total;

    error = document.getElementById('error');
    error.style.color = "red"; 

    if (fdesde && fhasta){
         if(isNaN(adults)) adults = 0;
         if(isNaN(childs)) childs = 0;
         total =  CalculoDelPrecioFinal(adults,childs,fdesde,fhasta);
         resultado = NoExistenFechasIntermedias(fdesde,fhasta);
     }
       
    if (total > 0 && fdesde < fhasta && resultado && termcond.checked)
        ModificarInterfazDePago(total);
    else
         EmitirMensajesPersonalizados(resultado,total,fdesde,fhasta,termcond);
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function ContarDias(fdesde,fhasta,tipo){

  let desde = new Date(fdesde);
  let hasta = new Date(fhasta);
  let cantdias = 0;

  while(desde <= hasta){
        //alert("día = " + desde.getDay());
        if((tipo == 0 && desde.getDay() < 5) || 
           (tipo == 1 && desde.getDay() > 4))
            cantdias++;

        desde.setDate(desde.getDate() + 1);
       }   
  return cantdias;
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function HabilitarDeshabilitarCampos(valor){
    
    document.getElementById('desde').disabled = valor;
    document.getElementById('hasta').disabled = valor;
    document.getElementById('adults').disabled = valor;
    document.getElementById('childs').disabled = valor;
    document.getElementById('delchin').disabled = valor;
    document.getElementById('delchout').disabled = valor;
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////
function EmitirMensajesPersonalizados(resultado,total,fdesde,fhasta,termcond){
  
  error = document.getElementById('error');
  //VALIDAR CAMPOS VACIOS
  if (!fdesde){
           error.innerHTML = "Initial date is empty !!!"; 
           //fdesde.focus();
          }
  else if (!fhasta){
           error.innerHTML = "Final date is empty !!!"; 
           //fhasta.focus();
          }
   //VALIDAR RANGO BÁSICO DE FECHAS
  else if (fdesde >= fhasta){
            error.innerHTML = "Initial date must be lower Final Date !!!"; 
           //fdesde.focus();
          }
  //VALIDAR QUE NO EXISTAN RANGOS DE FECHA EN UN CAMPO FECHA
  else if (fdesde.includes("to")) {
           error.innerHTML ="No range at checkin !!!";
          //fdesde.focus();
         }
  else if (fhasta.includes("to")) {
           error.innerHTML = "No range at Checkout !!!";
          //fhasta.focus(); 
         }
       
  //VALIDAR QUE EN EL RANGO SELECCIONADO NO TENGA RESERVAS INTERMEDIAS
  else if(!resultado)
       error.innerHTML = "Dates not available, please call <Teléfono> !!!";

  //VALIDAR ACEPTACIÓN DE TÉRMINOS
  else if (!termcond.checked){
            error.innerHTML = "Please, read the terms and conditions !!!";
          } 
  else if (!total)
           error.innerHTML ="Calculate final price !!!";
  } 
////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function NoExistenFechasIntermedias(fdesde,fhasta){
  
   // si fdesde + 1 || fhasta - 1 está en las fechas bloqueadas
   let fecha1 = new Date(fdesde);
   let fecha2 = new Date(fhasta);

   try{
      fecha1.setDate(fecha1.getDate() + 1);
      fecha2.setDate(fecha2.getDate() - 1);

      fecha1 = fecha1.toISOString().split("T")[0];
      fecha2 = fecha2.toISOString().split("T")[0];
      
      for(let valor of rangosBloqueados){
          if(valor.from == fecha1 || valor.to == fecha2) {
              return false;
          }
      }
      
      return true;  
    }catch(e){
      return false; // SE COLOCÓ UN RANGO 
    }
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function initMap(){
  const centro = {lat:-34.6037,lng:-58.3816};

  map = new google.maps.Map(document.getElementById("map"),{
    zoom:14,
    center:centro
  });

  renderMarkers(propiedades);
  renderCards(propiedades);
}

////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function renderMarkers(lista){
  markers.forEach(m=>m.setMap(null));
  markers=[];

  lista.forEach(p=>{
    const m = new google.maps.Marker({
      position:{lat:p.lat,lng:p.lng},
      map:map,
      title:p.nombre
    });
    markers.push(m);
  });
}

////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function renderCards(lista){
  const cont = document.getElementById("cont");
  cont.innerHTML = '';
  //alert(tiposprop.value);

  lista.forEach((p,i)=>{
    
    /*if (CoincideCategoria(tiposprop.value,p.categoria)){
        alert();*/
        cont.innerHTML += `
                <div class="card" onclick="window.open('./html/detalle.htm?indice='+${p.indice})">
                  <span class="tag">Guest favorite</span>
                  <span class="heart"><i class="fa-solid fa-heart corazon"></i></span>
                  <img src="${p.img}" onmousemove="irA(${p.lat},${p.lng})" >
                  <div class="card-info">
                    <b>${p.nombre}</b>
                    <br>
                    <span class="" style="color:green">${p.precio}</span>
                    <span class="rating" style="color:black;"> • ${p.rating}</span>
                  </div>
                </div>`;
        //}
    });
 }
////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function irA(lat,lng){
  const pos = {lat,lng};
  map.setCenter(pos);
  map.setZoom(16);
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function Buscar(){
  
  //const adultos = parseInt(document.getElementById("adultos").value);
  const finicio = document.getElementById("checkin").value;
  const ffinal = document.getElementById("checkout").value;
  const categoria = tiposprop.value;
 
  if (!finicio && !ffinal ){
       resultado = BuscarPorCategoria(categoria);
       //alert(resultado);
      }
   else if ( finicio && !ffinal ){
            resultado =  BuscarFinicio(finicio,categoria);//fecha inicio
            //alert(resultado);
          }
  else if (!finicio && ffinal ){
            resultado =  BuscarFfinal(ffinal,categoria);//fecha final
          } 
 
  else if(finicio && ffinal){
           if (finicio < ffinal)
               resultado = BuscarFinicio(finicio,categoria) && BuscarFfinal(ffinal,categoria);//fecha inicio y fecha final
           else
              alert("the date since must be greater than date to.");
              resulado = null;
          }  

  //alert(resultado.length);

  if (resultado.length > 0){    
       renderCards(resultado);
       //actualizarMapa(resultado);
  }
  else
       BusquedaSinResultados();
  
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function BusquedaSinResultados(){
   alert("No results were found for the entered data !!!");
   location.reload();
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function BuscarPorCategoria(categoria){
  const resultado = propiedades.filter(p=>{
    const coincide = CoincideCategoria(categoria,p.categoria)  
      
      return coincide;
  });

  return resultado;
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function CoincideCategoria(categoria1 ,categoria2){
  
  return (categoria1.toLowerCase() == TODAS_LAS_CATEGORIAS || 
          categoria1.toLowerCase() == categoria2
         );

}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function BuscarFinicio(finicio,categoria){
  const resultado = propiedades.filter(p=>{
      const coincide = 
                 (finicio >= p.fechainicio && finicio < p.fechafin &&
                  CoincideCategoria(categoria,p.categoria)
                 )
      return coincide;
 });
  //alert("resultado finicio = " +  resultado);
 return resultado;
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function BuscarFfinal(ffinal,categoria){
  const resultado = propiedades.filter(p=>{
      const coincide =  
                 (ffinal >= p.fechainicio && ffinal <= p.fechafin &&
                  CoincideCategoria(categoria,p.categoria)
                 )
      return coincide;
  });
  
  //alert("resultado ffinal = " +  resultado);
  return resultado;
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function initMap1(){
        const centro1 = {lat:parseFloat(localStorage.getItem('propiedades'+indice.toString()+'.lat')),lng:parseFloat(localStorage.getItem('propiedades'+indice.toString()+'.lng'))};
        map = new google.maps.Map(document.getElementById("map"),{
          zoom:12,
          center:centro1
        });

      irA(centro1.lat,centro1.lng);
      renderMarkers1(centro1);
  }
////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function renderMarkers1(centro){
  markers = [];

  const m = new google.maps.Marker({
                position:{lat:centro.lat,lng:centro.lng},
                map:map,
                title:''
               });
  
  markers.push(m);
 };
 ////////////////////////////////////////////////////////////////////////////////////////////////////////////////
 function CargarImagen(objImagen,indice){

    let objimg = document.getElementById(objImagen);
    
    indice++; 
    objimg.src = `../img/hosp${indice}/imagen1.jpg`;
 }
 ////////////////////////////////////////////////////////////////////////////////////////////////////////////////
 function ProximaImagen(objImagen,indice){

        let objimg = document.getElementById(objImagen);
        let tam = objimg.src.toString().length;
        let orden = parseInt(objimg.src.substring(tam - 5,tam - 4)) + 1;
      
        indice++; 
        objimg.src = `../img/hosp${indice}/imagen${orden}.jpg`;

        objimg.onerror = function() {
          //RETROCEDER A LA IMAGEN ANTERIOR.  
          objimg.src = `../img/hosp${indice}/imagen1.jpg`;
               
         };
  }
////////////////////////////////////////////////////////////////////////////////////////////////////////////////
  function EscribirBanner(valor){
    document.write("<header><div class = 'banner-top'>"); 
        (valor) ? document.write("<img src='./img/logo.png' alt='Logo' class='logo'/>"):
                  document.write("<img src='../img/logo.png' alt='Logo' class='logo'/>");  
    document.write("<h1 class='titulo'>Barbara Lodging</h1> </div></header>"); 
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////
  function EscribirFormulario(){
     
     document.write('<section><main class="flex-grow"><form class="form" action="/enviar-email" method="POST">' +
                    '<div class="input-container">' +
                    '<h3>Contacto</h3>' +
                    '<input type="text" name="nombre" id="mailnombre" placeholder="Nombre"/>' +
                    '<input type="email" name="mail" id="mailmail" placeholder="Email" required />' + 
                    '<span class="icono-obligatorio">*</span>'   
                  );
      CrearPaises();
      document.write('<div class="input-container">' +
                      '<input type="text" name="telefono" id="mailtelefono" placeholder="Teléfono" required />' +
                      '<span class="icono-obligatorio">*</span></div></div>' +
                      '<textarea id="mailcuerpo" name="mensaje" rows="4" placeholder="Mensaje"></textarea>' +
                      '<input type="submit" class="button" value="Enviar"/>' +
                      '</form></main></section>');
  }
////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function CrearPaises(){
  document.write('<div class="country-select input-container">' +
                 '<div class="flag-box">' + 
                 '    <img id="flag-img" src="https://flagcdn.com/w20/ar.png" alt="flag">' +
                 '</div>' + 
                 '<select name="codigo_pais" id="codigo_pais" name="codigo_pais" onchange="CambiarBandera();" required>' +
                 '<option value="+54 (Argentina)">ar Argentine (+54)</option>'+
                 '<option value="+55 (Brasil)" name="Brazil">br Brasil (+55)</option>'+
                 '<option value="+56 (Chile)">cl Chile country (+56)</option>' +
                 '<option value="+57 (Colombia)" >co Colombia country(+57)</option>' +
                 '<option value="+58 (Venezuela)">ve Venezuela country (+58)</option>' +
                 '<option value="+51 (Perú)">pe Peru country(+51)</option>' +
                 '<option value="+52 (México)">mx Mexico (+52)</option>' +
                 '<option value="+598 (Uruguay)">uy Uruguay country (+598)</option>' +
                 '<option value="+591 (Bolivia)">bo Bolivia country(+591)</option>' +
                 '<option value="+593 (Ecuador)">ec Ecuator (+593)</option>' +
                 '<option value="+595 (Paraguay)">py Paraguay country(+595)</option>' +
                 '<option value="+1 (Estados Unidos)">us United States (+1)</option>' +
                 '<option value="+1 (Canadá)">ca Canada (+1)</option>' +
                 '<option value="+34 (España)">es Spain (+34)</option>' +
                 '<option value="+33 (Francia) ">fr France (+33)</option>' +
                 '<option value="+39 (Italia)">it Italy (+39)</option>' +
                 '<option value="+49 (Alemania)">de Germany (+49)</option>' +
                 '<option value="+44 (Inglaterra)">gb England (+44)</option>' +
                 '<option value="+351 (Portugal)">pt Portugal (+351)</option>' + 
                 '<option value="+31 (Holanda)">nl Holland (+31)</option>' +
                 '<option value="+32 (Bélgica)">be Belgium (+32)</option>' +
                 '<option value="+41 (Suiza)">ch Suize (+41)</option>' +
                 '<option value="+61 (Australia)">au Australia country (+61)</option>' +
                 '<option value="+64 (Nueva Zelanda)">nz New Zelland (+64)</option>' + 
                 '<option value="+81 (Japón)">jp Japan (+81)</option>' +
                 '<option value="+82 (Corea del Sur)">kr South Korea (+82)</option>' +
                 '<option value="+86 (China) ">cn China (+86)</option>' +
                 '</select><span class="icono-obligatorio">*</span></div>');
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function CambiarBandera() {
  
  const select = document.getElementById("codigo_pais");
  const img = document.getElementById("flag-img");

  if (!select || !img) {
       console.error("No se encontró el select o la imagen");
       return;
  }
  
  const pais =  select.options[select.selectedIndex].text.substring(0,2).trim();
  img.src = "https://flagcdn.com/w20/" + pais + ".png";
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function SetearFechaHoy(fecha){
  const inputFecha = document.getElementById(fecha);
  const hoy = new Date().toISOString().split('T')[0];
  //alert(inputFecha.value);
  inputFecha.min = hoy;
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function cargarFechasOcupadas(indice,control) {
  
  const response =  await fetch(`/fechas-ocupadas/${indice}`);
  const fechasOcupadas =  await response.json();
  
  //Agregar las fecha de incio de la temporada (1/1/1990 - fechainico)
  let fechainicio =  new Date(localStorage.getItem('propiedades'+indice.toString()+'.fechainicio'));

   rangosBloqueados.push({
            from: "1900-01-01",
            to: fechainicio
       });

  const fin = fechasOcupadas.length / 2 ;
  for (let i = 0; i <  fin ; i++) {
        const calculo = i * 2;
        rangosBloqueados.push({
            from: fechasOcupadas[calculo],
            to: fechasOcupadas[calculo + 1]
       });
  }
  
  //Agregar las fecha de fin de la temporada (fin - 31/12/año actual)
  let fechafinal =  new Date(localStorage.getItem('propiedades'+indice.toString()+'.fechafin'));
  fechafinal.setDate(fechafinal.getDate() + 1);
  let fechainfito = new Date(FECHA_INFINITA);

  rangosBloqueados.push({
            from: fechafinal ,
            to: fechainfito
       });
    
     if (calendario) {
          calendario.destroy(); // elimina instancia anterior
     }
  

   calendario = flatpickr(control, {
      mode: "range",
      minDate: "today",
      //showMonths: 2, // Muestra dos meses a la vez
      disable: rangosBloqueados,
      clickOpens: true,
      allowInput: false,/*,
      onClose: function(selectedDates, dateStr, instance) {
        // Lógica al cerrar (ej. actualizar checkout)
    }*/
   onDayCreate: function(dObj, dStr, fp, dayElem){
        
        
       fetch("../base/precios.json")
          .then(res => res.json())
          .then(data => {
            console.log("El fede -> " + data[0].indice +","+ indice)
            if (data[indice].indice == indice){
            // Convertimos a objeto tipo { fecha: precio }
             data[0].fecha_precio.forEach(item => {
                 precios[item.fecha] = `$${item.precio}`;
            });
          }
            const fecha = fp.formatDate(dayElem.dateObj, "Y-m-d");
            //console.log(rangosBloqueados.includes(fecha));
            //console.log(control);
            if (NoExistenFechasIntermedias(fecha,fecha) && precios[fecha]) {
                dayElem.innerHTML += `<span class="precio-diario" id="precio"><br><b>${precios[fecha]}</b></span>`;
               }
            }
        )}
      
    });
  
    calendario.open();
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function EscribirHeader(titulo,ruta){
  
  document.writeln('<meta charset="UTF-8"> ' +
                   '<meta name="viewport" content="width=device-width, initial-scale=1">' + 
                   '<title>'+ titulo  +' </title>' +
                   '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600&display=swap" rel="stylesheet">' +
                   '<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"></link>' +
                   '<link href="https://necolas.github.io/normalize.css/" rel="stylesheet"></link>' + 
                   '<link href="' + ruta + '/css/estilosNEW.css" rel="stylesheet"></link>' + 
                   '<script src="https://cdn.tailwindcss.com"></script>');
 }
 ////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function EscribirHeaderFlatPickr(){
  document.writeln('<script src="https://cdn.jsdelivr.net/npm/flatpickr"></script> ' +
                   '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/flatpickr/dist/flatpickr.min.css"></link>');
 }
////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function EscribirFooter (){
    const foot = document.getElementById("footer");
    
    foot.innerHTML = '<footer class="bg-gray-900 text-gray-300"  >' +
                          '<div class="max-w-3xl mx-auto px-4 py-7 grid grid-cols-1 md:grid-cols-4 gap-6">' +
                              EscribirMarcaFooter() +
                              EscribirEnlacesFooter() +
                              EscribirInformacionFooter() +
                              EscribirRedesFooter() +
                          '</div>' +
                          '<div class="border-t border-gray-700 text-center text-sm py-4">' +
                              '© 2026 Barbara Lodging. All rigths reserved.' +
                          '</div>' +
                      '</footer>';
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function EscribirMarcaFooter(){
  return `<!-- Marca --> <div><h2 class="text-xl font-semibold text-white mb-4">Barbara Lodging</h2><p class="text-sm">Vacation rentals in top locations.Unique experiences by the sea, in the city, or adventure.</p></div>`;
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function EscribirEnlacesFooter(){
  return  '<!-- Enlaces -->' +
          '<!-- ' +
          '<div>' +
          '<h3 class="text-white font-semibold mb-4">Explorar</h3> ' +
          '<ul class="space-y-2 text-sm">' + 
          '<li><a href="#" class="hover:text-white">Propiedades</a></li>' +
          '<li><a href="#" class="hover:text-white">Destinos</a></li>' +
          '<li><a href="#" class="hover:text-white">Promociones</a></li>' + 
          '<li><a href="#" class="hover:text-white">Contacto</a></li>' + 
          '</ul>' + 
         '</div>' + 
         '-->';
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function EscribirInformacionFooter(){
  return  '<!-- Information -->' +
          '<div>' +
          '<h3 class="text-white font-semibold mb-4">Information</h3>'+
          '<ul class="space-y-2 text-sm">' +
          '<li><a href="../docs/avisolegal.pdf" target="_blank" class="hover:text-white">Terms & conditions</a></li>' +
          '<li><a href="../docs/policasdeprivacidad.pdf" target="_blank" class="hover:text-white">Privacy politics</a></li>' +  
          '<li><a href="../docs/policasdeprivacidad.pdf" target="_blank" class="hover:text-white">Cookies Privacy</a></li>' + 
          '<li><a href="../docs/setscookies.pdf" target="_blank" class="hover:text-white">Cookies Settings</a></li>' +
          '</ul>' + 
          '</div>';
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function EscribirRedesFooter(){
  return '<!-- Redes -->' + 
         '<div>' +
         '<h3 class="text-white font-semibold mb-4">Contact us</h3>' +
         '<div class="flex space-x-4 text-xl">' +
         '<!--' +
         '<a href="#" class="hover:text-white"><i class="fa-brands fa-facebook"></i></a>' + 
       '<a href="#" class="hover:text-white"><i class="fa-brands fa-instagram"></i></a>' +
       '-->' +
       '<a href="#" class="hover:text-white"><i class="fa-brands fa-whatsapp"></i>  1165317272</a>' +
       '</div>' +
       '</div>' +
       '</div>';
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function EscribirIconoWhatsApp(){
  document.writeln('<a href="https://wa.me/1165317272" ' +
                   'class="whatsapp-float" ' +
                   'target="_blank">' + 
                   '<img src="https://cdn-icons-png.flaticon.com/512/733/733585.png" ' + 
                   'alt="WhatsApp" ' +
                   'width="60"></a>');
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function AbrirVentanaCookies(e){
    const modal = document.getElementById("myModal");
    
    if (!document.cookie.includes("yes")){ 
         document.getElementById('myModal').style.display='block';
         e.preventDefault(); // Evita que el enlace recargue la página
         modal.classList.add("show");
        }
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function DescargarArchivoParaPago(impofinal) {
  /*
  const senia = parseInt(impofinal.substring(3)) * 0.2; 

  //alert(senia);
  const contenido = "Hello,\n" +
                  "You must transfer money to this account :\n" +
                  "\tCBU: 123456\n\n" +
                  "\tAlias: ejemplo.alias\n\n" +
                  "\ttotal: " + impofinal +"\n\n" +
                  "\tseña: $ " + senia + "\n\n";

  const blob = new Blob([contenido], { type: "text/plain" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "Transfer.txt";
  a.click();

  URL.revokeObjectURL(url);*/
  const { jsPDF } = window.jspdf;

  // Limpiar número
  const numero = parseFloat(impofinal.replace(/[^\d.]/g, ""));
  const senia = numero * 0.2;

  const doc = new jsPDF();

  // Contenido
  let y = 10;
  doc.setFontSize(18);
  doc.text("\t\t\t\tTransfer Money\n\n\n\n", 10, 10);
  doc.setFont("helvetica", "bold");
  doc.rect(10, 10, 190, 60);

  y += 10;
  doc.text("You must transfer money to this account:\n", 10, y); y += 10;

  doc.text(" - CBU: 1234567891012123", 10, y); y += 10;
  doc.text(" - Alias: barbaralodgintravel ", 10, y); y += 10;
  doc.text(" - Total " + impofinal, 10, y); y += 10;
  doc.text(" - Silver sign = $ " + senia.toFixed(2), 10, y);

  // Descargar
  doc.save("Transfer.pdf");
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function validarEmail(email) {
  const mail = document.getElementById(email);
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
  return regex.test(mail.value);
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function validarNombreYApellido(namesurename) {
  const namesure = document.getElementById(namesurename);
  const regex = /^([a-zA-ZáéíóúÁÉÍÓÚñÑüÜ']+( [a-zA-ZáéíóúÁÉÍÓÚñÑüÜ']+)*)+$/;
  
  return regex.test(namesure.value);
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function RecortarString(cadena){

   cadenaResu1 = cadena.substring(0,cadena.indexOf('document'));
   cadenaResu2 = cadena.substring(cadena.indexOf(';')+1,cadena.length);
   
   return cadenaResu1 + cadenaResu2;
}

