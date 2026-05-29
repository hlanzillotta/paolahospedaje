require('dotenv').config();
const express = require("express");
const nodemailer = require("nodemailer");
const app = express();
const stripe = require('stripe')(process.env.SK_STRIKE);
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const multer = require("multer");

// Configuración para subir archivos
const upload = multer({ dest: "uploads/" });

app.use(cors());
app.use(express.json());
app.use(express.static("public")); // para servir el HTML
// Middleware para leer datos del form
app.use(express.urlencoded({ extended: true }));

//Enviar mail check-out OK Strike
/*app.post('/webhook', express.raw({type: 'application/json'}), async (req, res) => {

   console.log("Evento:", event.type);
  const event = req.body;
  
  //console.log("Webhook recibido");
    const transporter = nodemailer.createTransport({
                  service: "gmail",
                  auth: {
                    user: "nla715@gmail.com",//barbara.paola.italia
                    pass: process.env.SK_MAIL// contraseña generada desde la aplicación
                  }
       });

  if (event.type === "checkout.session.completed") {
        
      const session = event.data.object;
      const email = session.customer_details.email;
      const nombre = session.customer_details.name;
      const desde = session.metadata.desde;
      const hasta = session.metadata.hasta;
      // EMAIL AL CLIENTE
      const mailCliente = {
              from: "nla715@gmail.com",
              to: email,
              subject: "Reserva confirmada",
              html: `
                <h2>Reserva confirmada</h2>
                <p>Nombre: ${nombre}</p>
                <p>Check-in: ${desde}</p>
                <p>Check-out: ${hasta}</p>
                <p>Gracias por su reserva.</p>
              `
            };

        // EMAIL AL ADMINISTRADOR
        const mailAdmin = {
          from: "nla715@gmail.com",
          to: "nla715@gmail.com", // tu email
          subject: "Nueva reserva recibida",
          html: `
            <h2>Nueva reserva</h2>
            <p>Cliente: ${nombre}</p>
            <p>Email: ${email}</p>
            <p>Check-in: ${desde}</p>
            <p>Check-out: ${hasta}</p>
          `
        };
    console.log("Webhook antes del envío");
    await transporter.sendMail(mailCliente);
    await transporter.sendMail(mailAdmin);
    
    console.log("Email enviado");
  }

  res.json({ received: true });
});
*/
//Fin Enviar mail
 
//Inicio pagar
app.post("/pagar", async (req, res) => {
  //const { nombre, check_in, check_out, total } = req.body;
  const nombre = req.body.nombre;
  const precio = req.body.precio * 100;
  const desde = req.body.desde;
  const hasta = req.body.hasta;
  const indice = req.body.indice;
  const session = await stripe.checkout.sessions.create({
    payment_method_types: ["card"],
    
    consent_collection: {
      terms_of_service: "required"
    },

    // 📝 Texto visible
    custom_text: {
      terms_of_service_acceptance: {
        message: "By continuing you agree to our Terms and Privacy Policy."
      }
    },
   

    line_items: [{
      price_data: {
        currency: "usd",
        product_data: {
                        name: nombre,
                        description: ' 🛏 Check-in : '+ desde +'------' + '🚪 Check-out : ' + hasta,
                        //images: ["https://tusitio.com/depto.jpg"],
                        metadata: {
                                    desde,
                                    hasta
                        },
                      },
    unit_amount: precio,
    
  },
 quantity: 1
 }],
    mode: "payment",
    customer_email: req.body.email,

    success_url: "http://localhost:3000/html/pagook.htm?indice="+indice.toString()+"&desde="+desde+"&hasta="+hasta+"&session_id={CHECKOUT_SESSION_ID}",
    cancel_url: "http://localhost:3000/html/pagoerror.htm?indice="+indice.toString()
  });
     
  res.json({ id: session.id });
  });
  /*app.post("/pagar", async (req, res) => {

  const nombre = req.body.nombre;
  const precio = req.body.precio * 100;
  const desde = req.body.desde;
  const hasta = req.body.hasta;
  const indice = req.body.indice;
  const email = req.body.email;

  const session = await stripe.checkout.sessions.create({

    payment_method_types: ["card"],

    customer_email: email,

    consent_collection: {
      terms_of_service: "required"
    },

    custom_text: {
      terms_of_service_acceptance: {
        message: "Al continuar aceptás nuestros Términos y la Política de Privacidad."
      }
    },

    // 👇 metadata que llegará al webhook
    metadata: {
      desde: desde,
      hasta: hasta,
      indice: indice,
      nombre: nombre
    },

    line_items: [{
      price_data: {
        currency: "usd",
        product_data: {
          name: nombre,
          description: "🛏 Check-in: " + desde + " | 🚪 Check-out: " + hasta
        },
        unit_amount: precio
      },
      quantity: 1
    }],

    mode: "payment",

    success_url:
      "http://localhost:3000/html/pagook.htm?indice=" +
      indice +
      "&desde=" +
      desde +
      "&hasta=" +
      hasta,

    cancel_url:
      "http://localhost:3000/html/pagoerror.htm"
  });

  res.json({ id: session.id });

});
*/
// Fin Pagar

// Session id
app.get('/session/:id', async (req, res) => {
  const session = await stripe.checkout.sessions.retrieve(req.params.id, {
    expand: ['line_items', 'customer_details'],
  });

  res.json(session);
});
//
// Inicio Enviar Mail para formulario
app.post("/enviar-email", async (req, res) => {
  const { nombre, mail, mensaje,telefono,codigo_pais } = req.body;
  const back = req.get("referer") || "/";
  
  try {
        const transporter = nodemailer.createTransport({
                  service: "gmail",
                  auth: {
                    user: "nla715@gmail.com",//barbara.paola.italia
                    pass: process.env.SK_MAIL// contraseña generada desde la aplicación
                  }
       });

    const html = `
      <div style="font-family: Arial; padding: 20px">
        <h2 style="color:#003580">Nuevo mensaje enviado desde Sitio web de hospedajes</h2>
        <p><b>Nombre:</b> ${nombre}</p>
        <p><b>Código de área (País):</b> ${codigo_pais}</p>
        <p><b>Teléfono:</b> ${telefono}</p>
        <p><b>Email:</b> ${mail}</p>
        <p><b>Mensaje:</b><br>${mensaje}</p>
      </div>
    `;

    await transporter.sendMail({
      from: `"Web Contacto" <nla715@gmail.com>`,
      to: "nla715@gmail.com",
      replyTo: mail,
      subject: "Mensaje enviado desde la plataforma Sitio web de hospedajes",
      html
    });

     res.send("The email has been sent successfully .<br><br> <a href='/index.htm'>Back</a> ");
     res.redirect("/"); 
  } catch (error) {
    console.error(error);
    res.status(500).send("Error al enviar el email");
  }
});
//Fin Enviar Mail para Formulario

// Enviar mail para pago
app.post("/enviar", upload.single("archadj"), async (req, res) => {
  try {
    const {nombrei,checkini,checkouti,email,adultis,ninionis,totalfinali,namesure} = req.body;
                            
    // Configurar transporte
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: "nla715@gmail.com",
        pass: process.env.SK_MAIL
      }
    });

     // Configurar mail
    const mailOptions = {
      from: req.body.email,
      to: "nla715@gmail.com",
      subject: email,
      html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #ddd; padding: 20px;">
         <h2 style="text-align: center; color: #333;">Confirmación de Reserva</h2>
         <p>Hello <b>${req.body.namesure}</b>,</p>
          <p>Thank you for booking our accommodations.<br><br>
          Here you have details:</p>
          <p> Lodging's name : <b>${req.body.nombrei}</b>,</p> 
         <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
            <tr>
              <td style="padding: 10px; border: 1px solid #ddd;"><b>Check-in</b></td>
              <td style="padding: 10px; border: 1px solid #ddd;">${req.body.checkini}</td>
            </tr>
            <tr>
              <td style="padding: 10px; border: 1px solid #ddd;"><b>Check-out</b></td>
              <td style="padding: 10px; border: 1px solid #ddd;">${req.body.checkouti}</td>
            </tr>
            <tr>
              <td style="padding: 10px; border: 1px solid #ddd;"><b>Adult/s</b></td>
              <td style="padding: 10px; border: 1px solid #ddd;">${req.body.adultis}</td>
            </tr>
            <tr>
              <td style="padding: 10px; border: 1px solid #ddd;"><b>Children</b></td>
              <td style="padding: 10px; border: 1px solid #ddd;">${req.body.ninionis}</td>
            </tr>
          </table>

          <h3 style="text-align: right; margin-top: 20px;">
            Total: $${req.body.totalfinali}
          </h3>

        <p style="margin-top: 30px;">
          Please finish the transfer for confirm your rerserve.
        </p>

          <div style="background: #f5f5f5; padding: 10px; margin-top: 10px;">
            <p><b>CBU:</b> 123456789</p>
            <p><b>Alias:</b> ejemplo.alias</p>
          </div>

          <p style="margin-top: 30px;">Thanks for select us 🙌</p>

        </div>
            `,
      //replyTo: req.body.email,
      attachments: req.file
        ? [
            {
              filename: req.file.originalname,
              path: req.file.path
            }
          ]
        : []
    };

    await transporter.sendMail(mailOptions);

    res.send("✅ The email has been sent successfully, You will receive your booking confirmation shortly");
   
  } catch (error) {
      console.error(error);
      res.status(500).send("❌ Error sending email");
  }
});

//Fin enviar mail para pago

//Inicio Grabar estadía
app.post("/grabarestadia", async (req, res) => {

  const archivo = path.join(__dirname, "./public/base/base.json");
  const id = Number(req.body.indice);
  const nuevaEstadia = {
    indice: id,
    nombre: req.body.nombre,
    inquilino:[req.body.inquilino],
    fecha_inicio: [req.body.fecha_inicio],
    fecha_fin: [req.body.fecha_fin]
  };

  if (!fs.existsSync(archivo)) {
    return res.status(404).json({ mensaje: "Archivo no existe" });
  }

  let lista = JSON.parse(fs.readFileSync(archivo, "utf8"));
  const index = lista.findIndex(r => Number(r.indice) === id);

  if (index === -1) {
    lista.push(nuevaEstadia);//Nueva propiedad
  } else {
        //Sólo agregar la nueva estadía (inicio,fin)
        for (let fecha of lista[index].fecha_inicio) {
          if ( req.body.fecha_inicio == fecha) {
                return res.status(400).json({
              mensaje: "Las fechas ya están reservadas"
            });
          }
       }//fin for
    
    lista[index].inquilino.push(req.body.inquilino);
    lista[index].fecha_inicio.push(req.body.fecha_inicio);
    lista[index].fecha_fin.push(req.body.fecha_fin);
  }

  fs.writeFileSync(archivo, JSON.stringify(lista, null, 2));

  res.json({ mensaje: "Estadía guardada correctamente" });

});
//Fin grabar

//Inicio Fechas ocupadas
app.get("/fechas-ocupadas/:indice", (req, res) => {
    const archivo = path.join(__dirname, "./public/base/base.json");
    const id = Number(req.params.indice);

    if (!fs.existsSync(archivo)) {
         return res.json([]);
     }

     const lista = JSON.parse(fs.readFileSync(archivo, "utf8"));  
     const propiedad = lista.find(p => Number(p.indice) === id);
    
     if (!propiedad) {
         return res.json([]);
       }
 
    let fechasOcupadas = [];
    let indice = 0; 

  propiedad.fecha_inicio.forEach(reserva => {
     fechasOcupadas[indice * 2] = reserva;
     indice ++;
  });

  indice = 1;
  propiedad.fecha_fin.forEach(reserva => {
     fechasOcupadas[indice] = reserva;
     indice += 2;
  });
  
   res.json(fechasOcupadas);
});
//Fin fechas ocupadas

//Mensaje de la consola -> npm start
app.listen(3000, () => {
  console.log("Servidor corriendo en http://localhost:3000");
});





