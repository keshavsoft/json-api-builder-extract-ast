import { Hono } from "hono";
import jsonHandler from "./json.js";
import formdataHandler from "./formdata.js";
import urlencodedHandler from "./urlencoded.js";
import noContentHandler from "./no-content.js";
import htmlResponseHandler from "./html-response.js";
import redirectToFixedPageHandler from "./redirect-to-fixed-page.js";
import redirectBackToRefererHandler from "./redirect-back-to-referer.js";
import redirectBackWithIdHandler from "./redirect-back-with-id.js";
import redirectToListHandler from "./redirect-to-list.js";
import redirectToShowHandler from "./redirect-to-show.js";
import redirectWithValidationHandler from "./redirect-with-validation.js";

export default function createRoutes(input) {
  const routes = new Hono();
  routes.post("/json", jsonHandler(input));
  routes.post("/formdata", formdataHandler(input));
  routes.post("/urlencoded", urlencodedHandler(input));
  routes.post("/no-content", noContentHandler(input));
  routes.post("/html-response", htmlResponseHandler(input));
  routes.post("/redirect-to-fixed-page", redirectToFixedPageHandler(input));
  routes.post("/redirect-back-to-referer", redirectBackToRefererHandler(input));
  routes.post("/redirect-back-with-id", redirectBackWithIdHandler(input));
  routes.post("/redirect-to-list", redirectToListHandler(input));
  routes.post("/redirect-to-show", redirectToShowHandler(input));
  routes.post("/redirect-with-validation", redirectWithValidationHandler(input));
  return routes;
}
