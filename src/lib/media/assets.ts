import { getStaticFiles } from "@remotion/studio";
import { staticFile } from "remotion";

type AssetOptions = {
  /**
   * Always use the uploaded file, even when a render-sized copy exists.
   * Use it for footage or images that are zoomed or cropped so far that
   * the smaller copy would look soft. Prefer listing the file under
   * `assets.keepOriginal` in render-settings.json, which also avoids
   * creating the copy.
   */
  readonly original?: boolean;
};

let indexedFiles: readonly unknown[] | null = null;
let optimisedNames = new Set<string>();

/**
 * `npm run assets` writes render-sized copies of oversized media to
 * public/_cache/<same path>. When such a copy exists it is used in place of
 * the source file, which stays untouched.
 */
const resolve = (name: string, options?: AssetOptions): string => {
  if (!options?.original) {
    const files = getStaticFiles();
    // The list is rebuilt only when Remotion hands out a new one, for
    // example after a file is added while Studio is open.
    if (files !== indexedFiles) {
      indexedFiles = files;
      optimisedNames = new Set(
        files
          .map((file) => file.name)
          .filter((fileName) => fileName.startsWith("_cache/")),
      );
    }

    if (optimisedNames.has(`_cache/${name}`)) {
      return staticFile(`_cache/${name}`);
    }
  }

  return staticFile(name);
};

const clean = (relativePath: string) => relativePath.replace(/^\/+/, "");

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
 * <VideoClip src={asset("footage/interview.mp4")} />
 * ```
 */
export const createProjectAssets =
  (projectId: string) =>
  (relativePath: string, options?: AssetOptions): string =>
    resolve(`projects/${projectId}/${clean(relativePath)}`, options);

/**
 * Resolves a file in public/shared/, for assets that genuinely belong to
 * more than one project, such as a company logo or a signature sound.
 */
export const sharedAsset = (
  relativePath: string,
  options?: AssetOptions,
): string => resolve(`shared/${clean(relativePath)}`, options);
