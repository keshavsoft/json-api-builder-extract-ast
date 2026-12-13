import { Hono } from "hono";
import v1Routes from "./v1/routes.js";

export default function (input) {
  const app = new Hono();
  app.route("/v1", v1Routes(input));
  return app;
}
