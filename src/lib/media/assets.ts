import { staticFile } from "remotion";

/**
 * Creates the asset resolver for one video project.
 *
 * Every project owns the folder public/projects/<projectId>/ and reads its
 * media only through its own resolver, which keeps projects isolated:
 *
 * ```ts
 * // src/projects/spring-campaign/assets.ts
 * export const asset = createProjectAssets("spring-campaign");
 *
 * // In a scene
 * <Video src={asset("footage/interview.mp4")} />
 * ```
 */
export const createProjectAssets =
  (projectId: string) =>
  (relativePath: string): string =>
    staticFile(`projects/${projectId}/${relativePath.replace(/^\/+/, "")}`);

/**
 * Resolves a file in public/shared/, for assets that genuinely belong to
 * more than one project, such as a company logo or a signature sound.
 */
export const sharedAsset = (relativePath: string): string =>
  staticFile(`shared/${relativePath.replace(/^\/+/, "")}`);
