// Synthetic scan-only fixture. This module is never imported or executed.
export async function POST() {
  const result = await fetch('https://api.openai.com/v1/responses', {method:'POST'});
  await fetch('https://api.stripe.com/v1/refunds', {method:'POST'});
  return result;
}
