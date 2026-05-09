export type Severity = "critical" | "warning" | "info";

export type Language =
  | "javascript" | "typescript" | "python" | "java"
  | "cpp" | "go" | "rust" | "php" | "ruby" | "csharp" | "other";

export interface CodeIssue {
  severity: Severity;
  title: string;
  description: string;
}

export interface CodeReview {
  quality_score: number;      // 0-100
  summary: string;
  issues: CodeIssue[];
  security_risks: string[];
  performance_tips: string[];
  refactored_code: string;
  verdict: string;            // one-line overall verdict
}
