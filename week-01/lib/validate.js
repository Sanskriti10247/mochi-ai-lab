// Each validator returns an error message, or null when the field is valid.

export function requireString(body, field) {
  const value = body?.[field];
  if (typeof value !== "string" || !value.trim()) {
    return `"${field}" must be a non-empty string`;
  }
  return null;
}

export function requireEnum(body, field, allowed) {
  const err = requireString(body, field);
  if (err) return err;
  if (!allowed.includes(body[field].trim().toLowerCase())) {
    return `"${field}" must be one of: ${allowed.join(", ")}`;
  }
  return null;
}

// An empty array is allowed; every item must be a non-empty string.
export function requireStringArray(body, field) {
  const value = body?.[field];
  if (!Array.isArray(value) || !value.every((v) => typeof v === "string" && v.trim())) {
    return `"${field}" must be an array of non-empty strings`;
  }
  return null;
}

export function optionalPositiveInt(body, field) {
  const value = body?.[field];
  if (value === undefined) return null;
  if (!Number.isInteger(value) || value <= 0) {
    return `"${field}" must be a positive whole number`;
  }
  return null;
}

export function firstError(...errors) {
  return errors.find(Boolean) ?? null;
}
