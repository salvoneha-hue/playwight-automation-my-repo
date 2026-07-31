// export function extractWorkItemId(url: string): string {
//   // ✅ Remove quotes and trim spaces
//   const cleanUrl = url.replace(/['"]/g, "").trim();

//   // ✅ Split by "/" and get last value
//   const parts = cleanUrl.split("/");

//   const lastPart = parts[parts.length - 1];

//   // ✅ Validate it's a number
//   if (!/^\d+$/.test(lastPart)) {
//     throw new Error(`Invalid ADO URL. Could not extract ID from: ${cleanUrl}`);
//   }

//   return lastPart;
// }
