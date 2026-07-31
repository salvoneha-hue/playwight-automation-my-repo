export function generateEmail(prefix: string): string {
  const timestamp = Date.now();
  return `${prefix}${timestamp}@deloitte.com`;
}

export function replaceDynamicValues(value: string): string {
  if (!value) return value;

  if (value.includes("{{timestamp}}")) {
    const timestamp = Date.now();
    return value.replace("{{timestamp}}", timestamp.toString());
  }

  return value;
}
