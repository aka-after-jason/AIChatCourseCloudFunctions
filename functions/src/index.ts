
import {setGlobalOptions} from "firebase-functions";
import {onCall} from "firebase-functions/https";
import * as logger from "firebase-functions/logger";

setGlobalOptions({ maxInstances: 10 });

export const helloDeveloper = onCall((request) => {
  logger.info("Hello Develper!");
  console.log("Hello, you must be a developer!");
  return "Hello Developer, This is me from Firebase!";
});
