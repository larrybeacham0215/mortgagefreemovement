// Disabled after course slide video upload.
Deno.serve(() => new Response(JSON.stringify({ ok: false, error: "gone" }), { status: 410, headers: { "Content-Type": "application/json" } }));
