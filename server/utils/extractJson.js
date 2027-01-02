const extractJson = (text) => {
  if (typeof text !== 'string' || !text) return null;

  try {
    // Find the JSON object without changing backticks inside its string values.
    const firstBrace = text.indexOf('{');
    const lastBrace = text.lastIndexOf('}');

    if (firstBrace === -1 || lastBrace === -1) return null;

    const jsonString = text.slice(firstBrace, lastBrace + 1);
    return JSON.parse(jsonString);
  } catch {
    // Let callers retry malformed responses instead of storing corrupted HTML.
    return null;
  }
};


export default extractJson;
