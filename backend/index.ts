import { tavily } from "@tavily/core";
import { Output, streamText } from 'ai';
import express from "express";
import { PROMPT_TEMPLATE, SYSTEM_PROMPT } from "./prompt";
import z from "zod";

const client = tavily({ apiKey: process.env.TAVILY_API_KEY });
const app = express();

app.use(express.json());

app.post("/purplexity_ask", async (req,res)=>{
    
    //step 1 - get the query from the user
    const query = req.body.query;

    //Added a simple web search query client.search  
    const webSearchResponse = await client.search(query, {
        searchDepth: "advanced"
    })

    const webSearchResult = webSearchResponse.results;

    
    //step 6 - Hit the LLM and stream back the response - hit the llm api? - Openrouter/vercel ai gateway

    const prompt = PROMPT_TEMPLATE.replace("{{WEB_SEARCH_RESULTS}}", JSON.stringify(webSearchResult))

    const result = streamText({
        model: 'openai/gpt-5.4',
        prompt: prompt,
        system: SYSTEM_PROMPT,
        output: Output.object({
            schema: z.object({
              recipe: z.object({
                name: z.string(),
                ingredients: z.array(
                  z.object({ name: z.string(), amount: z.string() }),
                ),
                steps: z.array(z.string()),
              }),
            }),
      
      });

    //step 7 - also stream back the sources and follow up questions

    //step 8 - close the event stream

});


app.listen(3000)