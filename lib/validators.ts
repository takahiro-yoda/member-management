const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type LoginPayload = {
  email: string;
  password: string;
};

export type SignupPayload = {
  name: string;
  businessName: string;
  email: string;
  password: string;
  plan: string;
};

type ValidationResult<T extends Record<string, unknown>> = {
  isValid: boolean;
  errors: Partial<Record<keyof T | "form", string>>;
};

export function validateLoginPayload(payload: LoginPayload): ValidationResult<LoginPayload> {
  const errors: ValidationResult<LoginPayload>["errors"] = {};

  if (!payload.email || !emailPattern.test(payload.email)) {
    errors.email = "有効なメールアドレスを入力してください。";
  }

  if (!payload.password || payload.password.length < 8) {
    errors.password = "パスワードは8文字以上で入力してください。";
  }

  return { isValid: Object.keys(errors).length === 0, errors };
}

export function validateSignupPayload(payload: SignupPayload): ValidationResult<SignupPayload> {
  const errors: ValidationResult<SignupPayload>["errors"] = {};

  if (!payload.name || payload.name.trim().length < 2) {
    errors.name = "お名前を2文字以上で入力してください。";
  }

  if (!payload.businessName || payload.businessName.trim().length < 2) {
    errors.businessName = "屋号・ビジネス名を入力してください。";
  }

  if (!payload.email || !emailPattern.test(payload.email)) {
    errors.email = "有効なメールアドレスを入力してください。";
  }

  if (!payload.password || payload.password.length < 8) {
    errors.password = "パスワードは8文字以上で入力してください。";
  }

  if (!payload.plan) {
    errors.plan = "プランを選択してください。";
  }

  return { isValid: Object.keys(errors).length === 0, errors };
}

