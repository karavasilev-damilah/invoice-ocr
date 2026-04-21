export const apiConfig = {
  baseUrl: "http://127.0.0.1:1234/v1",
  model: "allenai/olmocr-2-7b",
  maxTokens: 128000,
  pricing: {
    inputPerMillion: 3,
    outputPerMillion: 15,
  },
} as const;

// export const apiConfig = {
//   baseUrl: "https://api.anthropic.com/v1",
//   model: "claude-sonnet-4-20250514",
//   maxTokens: 1000,
//   pricing: {
//     inputPerMillion: 3,
//     outputPerMillion: 15,
//   },
// } as const;
