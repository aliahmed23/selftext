const LOOP_SEND_URL = "https://a.loopmessage.com/api/v1/message/send/";

export async function sendLoopMessage(contact: string, text: string) {
  const res = await fetch(LOOP_SEND_URL, {
    method: "POST",
    headers: {
      Authorization: process.env.LOOP_API_KEY!,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      contact,
      text,
      sender: process.env.LOOP_SENDER_ID,
    }),
  });

  const data = await res.json();

  if (!res.ok || data.success === false) {
    throw new Error(`Loop send failed: ${JSON.stringify(data)}`);
  }

  return data;
}
