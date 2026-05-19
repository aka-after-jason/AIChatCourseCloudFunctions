
import {setGlobalOptions} from "firebase-functions";
import {onCall, HttpsError} from "firebase-functions/https";
import * as logger from "firebase-functions/logger";
import OpenAI from "openai";
import { defineSecret } from "firebase-functions/params";

setGlobalOptions({ maxInstances: 10 });

const OPENAIKEY = defineSecret("OPENAI_API_KEY");

export const helloDeveloper = onCall((request) => {
  logger.info("Hello Develper!");
  console.log("Hello, you must be a developer!");
  return "Hello Developer, This is me from Firebase!";
});

export const generateOpenAIText = onCall( 
    {secrets: [OPENAIKEY]},
    async (request) => {
    const messages = request.data.messages;

    // Check that messages are injected
    if (!messages) {
        logger.info("Failed to find messages!");
        throw new HttpsError('invalid-argument', 'No messages provided in the request');
    }

    // Set up query
    const query = {
        model: 'gpt-4o',
        messages: messages
    }

    // Set up openai
    const openai = new OpenAI({
        // firebase functions:secrets:set OPENAI_API_KEY
        apiKey: OPENAIKEY.value()
    });

    const response = await openai.chat.completions.create(query);
    const chat = response.choices[0].message;

    if (!chat) {
        logger.info("Failed to get chat response");
        throw new HttpsError('data-loss', 'Invalid response from OpenAI');
    }

    return chat;
});
