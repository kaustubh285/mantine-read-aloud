export interface PackageData {
  /** Package name as in npm, for example, `@kaudesh/mantine-read-aloud` */
  packageName: string;

  /** Description of the package, displayed below the title in documentation */
  packageDescription: string;

  /** Link to the documentation mdx file, used in "Edit this page button" */
  mdxFileUrl: string;

  /** Link to the repository on GitHub, used in header github icon and in "View source code button" */
  repositoryUrl: string;

  /** Link to the license file */
  licenseUrl?: string;

  /** Information about the author of the package */
  author: {
    /** Package author name, for example, `John Doe` */
    name: string;

    /** Author GitHub username, for example, `kaustubh285` */
    githubUsername: string;
  };
}

export const PACKAGE_DATA: PackageData = {
  packageName: '@kaudesh/mantine-read-aloud',
  packageDescription:
    'Reads text aloud with an on-device neural voice and highlights each sentence as it plays',
  mdxFileUrl: 'https://github.com/kaustubh285/mantine-read-aloud/blob/master/docs/docs.mdx',
  repositoryUrl: 'https://github.com/kaustubh285/mantine-read-aloud',
  licenseUrl: 'https://github.com/kaustubh285/mantine-read-aloud/blob/master/LICENSE',
  author: {
    name: 'Kaustubh Deshpande',
    githubUsername: 'kaustubh285',
  },
};
