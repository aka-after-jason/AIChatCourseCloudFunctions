
import {setGlobalOptions} from "firebase-functions";
import {onRequest} from "firebase-functions/https";
import * as logger from "firebase-functions/logger";

setGlobalOptions({ maxInstances: 10 });

export const helloDeveloper = onRequest((request, response) => {
  logger.info("Hello Develper!");
  console.log("Hello, you must be a developer!");
  response.send("Hello Developer, This is me from Firebase!");
});
