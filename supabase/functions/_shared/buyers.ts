type Db = { from: (table: string) => any };

// One private access token per buyer email. The token is the only key to the
// members page, so it is long and random (48 hex characters).
export async function buyerToken(client: Db, email: string, firstName: string) {
  const e = email.toLowerCase();
  const { data: found } = await client.from("buyers").select("access_token, first_name").eq("email", e).maybeSingle();
  if (found) {
    if (!found.first_name && firstName) await client.from("buyers").update({ first_name: firstName }).eq("email", e);
    return found.access_token as string;
  }
  const { data, error } = await client.from("buyers").insert({ email: e, first_name: firstName || null }).select("access_token").single();
  if (error) {
    const { data: again } = await client.from("buyers").select("access_token").eq("email", e).maybeSingle();
    return (again?.access_token as string) || "";
  }
  return data.access_token as string;
}

export async function itemsFor(client: Db, email: string) {
  const { data } = await client.from("orders").select("items").eq("email", email.toLowerCase()).eq("status", "paid");
  const set = new Set<string>();
  for (const row of data ?? []) for (const i of row.items ?? []) set.add(i);
  return [...set];
}
