import { Hono } from "hono";
import clinicsRoutes from "./clinics/end-points.js";

export default function (input) {
  const app = new Hono();
  app.route("/clinics", clinicsRoutes(input));
  return app;
}
