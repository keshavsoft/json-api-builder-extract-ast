import { Hono } from "hono";
import listHandler from "./handlers/list.js";
import createHandler from "./handlers/create.js";
import createFromFormHandler from "./handlers/createFromForm.js";
import readHandler from "./handlers/read.js";
import updateHandler from "./handlers/update.js";
import deleteHandler from "./handlers/delete.js";
import saveRoutes from "./save/routes.js";
import saveRedirectRoutes from "./save-redirect/routes.js";

export default function (input) {
  const routes = new Hono();
  routes.get("/", listHandler(input));
  routes.post("/", createHandler(input));
  routes.post("/form", createFromFormHandler(input));
  routes.route("/save", saveRoutes(input));
  routes.route("/save-redirect", saveRedirectRoutes(input));
  routes.get("/:id", readHandler(input));
  routes.put("/:id", updateHandler(input));
  routes.delete("/:id", deleteHandler(input));
  return routes;
}
