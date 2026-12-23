export type ProgramLevel =
  | "Undergraduate"
  | "Postgraduate"
  | "Research Scholar";

export interface RegistrationPayload {
  full_name: string;
  email: string;
  phone: string;
  program_level: ProgramLevel;
  department: string;
  roll_number: string;
  focus_area: string;
  idea_title?: string;
  idea_summary?: string;
}

export interface RegistrationSuccessResponse {
  status: "success";
  registrationId: string;
  message: string;
  mode: "live" | "dev-mock";
}

export interface ApiErrorDetail {
  field: string;
  issue: string;
}
