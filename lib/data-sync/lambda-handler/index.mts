type ScheduledEvent = {
  name: string
}

export const handler = async (event: ScheduledEvent) => {

  // Log the incoming event to Amazon CloudWatch
  console.log("Event received:", JSON.stringify(event, null, 2));

  // Extract input (falls back to "World" if not provided)
  const name = event.name || "World";

  // Return a standard HTTP-style response (compatible with API Gateway / Function URLs)
  return {
    statusCode: 200,
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message: `Hello, ${name}!`,
    }),
  };
};

