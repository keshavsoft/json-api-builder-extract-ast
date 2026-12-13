import { Hono } from "hono";
import jsonHandler from "./json.js";
import formdataHandler from "./formdata.js";
import urlencodedHandler from "./urlencoded.js";
import nativeHandler from "./native.js";
import noContentHandler from "./no-content.js";
import htmlResponseHandler from "./html-response.js";

export default function saveRoutes(input) {
  const routes = new Hono();
  routes.post("/json", jsonHandler(input));
  routes.post("/formdata", formdataHandler(input));
  routes.post("/urlencoded", urlencodedHandler(input));
  routes.post("/native", nativeHandler(input));
  routes.post("/no-content", noContentHandler(input));
  routes.post("/html-response", htmlResponseHandler(input));
  return routes;
}
