/**
 * @deckrender/sdk
 *
 * Render PPTX, PDF, DOCX, Keynote, HTML and Markdown into images, PDF or video.
 *
 *   import { render } from '@deckrender/sdk';
 *   await render({ input: 'deck.pptx', engine: 'local', format: 'image', pages: '1-10', out: 'frames/' });
 */

export {
  createRenderer,
  render,
  type OneShotRenderOptions,
  type Renderer,
  type RendererOptions,
} from './core/renderer.js';

export { buildPlan, type PlanInput, type PlanResult, type SoftOption } from './core/plan.js';
export {
  MAX_PAGE_NUMBER,
  MAX_RENDER_SCALE,
  MAX_RENDER_WIDTH,
  MAX_TIMEOUT_SECONDS,
} from './core/validation.js';
export { applyPageSelection, parsePageSelection } from './core/pages.js';
export {
  DECKRENDER_ENGINE_ENV,
  concreteEngineFor,
  resolveEnginePreference,
  type ConcreteEngineSelection,
} from './core/engine-selection.js';
export {
  ROUTES,
  KNOWN_UNRENDERABLE_EXTENSIONS,
  NOT_IMPLEMENTED,
  plannedReason,
  capabilityFor,
  findRoute,
  imageProducingTask,
  snapToTier,
  supportedTargets,
  type BaseRoute,
  type TaskCapability,
} from './core/routes.js';

export { CloudEngine, type CloudEngineOptions } from './engines/cloud.js';
export {
  CHROMIUM_PATH_ENV,
  LOCAL_NOT_IMPLEMENTED,
  LOCAL_ROUTES,
  LocalEngine,
  DECK2HTML_PATH_ENV,
  findLocalRoute,
  localPlannedReason,
  localSupportedTargets,
  OFFICE2HTML_PATH_ENV,
  resolveDeck2htmlBinary,
  resolveOffice2htmlBinary,
  type LocalEngineOptions,
  type LocalRoute,
} from './engines/local/index.js';
export { normalizeTaskResult, extensionOf } from './engines/artifacts.js';
export type { EngineOutput, ExecuteContext, RenderEngine } from './engines/engine.js';

export { resolveInput, inputBaseName, withBaseHref, type ResolveInputOptions } from './input/resolve.js';
export { writeArtifacts, type WriteOptions, type WriteResult } from './output/writer.js';
export { DEFAULT_EXTENSION, frameName, inferFromOutputPath, templatedName } from './output/naming.js';

export {
  DEFAULT_API_BASE,
  describeCredentialOrigin,
  hasCredentials,
  readSharedCredentials,
  resolveCredentials,
  writeSharedCredentials,
  type CredentialOverrides,
  type CredentialSource,
  type ResolvedCredentials,
  type SharedCredentials,
} from './config/index.js';

export { PROFILES, layerOptions, type ProfileDefaults } from './cli/profiles.js';

export {
  DeckRenderError,
  ERROR_CODES,
  ExitCode,
  credentialsRejected,
  isDeckRenderError,
  mapSdkError,
  type ErrorCode,
  type SdkErrorContext,
} from './errors/index.js';

export * from './types.js';
export { VERSION } from './version.js';
