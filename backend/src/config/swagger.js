import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Les Cours API Documentation",
      version: "1.0.0",
      description: "API de la plateforme numérique algérienne de soutien scolaire 'Les Cours'",
      contact: {
        name: "Support Les Cours",
        email: "support@lescours.dz",
      },
    },
    servers: [
      {
        url: "http://localhost:5000/api",
        description: "Serveur de développement local",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description: "Entrez votre jeton JWT d'accès sous la forme: Bearer <token>",
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ["./src/routes/*.js", "./src/routes/**/*.js", "./server.js"], // paths to files containing documentation annotations
};

const swaggerSpec = swaggerJsdoc(options);

export function setupSwagger(app) {
  // Swagger UI page route
  app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  
  // JSON endpoint for raw specs
  app.get("/api/docs.json", (req, res) => {
    res.setHeader("Content-Type", "application/json");
    res.send(swaggerSpec);
  });

  console.log("Swagger API docs available at http://localhost:5000/api/docs");
}

export default setupSwagger;
