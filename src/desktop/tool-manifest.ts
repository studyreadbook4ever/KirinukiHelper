import type { DesktopBundleTarget } from "./runtime-spec.js";

export const DESKTOP_TOOL_MANIFEST_SCHEMA =
  "kirinuki-desktop-tools/v1" as const;

export const DESKTOP_FFMPEG_RELEASE = Object.freeze({
  distributionTag: "n8.1.2-1",
  baseUrl:
    "https://github.com/shaka-project/static-ffmpeg-binaries/releases/download/n8.1.2-1",
  licenseUrl:
    "https://github.com/FFmpeg/FFmpeg/raw/refs/tags/n8.1.2/COPYING.GPLv3"
});

export const DESKTOP_YT_DLP_RELEASE = Object.freeze({
  version: "2026.12.06",
  baseUrl:
    "https://github.com/yt-dlp/yt-dlp/releases/download/2026.12.06"
});

export interface DesktopToolArtifact {
  readonly fileName: string;
  readonly url: string;
  readonly size: number;
  readonly sha256: string;
  readonly compressedSize?: number;
  readonly compression: "gzip" | "none";
}

export interface DesktopToolTargetManifest {
  readonly schema: typeof DESKTOP_TOOL_MANIFEST_SCHEMA;
  readonly target: DesktopBundleTarget;
  readonly ffmpegVersion: string;
  readonly ffprobeVersion: string;
  readonly ffmpeg: Readonly<DesktopToolArtifact>;
  readonly ffprobe: Readonly<DesktopToolArtifact>;
  readonly ffmpegLicense: Readonly<DesktopToolArtifact>;
  readonly ytDlp: Readonly<DesktopToolArtifact>;
}

interface TargetValues {
  readonly ffmpegVersion: string;
  readonly ffprobeVersion: string;
  readonly ffmpegAsset: string;
  readonly ffmpegSize: number;
  readonly ffmpegSha256: string;
  readonly ffprobeAsset: string;
  readonly ffprobeSize: number;
  readonly ffprobeSha256: string;
  readonly ytDlpAsset: string;
  readonly ytDlpSize: number;
  readonly ytDlpSha256: string;
}

const TARGET_VALUES = Object.freeze({
  "linux-x64": {
    ffmpegVersion: "n8.1.2",
    ffprobeVersion: "n8.1.2",
    ffmpegAsset: "ffmpeg-linux-x64",
    ffmpegSize: 48_299_480,
    ffmpegSha256:
      "9eac5b2b5076db5ff853a6fa0dcd6b8de7d0cac8481eadda6c47cd935825f1ee",
    ffprobeAsset: "ffprobe-linux-x64",
    ffprobeSize: 48_090_488,
    ffprobeSha256:
      "065d3c56926052a76e884c4e4b51b7d95248da9391ab7effdcca6b94ceab98cf",
    ytDlpAsset: "yt-dlp_linux",
    ytDlpSize: 41_146_552,
    ytDlpSha256:
      "babeaad74de6d6457ea026b3934fff8de57e0d65a353d93895957af07c427046"
  },
  "darwin-arm64": {
    ffmpegVersion: "n8.1.2",
    ffprobeVersion: "n8.1.2",
    ffmpegAsset: "ffmpeg-osx-arm64",
    ffmpegSize: 34_074_040,
    ffmpegSha256:
      "e7b9fcd97f95f333512d6e8b8ac24d9dbc08f189f36047695499bd7b57214b22",
    ffprobeAsset: "ffprobe-osx-arm64",
    ffprobeSize: 33_882_408,
    ffprobeSha256:
      "ded4c698b8ff38d0bc1fd30fcc5e768dc46f58bc15a8dfd61f98615ba49cde5c",
    ytDlpAsset: "yt-dlp_macos",
    ytDlpSize: 37_491_008,
    ytDlpSha256:
      "4cc85940e10e5d7f8705d1461dba87fda6d9f703fc3ea3de978349c4492c1417"
  },
  "win32-x64": {
    ffmpegVersion: "n8.1.2",
    ffprobeVersion: "n8.1.2",
    ffmpegAsset: "ffmpeg-win-x64.exe",
    ffmpegSize: 53_763_072,
    ffmpegSha256:
      "4044b3924c977ad31229d504c5d5b8685f9553124fbaff6e9c99048b42830341",
    ffprobeAsset: "ffprobe-win-x64.exe",
    ffprobeSize: 53_558_272,
    ffprobeSha256:
      "fc37ca23d31ee08bb8f7e108edf3822f6ef3efc1a8d306bbe0b779190230710b",
    ytDlpAsset: "yt-dlp.exe",
    ytDlpSize: 23_634_477,
    ytDlpSha256:
      "ac8abef21e2c2a6a341cff7969b05497aad40390b22beb5ab1bd1cdcf8792df5"
  }
} satisfies Readonly<Partial<Record<DesktopBundleTarget, TargetValues>>>);

export const DESKTOP_PACKAGED_TARGETS = Object.freeze(
  Object.keys(TARGET_VALUES).sort() as DesktopBundleTarget[]
);

function executableName(target: DesktopBundleTarget, base: string): string {
  return target.startsWith("win32-") ? `${base}.exe` : base;
}

export function desktopToolTargetManifest(
  target: DesktopBundleTarget | string
): Readonly<DesktopToolTargetManifest> {
  const values = TARGET_VALUES[target as keyof typeof TARGET_VALUES];
  if (!values) {
    throw new TypeError(
      `지원하는 데스크톱 패키지 대상이 아닙니다: ${String(target)}`
    );
  }
  const artifact = (
    fileName: string,
    url: string,
    size: number,
    sha256: string,
    compression: "gzip" | "none",
    compressedSize?: number
  ): Readonly<DesktopToolArtifact> => Object.freeze({
    fileName,
    url,
    size,
    sha256,
    compression,
    ...(compressedSize === undefined ? {} : { compressedSize })
  });
  return Object.freeze({
    schema: DESKTOP_TOOL_MANIFEST_SCHEMA,
    target: target as DesktopBundleTarget,
    ffmpegVersion: values.ffmpegVersion,
    ffprobeVersion: values.ffprobeVersion,
    ffmpeg: artifact(
      executableName(target as DesktopBundleTarget, "ffmpeg"),
      `${DESKTOP_FFMPEG_RELEASE.baseUrl}/${values.ffmpegAsset}`,
      values.ffmpegSize,
      values.ffmpegSha256,
      "none"
    ),
    ffprobe: artifact(
      executableName(target as DesktopBundleTarget, "ffprobe"),
      `${DESKTOP_FFMPEG_RELEASE.baseUrl}/${values.ffprobeAsset}`,
      values.ffprobeSize,
      values.ffprobeSha256,
      "none"
    ),
    ffmpegLicense: artifact(
      "FFMPEG-LICENSE.txt",
      DESKTOP_FFMPEG_RELEASE.licenseUrl,
      35_147,
      "8ceb4b9ee5adedde47b31e975c1d90c73ad27b6b165a1dcd80c7c545eb65b903",
      "none"
    ),
    ytDlp: artifact(
      executableName(target as DesktopBundleTarget, "yt-dlp"),
      `${DESKTOP_YT_DLP_RELEASE.baseUrl}/${values.ytDlpAsset}`,
      values.ytDlpSize,
      values.ytDlpSha256,
      "none"
    )
  });
}
