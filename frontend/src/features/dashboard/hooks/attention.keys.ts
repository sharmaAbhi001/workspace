export const attentionKeys = {
  all: ["attention"] as const,
  board: () => [...attentionKeys.all, "board"] as const,
}
