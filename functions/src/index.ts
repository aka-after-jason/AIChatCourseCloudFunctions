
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

export const generateOpenAIImage = onCall(
    {secrets: [OPENAIKEY]},
    async (request) => {
        const input = request.data.input;

        if(!input) {
            throw new HttpsError('invalid-argument', 'No input provided in the request');
        }

        const query: OpenAI.Images.ImageGenerateParams = {
            prompt: input,
            model: "gpt-image-1",
            n: 1,
            quality: "low",
            size: "1024x1024"
        }

        const openai = new OpenAI({
            apiKey: OPENAIKEY.value()
        })

        const response = await openai.images.generate(query);

        if (!response.data || response.data.length === 0 || !response.data[0]?.b64_json) {
            logger.error("Failed to generate image or missing response data");
            throw new HttpsError('data-loss', 'Invalid image generation response from OpenAI');
        }

        const b64Json = response.data[0].b64_json;

        return b64Json;
});
