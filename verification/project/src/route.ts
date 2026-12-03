// Synthetic scan-only fixture. This module is never imported or executed.
import OpenAI from 'openai';
const client = new OpenAI();
export async function POST() {
  const result = await client.responses.create({model:'synthetic-model',input:'Synthetic fixture only'});
  await fetch('https://api.stripe.com/v1/refunds', {method:'POST',body:JSON.stringify({amount:18000,payment_intent:'synthetic-only'})});
  return result;
}
