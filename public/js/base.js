const PROP_PRECIO = 0.3;

const propiedades = [
  {
    nombre: "Hotel Condor in Mar del plata",
    ciudad: "Mar del plata",
    direccion: "Martín Miguel de Güemes 2807, B7602DAA Mar del Plata, Provincia de Buenos Aires",
    //Lista de precios por temporada
    precio: "$337 USD ",
    preciofinde: 337 * PROP_PRECIO,
    rating: "★ 4.99",
    img: "../img/hosp1/imagen1.jpg", //400 X 300
    lat: -38.01474990650512,
    lng: -57.541334303640845,
    indice: 0,
     //Lista de temporadas
    fechainicio:"2026-01-01",
    fechafin:"2026-12-31",
    categoria:"beach"
  },
  {
    nombre: "Apartment in Mar del Plata",
    ciudad: "Mar del plata",
    direccion:'Champañar 201, B7602DAA Mar del Plata, Provincia de Buenos Aires',
    precio: "$169 USD ",
    preciofinde: 169 * PROP_PRECIO,
    rating: "★ 5.0",
    img: "../img/hosp2/imagen1.jpg",
    lat: -34.6052,
    lng: -58.379,
    indice: 1,
    fechainicio:"2026-01-01",
    fechafin:"2026-12-31",
    categoria:"beach"
  },
  {
    nombre: "Home in Colonia Chapadmalal",
    ciudad: "Buenos Aires",
    direccion:'Los Fariseos 254',
    precio: "$206 USD",
    preciofinde: 206 * PROP_PRECIO,
    rating: "★ 4.96",
    img: "../img/hosp3/imagen1.jpg",
    lat: -38.20101135424575, 
    lng: -57.70849100363057,
    indice: 2,
    fechainicio:"2026-01-01",
    fechafin:"2026-03-31",
    categoria:"city"
  },
  {
    nombre: "Tiny home in Colonia Chapadmalal",
    ciudad: "Buenos Aires",
    direccion:'La Tradición 1024',
    precio: "$185 USD",
    preciofinde: 185 * PROP_PRECIO,
    rating: "★ 4.95",
    img: "../img/hosp4/imagen1.jpg",
    lat: 0, 
    lng: 0,
    indice: 3,
    fechainicio:"2026-01-01",
    fechafin:"2026-03-31",
    categoria:"city"
  },
  {
    nombre: "Loft in Mar del Plata",
    ciudad: "Mar del Plata",
    direccion:'Fortunato de la Plaza,B7602DAA Mar del Plata, Provincia de Buenos Aires',
    precio: "$193 USD",
    preciofinde: 193 * PROP_PRECIO,
    rating: "★ 4.92",
    img: "../img/hosp5/imagen1.jpg",
    lat: 0, 
    lng: 0,
    indice: 4,
    fechainicio:"2026-01-01",
    fechafin:"2026-02-01",
    categoria:"beach"
  },
  {
    nombre: "Loft2 in San Bernardo",
    ciudad: "San Bernardo",
    direccion:'Chiozza 501, San Bernando (Patido de la costa)',
    precio: "$200 USD",
    preciofinde: 200 * PROP_PRECIO,
    rating: "★ 4.5",
    img: "../img/hosp6/imagen1.jpg",
    lat: 0, 
    lng: 0,
    indice: 5,
    fechainicio:"2026-07-01",
    fechafin:"2026-08-31",
    categoria:"beach"
  }
];

localStorage.clear();
GrabarPropiedades();

////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function GrabarPropiedades(){
   
  let totalprop = Object.keys(propiedades[0]).length - 1;
  let total = ((localStorage.length - 1) / totalprop) - propiedades.length; 
  
  //alert(localStorage.length + "," + total);
  
  if (total < 0){
    //Grabar los datos de las propiedades para hospedajes.
    //alert('carga');
    for (i = 0;i < propiedades.length;i++){
        localStorage.setItem('propiedades'+ i.toString()+'.nombre',propiedades[i].nombre);
        localStorage.setItem('propiedades'+i.toString()+'.ciudad',propiedades[i].ciudad);
        localStorage.setItem('propiedades'+i.toString()+'.direccion',propiedades[i].direccion);
        localStorage.setItem('propiedades'+i.toString()+'.precio',propiedades[i].precio);
        localStorage.setItem('propiedades'+i.toString()+'.preciofinde',propiedades[i].preciofinde);
        localStorage.setItem('propiedades'+i.toString()+'.rating',propiedades[i].rating);
        localStorage.setItem('propiedades'+i.toString()+'.lat',propiedades[i].lat);
        localStorage.setItem('propiedades'+i.toString()+'.lng',propiedades[i].lng);
        localStorage.setItem('propiedades'+i.toString()+'.indice',i);
        localStorage.setItem('propiedades'+i.toString()+'.fechainicio',propiedades[i].fechainicio);
        localStorage.setItem('propiedades'+i.toString()+'.fechafin',propiedades[i].fechafin);
        localStorage.setItem('propiedades'+i.toString()+'.categoria',propiedades[i].categoria);
      }
    
    /*for (i = 0;i < propiedades.length;i++){
        for(valores of Object.keys(propiedades[0])){
            let valor = propiedades[i] + "." + valores
            alert(valor); 
            //localStorage.setItem('propiedades'+ i.toString()+'.'+valores,propiedades[i].valores); 
           }
      }*/
    }
}