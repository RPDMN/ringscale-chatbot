async function run() {
  const url = 'http://localhost:3001/webhook';
  const totalRequests = 100;
  
  console.log(`Starting load test of ${totalRequests} webhook events...`);

  const promises = [];
  
  for (let i = 0; i < totalRequests; i++) {
    const payload = {
      object: "whatsapp_business_account",
      entry: [{
        id: "1234567890",
        changes: [{
          value: {
            messaging_product: "whatsapp",
            metadata: { display_phone_number: "0987654321", phone_number_id: "1234567890" },
            contacts: [{ profile: { name: `User ${i}` }, wa_id: `user-${i}` }],
            messages: [{
              from: `user-${i}`,
              id: `wamid.load.${Date.now()}.${i}`,
              timestamp: `${Date.now()}`,
              text: { body: i % 2 === 0 ? "hi" : "pricing" },
              type: "text"
            }]
          },
          field: "messages"
        }]
      }]
    };

    promises.push(
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).catch(() => "failed")
    );
  }

  const start = Date.now();
  const results = await Promise.all(promises);
  const end = Date.now();
  
  const success = results.filter(r => r !== "failed" && (r as Response).status === 200).length;
  console.log(`Sent ${totalRequests} requests in ${end - start}ms.`);
  console.log(`Success OK responses: ${success}/${totalRequests}`);
}

run();
