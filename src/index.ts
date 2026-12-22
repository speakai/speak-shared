// Enums
export * from './enums/index.js';

// Interfaces
export * from './interfaces/index.js';

// Voice agent domain (formerly the separate '@speakai/shared/voice' entrypoint)
export * from './voice/index.js';

// Utils
export * from './utils/transcript.js';
export * from './utils/speaker.js';
export * from './utils/text.js';
export * from './utils/time.js';
export * from './utils/anchor.js';
export * from './utils/label.js';
export * from './utils/dashboard-spec.js';
export * from './utils/meetingLink.js';
export * from './utils/pushNotification.js';
export * from './utils/notificationEvent.js';
export * from './utils/embedSession.js';
export * from './utils/color.js';

export * from './embedSession/tracker.js';

// Design tokens shared by @speakai/ui and the Speak apps
export * from './design/tokens.js';

// LLM model registry — one entry per model; every other model table projects from it.
export * from './llm/registry.js';
export * from './llm/types.js';

// LLM model pricing (a projection of the registry; kept for its existing surface)
export * from './pricing/modelPricing.js';

// NOTE: './schemas/index.js' is intentionally NOT exported here. It has a
// runtime zod dependency, and the media library imports runtime enums from
// this barrel while pinning zod v3. Import schemas via '@speakai/shared/schemas'.
// Enforced by tests/no-zod-in-root-barrel.test.ts.
